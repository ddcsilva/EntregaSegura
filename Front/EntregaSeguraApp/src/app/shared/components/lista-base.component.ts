import { Directive, OnInit, ViewChild, inject } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, finalize, switchMap } from 'rxjs';
import { CrudService } from '@app/services/crud.service';
import { normalizarTexto } from '../helpers/texto';
import { DialogosService } from '../services/dialogos.service';
import { MensagensService } from '../services/mensagens.service';

/** Carregamento, pesquisa, ordenação e exclusão, comuns a todas as listas. */
@Directive()
export abstract class ListaBaseComponent<T extends { id: number }> implements OnInit {
  public abstract readonly colunas: string[];
  public readonly dataSource = new MatTableDataSource<T>();
  public filtro = '';

  @ViewChild(MatPaginator, { static: true }) private readonly paginator!: MatPaginator;
  @ViewChild(MatSort, { static: true }) private readonly sort!: MatSort;

  protected abstract readonly service: CrudService<T>;
  protected readonly mensagens = inject(MensagensService);
  protected readonly dialogos = inject(DialogosService);
  protected readonly spinner = inject(NgxSpinnerService);

  ngOnInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.dataSource.sortingDataAccessor = (item, coluna) => {
      const valor = this.obterValor(item, coluna);
      return typeof valor === 'number' ? valor : normalizarTexto(valor);
    };
    this.dataSource.filterPredicate = item => this.corresponde(item, normalizarTexto(this.filtro));

    this.carregar();
  }

  public aplicarFiltro(): void {
    this.dataSource.filter = normalizarTexto(this.filtro);
  }

  public excluir(item: T): void {
    this.executar(
      this.dialogos.confirmarExclusao(this.descrever(item)),
      () => this.service.excluir(item.id),
      'Registro excluído com sucesso!'
    );
  }

  /** Texto que identifica o item na confirmação de exclusão. */
  protected abstract descrever(item: T): string;

  /** Valor usado para ordenar e pesquisar. Sobrescreva quando a coluna não for um campo direto do item. */
  protected obterValor(item: T, coluna: string): string | number {
    return (item as Record<string, any>)[coluna] ?? '';
  }

  protected corresponde(item: T, filtro: string): boolean {
    // Telefones e documentos são guardados sem pontuação, mas exibidos e pesquisados com ela
    const semPontuacao = filtro.replace(/[.\-/() ]/g, '') || filtro;

    return this.colunas
      .map(coluna => normalizarTexto(this.obterValor(item, coluna)))
      .some(valor => valor.includes(filtro) || valor.includes(semPontuacao));
  }

  protected carregar(): void {
    this.spinner.show();
    this.service.obterTodos().pipe(finalize(() => this.spinner.hide())).subscribe({
      next: itens => this.dataSource.data = itens,
      error: erro => this.mensagens.erro(erro)
    });
  }

  /** Executa a operação depois da confirmação e recarrega a lista. */
  protected executar(confirmacao: Observable<void>, operacao: () => Observable<void>, mensagemDeSucesso: string): void {
    const operacaoComSpinner = () => {
      this.spinner.show();
      return operacao().pipe(finalize(() => this.spinner.hide()));
    };

    confirmacao.pipe(switchMap(operacaoComSpinner)).subscribe({
      next: () => {
        this.mensagens.sucesso(mensagemDeSucesso);
        this.carregar();
      },
      error: erro => this.mensagens.erro(erro)
    });
  }
}
