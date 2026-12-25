# EntregaSegura :package:

EntregaSegura é um sistema de gerenciamento de entregas para condomínios. Desenvolvido como parte do Trabalho de Conclusão de Curso (TCC) de pós-graduação em Engenharia de Software, o projeto visa aprimorar o controle e a comunicação de entregas entre a portaria, os moradores e a administração dos condomínios.

:warning: *Por favor, note que este projeto é puramente acadêmico e não possui associação com quaisquer produtos comerciais de mesmo nome.*

## :gear: Tecnologias

* API: [.NET 10 (LTS)](https://dotnet.microsoft.com/download/dotnet/10.0)
  * Entity Framework Core: mapeamento objeto-relacional e migrations.
  * JWT Bearer: autenticação por token.
  * FluentValidation: validação das regras de negócio.
  * Swashbuckle: documentação da API (Swagger), disponível em desenvolvimento.

* Cliente: [Angular 22](https://angular.dev/)
  * Angular Material 3: interface.
  * Signal Forms e ngx-mask: formulários e máscaras.
  * Vitest, ESLint e Prettier: testes, regras de código e formatação.

* Banco de dados: [SQL Server 2022](https://www.microsoft.com/sql-server)

## :rocket: Como executar

Você precisa do [SDK do .NET 10](https://dotnet.microsoft.com/download/dotnet/10.0), do [Node.js](https://nodejs.org/) (22.22.3 ou mais recente da linha 22, 24.15 ou mais recente da linha 24, ou 26) com npm e do Docker ou Podman. Se já tiver um SQL Server, pule o passo 1 e use a string de conexão dele no passo 2.

### 1. Banco de dados

```bash
cp .env.example .env      # depois, defina a senha dentro do arquivo
docker compose up -d --wait
```

Com Podman, ative o socket uma vez (`systemctl --user enable --now podman.socket`) e use `podman compose` no lugar de `docker compose`.

### 2. API

Os segredos ficam fora do repositório, no `user-secrets` do .NET. Este passo só é necessário uma vez:

```bash
cd Back/src/EntregaSegura.API

dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=localhost,1433;Database=EntregaSeguraDB;User Id=sa;Password=SUA_SENHA_DO_ENV;TrustServerCertificate=True"
dotnet user-secrets set "Jwt:Chave" "$(openssl rand -base64 48)"
dotnet dev-certs https --trust
```

No Windows sem `openssl`, use qualquer texto aleatório com 32 caracteres ou mais em `Jwt:Chave`.

```bash
dotnet run
```

A API sobe em `https://localhost:5001`, com o Swagger em `/swagger`. Em desenvolvimento, ela cria o banco, aplica as migrations e cadastra os dados de demonstração. Os e-mails **não são enviados**: aparecem no log do terminal, inclusive com as senhas provisórias.

> Bancos criados por versões anteriores não são compatíveis. Apague o `EntregaSeguraDB` antigo ou use outro nome.

### 3. Cliente

```bash
cd Front/EntregaSeguraApp
npm ci
npm start
```

Acesse `http://localhost:4200`. Se o navegador não confiar no certificado de desenvolvimento, abra `https://localhost:5001/swagger` uma vez e aceite-o.

### Usuários de demonstração

A senha de todos é `Demo@1234`. Eles só existem em desenvolvimento.

| Usuário | Perfil | Condomínio |
|---|---|---|
| `admin` | Administrador | todos |
| `sindico@exemplo.com.br` | Síndico | Boa Vista |
| `porteiro@exemplo.com.br` | Funcionário | Boa Vista |
| `morador@exemplo.com.br` | Morador | Boa Vista |
| `sindico2@exemplo.com.br` | Síndico | Jardim das Flores |
| `morador2@exemplo.com.br` | Morador | Jardim das Flores |

## :lock: Permissões

Quem decide é a API; o cliente só esconde o que o perfil não pode usar.

| Recurso | Administrador | Síndico (só o seu condomínio) | Funcionário (só o seu condomínio) | Morador |
|---|---|---|---|---|
| Condomínios | tudo | ver e editar | – | – |
| Unidades e moradores | tudo | tudo | lista resumida de moradores, sem CPF | – |
| Funcionários | tudo | porteiros e zeladores do seu condomínio | – | – |
| Transportadoras | tudo | tudo | tudo | – |
| Entregas | tudo, menos criar | tudo | tudo | ver as da sua unidade e detalhes com PIN |

Moradores e funcionários recebem por e-mail uma senha provisória, que precisa ser trocada no primeiro acesso.

## :white_check_mark: Testes

```bash
cd Back && dotnet test                                 # regras de domínio, serviços e API
cd Front/EntregaSeguraApp && npm run test:ci           # cliente
cd Front/EntregaSeguraApp && npm run lint              # regras de código e formatação do cliente
```

Os testes da API usam SQLite em memória, então não precisam do SQL Server.

### Verificação de ponta a ponta

```bash
node E2E/verificar.mjs
```

Sobe um SQL Server descartável, a API e a versão de produção do cliente, percorre o sistema no Chrome com os 4 perfis, confere a acessibilidade das telas (WCAG A e AA, com o axe) e que nenhuma busca algo em servidores externos, e apaga tudo no final, mesmo se for interrompida. Leva cerca de um minuto; na primeira vez, alguns, porque instala as dependências e baixa a imagem do SQL Server. Precisa do Google Chrome e do Docker ou Podman em execução; as portas são escolhidas na hora, então o ambiente de desenvolvimento pode continuar aberto.

O resultado fica em `E2E/resultado`: os prints em `prints`, o relatório em `relatorio/index.html` e o log da API em `api.log`. O comando termina com erro se algo falhar.

| Para | Use |
|---|---|
| Rodar só uma parte | `node E2E/verificar.mjs 5-entregas` |
| Ver o navegador trabalhando | `node E2E/verificar.mjs --headed --workers=1` |
| Usar o Edge | variável de ambiente `E2E_NAVEGADOR=msedge` |

O ViaCEP é simulado, para o resultado não depender de um serviço externo. Os e-mails e a senha provisória usam o modo de teste da API:

| Chave | Efeito |
|---|---|
| `ModoDeTeste:EmailDesligado` | `true` descarta os e-mails, sem enviá-los nem escrevê-los no log |
| `ModoDeTeste:SenhaProvisoria` | Todo novo usuário recebe esta senha, no lugar de uma aleatória. A troca no primeiro acesso continua obrigatória |

O modo de teste só funciona em Development. Em qualquer outro ambiente, a API **não inicia** se uma dessas chaves estiver definida.

## :globe_with_meridians: Produção

Defina a configuração por variáveis de ambiente, trocando `:` por `__` (ex.: `Jwt__Chave`). A API não inicia se faltar um valor obrigatório.

| Chave | Obrigatória | Descrição |
|---|---|---|
| `ConnectionStrings:DefaultConnection` | sim | Conexão com o SQL Server |
| `Jwt:Chave` | sim | Segredo dos tokens, com 32 bytes ou mais |
| `Email:Usuario`, `Email:Senha`, `Email:Remetente` | sim | Conta de envio. No Gmail, use uma senha de app |
| `Email:Servidor`, `Email:Porta` | não | Padrão: `smtp.gmail.com` e `587` |
| `Email:LimiteEmSegundos` | não | Espera máxima pelo servidor de e-mail. Padrão: `20` |
| `Cors:Origens:0` | se o site estiver em outro endereço | Endereço do cliente, sem barra no final |
| `Inicializacao:Administrador:Login`, `:Email`, `:Senha` | na primeira execução | Cria o primeiro administrador |
| `Inicializacao:AplicarMigrations` | não | `true` aplica as migrations ao iniciar. Padrão: `false` |
| `Jwt:ExpiracaoEmHoras` | não | Padrão: `8` |
| `LimiteDeAutenticacao:TentativasPorMinuto` | não | Tentativas de login por IP. Padrão: `10` |

* Para aplicar as migrations manualmente, em `Back`: `dotnet tool restore` e `dotnet ef database update --project src/EntregaSegura.Infra.Data --startup-project src/EntregaSegura.API`.
* Atrás de um proxy reverso, defina `ASPNETCORE_FORWARDEDHEADERS_ENABLED=true`. Sem isso, o limite de tentativas de login vale para todos os usuários juntos.
* As fotos ficam em `Resources/Imagens`, na pasta da API. Inclua essa pasta no backup.
* O cliente chama a API no mesmo endereço do site. Se ela estiver em outro, informe-o em `src/environments/environment.prod.ts` antes de `npm run build`.

## :clipboard: Funcionalidades

* Gerenciamento de condomínios, unidades, moradores, funcionários e transportadoras
* Registro, notificação e retirada de entregas, com histórico
* Notificação por e-mail aos moradores

## :file_folder: Estrutura do projeto .NET

* **EntregaSegura.Domain**: entidades com suas regras, validações e contratos. Não depende das outras camadas.
* **EntregaSegura.Application**: serviços, DTOs, mapeamentos e notificação de erros. Depende só do domínio.
* **EntregaSegura.Infra.Data**: contexto do Entity Framework, configurações das tabelas, migrations, repositórios e dados iniciais.
* **EntregaSegura.Infra.IoC**: registro das dependências.
* **EntregaSegura.API**: controllers, autenticação, tratamento de erros, envio de e-mail e armazenamento de fotos.

A coleção do Postman está em `Utils`. Execute primeiro a requisição **Login**: ela guarda o token usado pelas demais.

## :bust_in_silhouette: Desenvolvedores

* Danilo Silva - [GitHub](https://github.com/ddcsilva) - [Email](danilo.silva@msn.com)

## :balance_scale: Licença

Este projeto é disponibilizado sob a licença MIT License. Essa licença permite o uso, a cópia, a modificação e a distribuição do código-fonte para fins não comerciais, desde que a atribuição seja feita ao autor original.
