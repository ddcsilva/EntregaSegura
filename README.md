# EntregaSegura

![.NET 10](https://img.shields.io/badge/.NET%2010-57606A?style=flat)
![EF Core 10](https://img.shields.io/badge/EF%20Core%2010-57606A?style=flat)
![Angular 22](https://img.shields.io/badge/Angular%2022-57606A?style=flat)
![TypeScript 6](https://img.shields.io/badge/TypeScript%206-57606A?style=flat)
![SQL Server 2022](https://img.shields.io/badge/SQL%20Server%202022-57606A?style=flat)
![Docker Compose](https://img.shields.io/badge/Docker%20Compose-57606A?style=flat)
[![MIT](https://img.shields.io/badge/MIT-57606A?style=flat)](LICENSE)

EntregaSegura helps residential front desks track packages from check-in to pickup. Staff can find a package on the building map, notify the resident and record who collected it. Residents can authorize someone else to pick up a specific package.

[Watch the 41-second demo](Docs/portfolio/demonstracao.mp4) · [Getting started](#getting-started) · [Try the four roles](#usage) · [Português](README.pt-BR.md)

![Boa Vista building map showing two packages awaiting pickup in unit 1, one of them overdue](Docs/portfolio/mapa.png)

## Features

- **Front desk** — Check the recipient and unit, select a carrier and package type, then work through separate queues for notifications and pickups.
- **Residents** — Show one pickup code at a time or invite a registered resident or an external guest. Each invitation lasts 24 hours and can be revoked.
- **Management** — Compare overdue packages across properties or blocks, open a unit’s history and configure automatic reminders. Manage residents, staff and carriers.

[Four roles in six steps](Docs/portfolio/README.md) · [Mobile screenshots](Docs/portfolio/README.md#no-celular) · [Technical report (PDF)](Docs/Projeto%20Integrado/Projeto%20Integrado%20-%20EntregaSegura.pdf). The interface, video and supporting guides are in Brazilian Portuguese.

## Tech stack

| Component | Technology | Role |
| --- | --- | --- |
| Web client | [Angular 22](https://angular.dev/), TypeScript 6, Angular Material (Material 3) | Interactive map, role-specific dashboards and forms with Signal Forms and ngx-mask |
| API | [ASP.NET Core 10](https://dotnet.microsoft.com/download/dotnet/10.0), JWT Bearer, FluentValidation | Authentication, business rules, reminders and Swagger via Swashbuckle in development |
| Storage | Entity Framework Core 10, [SQL Server 2022](https://www.microsoft.com/sql-server) | Relational mapping, queries and migrations |
| Verification | xUnit, Vitest, Playwright, axe, ESLint, Prettier | Automated tests, accessibility checks, linting and formatting |

## Getting started

Install the [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) (LTS), [Node.js](https://nodejs.org/) with npm (22.22.3+ on 22.x, 24.15+ on 24.x, or 26.x), and Docker or Podman with Compose. Start each terminal at the repository root. Commands below use Bash.

> **Existing database?** Back it up and read the [migration and reconciliation guide](Docs/portfolio/migracao.md) before starting the API. Development applies migrations automatically. The rehearsal covers `20261226010854_AvisosDeRetirada`. For older schemas or missing migration history, keep the original for review and use a separate demo database.

### 1. Database

If you already run SQL Server, skip this step and use its connection string in step 2. Otherwise, create the local file once.

```bash
cp .env.example .env
```

Set `MSSQL_SA_PASSWORD` in `.env` following the example file’s instructions, then start the database.

```bash
docker compose up -d --wait
```

For Podman on Linux, first run `systemctl --user enable --now podman.socket` and replace `docker compose` with `podman compose`.

### 2. API

Configure .NET user secrets once. Replace `SUA_SENHA_DO_ENV` with the value from your local `.env`. On Windows without OpenSSL, use a random secret of at least 32 bytes for `Jwt:Chave`.

```bash
cd Back/src/EntregaSegura.API
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=localhost,1433;Database=EntregaSeguraDB;User Id=sa;Password=SUA_SENHA_DO_ENV;TrustServerCertificate=True"
dotnet user-secrets set "Jwt:Chave" "$(openssl rand -base64 48)"
dotnet dev-certs https --trust
dotnet run
```

Open [Swagger](https://localhost:5001/swagger) to check the API and trust the local development certificate if prompted. In Development, the API creates and seeds the database. It logs simulated emails, including temporary passwords and invitation links. Keep those logs private.

### 3. Web client

In another terminal, run the following commands.

```bash
cd Front/EntregaSeguraApp
npm ci
npm start
```

Open [localhost:4200](http://localhost:4200) and sign in as `sindico@exemplo.com.br` with `Demo@1234`. Open **Meu condomínio** and select block 1 at Boa Vista. The map shows units grouped by floor and packages awaiting pickup.

<details>
<summary>Optional demo with four properties and 45 days of history</summary>

Stop the development API first. To isolate the demo, set `ConnectionStrings__DefaultConnection` in the current terminal to a complete connection string with `Database=EntregaSeguraPortfolio`. This leaves user secrets unchanged. From the repository root, use the same terminal and connection for both commands and subsequent runs.

```bash
dotnet run --project Back/src/EntregaSegura.API -- --ampliar-demo
dotnet run --project Back/src/EntregaSegura.API
```

The first command adds two properties to the original two and exits. It only runs in Development and checks the CNPJ of Residencial Mirante do Parque to avoid duplicate data. The second command starts the API.

</details>

## Usage

All six local demo accounts use `Demo@1234`. Choose **Sair** in the account menu to switch roles. Use separate browser profiles for concurrent sessions.

| Login | Role | Property |
| --- | --- | --- |
| `admin` | Administrator | All |
| `sindico@exemplo.com.br` | Building manager | Boa Vista |
| `porteiro@exemplo.com.br` | Front desk | Boa Vista |
| `morador@exemplo.com.br` | Resident | Boa Vista |
| `sindico2@exemplo.com.br` | Building manager | Jardim das Flores |
| `morador2@exemplo.com.br` | Resident | Jardim das Flores |

### Follow a package across four roles

1. **Administrator** — In **Início**, compare the number and percentage of overdue packages at each property. Open the overdue queue for Boa Vista. Use the arrow keys to explore the 30-day chart.
2. **Building manager** — Find Ana Souza by name or select unit 1 on the first floor of block 1. Open the **Envelope** delivery and select **Voltar** to return to the same unit.
3. **Resident** — On a ticket, choose **Mostrar código**. Only the last code you open stays visible. Choose **Autorizar retirada** for the envelope and invite `morador2@exemplo.com.br`. The guest can find the invitation under **Autorizações**. Completed pickups appear in **Histórico**.
4. **Front desk** — Search for Ana in **Início** across both queues, including residents awaiting notification. With the search cleared on mobile, switch between **Retirar** and **Avisar**. Confirming a pickup changes the development database.

<a id="permissoes"></a>

### Permissions

The API checks the role and property on each operation. Managers and front desk staff operate within their assigned property. New residents and employees receive a temporary password by email and must change it on first login.

| Resource | Administrator | Building manager | Front desk | Resident |
| --- | --- | --- | --- | --- |
| Properties | Manage | View and edit | — | — |
| Units and residents | Manage | Manage | Resident lookup without CPF | — |
| Employees | Manage | Doormen and caretakers | — | — |
| Carriers | Manage | Manage | Manage | — |
| Packages | All except check-in | Manage | Manage | Own packages, pickup authorizations and active invitations |

<details>
<summary>Query the package queue with a staff account</summary>

Use **Login** in the [Postman collection](Utils/README.md) and set the shell variable `TOKEN` to the returned bearer token. The first page contains up to ten pending packages visible to that account.

```bash
curl --fail --silent --show-error -H "Authorization: Bearer $TOKEN" \
  "https://localhost:5001/api/entregas/pagina?status=pendentes&pagina=1&itens=10"
```

- `GET /api/entregas/pagina` applies `status`, `condominio`, `bloco`, `pesquisa`, `ordem`, `pagina` and `itens` on the server. Pages start at 1 and hold at most 50 items. `total` counts matches for the active filter and `totais` compares filters for the same search. The unpaginated endpoint remains available for compatibility.
- `GET /api/entregas/resumo` returns counts by property and block, today’s pickups and daily arrivals for management. The front desk gets no time series and loads five records per queue.
- `GET /api/entregas/tiquetes` returns a compact view of the resident’s own packages and active authorizations.

</details>

## Technical decisions

**Keep the original front desk.** A resident can move before collecting a package. Each delivery stores the receiving property and a snapshot of the address. The original desk keeps the pending item and its history. Correcting the recipient requires someone linked to that same property, invalidates earlier invitations, replaces the code and requires a new notification.

**Authorize one package at a time.** Only the recipient can issue or revoke an invitation. Staff and other residents cannot see the recipient’s PIN. A guest needs their own code and photo ID. A recipient without a code can collect the package after staff check photo ID and record the reason. The system records the check without storing the document number or image.

**Separate overdue status from reminders.** A package can be overdue before the first notification succeeds. The system calculates the delay from the arrival date and schedules the reminder from the last successful notice.

[Architecture and data model](Docs/Diagramas/README.md) · [Web client](Front/EntregaSeguraApp/README.md) · [API and Postman](Utils/README.md)

<details>
<summary>Unit navigation and reminder settings</summary>

In **Condomínios**, choose **Ver mapa** in the gallery or select a property from the list. The property form previews the units by block. When registering a resident, select a door on the map or search for a unit. Managers can open the map directly from **Meu condomínio**. Use the list view, Ctrl+K or the address in **Moradores** to reach the same unit record.

Select the overdue count in **Início** to open **Entregas → Atrasadas**, oldest first. Search or filter by property and open a package to inspect the notification timeline. Staff can also search for “Lembrete enviado”, “Falha no envio” and “Sem confirmação”.

Administrators and managers can change both settings in **Condomínios → Editar → Prazos de retirada**. Changes apply to pending packages too.

- **Atraso em dias** accepts 1–30 days, default 3. Pickup removes the package from the queue.
- **Lembrete em horas** accepts 1–720 hours, default 72. Use 0 to disable. A successful manual resend before the reminder postpones it.

The API checks up to 100 packages at startup and every minute. It reserves one automatic attempt per package and recipient in the database, even across restarts. The reminder keeps the existing code. Packages awaiting the initial notice stay in **Avisar o morador**. Legacy records require a confirmed front desk before notifications can resume.

After a failed or unconfirmed send, check the history and use **Reenviar aviso** if needed. There is no automatic retry. Edits are blocked during sending. If interrupted, the reservation expires after six minutes. The basic demo includes an **Envelope** already due for a reminder.

</details>

<details>
<summary>.NET project structure</summary>

- **EntregaSegura.Domain** holds entities, rules, validators and contracts independently of the other layers.
- **EntregaSegura.Application** depends on the domain and coordinates services, DTOs, mappings and error reporting.
- **EntregaSegura.Infra.Data** provides the EF Core context, table mappings, migrations, repositories and seed data.
- **EntregaSegura.Infra.IoC** registers dependencies.
- **EntregaSegura.API** handles HTTP requests, authentication, errors, email, photo storage and scheduled reminders.

</details>

## Tests

From the repository root, run the server and client checks. The API tests use in-memory SQLite and do not require SQL Server.

```bash
(cd Back && dotnet test EntregaSegura.sln)
(cd Front/EntregaSeguraApp && npm ci && npm run test:ci && npm run lint && npm run build)
```

For end-to-end tests, install Google Chrome and start Docker or Podman.

```bash
node E2E/verificar.mjs
```

The runner starts a disposable SQL Server, the API and a production build of the client on dynamically assigned ports. It exercises all four roles, runs automated WCAG A and AA checks with axe, mocks ViaCEP and checks for external requests. It cleans up the temporary environment on exit and returns a nonzero status on failure. The first run takes longer to install dependencies and pull the SQL Server image.

<details>
<summary>Test options, reports and email simulation</summary>

The runner writes screenshots to `E2E/resultado/prints`, the report to `E2E/resultado/relatorio/index.html` and the API log to `E2E/resultado/api.log`. The development servers can stay running.

| Scenario | Command |
| --- | --- |
| Restore and migrate a backup | `(cd Back && dotnet tool restore) && E2E_MIGRACAO=1 node E2E/verificar.mjs` |
| Delivery tests only | `node E2E/verificar.mjs 5-entregas` |
| Visible browser | `node E2E/verificar.mjs --headed --workers=1` |
| Microsoft Edge | `E2E_NAVEGADOR=msedge node E2E/verificar.mjs` |

In Development, `ModoDeTeste:EmailDesligado=true` discards emails without sending or logging them. `ModoDeTeste:SenhaProvisoria` sets a fixed initial password for new accounts. Users still have to change it. Outside Development the API refuses to start if either test setting is present.

</details>

<details>
<summary>Production configuration</summary>

Set environment variables by replacing `:` with `__`, as in `Jwt__Chave`. Missing required values prevent startup.

| Key | Requirement or default |
| --- | --- |
| `ConnectionStrings:DefaultConnection` | Required SQL Server connection string |
| `Jwt:Chave` | Required secret of at least 32 bytes |
| `Email:Usuario`, `Email:Senha`, `Email:Remetente` | Required SMTP account and sender. Use an app password for Gmail. |
| `Email:Servidor`, `Email:Porta` | `smtp.gmail.com`, `587` |
| `Email:LimiteEmSegundos` | 20 seconds |
| `Cors:Origens:0` | Client origin without trailing slash if hosted separately |
| `Inicializacao:Administrador:Login`, `:Email`, `:Senha` | Required to create the first administrator |
| `Inicializacao:AplicarMigrations` | `false`. Set to `true` to migrate at startup. |
| `Publico:Url` | Client URL for invitation links. Defaults to the first CORS origin. |
| `Jwt:ExpiracaoEmHoras` | 8 hours |
| `LimiteDeAutenticacao:TentativasPorMinuto` | 10 attempts per IP per minute |

Before manual migrations, back up the target database and follow the [reconciliation guide](Docs/portfolio/migracao.md). Start at the repository root.

```bash
cd Back
dotnet tool restore
dotnet ef database update --project src/EntregaSegura.Infra.Data --startup-project src/EntregaSegura.API
```

- Behind a reverse proxy, check forwarded headers and `ASPNETCORE_FORWARDEDHEADERS_ENABLED=true` so users do not share the same IP limit.
- Include `Back/src/EntregaSegura.API/Resources/Imagens` in backups. Profile photos are stored on disk.
- The client expects the API on the same origin. For a separate API, edit `Front/EntregaSeguraApp/src/environments/environment.prod.ts` before `npm run build`.

</details>

## Origin and credits

EntregaSegura began as a 2023 Software Engineering postgraduate capstone at PUC Minas. The [academic archive](Docs/Acervo/README.md) preserves the original report and credits. Danilo Silva’s portfolio revision adds the interactive map, automatic reminders, individual pickup authorizations and end-to-end tests. This academic project is unaffiliated with commercial products of the same name.

[Danilo Silva](https://github.com/ddcsilva) · [Email](mailto:danilo.silva@msn.com) · [Contributors](https://github.com/ddcsilva/entrega-segura/graphs/contributors) · [Documentation](Docs/README.md) · [MIT License](LICENSE)
