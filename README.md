# EntregaSegura :package:

![.NET 10](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet&logoColor=white)
![EF Core 10](https://img.shields.io/badge/EF%20Core-10-653692)
![Angular 22](https://img.shields.io/badge/Angular-22-C3002F?logo=angular&logoColor=white)
![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![SQL Server 2022](https://img.shields.io/badge/SQL%20Server-2022-A72723)
![Docker Compose](https://img.shields.io/badge/Docker-Compose-0864C7?logo=docker&logoColor=white)
[![Licença MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-248047)](LICENSE)

O EntregaSegura acompanha cada encomenda desde o recebimento na portaria até a retirada. O mapa mostra onde estão as pendências, o morador recebe o aviso e a equipe registra quem levou a caixa. Mesmo quando o destinatário muda de endereço, a encomenda continua na portaria que a recebeu.

O projeto começou como TCC de pós-graduação em Engenharia de Software. A versão atual mantém o fluxo original e acrescenta o mapa interativo, lembretes automáticos e autorizações individuais de retirada.

[Projeto Integrado em PDF](Docs/Projeto%20Integrado/Projeto%20Integrado%20-%20EntregaSegura.pdf) · [Demonstração em vídeo](Docs/portfolio/demonstracao.mp4) · [Quatro perfis em seis passos](Docs/portfolio/README.md) · [Documentação e TCC](Docs/README.md) · [API e Postman](Utils/README.md)

![Mapa dos blocos e ficha de uma unidade no EntregaSegura](Docs/portfolio/mapa.png)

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

> **Base existente**. Antes de iniciar a API sobre uma base com dados, faça uma cópia e consulte o [guia de migração e conferência](Docs/portfolio/migracao.md). O ensaio cobre a versão `20261226010854_AvisosDeRetirada`. Se o esquema for anterior ou não tiver histórico de migrations, use outro banco para a demonstração e preserve o original para análise.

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

### Demonstração ampliada

Para manter a demonstração separada dos dados anteriores, use `Database=EntregaSeguraPortfolio` na conexão do ambiente de desenvolvimento. É possível definir a variável `ConnectionStrings__DefaultConnection` apenas na sessão do terminal, com a conexão completa. A configuração local de segredos permanece intacta. Use a mesma conexão na carga e nas próximas inicializações da API.

Para visualizar filas cheias e o histórico de 45 dias, execute na raiz do projeto com o banco de desenvolvimento ativo.

```bash
dotnet run --project Back/src/EntregaSegura.API -- --ampliar-demo
```

O comando usa os dois condomínios de demonstração, adiciona mais dois e encerra. Inicie a API com `dotnet run --project Back/src/EntregaSegura.API` no mesmo terminal. A carga é opcional e funciona apenas em Development. Uma nova execução reconhece o Residencial Mirante do Parque pelo CNPJ e evita repetir a carga.

### Roteiro para explorar os quatro perfis

1. Como **administrador**, compare os condomínios no Início. Alterne entre a quantidade de atrasos e o percentual sobre as pendências de cada local. Clique no total de atrasadas para abrir a fila correspondente. No gráfico de 30 dias, use as setas do teclado para consultar cada data.
2. Como **síndico**, abra o mapa do Boa Vista. Busque Ana Souza pelo nome ou filtre o bloco 1 pela unidade 1 e pelo 1º andar. Dentro da ficha, abra uma entrega e use **Voltar** para retornar ao mesmo ponto.
3. Como **morador**, use **Mostrar código** em um tíquete e depois em outro. Apenas o último fica visível. **Autorizar retirada** já abre o formulário da encomenda escolhida. Encontre os convites ativos na aba **Autorizações** e as retiradas concluídas em **Histórico**.
4. Como **funcionário**, pesquise o destinatário no Início. A busca percorre as duas filas, inclusive quem ainda não recebeu aviso. No celular, sem pesquisa, alterne entre **Retirar** e **Avisar**. A confirmação registra uma retirada de verdade no banco de desenvolvimento.

Para sair de um perfil, abra o menu da conta e escolha **Sair**. Use perfis de navegador separados para manter sessões simultâneas.

### Consultas da tela inicial e das listas

A gestão consulta `GET /api/entregas/resumo`, com contagens por condomínio e bloco, retiradas de hoje e recebimentos diários. Na portaria, a API omite a série histórica e a tela pede cinco registros por fila. O morador usa `GET /api/entregas/tiquetes`, com dados reduzidos das encomendas próprias ou autorizadas.

A listagem usa `GET /api/entregas/pagina`. Os parâmetros `status`, `condominio`, `bloco`, `pesquisa`, `ordem`, `pagina` e `itens` são aplicados no servidor. A primeira página é 1 e o limite é de 50 registros por chamada. O campo `total` considera o filtro escolhido. O campo `totais` permite comparar os demais filtros na mesma pesquisa. A consulta original sem paginação continua disponível para compatibilidade.

### Atrasos e lembretes de retirada

No **Início**, clique na contagem de atrasadas para abrir **Entregas → Atrasadas**. A lista começa pelas mais antigas e aceita pesquisa e filtro por condomínio. Abra uma entrega para consultar os avisos na linha do tempo. A pesquisa também encontra “Lembrete enviado”, “Falha no envio” e “Sem confirmação” para a equipe da portaria.

Em **Condomínios → Editar → Prazos de retirada**, o administrador ou o síndico pode configurar dois prazos independentes, inclusive para encomendas pendentes.

- **Atraso em dias** aceita de 1 a 30 dias desde a data do recebimento. O padrão é 3. Uma retirada sai da fila.
- **Lembrete em horas** aceita de 1 a 720 horas desde o último aviso enviado com sucesso. O padrão é 72. Use 0 para desativar. Um reenvio manual antes do lembrete adia a previsão.

Com a API em execução, uma rotina verifica até 100 encomendas na inicialização e a cada minuto. Ela reserva no banco uma única tentativa automática por entrega e destinatário, inclusive após reinício. Uma entrega sem aviso inicial continua na fila **Avisar o morador**. O lembrete não altera o código de retirada.

Quando o e-mail falha ou a confirmação do envio se perde, confira o histórico e use **Reenviar aviso** se necessário. A rotina não repete a tentativa automaticamente. Durante o envio, a entrega fica protegida de alterações simultâneas. Em caso de interrupção, essa reserva de edição expira em seis minutos.

Em desenvolvimento, os envios são simulados e registrados no log da API. Na demonstração básica, a encomenda “Envelope” já está no prazo de lembrete. Antes de iniciar uma versão nova sobre uma base anterior, siga o [procedimento de conferência](Docs/portfolio/migracao.md). Pendências antigas precisam de portaria confirmada para receber avisos.

### Mapa e autorizações

Em **Condomínios**, escolha **Ver mapa** na galeria ou selecione o condomínio na lista. O formulário de condomínio mostra a distribuição das unidades por bloco. No cadastro do morador, selecione a porta no mapa ou pesquise a unidade. Para o síndico, **Meu condomínio** abre diretamente o mapa. As unidades ficam no bloco, com uma alternativa em lista e um atalho pela busca Ctrl+K. O endereço em **Moradores** leva à mesma ficha.

Somente o destinatário pode autorizar ou revogar uma retirada. A autorização vale por 24 horas. O terceiro apresenta o próprio código e documento com foto. Para o titular sem código, a equipe confere o documento e informa o motivo. O PIN do titular fica oculto para a equipe e para outros moradores.

<a id="permissoes"></a>

## :lock: Permissões

A API verifica o perfil e o vínculo com o condomínio em cada operação. O cliente apresenta as ações disponíveis para a conta.

| Recurso | Administrador | Síndico (só o seu condomínio) | Funcionário (só o seu condomínio) | Morador |
|---|---|---|---|---|
| Condomínios | tudo | ver e editar | – | – |
| Unidades e moradores | tudo | tudo | lista resumida de moradores, sem CPF | – |
| Funcionários | tudo | porteiros e zeladores do seu condomínio | – | – |
| Transportadoras | tudo | tudo | tudo | – |
| Entregas | tudo, menos criar | tudo | tudo | ver as próprias, autorizar retirada e acessar convites ativos |

Moradores e funcionários recebem por e-mail uma senha provisória, que precisa ser trocada no primeiro acesso.

## :white_check_mark: Testes

```bash
(cd Back && dotnet test EntregaSegura.sln)
(cd Front/EntregaSeguraApp && npm run test:ci && npm run lint && npm run build)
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
| Incluir o ensaio da migração e restauração | `E2E_MIGRACAO=1 node E2E/verificar.mjs` |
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
| `Publico:Url` | para convites | URL do cliente usada nos links. Por padrão usa a primeira origem do CORS |
| `Jwt:ExpiracaoEmHoras` | não | Padrão: `8` |
| `LimiteDeAutenticacao:TentativasPorMinuto` | não | Tentativas de login por IP. Padrão: `10` |

* Para aplicar as migrations manualmente, em `Back`: `dotnet tool restore` e `dotnet ef database update --project src/EntregaSegura.Infra.Data --startup-project src/EntregaSegura.API`.
* Atrás de um proxy reverso, defina `ASPNETCORE_FORWARDEDHEADERS_ENABLED=true`. Sem isso, o limite de tentativas de login vale para todos os usuários juntos.
* As fotos ficam em `Resources/Imagens`, na pasta da API. Inclua essa pasta no backup.
* O cliente chama a API no mesmo endereço do site. Se ela estiver em outro, informe-o em `src/environments/environment.prod.ts` antes de `npm run build`.

## :clipboard: Funcionalidades

* Início personalizado para administrador, síndico, funcionário e morador.
* Galeria de condomínios, mapa por bloco e ficha de unidade com histórico.
* Fichas de moradores e funcionários, cadastro de transportadoras e perfil com foto.
* Registro com seleção de embalagem e conferência do destinatário, filtros de atraso e linha do tempo dos avisos.
* Lembretes automáticos, autorizações temporárias e registro de quem fez a retirada.

## :file_folder: Estrutura do projeto .NET

* **EntregaSegura.Domain**: entidades com suas regras, validações e contratos. Não depende das outras camadas.
* **EntregaSegura.Application**: serviços, DTOs, mapeamentos e notificação de erros. Depende só do domínio.
* **EntregaSegura.Infra.Data**: contexto do Entity Framework, configurações das tabelas, migrations, repositórios e dados iniciais.
* **EntregaSegura.Infra.IoC**: registro das dependências.
* **EntregaSegura.API**: controllers, autenticação, tratamento de erros, envio de e-mail e armazenamento de fotos.

O [guia do Postman](Utils/README.md) explica como iniciar a sessão, testar cada perfil e validar os exemplos contra o Swagger. Consulte os [diagramas](Docs/Diagramas/README.md) para acompanhar as decisões de acesso e o fluxo de retirada.

## :bust_in_silhouette: Desenvolvedores

* Danilo Silva - [GitHub](https://github.com/ddcsilva) - [E-mail](mailto:danilo.silva@msn.com)

## :balance_scale: Licença

Consulte a [licença MIT](LICENSE) do projeto.
