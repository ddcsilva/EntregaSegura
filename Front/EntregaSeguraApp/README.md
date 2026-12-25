# EntregaSegura: cliente

Cliente em Angular 22. A preparação do banco e da API está no [README principal](../../README.md).

| Comando | O que faz |
|---|---|
| `npm ci` | Instala as dependências |
| `npm start` | Sobe em `http://localhost:4200`, usando a API em `https://localhost:5001` |
| `npm run build` | Gera a versão de produção em `dist/entrega-segura-app/browser` |
| `npm test` | Executa os testes e continua observando mudanças |
| `npm run test:ci` | Executa os testes uma vez |
| `npm run lint` | Confere as regras de código e a formatação |
| `npm run format` | Formata o código |

## Estrutura de `src/app`

| Pasta | O que tem |
|---|---|
| `features` | Uma pasta por área do sistema, com rotas, telas, modelo e acesso à API. Cada uma só é baixada quando é aberta |
| `core` | O que existe uma vez só: sessão, layout, avisos, acesso à API e o comportamento comum dos cadastros |
| `shared` | Peças sem regra de negócio: tabela, campos de formulário, validações, datas e textos |

As dependências vão de `features` para `core` e de `core` para `shared`, nunca ao contrário. Uma feature só usa outra pelo `index.ts` dela. O `npm run lint` reprova quem não seguir isso.

## Como criar uma área nova

1. **API:** uma classe que estende `ApiDeCadastro`, com o nome do recurso. Veja `transportadoras-api.ts`.
2. **Lista:** `<app-tabela>` recebe as colunas e a consulta, e cuida de pesquisa, ordenação, páginas, carregamento e falha. `criarOperacoesDaLista()` cuida das confirmações e dos avisos.
3. **Cadastro:** `criarCadastro()` recebe as regras e as conversões, e cuida de carregar, salvar, limpar e avisar sobre alterações não salvas. As regras prontas estão em `shared/validacao/regras.ts`.
4. **Rotas:** `rotasDoCadastro()` monta a lista, a criação e a edição. Depois, inclua a área em `app.routes.ts` e em `itens-do-menu.ts`, com os perfis que podem abri-la.

`features/transportadoras` é o exemplo mais simples.
