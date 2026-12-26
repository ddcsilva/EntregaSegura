import { Perfil } from '@app/core/sessao/perfil';
import { DadosDaSessao } from '@app/core/sessao/sessao.model';

const { Administrador, Sindico, Funcionario, Morador } = Perfil;

/** Perfis que acessam cada área. Usado pelo menu e pelas rotas, para que nunca divirjam. */
export const PERFIS_POR_AREA = {
  inicio: [Administrador, Sindico, Funcionario, Morador],
  condominios: [Administrador, Sindico],
  unidades: [Administrador, Sindico],
  moradores: [Administrador, Sindico],
  entregas: [Administrador, Sindico, Funcionario, Morador],
  funcionarios: [Administrador, Sindico],
  transportadoras: [Administrador, Sindico, Funcionario]
};

export interface ItemDoMenu {
  rota: string;
  icone: string;
  texto: string;
  grupo: 'operacao' | 'cadastros';
  perfis: Perfil[];
}

const ITENS_DO_MENU: readonly ItemDoMenu[] = [
  { rota: '/inicio', icone: 'dashboard', texto: 'Início', grupo: 'operacao', perfis: PERFIS_POR_AREA.inicio },
  { rota: '/entregas', icone: 'inventory_2', texto: 'Entregas', grupo: 'operacao', perfis: PERFIS_POR_AREA.entregas },
  {
    rota: '/transportadoras',
    icone: 'local_shipping',
    texto: 'Transportadoras',
    grupo: 'operacao',
    perfis: PERFIS_POR_AREA.transportadoras
  },
  {
    rota: '/condominios',
    icone: 'apartment',
    texto: 'Condomínios',
    grupo: 'cadastros',
    perfis: PERFIS_POR_AREA.condominios
  },
  { rota: '/moradores', icone: 'people', texto: 'Moradores', grupo: 'cadastros', perfis: PERFIS_POR_AREA.moradores },
  {
    rota: '/funcionarios',
    icone: 'badge',
    texto: 'Funcionários',
    grupo: 'cadastros',
    perfis: PERFIS_POR_AREA.funcionarios
  }
];

/** Quem ainda precisa trocar a senha provisória não acessa nenhuma área. */
export function itensDoMenuPara(usuario: DadosDaSessao | null): ItemDoMenu[] {
  if (!usuario || usuario.deveTrocarSenha) return [];
  return ITENS_DO_MENU.filter(item => item.perfis.includes(usuario.perfil)).map(item =>
    usuario.perfil === Sindico && item.rota === '/condominios' ? { ...item, texto: 'Meu condomínio' } : item
  );
}
