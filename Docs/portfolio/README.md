# Da chegada à retirada

O EntregaSegura nasceu como TCC de Engenharia de Software. A demonstração acompanha uma encomenda entre o balcão, a unidade e a pessoa que pode retirá-la. Os dados e contatos das capturas são fictícios.

[Voltar à instalação](../../README.md) · [Conferência de bases antigas](migracao.md)

## Roteiro de demonstração

Use a carga ampliada em desenvolvimento. Abra perfis diferentes em contextos separados de navegador, pois abas comuns compartilham a sessão. A senha das contas iniciais está no [guia do projeto](../../README.md).

1. Entre com **admin**. No Início, selecione o número de atrasadas do Boa Vista. A lista abre com os filtros correspondentes. Retorne e selecione o nome do condomínio.
2. No mapa, veja as pendências do bloco 1. O relógio indica atraso e a caixa indica uma espera dentro do prazo. Uma encomenda atrasada também entra no total de pendências. Use as setas e Enter para abrir a unidade 1 do primeiro andar. Confira a ficha de Ana Souza. Alterne entre Encomendas e Cadastros para ver a diferença entre ocupação e fila.
3. Em uma base descartável, edite o cadastro de Ana como administrador. Mude sua unidade para o Jardim das Flores. Abra novamente a ficha antiga. A encomenda permanece no Boa Vista e o cadastro aparece no novo endereço.
4. Entre com **morador@exemplo.com.br**, abra o Envelope e escolha **Autorizar retirada**. Use **morador2@exemplo.com.br**. Na conta convidada, veja o código individual em Autorizações recebidas. Para convidados externos, informe o nome como consta no documento e o e-mail. Em desenvolvimento, o link temporário aparece no terminal da API.
5. Entre com **porteiro@exemplo.com.br** e abra a entrega no Boa Vista. Selecione a pessoa autorizada, confira o documento com foto e informe o código dela. Para demonstrar a revogação, cancele a autorização na conta de Ana antes de confirmar no balcão. Gere outra para concluir a retirada.
6. Reabra o mapa e confira o histórico e as contagens. Com **sindico@exemplo.com.br**, mostre o resumo por bloco e as filas de atendimento do condomínio. A autorização usada deixa de dar acesso à entrega.

![Início do administrador com os quatro condomínios](inicio.png)

## Decisões de implementação

- **Endereço**. A entrega registra a portaria e uma cópia do endereço no recebimento. A ficha consulta o identificador histórico da unidade dentro desse condomínio. Alterar o número da porta preserva o texto antigo. Corrigir o destinatário exige vínculo com a mesma portaria, troca o código, cancela as autorizações e pede novo aviso.
- **Retirada**. A API resolve o morador pela conta autenticada. Compartilhar uma unidade não dá acesso aos códigos alheios. Para terceiros, a conferência do documento é visual. O registro contém o operador, o horário, quem retirou e a confirmação da conferência. O destinatário sem código também precisa de documento e motivo. Não há campo de foto ou número do documento.
- **Convite**. A autorização dura 24 horas por encomenda. O link externo usa um segredo no fragmento da URL. O cliente envia esse segredo no corpo da consulta. O servidor confere vigência, revogação e retirada. Falha no envio permite reenviar a mesma autorização. O envio do convite não muda o prazo do lembrete da encomenda.
- **Concorrência**. A versão da entrega muda quando uma autorização é criada ou encerrada. A baixa também verifica a situação e a reserva de envio. Uma operação concorrente com versão antiga deve atualizar os dados antes de tentar novamente.
- **Escala**. A API retorna resumos e as portas de um único bloco. A grade cria as posições vazias pelas dimensões cadastradas. Telefones e as cinco últimas retiradas aparecem só na consulta da ficha. A lista oferece ordenação por andar e páginas de cinco andares. Digite `1-3` para localizar a unidade 3 do primeiro andar no bloco aberto.

![Mapa do Boa Vista com a ficha aberta](mapa.png)

<img src="celular.png" alt="Mapa no celular, com uma linha por andar no Boa Vista" width="390">

## Como reproduzir a validação

Na raiz, execute `E2E_MIGRACAO=1 node E2E/verificar.mjs` com Chrome, SQL Server via Podman ou Docker e a ferramenta dotnet-ef disponível. O ambiente temporário usa envio simulado. Os testes verificam as quatro permissões, duas baixas simultâneas, revogação com o diálogo aberto, 8.000 posições, navegação por teclado e regras automatizadas do axe nos temas claro e escuro. O teste visual do convite usa resposta fictícia. Os testes de integração da API validam o segredo real gerado em memória, sua expiração e o uso único.
