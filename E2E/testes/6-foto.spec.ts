import { fileURLToPath } from 'node:url';
import { LOGINS, SENHA_DE_DEMONSTRACAO } from '../apoio/dados';
import type { Perfil } from '../apoio/permissoes';
import { expect, test } from '../apoio/teste';

const FOTO = fileURLToPath(new URL('../apoio/foto.png', import.meta.url));

for (const perfil of Object.keys(LOGINS) as Perfil[]) {
  test(`${perfil} troca a própria foto`, async ({ tela }) => {
    await tela.entrarNoSistema(LOGINS[perfil], SENHA_DE_DEMONSTRACAO);
    const arquivo = tela.page.locator('input[type=file]');
    const foto = tela.botao('Trocar foto').locator('img');

    await arquivo.setInputFiles({ name: 'falsa.png', mimeType: 'image/png', buffer: Buffer.from('<html>não sou uma imagem</html>') });
    await tela.deveAvisar('Envie uma imagem no formato JPEG, PNG ou WebP.');

    await arquivo.setInputFiles(FOTO);
    await tela.deveAvisar('Foto atualizada com sucesso!');

    await tela.ir('/entregas');
    await expect(foto).toHaveAttribute('src', /Resources\/Imagens\/\w+\.png$/);
    await expect(foto).toHaveJSProperty('naturalWidth', 64);
    if (perfil === 'sindico') await tela.fotografar('15-foto-trocada');
  });
}
