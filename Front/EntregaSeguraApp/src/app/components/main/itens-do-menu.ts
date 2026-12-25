import { PerfilUsuario } from '@app/models/enums/perfil-usuario.enum';

const { Administrador, Sindico, Funcionario, Morador } = PerfilUsuario;

/** Perfis que acessam cada área. Usado pelo menu e pelas rotas, para que nunca divirjam. */
export const PERFIS_POR_AREA = {
  condominios: [Administrador, Sindico],
  unidades: [Administrador, Sindico],
  moradores: [Administrador, Sindico],
  entregas: [Administrador, Sindico, Funcionario, Morador],
  funcionarios: [Administrador],
  transportadoras: [Administrador, Sindico, Funcionario]
};

export const ITENS_DO_MENU = [
  { rota: '/condominios', icone: 'apartment', texto: 'Condomínios', perfis: PERFIS_POR_AREA.condominios },
  { rota: '/unidades', icone: 'home', texto: 'Unidades', perfis: PERFIS_POR_AREA.unidades },
  { rota: '/moradores', icone: 'people', texto: 'Moradores', perfis: PERFIS_POR_AREA.moradores },
  { rota: '/entregas', icone: 'inventory', texto: 'Entregas', perfis: PERFIS_POR_AREA.entregas },
  { rota: '/funcionarios', icone: 'work', texto: 'Funcionários', perfis: PERFIS_POR_AREA.funcionarios },
  { rota: '/transportadoras', icone: 'local_shipping', texto: 'Transportadoras', perfis: PERFIS_POR_AREA.transportadoras }
];
