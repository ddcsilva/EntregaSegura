import { LOGINS, SENHA_DE_DEMONSTRACAO } from '../apoio/dados';
import { AREAS, ROTAS, type Perfil } from '../apoio/permissoes';
import { expect, test } from '../apoio/teste';

for (const [indice, perfil] of (Object.keys(LOGINS) as Perfil[]).entries()) {
  test(`${perfil}: menu, telas e API respeitam as permissões`, async ({ tela }) => {
    await tela.entrarNoSistema(LOGINS[perfil], SENHA_DE_DEMONSTRACAO);

    await test.step('menu', async () => {
      for (const { menu, perfis } of AREAS) {
        await expect(tela.itemDoMenu(menu==='Condomínios'&&perfil==='sindico'?'Meu condomínio':menu), menu).toHaveCount(menu!=='Unidades'&&perfis.includes(perfil) ? 1 : 0);
      }

      await tela.fotografar(`0${indice + 3}-menu-${perfil}`);
    });

    await test.step('endereço digitado direto no navegador', async () => {
      for (const { caminho, perfis } of AREAS) {
        await tela.ir(caminho);
        const destino = caminho==='/unidades'||caminho==='/condominios'?(perfil==='sindico'?'/condominios/1/mapa':'/condominios'):caminho;
        await tela.deveEstarEm(perfis.includes(perfil) ? destino : '/inicio');
      }
    });

    await test.step('chamadas diretas à API', async () => {
      const obtido: Record<string, string> = {};
      const esperado: Record<string, string> = {};

      for (const { metodo, rota, perfis } of ROTAS) {
        const chamada = `${metodo} ${rota}`;
        obtido[chamada] = await tela.chamarApi(metodo, rota) === 403 ? 'negado' : 'permitido';
        esperado[chamada] = perfis.includes(perfil) ? 'permitido' : 'negado';
      }

      expect(obtido).toEqual(esperado);
    });
  });
}
