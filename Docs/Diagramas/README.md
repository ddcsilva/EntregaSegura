# Diagramas do EntregaSegura

[Relatório técnico em PDF](../Projeto%20Integrado/Projeto%20Integrado%20-%20EntregaSegura.pdf) · [Documento em Word](../Projeto%20Integrado/Projeto%20Integrado%20-%20EntregaSegura.docx) · [Índice](../README.md) · [Acervo](../Acervo/README.md)

As nove figuras técnicas da edição de 2026 acompanham a revisão de código `69781c9`. Abra as fontes `.drawio` no draw.io e a fonte `.mmd` no Mermaid Chart. Para atualizar uma figura, exporte o PNG de fundo branco e substitua também a imagem correspondente no DOCX antes de gerar o PDF.

| Figura | Assunto | Fonte editável |
|---|---|---|
| 1 | [Casos de uso por participante](casos-de-uso.png) | [draw.io](fontes/casos-de-uso.drawio) |
| 2 | [Classes do domínio de entregas](classes.png) | [draw.io](fontes/classes.drawio) |
| 3 | [Estados de uma encomenda](estados.png) | [draw.io](fontes/estados.drawio) |
| 4 | [Sequência de retirada por terceiro](retirada.png) | [Mermaid](fontes/retirada.mmd) |
| 5 | [C4, contexto do sistema](c4-contexto.png) | [draw.io](fontes/c4-contexto.drawio) |
| 6 | [C4, contêineres](c4-conteineres.png) | [draw.io](fontes/c4-conteineres.drawio) |
| 7 | [C4, componentes da API](c4-componentes.png) | [draw.io](fontes/c4-componentes.drawio) |
| 8 | [MER de cadastros e vínculos](mer-cadastros.png) | [draw.io](fontes/mer-cadastros.drawio) |
| 9 | [MER de entregas e histórico](mer-entregas.png) | [draw.io](fontes/mer-entregas.drawio) |

## Da chegada à retirada

O registro de entrada exige vínculo funcional com a portaria. O síndico também pode registrar entregas. O administrador consulta várias portarias e pode confirmar uma retirada. Consulte a [matriz de permissões](../../README.md#permissoes) para ver as operações por perfil.

![Mudanças de situação desde a entrada até a retirada](estados.png)

As situações Recebida e Notificada compõem o total de pendências. O atraso depende da data de recebimento e do prazo em dias do condomínio. O lembrete considera o último aviso bem-sucedido e o intervalo em horas. Uma falha de envio preserva o volume e fica registrada no histórico.

O destinatário pode retirar sem código mediante documento com foto e registro do motivo. Um terceiro precisa apresentar o código próprio e o documento. A [entidade Entrega](../../Back/src/EntregaSegura.Domain/Entities/Entrega.cs) registra a saída e encerra os convites. A [API de autorizações](../../Back/src/EntregaSegura.API/Controllers/AutorizacoesController.cs) valida quem pode criar, reenviar, revogar e consultar um convite.

## Arquitetura em execução

![Aplicação Angular, API, SQL Server, arquivos e serviços externos](c4-conteineres.png)

O [cliente](../../Front/EntregaSeguraApp/src/app/features/) apresenta a navegação do perfil. Os [controladores](../../Back/src/EntregaSegura.API/Controllers/) verificam a autorização e os [serviços](../../Back/src/EntregaSegura.Application/Services/) coordenam as operações. Há consultas diretas ao contexto nas rotas do mapa e de convites. O agendador executa no mesmo processo da [API](../../Back/src/EntregaSegura.API/Program.cs).

## Como ler o modelo de dados

As duas vistas do MER incluem as onze tabelas de negócio, com uma seleção de atributos. PK é a chave primária e FK é a chave estrangeira. A seta parte da tabela referenciada. As duas ligações entre funcionários e entregas representam entrada e retirada. Consulte o [modelo do EF Core](../../Back/src/EntregaSegura.Infra.Data/Migrations/EntregaSeguraContextModelSnapshot.cs) para os tipos, índices e restrições.

![Entrega e relacionamentos com origem, titular, equipe, transportadora e histórico](mer-entregas.png)

A troca de unidade altera o cadastro atual. A entrega preserva a portaria e o endereço de recebimento. Corrigir o titular exige vínculo com a portaria original, encerra convites, troca o código e pede novo aviso. Para pendências anteriores à implantação desse controle, siga o [guia de conferência](../portfolio/migracao.md).
