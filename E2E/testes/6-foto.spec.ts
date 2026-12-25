import { fileURLToPath } from 'node:url';
import { LOGINS, SENHA_DE_DEMONSTRACAO } from '../apoio/dados';
import type { Perfil } from '../apoio/permissoes';
import { expect, test } from '../apoio/teste';

const FOTO = fileURLToPath(new URL('../apoio/foto.png', import.meta.url));

for (const perfil of Object.keys(LOGINS) as Perfil[]) {
  test(`${perfil} troca e remove a própria foto`, async ({ tela }) => {
    await tela.entrarNoSistema(LOGINS[perfil], SENHA_DE_DEMONSTRACAO);
    await tela.ir('/perfil');
    const arquivo = tela.page.locator('input[type=file]');

    await arquivo.setInputFiles({ name: 'falsa.png', mimeType: 'image/png', buffer: Buffer.from('<html>não sou uma imagem</html>') });
    await tela.deveAvisar('Envie uma imagem no formato JPEG, PNG ou WebP.');

    await arquivo.setInputFiles(FOTO);
    await tela.deveAvisar('Foto atualizada com sucesso!');

    await tela.ir('/entregas');
    const foto = tela.conta.locator('img');
    await expect(foto).toHaveAttribute('src', /Resources\/Imagens\/\w+\.png$/);
    await expect(foto).toHaveJSProperty('naturalWidth', 64);
    if (perfil === 'sindico') await tela.fotografar('15-foto-trocada');

    if (perfil === 'sindico') {
      await tela.ir('/perfil');
      await tela.botao('Remover foto').click();
      await tela.deveAvisar('Foto removida com sucesso!');
      await expect(tela.botao('Remover foto')).toHaveCount(0);
    }
  });
}
