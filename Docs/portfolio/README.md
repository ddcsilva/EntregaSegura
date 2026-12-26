# Da chegada à retirada

[Ver o vídeo de 41 segundos](demonstracao.mp4) · [Preparar a demonstração](../../README.md) · [Arquitetura](../Diagramas/README.md) · [Conferência de bases antigas](migracao.md)

O EntregaSegura nasceu como TCC de Engenharia de Software. Este roteiro acompanha uma encomenda entre a portaria, a unidade e a pessoa que pode retirá-la. Os dados das capturas são fictícios. As contagens mudam com os prazos e a movimentação da base.

## Quatro perfis em seis passos

Use uma base de desenvolvimento com a carga ampliada. A senha inicial das contas abaixo é `Demo@1234`. Para manter as sessões simultâneas, abra perfis de navegador separados. Reservar uma base descartável para os testes de escrita permite repetir o roteiro sem alterar a demonstração.

### 1. Administrador · encontrar a fila com maior atraso

Entre com **admin** e compare os condomínios pela quantidade e pela porcentagem de atrasos. Selecione a contagem do Boa Vista para consultar a fila. Em **Condomínios**, alterne entre **Galeria** e **Lista** e abra o mapa. Na edição, confira a [prévia da estrutura e os prazos de retirada](estrutura.png).

![Início do administrador com quatro condomínios e gráfico de recebimentos](inicio.png)

### 2. Síndico · localizar a encomenda pela unidade

Entre com **sindico@exemplo.com.br**. O [Início do síndico](sindico.png) compara os blocos do próprio condomínio. Abra o bloco 1 do Boa Vista. O relógio marca atraso e a caixa indica espera dentro do prazo. Uma entrega atrasada também conta como pendente.

Use as setas e Enter para abrir a unidade 1 do primeiro andar. Confira as encomendas de Ana Souza, os moradores e as retiradas anteriores. Alterne entre **Encomendas** e **Cadastros**. Abra uma entrega e use **Voltar** para retomar a ficha.

![Mapa do Boa Vista com a ficha da unidade 1 aberta](mapa.png)

### 3. Funcionário · conferir o destino antes de registrar

Entre com **porteiro@exemplo.com.br**. No [Início da portaria](portaria.png), pesquise Ana Souza para filtrar as duas filas. Abra **Nova entrega** e selecione o destinatário. Confira o bloco, o andar e a unidade. Selecione uma [transportadora](transportadoras.png), escolha **Caixa**, digite um detalhe e troque para **Sacola**. O detalhe é preservado. Cancele para manter a base como está ou registre a chegada em uma base descartável.

![Formulário com o endereço de Ana, a transportadora e a embalagem selecionada](entrega.png)

### 4. Gestão · conferir uma mudança de endereço

Em **Moradores**, pesquise Ana e abra a [ficha lateral](ficha.png) pelo nome. O link **Ver unidade no mapa** abre a porta certa. No cadastro, escolha o bloco e a unidade diretamente na grade. Trocar o bloco limpa a seleção anterior.

Para testar uma mudança entre condomínios, use **admin** em uma base descartável. Transfira Ana para o Jardim das Flores. A encomenda anterior permanece no Boa Vista e o cadastro aparece no novo endereço.

![Seleção visual de bloco, andar e porta no cadastro de morador](cadastro.png)

### 5. Morador · autorizar uma pessoa

Entre com **morador@exemplo.com.br** e escolha **Autorizar retirada** no tíquete do Envelope. Informe **morador2@exemplo.com.br**. Na conta convidada, abra **Autorizações** para consultar o código individual. Para alguém sem conta, marque **Pessoa sem conta no sistema** e informe o nome do documento e o e-mail. No desenvolvimento, o link aparece no terminal da API.

### 6. Portaria · concluir e conferir o histórico

Volte à conta do porteiro e abra a entrega no Boa Vista. Selecione a pessoa autorizada, confira o documento com foto e informe o código dela. Para testar a revogação, revogue o convite na conta de Ana antes de confirmar a retirada. A equipe precisará de uma autorização vigente para concluir a operação com o terceiro. Depois da baixa, confira a linha do tempo, o histórico da unidade e os totais no mapa.

## No celular

O mapa preserva a navegação por bloco. O morador mostra um código de cada vez e acessa o perfil para trocar a foto, o tema ou a senha.

<p>
  <img src="celular.png" alt="Mapa por bloco no celular" width="31%">
  <img src="morador.png" alt="Tíquetes e ações do morador, com os códigos ocultos" width="31%">
  <img src="perfil.png" alt="Preferências e dados da conta do morador" width="31%">
</p>

## Decisões de implementação

- **Endereço**. A entrega registra a portaria e uma cópia do endereço no recebimento. A ficha consulta o identificador histórico da unidade dentro desse condomínio. Alterar o número da porta preserva o texto antigo. Corrigir o destinatário exige vínculo com a mesma portaria, troca o código, cancela as autorizações e pede novo aviso.
- **Retirada**. A API resolve o morador pela conta autenticada. Compartilhar uma unidade não dá acesso aos códigos alheios. Para terceiros, a conferência do documento é visual. O registro contém o operador, o horário, quem retirou e a confirmação da conferência. O destinatário sem código também precisa de documento e motivo. Não há campo de foto ou número do documento.
- **Convite**. A autorização dura 24 horas por encomenda. O link externo usa um segredo no fragmento da URL. O cliente envia esse segredo no corpo da consulta. O servidor confere vigência, revogação e retirada. Falha no envio permite reenviar a mesma autorização. O envio do convite não muda o prazo do lembrete da encomenda.
- **Concorrência**. A versão da entrega muda quando uma autorização é criada ou encerrada. A baixa também verifica a situação e a reserva de envio. Uma operação concorrente com versão antiga deve atualizar os dados antes de tentar novamente.
- **Escala**. A API retorna resumos e as portas de um único bloco. A grade cria as posições vazias pelas dimensões cadastradas. A ficha traz os telefones e o histórico em páginas de cinco retiradas. A lista oferece ordenação por andar e páginas de cinco andares. Digite `1-3` para localizar a unidade 3 do primeiro andar no bloco aberto.

## Como reproduzir a validação

Na raiz, execute os comandos com Chrome, SQL Server via Podman ou Docker, Node.js e SDK do .NET instalados.

```bash
(cd Back && dotnet tool restore && dotnet test EntregaSegura.sln)
(cd Front/EntregaSeguraApp && npm ci && npm run lint && npm run test:ci && npm run build)
E2E_MIGRACAO=1 node E2E/verificar.mjs
```

O ambiente temporário usa envio simulado. A suíte cobre os quatro perfis, duas baixas simultâneas, revogação com o diálogo aberto, 8.000 posições, navegação por teclado e verificações automatizadas de acessibilidade com axe. O teste visual do convite usa resposta fictícia. Os testes de integração da API verificam a chave gerada, a expiração e o encerramento do acesso. Para testar chamadas isoladas, siga o [guia do Postman](../../Utils/README.md).
