# EntregaSegura: cliente

Cliente em Angular 14. A preparação do banco e da API está no [README principal](../../README.md).

| Comando | O que faz |
|---|---|
| `npm ci` | Instala as dependências |
| `npm start` | Sobe em `http://localhost:4200`, usando a API em `https://localhost:5001` |
| `npm run build` | Gera a versão de produção em `dist/` |
| `npm test` | Executa os testes e continua observando mudanças |
| `npm run test:ci` | Executa os testes uma vez, em Chrome sem janela |

## Estrutura de `src/app`

* `components`: telas. As listas herdam de `ListaBaseComponent` e os formulários, de `FormularioBaseComponent`.
* `services`: acesso à API. Os cadastros herdam de `CrudService`.
* `helpers`: guards de rota e o interceptor que envia o token.
* `shared`: componentes, validações, pipes e mensagens usados por várias telas.
* `models`: tipos trocados com a API.
