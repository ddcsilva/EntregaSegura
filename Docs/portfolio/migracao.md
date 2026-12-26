# Conferência das encomendas anteriores ao mapa

[Documentação](../README.md) · [Modelo de dados](../Diagramas/README.md) · [Ensaio automatizado](../../E2E/ensaio-migracao.mjs)

O esquema anterior usava a unidade atual do morador para localizar encomendas. O endereço de uma pessoa ou o vínculo atual do funcionário não comprova onde a caixa foi recebida. A migração preserva essas entregas com o endereço histórico desconhecido. A conferência registra apenas a portaria onde a pendência foi localizada.

## Ensaio isolado

O caminho verificado parte de `20261226010854_AvisosDeRetirada` e chega a [`20261226020624_OrigemEAutorizacoes`](../../Back/src/EntregaSegura.Infra.Data/Migrations/20261226020624_OrigemEAutorizacoes.cs). Uma base nova não precisa da conferência. Para esquemas anteriores ou sem histórico, identifique a versão e ensaie a atualização em uma cópia antes de prosseguir.

Na raiz do projeto, restaure a ferramenta local do EF Core e execute a suíte com migração.

```bash
(cd Back && dotnet tool restore)
E2E_MIGRACAO=1 node E2E/verificar.mjs
```

O ensaio cria no contêiner temporário um segundo banco em `20261226010854_AvisosDeRetirada`, com quatro registros, incluindo uma mudança e um código em branco. Restaura uma cópia de segurança, aplica a evolução, confirma duas das três pendências e deixa uma para revisão. Repete a atualização e o lote, compara identificadores, situações, vínculos, datas e tentativas de aviso e exige os mesmos horários de conferência. O contêiner é removido ao final.

## Atualização supervisionada

1. Suspenda gravações, a versão anterior da API e os envios. Verifique o último registro em `__EFMigrationsHistory`. Guarde o build compatível e uma cópia de segurança com checksum. Valide a restauração em banco separado e registre as contagens por situação.
2. Configure a conexão do ambiente de manutenção por meio de `ConnectionStrings__DefaultConnection`. Confira o destino antes de continuar. Com `--no-launch-profile`, o comando usa o ambiente do terminal. Configure as opções da API para esse ambiente, incluindo `Jwt__Chave`. Mantenha a API HTTP desligada. Na pasta `Back`, execute os comandos abaixo.

```bash
dotnet ef database update --project src/EntregaSegura.Infra.Data --startup-project src/EntregaSegura.API
dotnet run --no-launch-profile --project src/EntregaSegura.API -- --conferir-pendencias
```

3. A gestão localiza cada caixa pelo identificador. Para cada confirmação, registre uma linha no arquivo UTF-8, sem cabeçalho, com o nome do responsável entre 1 e 100 caracteres, no formato `idDaEntrega;idDoCondominio;responsável`. Exemplo fictício, `17;2;Equipe de conferência`. Mantenha o arquivo fora do repositório. Encaminhe as divergências ao administrador. Nunca copie automaticamente os endereços atuais.
4. Aplique somente as linhas confirmadas usando o caminho absoluto do arquivo. O comando roda sem servidor, carga de demonstração ou agendador.

```bash
dotnet run --no-launch-profile --project src/EntregaSegura.API -- --conferir-pendencias --lote=/caminho/confirmadas.txt
```

5. O lote repetido preserva responsável e instante. Uma linha inválida ou conflitante impede a gravação do lote inteiro. A portaria confirmada pode atender à retirada mesmo sem unidade conhecida. O total do condomínio inclui a caixa, os blocos não. Sem portaria confirmada, avisos e baixas permanecem bloqueados. Retiradas antigas não entram no lote.
6. Compare os totais anteriores com os atuais. As confirmadas somadas às divergentes precisam corresponder às pendências antigas. Verifique os avisos e o isolamento por perfil antes de reabrir o atendimento. O agendador volta a examinar pendências confirmadas assim que a API inicia.
7. Se houver divergência inexplicada, interrompa a liberação. Antes de novas escritas, restaure a versão e a cópia compatíveis. Se já houver movimentações novas, preserve-as e reconcilie-as antes de restaurar. A reversão do esquema isoladamente descartaria dados de origem e autorizações.

## Como conferir o resultado

Repita a consulta sem `--lote`. A saída inclui o identificador da entrega, a portaria, o responsável, o instante em UTC e a situação. Guarde o relatório em local restrito junto à evidência da restauração. Ele tem cinco colunas e não serve como arquivo de entrada.

| Situação | Resultado esperado |
|---|---|
| Confirmada | Portaria e responsável preenchidos. A equipe da portaria consegue atender a retirada. |
| Revisar com administrador | A encomenda continua bloqueada para aviso e retirada. Investigue a guarda física antes de enviar um novo lote. |
| Já retirada | A encomenda não consta na conferência. O histórico é preservado. |

Se o código original estava vazio, a confirmação gera um novo código. Reenviar a mesma linha preserva a confirmação. Uma portaria ou um responsável diferente para uma entrega já conferida gera conflito. Confira o [comando de manutenção](../../Back/src/EntregaSegura.API/Extensions/Conferencia.cs) antes de automatizar a importação.
