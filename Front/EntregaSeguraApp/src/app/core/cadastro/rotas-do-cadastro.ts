import { Type } from '@angular/core';
import { CanMatchFn, Route, Routes } from '@angular/router';
import { Perfil } from '@app/core/sessao/perfil';
import { alteracoesNaoSalvasGuard } from './cadastro';

type TelaDeCadastro = Type<{ cadastro: { alterado: () => boolean } }>;

interface OpcoesDasRotas {
  lista: Type<unknown>;
  tituloDaLista: string;
  cadastro: TelaDeCadastro;
  /** No singular, para "Edição de…". */
  item: string;
  tituloDeCriacao: string;
  /** Quando são menos perfis que os da área. */
  perfisQueCriam?: Perfil[];
  perfisQueAbrem?: Perfil[];
}

/** Um endereço como /moradores/abc não existe, e nenhuma consulta deve ser feita com ele. */
export const idNumericoGuard: CanMatchFn = (_, segmentos) => /^[1-9]\d{0,8}$/.test(segmentos.at(-1)?.path ?? '');

/** Lista, criação e edição, iguais em todas as áreas. */
export function rotasDoCadastro(opcoes: OpcoesDasRotas): Routes {
  const { cadastro, perfisQueCriam, perfisQueAbrem } = opcoes;
  const restricao = (perfis?: Perfil[]): Pick<Route, 'data'> => (perfis ? { data: { perfis } } : {});

  return [
    { path: '', title: opcoes.tituloDaLista, component: opcoes.lista },
    {
      path: 'novo',
      title: opcoes.tituloDeCriacao,
      component: cadastro,
      canDeactivate: [alteracoesNaoSalvasGuard],
      ...restricao(perfisQueCriam)
    },
    {
      path: ':id',
      title: `Edição de ${opcoes.item}`,
      component: cadastro,
      canMatch: [idNumericoGuard],
      canDeactivate: [alteracoesNaoSalvasGuard],
      ...restricao(perfisQueAbrem)
    }
  ];
}
