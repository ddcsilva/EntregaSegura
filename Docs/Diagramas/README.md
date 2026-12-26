# Arquitetura e regras da versão atual

[Documentação](../README.md) · [Demonstração](../portfolio/README.md) · [Permissões por perfil](../../README.md#permissoes) · [Coleção da API](../../Utils/README.md)

## Quem faz o quê

![Casos de uso do EntregaSegura para os quatro perfis e o convidado externo](Diagrama%20de%20caso%20de%20uso%20-%20PlantUML.png)

O administrador opera em vários condomínios. O registro de uma chegada exige um funcionário vinculado à portaria, incluindo o síndico. O síndico administra porteiros e zeladores do próprio condomínio. O convidado externo usa um link temporário e não ganha uma conta.

[Editar o desenho em PlantUML](Diagrama%20de%20Caso%20de%20Uso.puml). Para atualizar a imagem, execute os comandos nesta pasta com Java e um JAR do PlantUML. O arquivo usa o mecanismo Smetana.

```bash
java -jar /caminho/plantuml.jar -charset UTF-8 -tpng "Diagrama de Caso de Uso.puml"
mv "Diagrama de Caso de Uso.png" "Diagrama de caso de uso - PlantUML.png"
```

## Aplicação em execução

```mermaid
flowchart LR
  equipe["Gestão e portaria"] --> web["Angular 22"]
  titular["Morador"] --> web
  terceiro["Convidado externo"] -->|Link temporário| web
  web -->|CEP| cep["ViaCEP"]
  web -->|HTTPS e JSON| api["ASP.NET Core 10"]
  subgraph servidor["Processo da API"]
    api --> casos["Serviços de aplicação e domínio"]
    rotina["Agendador de lembretes"] --> casos
    api --> consultas["Consultas do mapa e convites"]
    consultas --> ef["EF Core"]
    casos --> ef
  end
  ef --> sql[("SQL Server")]
  casos --> fotos["Fotos no disco"]
  casos --> email["SMTP ou log de desenvolvimento"]
```

O cliente usa o perfil para montar a navegação. A API autoriza cada ação e limita os dados à conta e à portaria. O mapa consulta um bloco por vez. A ficha busca contatos e retiradas em páginas de cinco registros. A fila geral de entregas aplica pesquisa, ordenação e paginação no servidor.

- [Cliente e funcionalidades](../../Front/EntregaSeguraApp/src/app/features/) e [controladores HTTP](../../Back/src/EntregaSegura.API/Controllers/).
- [Serviços de aplicação](../../Back/src/EntregaSegura.Application/Services/), [entidades](../../Back/src/EntregaSegura.Domain/Entities/) e [repositórios](../../Back/src/EntregaSegura.Infra.Data/Repositories/).
- [Registro de dependências](../../Back/src/EntregaSegura.Infra.IoC/) e [inicialização da API](../../Back/src/EntregaSegura.API/Program.cs).

## Modelo de negócio

As ligações abaixo representam os vínculos usados na operação. A referência de origem preserva o endereço histórico. O [modelo do EF Core](../../Back/src/EntregaSegura.Infra.Data/Migrations/EntregaSeguraContextModelSnapshot.cs) detalha as colunas, chaves, índices e restrições físicas.

```mermaid
erDiagram
  CONDOMINIO ||--o{ UNIDADE : organiza
  UNIDADE ||--o{ MORADOR : abriga
  CONDOMINIO ||--o{ FUNCIONARIO : vincula
  PESSOA ||--o| MORADOR : identifica
  PESSOA ||--o| FUNCIONARIO : identifica
  PESSOA ||--o| USUARIO : acessa
  MORADOR ||--o{ ENTREGA : recebe
  TRANSPORTADORA ||--o{ ENTREGA : transporta
  FUNCIONARIO ||--o{ ENTREGA : registra
  CONDOMINIO o|--o{ ENTREGA : guarda
  ENTREGA ||--o{ AVISO : registra
  ENTREGA ||--o{ AUTORIZACAO : concede
  MORADOR o|--o{ AUTORIZACAO : recebe
  ENTREGA ||--o{ CORRECAO : documenta
```

Uma mudança de moradia altera o cadastro atual. A encomenda fica na portaria que a recebeu. Uma correção de destinatário é outra operação. Ela exige alguém da mesma portaria, registra o responsável pela correção, troca o código, encerra os convites e devolve a entrega à fila de aviso. A [conferência de dados antigos](../portfolio/migracao.md) cobre a ausência de origem conhecida.

## Estados de uma entrega

```mermaid
stateDiagram-v2
  [*] --> Recebida : Registro
  Recebida --> Notificada : Primeiro aviso entregue ao serviço de e-mail
  Recebida --> Retirada : Conferência no balcão
  Notificada --> Notificada : Reenvio ou lembrete
  Notificada --> Recebida : Correção de destinatário
  Notificada --> Retirada : Conferência no balcão
  Retirada --> [*]
```

Uma encomenda **pendente** está recebida ou notificada. O atraso depende da data de recebimento e do prazo em dias do condomínio. O lembrete depende do último aviso bem-sucedido e do intervalo em horas. Desativar o lembrete mantém a contagem de atrasadas. O histórico de tentativas diferencia sucesso, falha e ausência de confirmação.

## Retirada por outra pessoa

```mermaid
sequenceDiagram
  actor T as Titular
  participant API as API
  actor C as Pessoa autorizada
  actor P as Portaria
  T->>API: Autoriza uma pessoa para uma entrega
  API->>API: Confere titularidade e grava validade de 24 h
  API-->>C: Envia acesso pela conta ou link externo
  C->>API: Consulta autorização vigente
  API-->>C: Código individual e validade
  C->>P: Apresenta código e documento com foto
  P->>API: Confirma autorização, código e conferência
  alt Autorização ativa e entrega pendente
    API->>API: Registra retirada e encerra autorizações
    API-->>P: Retirada confirmada
  else Convite vencido, revogado ou entrega alterada
    API-->>P: Recusa a baixa
  end
```

O destinatário sem código apresenta documento e a equipe informa um motivo. Um terceiro sempre precisa do código individual e do documento. O sistema registra a conferência sem armazenar uma imagem do documento.

## Material acadêmico

Os arquivos C4, MER e diagramas de classes em JPG, PNG, VPD e VPP desta pasta documentam as versões do TCC. Consulte o [índice do acervo](../README.md) para comparar a proposta inicial com o modelo acima.
