import { MatPaginatorIntl } from '@angular/material/paginator';

export function criarPaginadorEmPortugues(): MatPaginatorIntl {
  const textos = new MatPaginatorIntl();

  textos.itemsPerPageLabel = 'Itens por página:';
  textos.nextPageLabel = 'Próxima página';
  textos.previousPageLabel = 'Página anterior';
  textos.firstPageLabel = 'Primeira página';
  textos.lastPageLabel = 'Última página';

  textos.getRangeLabel = (pagina, itensPorPagina, total) => {
    if (total === 0) return '0 de 0';

    const inicio = pagina * itensPorPagina;
    return `${inicio + 1} - ${Math.min(inicio + itensPorPagina, total)} de ${total}`;
  };

  return textos;
}
