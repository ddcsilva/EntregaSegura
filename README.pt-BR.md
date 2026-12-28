# EntregaSegura

![.NET 10](https://img.shields.io/badge/.NET%2010-57606A?style=flat)
![EF Core 10](https://img.shields.io/badge/EF%20Core%2010-57606A?style=flat)
![Angular 22](https://img.shields.io/badge/Angular%2022-57606A?style=flat)
![TypeScript 6](https://img.shields.io/badge/TypeScript%206-57606A?style=flat)
![SQL Server 2022](https://img.shields.io/badge/SQL%20Server%202022-57606A?style=flat)
![Docker Compose](https://img.shields.io/badge/Docker%20Compose-57606A?style=flat)
[![MIT](https://img.shields.io/badge/MIT-57606A?style=flat)](LICENSE)

O EntregaSegura acompanha cada encomenda desde a chegada à portaria até a retirada. A equipe localiza o volume no mapa do condomínio, avisa o morador e registra quem o retirou. O morador pode autorizar outra pessoa a buscar uma encomenda específica.

[Demonstração de 41 segundos](Docs/portfolio/demonstracao.mp4) · [Como começar](#como-começar) · [Explorar os quatro perfis](#exemplo-de-uso) · [English](README.md)

![Mapa do Boa Vista com duas encomendas pendentes na unidade 1, uma delas atrasada](Docs/portfolio/mapa.png)

## Funcionalidades

- **Portaria** — Confira o destinatário e a unidade, selecione a transportadora e a embalagem e acompanhe as filas de avisos e retiradas.
- **Moradores** — Consulte um código por vez ou autorize um morador cadastrado ou convidado externo. Cada autorização vale por 24 horas e pode ser revogada.
- **Gestão** — Compare atrasos por condomínio ou bloco, consulte o histórico da unidade e configure lembretes automáticos. Gerencie moradores, funcionários e transportadoras.

[Quatro perfis em seis passos](Docs/portfolio/README.md) · [Telas no celular](Docs/portfolio/README.md#no-celular) · [Relatório técnico em PDF](Docs/Projeto%20Integrado/Projeto%20Integrado%20-%20EntregaSegura.pdf)

## Tecnologias

| Componente | Tecnologia | Função |
| --- | --- | --- |
| Cliente web | [Angular 22](https://angular.dev/), TypeScript 6, Angular Material (Material 3) | Mapa interativo, painéis por perfil e formulários com Signal Forms e ngx-mask |
| API | [ASP.NET Core 10](https://dotnet.microsoft.com/download/dotnet/10.0), JWT Bearer, FluentValidation | Autenticação, regras de negócio, lembretes e Swagger via Swashbuckle em desenvolvimento |
| Persistência | Entity Framework Core 10, [SQL Server 2022](https://www.microsoft.com/sql-server) | Mapeamento relacional, consultas e migrações |
| Verificação | xUnit, Vitest, Playwright, axe, ESLint, Prettier | Testes automatizados, verificações de acessibilidade, análise estática e formatação |

## Como começar

Instale o [SDK do .NET 10](https://dotnet.microsoft.com/download/dotnet/10.0) (LTS), o [Node.js](https://nodejs.org/) com npm (22.22.3 ou superior na linha 22, 24.15 ou superior na linha 24 ou 26.x) e Docker ou Podman com Compose. Abra cada terminal na raiz do repositório. Os comandos usam Bash.

> **Já existe uma base com dados?** Faça uma cópia e leia o [guia de migração e conferência](Docs/portfolio/migracao.md) antes de iniciar a API. Em desenvolvimento, as migrações são automáticas. O ensaio cobre `20261226010854_AvisosDeRetirada`. Para esquemas anteriores ou sem histórico de migrações, preserve a base para análise e use outra na demonstração.

### 1. Banco de dados

Se já tiver um SQL Server, pule esta etapa e use a conexão dele no passo 2. Caso contrário, crie o arquivo local uma única vez.

```bash
cp .env.example .env
```

Defina `MSSQL_SA_PASSWORD` no `.env` seguindo as instruções do arquivo de exemplo e inicie o banco.

```bash
docker compose up -d --wait
```

Com Podman no Linux, execute `systemctl --user enable --now podman.socket` uma vez e troque `docker compose` por `podman compose`.

### 2. API

Configure os segredos locais do .NET uma vez. Substitua `SUA_SENHA_DO_ENV` pelo valor do seu `.env`. No Windows sem OpenSSL, use um segredo aleatório de pelo menos 32 bytes em `Jwt:Chave`.

```bash
cd Back/src/EntregaSegura.API
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=localhost,1433;Database=EntregaSeguraDB;User Id=sa;Password=SUA_SENHA_DO_ENV;TrustServerCertificate=True"
dotnet user-secrets set "Jwt:Chave" "$(openssl rand -base64 48)"
dotnet dev-certs https --trust
dotnet run
```

Abra o [Swagger](https://localhost:5001/swagger) para conferir a API e aceitar o certificado local de desenvolvimento se necessário. Em Development, a API cria o banco e carrega os dados de demonstração. Os e-mails são simulados e aparecem no terminal, inclusive senhas provisórias e links de convite. Mantenha esses registros privados.

### 3. Cliente web

Em outro terminal, execute os comandos a seguir.

```bash
cd Front/EntregaSeguraApp
npm ci
npm start
```

Acesse [localhost:4200](http://localhost:4200) com `sindico@exemplo.com.br` e a senha `Demo@1234`. Entre em **Meu condomínio** e abra o bloco 1 do Boa Vista. O mapa mostra as unidades por andar e as encomendas pendentes.

<details>
<summary>Demonstração opcional com quatro condomínios e 45 dias de histórico</summary>

Pare a API de desenvolvimento. Para separar a demonstração, defina `ConnectionStrings__DefaultConnection` no terminal com a conexão completa e `Database=EntregaSeguraPortfolio`. Isso preserva os segredos locais. Na raiz do repositório, use o mesmo terminal e a mesma conexão para os dois comandos e as próximas inicializações.

```bash
dotnet run --project Back/src/EntregaSegura.API -- --ampliar-demo
dotnet run --project Back/src/EntregaSegura.API
```

O primeiro comando adiciona dois condomínios aos dois iniciais e encerra. Funciona apenas em Development e verifica o CNPJ do Residencial Mirante do Parque para evitar duplicação. O segundo inicia a API.

</details>

## Exemplo de uso

As seis contas locais de demonstração usam `Demo@1234`. Escolha **Sair** no menu da conta para trocar de perfil. Use perfis de navegador separados para sessões simultâneas.

| Usuário | Perfil | Condomínio |
| --- | --- | --- |
| `admin` | Administrador | todos |
| `sindico@exemplo.com.br` | Síndico | Boa Vista |
| `porteiro@exemplo.com.br` | Funcionário | Boa Vista |
| `morador@exemplo.com.br` | Morador | Boa Vista |
| `sindico2@exemplo.com.br` | Síndico | Jardim das Flores |
| `morador2@exemplo.com.br` | Morador | Jardim das Flores |

### Acompanhe uma encomenda nos quatro perfis

1. **Administrador** — Em **Início**, compare a quantidade e o percentual de atrasos sobre as pendências de cada condomínio. Abra a fila de atrasadas do Boa Vista. Use as setas para percorrer o gráfico de 30 dias.
2. **Síndico** — Busque Ana Souza pelo nome ou selecione a unidade 1 do 1º andar do bloco 1. Abra a entrega **Envelope** e use **Voltar** para retornar à mesma ficha.
3. **Morador** — No tíquete, selecione **Mostrar código**. Só o último código aberto fica visível. Escolha **Autorizar retirada** no envelope e convide `morador2@exemplo.com.br`. A pessoa convidada encontra o convite em **Autorizações**. As retiradas concluídas aparecem em **Histórico**.
4. **Funcionário** — Pesquise Ana em **Início** nas duas filas, inclusive a de moradores ainda sem aviso. No celular, limpe a pesquisa para alternar entre **Retirar** e **Avisar**. Confirmar a retirada altera o banco de desenvolvimento.

<a id="permissoes"></a>

### Permissões

A API confere o perfil e o vínculo em cada operação. Síndicos e funcionários atuam no próprio condomínio. Novos moradores e funcionários recebem uma senha provisória por e-mail e precisam trocá-la no primeiro acesso.

| Recurso | Administrador | Síndico | Funcionário | Morador |
| --- | --- | --- | --- | --- |
| Condomínios | tudo | ver e editar | – | – |
| Unidades e moradores | tudo | tudo | lista resumida de moradores, sem CPF | – |
| Funcionários | tudo | porteiros e zeladores do seu condomínio | – | – |
| Transportadoras | tudo | tudo | tudo | – |
| Entregas | tudo, menos criar | tudo | tudo | ver as próprias, autorizar retirada e acessar convites ativos |

<details>
<summary>Consultar a fila de entregas com uma conta da equipe</summary>

Execute **Login** na [coleção Postman](Utils/README.md) e defina a variável `TOKEN` no terminal com o token recebido. A primeira página contém até dez encomendas pendentes visíveis para a conta.

```bash
curl --fail --silent --show-error -H "Authorization: Bearer $TOKEN" \
  "https://localhost:5001/api/entregas/pagina?status=pendentes&pagina=1&itens=10"
```

- `GET /api/entregas/pagina` aplica `status`, `condominio`, `bloco`, `pesquisa`, `ordem`, `pagina` e `itens` no servidor. As páginas começam em 1 e aceitam até 50 itens. `total` conta os resultados do filtro selecionado e `totais` compara os filtros na mesma pesquisa. A consulta sem paginação continua disponível para compatibilidade.
- `GET /api/entregas/resumo` traz contagens por condomínio e bloco, retiradas de hoje e recebimentos diários para a gestão. A portaria não recebe a série histórica e carrega cinco registros por fila.
- `GET /api/entregas/tiquetes` traz dados resumidos das encomendas do morador e das autorizações ativas.

</details>

## Decisões técnicas

**Preservar a portaria de origem.** O morador pode mudar de endereço antes da retirada. Cada entrega guarda a portaria e uma cópia do endereço de recebimento. A pendência e o histórico ficam no local original. Corrigir o destinatário exige vínculo com a mesma portaria, cancela os convites anteriores, troca o código e exige novo aviso.

**Autorizar por encomenda.** Só o destinatário pode emitir ou revogar um convite. A equipe e os demais moradores não veem o PIN do titular. O convidado apresenta o próprio código e um documento com foto. Se o titular estiver sem código, a equipe confere o documento e registra o motivo. O sistema registra a conferência sem guardar número ou imagem do documento.

**Separar atraso e lembrete.** Uma encomenda pode estar atrasada mesmo antes do primeiro aviso bem-sucedido. O sistema conta os dias desde o recebimento e calcula a previsão do lembrete a partir do último aviso enviado com sucesso.

[Arquitetura e modelo de dados](Docs/Diagramas/README.md) · [Cliente web](Front/EntregaSeguraApp/README.md) · [API e Postman](Utils/README.md)

<details>
<summary>Navegação pelas unidades e configuração de lembretes</summary>

Em **Condomínios**, escolha **Ver mapa** na galeria ou selecione o condomínio na lista. O cadastro do condomínio mostra a distribuição de unidades por bloco. Ao cadastrar o morador, selecione a porta no mapa ou pesquise a unidade. O síndico abre o mapa em **Meu condomínio**. A lista, o atalho Ctrl+K e o endereço em **Moradores** levam à mesma ficha.

Clique no total de atrasadas em **Início** para abrir **Entregas → Atrasadas**, começando pelas mais antigas. Pesquise ou filtre por condomínio e abra uma entrega para consultar a linha do tempo. A equipe também pode buscar “Lembrete enviado”, “Falha no envio” e “Sem confirmação”.

O administrador e o síndico configuram os dois prazos em **Condomínios → Editar → Prazos de retirada**. As alterações também valem para pendências existentes.

- **Atraso em dias** aceita de 1 a 30 dias. O padrão é 3. A retirada remove a encomenda da fila.
- **Lembrete em horas** aceita de 1 a 720 horas. O padrão é 72. Use 0 para desativar. Um reenvio manual bem-sucedido antes do lembrete adia a previsão.

A API verifica até 100 encomendas na inicialização e a cada minuto. A reserva no banco limita o envio automático a uma tentativa por entrega e destinatário, mesmo após reinício. O lembrete preserva o código. Encomendas sem aviso inicial ficam em **Avisar o morador**. Pendências antigas exigem confirmação da portaria para receber avisos.

Em caso de falha ou falta de confirmação, confira o histórico e use **Reenviar aviso** se necessário. Não há nova tentativa automática. A edição fica bloqueada durante o envio. Em caso de interrupção, a reserva expira após seis minutos. Na demonstração básica, o **Envelope** já está no prazo de lembrete.

</details>

<details>
<summary>Estrutura do projeto .NET</summary>

- **EntregaSegura.Domain** reúne entidades, regras, validações e contratos sem depender das outras camadas.
- **EntregaSegura.Application** depende do domínio e coordena serviços, DTOs, mapeamentos e notificação de erros.
- **EntregaSegura.Infra.Data** contém o contexto do EF Core, mapeamentos de tabelas, migrações, repositórios e dados iniciais.
- **EntregaSegura.Infra.IoC** registra as dependências.
- **EntregaSegura.API** reúne controladores HTTP, autenticação, tratamento de erros, e-mail, armazenamento de fotos e agendamento de lembretes.

</details>

## Testes

Na raiz do repositório, execute as verificações do servidor e do cliente. Os testes da API usam SQLite em memória e dispensam o SQL Server.

```bash
(cd Back && dotnet test EntregaSegura.sln)
(cd Front/EntregaSeguraApp && npm ci && npm run test:ci && npm run lint && npm run build)
```

Para os testes de ponta a ponta, instale o Google Chrome e inicie o Docker ou Podman.

```bash
node E2E/verificar.mjs
```

O roteiro inicia SQL Server descartável, API e cliente compilado para produção em portas dinâmicas. Percorre os quatro perfis, verifica regras automatizadas de acessibilidade WCAG A e AA com axe, simula o ViaCEP e confere se há chamadas externas. Remove o ambiente temporário ao sair e retorna erro se houver falha. A primeira execução demora mais para instalar as dependências e baixar a imagem do SQL Server.

<details>
<summary>Opções de teste, relatórios e simulação de e-mail</summary>

O roteiro salva capturas em `E2E/resultado/prints`, o relatório em `E2E/resultado/relatorio/index.html` e o log da API em `E2E/resultado/api.log`. Os servidores de desenvolvimento podem continuar ativos.

| Cenário | Comando |
| --- | --- |
| Restaurar e migrar uma cópia | `(cd Back && dotnet tool restore) && E2E_MIGRACAO=1 node E2E/verificar.mjs` |
| Apenas entregas | `node E2E/verificar.mjs 5-entregas` |
| Navegador visível | `node E2E/verificar.mjs --headed --workers=1` |
| Microsoft Edge | `E2E_NAVEGADOR=msedge node E2E/verificar.mjs` |

Em Development, `ModoDeTeste:EmailDesligado=true` descarta os e-mails sem enviar nem registrar no log. `ModoDeTeste:SenhaProvisoria` define uma senha inicial fixa para novas contas. A troca no primeiro acesso continua obrigatória. Fora de Development, a API não inicia se qualquer uma dessas chaves estiver definida.

</details>

<details>
<summary>Configuração de produção</summary>

Defina as variáveis de ambiente substituindo `:` por `__`, como em `Jwt__Chave`. A falta de valores obrigatórios impede a inicialização.

| Chave | Obrigatoriedade ou padrão |
| --- | --- |
| `ConnectionStrings:DefaultConnection` | Conexão obrigatória com o SQL Server |
| `Jwt:Chave` | Segredo obrigatório com ao menos 32 bytes |
| `Email:Usuario`, `Email:Senha`, `Email:Remetente` | Conta SMTP e remetente obrigatórios. No Gmail, use uma senha de app. |
| `Email:Servidor`, `Email:Porta` | `smtp.gmail.com`, `587` |
| `Email:LimiteEmSegundos` | 20 segundos |
| `Cors:Origens:0` | Origem do cliente sem barra final quando hospedado em outro endereço |
| `Inicializacao:Administrador:Login`, `:Email`, `:Senha` | Obrigatórios para criar o primeiro administrador |
| `Inicializacao:AplicarMigrations` | `false`. Use `true` para aplicar as migrações ao iniciar. |
| `Publico:Url` | URL do cliente nos convites. Usa a primeira origem do CORS por padrão. |
| `Jwt:ExpiracaoEmHoras` | 8 horas |
| `LimiteDeAutenticacao:TentativasPorMinuto` | 10 tentativas por IP por minuto |

Antes de aplicar migrações manualmente, faça uma cópia do banco de destino e siga o [guia de conferência](Docs/portfolio/migracao.md). Comece na raiz do projeto.

```bash
cd Back
dotnet tool restore
dotnet ef database update --project src/EntregaSegura.Infra.Data --startup-project src/EntregaSegura.API
```

- Atrás de um proxy reverso, confira os cabeçalhos encaminhados e `ASPNETCORE_FORWARDEDHEADERS_ENABLED=true` para evitar que os usuários compartilhem o limite por IP.
- Inclua `Back/src/EntregaSegura.API/Resources/Imagens` nas cópias de segurança. As fotos de perfil ficam em disco.
- O cliente usa a mesma origem do site para chamar a API. Se ela estiver em outro endereço, ajuste `Front/EntregaSeguraApp/src/environments/environment.prod.ts` antes de `npm run build`.

</details>

## Origem e créditos

O EntregaSegura nasceu em 2023 como TCC da pós-graduação em Engenharia de Software da PUC Minas. O [acervo acadêmico](Docs/Acervo/README.md) preserva o relatório e os créditos originais. Na revisão para o portfólio, Danilo Silva acrescentou o mapa interativo, lembretes automáticos, autorizações individuais e testes de ponta a ponta. O projeto acadêmico não tem vínculo com produtos comerciais de mesmo nome.

[Danilo Silva](https://github.com/ddcsilva) · [E-mail](mailto:danilo.silva@msn.com) · [Contribuidores](https://github.com/ddcsilva/entrega-segura/graphs/contributors) · [Documentação](Docs/README.md) · [Licença MIT](LICENSE)
