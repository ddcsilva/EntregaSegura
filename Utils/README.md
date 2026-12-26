# Testar a API do EntregaSegura

[Importar a coleção Postman](EntregaSeguraCollection.postman_collection.json) · [Preparar o ambiente](../README.md) · [Entender os fluxos](../Docs/portfolio/README.md)

A coleção reúne 59 exemplos para as 54 operações HTTP da API. As alternativas de autorização, confirmação de retirada e consulta de tíquetes usam as mesmas rotas com parâmetros diferentes.

## Primeira consulta

1. Inicie a API em Development com o certificado local confiável. Importe o JSON no Postman e abra **Variables**. A URL inicial é `https://localhost:5001/api`, sem barra final.
2. Execute **Login** e **Minha conta**. O login substitui o token da coleção. Depois de trocar a senha, atualize `senha` para a próxima sessão. Uma senha provisória permite consultar a conta e trocar a senha.
3. Execute **Fila de entregas**. Copie o ID de um item visível para `entregaId` antes de usar **Detalhar entrega**. Os valores iniciais de ID são exemplos da base básica e variam por perfil e banco.
4. Para alternar de perfil, mude `login` e execute **Login** novamente. Evite variáveis de ambiente homônimas que sobrescrevam o token ou os IDs salvos pela coleção.

| Perfil na demonstração | Pastas de consulta após a sessão | O que observar |
|---|---|---|
| `admin` | 02, 03, 04 | Compare o resumo dos condomínios e abra o mapa pelo ID. |
| `sindico@exemplo.com.br` | 02, 03, 04 | A gestão se limita ao próprio condomínio. |
| `porteiro@exemplo.com.br` | 02, 03 | A busca de destinatários traz nome e unidade, sem CPF, telefone ou e-mail. |
| `morador@exemplo.com.br` | 02, 05 | Consulte as pendências próprias, o histórico e as autorizações. |

A senha inicial dessas contas locais é `Demo@1234`. Use a pasta adequada ao perfil. A execução de todas as pastas na mesma sessão gera recusas de permissão esperadas.

## Cenários de escrita

Use um banco descartável. As pastas 06 a 09 contêm ações independentes. Com `executar` vazio, o script de pré-requisição ignora escritas no Postman com suporte a `pm.execution.skipRequest()`. Para testar uma ação, confira o corpo e os IDs, copie o **nome exato da requisição** para `executar`, envie e limpe a variável. O login e a consulta de um convite por chave independem desse controle.

- **Cadastros** — a criação guarda o novo ID. Confira o resultado antes de prosseguir. Para gerar unidades em lote, use um condomínio vazio. O exemplo de unidade individual ocupa uma posição e impede a geração em lote. Os exemplos de PUT substituem os campos enviados.
- **Portaria** — entre com o porteiro, confira `moradorId` e `transportadoraId`, registre a entrega e anote `entregaId`. O exemplo usa a data de hoje e deixa o primeiro aviso para **Notificar morador**. Corrigir o destinatário troca o código e encerra os convites anteriores.
- **Convite interno** — entre com o destinatário, escolha **Autorizar morador** e use `emailConvidado`. A resposta fornece `autorizacaoId`. O convidado acessa o próprio código nos tíquetes da conta dele.
- **Convite externo** — informe o nome do documento e o e-mail. No desenvolvimento, copie só o trecho após `#` do link exibido pelo serviço de e-mail local para `chaveConvite`. A consulta envia essa chave como uma string JSON, sem autenticação. O convite vale 24 horas e pode ser encerrado antes.
- **Retirada** — volte à conta da equipe. `moradorId` deve ser o ID do titular mesmo na retirada por terceiro. Para o terceiro, informe `autorizacaoId`, o código individual em `codigoRetirada` e confirme a conferência do documento com foto. Para o titular sem código, registre a conferência e o motivo. Escolha uma única modalidade por entrega.
- **Conta** — em **Enviar foto**, selecione um arquivo de até 2 MB. Recuperar a senha altera o acesso da conta após o envio bem-sucedido. Use apenas contas de teste.

Guarde dados sensíveis localmente. Antes de exportar a coleção, limpe tokens, códigos, chaves de convite, senhas particulares, dados de contato e a variável de escrita. Em caso de conflito (409), consulte o registro novamente antes de repetir a operação.

## Conferir a coleção após alterações na API

Com a API em Development e o certificado confiável, execute na raiz do projeto em um terminal Bash.

```bash
arquivo=$(mktemp)
curl --fail --silent --show-error https://localhost:5001/swagger/v1/swagger.json -o "$arquivo" &&
  node Utils/verificar-colecao.mjs "$arquivo"
rm -f "$arquivo"
```

Também é possível salvar o JSON do Swagger pelo navegador e passar o caminho ao script. O verificador usa apenas o Node.js. Ele confere cobertura por método e rota, nomes de parâmetros, variáveis, tipos dos exemplos JSON, campo de arquivo e sintaxe dos scripts. Não envia requisições. Os testes de integração e de navegador exercitam permissões, persistência e regras de negócio.
