import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

// Usa apenas o SQL Server efêmero criado pelo verificar.mjs. O banco do navegador permanece independente.
export async function ensaiar({ executar, motor, container, conexao, raiz, temporaria, pastaDaApi }) {
  assert.match(container, /^entregasegura-e2e-\d+$/);
  assert.ok(conexao.includes('Database=EntregaSeguraE2E;'));
  const env = { ...process.env, ASPNETCORE_ENVIRONMENT: 'Development',
    ConnectionStrings__DefaultConnection: conexao.replace('Database=EntregaSeguraE2E;', 'Database=Ensaio;'),
    ModoDeTeste__EmailDesligado: 'true' };
  const sql = consulta => executar(motor, ['exec', container, 'bash', '-c',
    'SQLCMDPASSWORD="$MSSQL_SA_PASSWORD" /opt/mssql-tools18/bin/sqlcmd -I -C -S localhost -U sa -b -Q "$1"', 'sql', consulta]);
  const migrar = versao => executar('dotnet', ['ef', 'database', 'update', ...versao,
    '--project', 'src/EntregaSegura.Infra.Data', '--startup-project', 'src/EntregaSegura.API'], { env, cwd:join(raiz,'Back') });
  await migrar(['20261226010854_AvisosDeRetirada']);
  // Copia somente as colunas da versão antiga, respeitando as dependências.
  for (const tabela of ['CONDOMINIOS','PESSOAS','TRANSPORTADORAS','UNIDADES','FUNCIONARIOS','USUARIOS','MORADORES','ENTREGAS','AVISOS_ENTREGA']) {
    await sql(`USE Ensaio;
      DECLARE @colunas nvarchar(max)=(SELECT STRING_AGG(QUOTENAME(name),',') FROM sys.columns WHERE object_id=OBJECT_ID('TB_${tabela}'));
      SET IDENTITY_INSERT TB_${tabela} ON;
      EXEC ('INSERT INTO TB_${tabela} ('+@colunas+') SELECT '+@colunas+' FROM EntregaSeguraE2E.dbo.TB_${tabela}');
      SET IDENTITY_INSERT TB_${tabela} OFF;`);
  }
  await sql(`USE Ensaio;
    UPDATE TB_ENTREGAS SET ETG_CODIGO_RETIRADA='' WHERE ETG_ID=1;
    UPDATE TB_MORADORES SET MOR_UNIDADE_ID=(SELECT MIN(UND_ID) FROM TB_UNIDADES WHERE CON_ID=2)
       WHERE MOR_ID=(SELECT MOR_ID FROM TB_ENTREGAS WHERE ETG_ID=1);
    BACKUP DATABASE Ensaio TO DISK='/var/opt/mssql/data/ensaio.bak' WITH COPY_ONLY,CHECKSUM;`);
  await sql(`RESTORE DATABASE Recuperada FROM DISK='/var/opt/mssql/data/ensaio.bak' WITH
    MOVE 'Ensaio' TO '/var/opt/mssql/data/Recuperada.mdf',
    MOVE 'Ensaio_log' TO '/var/opt/mssql/data/Recuperada_log.ldf';`);
  const lote = join(temporaria,'lote.txt');
  writeFileSync(lote,'1;1;Equipe de ensaio\n2;1;Equipe de ensaio\n');
  let anterior;
  for(let rodada=0;rodada<2;rodada++){
    await migrar([]);
    const saida=await executar('dotnet',['EntregaSegura.API.dll','--conferir-pendencias','--lote='+lote],{env,cwd:pastaDaApi});
    const relatorio=saida.split(/\r?\n/).filter(linha=>/^\d+;/.test(linha)).sort();
    assert.equal(relatorio.length,3);
    assert.equal(relatorio.filter(linha=>linha.endsWith('Confirmada')).length,2);
    if(anterior)assert.deepEqual(relatorio,anterior);
    anterior=relatorio;
    await sql(`USE Ensaio;
      IF (SELECT COUNT(*) FROM TB_ENTREGAS)<>4 OR EXISTS(
        SELECT ETG_ID,ETG_STATUS,MOR_ID,FUN_ID,ETG_DATA_NOTIFICACAO FROM Recuperada.dbo.TB_ENTREGAS
        EXCEPT SELECT ETG_ID,ETG_STATUS,MOR_ID,FUN_ID,ETG_DATA_NOTIFICACAO FROM TB_ENTREGAS)
        THROW 50000,'As entregas mudaram',1;
      IF EXISTS(SELECT * FROM TB_AVISOS_ENTREGA EXCEPT SELECT * FROM Recuperada.dbo.TB_AVISOS_ENTREGA)
        OR EXISTS(SELECT * FROM Recuperada.dbo.TB_AVISOS_ENTREGA EXCEPT SELECT * FROM TB_AVISOS_ENTREGA)
        THROW 50001,'Os avisos mudaram',1;
      IF EXISTS(SELECT 1 FROM TB_ENTREGAS WHERE UnidadeOrigemId IS NOT NULL OR CondominioOrigem IS NOT NULL)
        OR NOT EXISTS(SELECT 1 FROM TB_ENTREGAS WHERE ETG_ID=1 AND PortariaId=1 AND LEN(ETG_CODIGO_RETIRADA)=6)
        THROW 50002,'Falha de reconciliação',1;`);
  }
}
