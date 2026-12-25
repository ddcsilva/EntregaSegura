import { abrirTela } from '@testes/abrir-tela';
import { AlterarSenha } from './alterar-senha';

describe('AlterarSenha', () => {
  it('a confirmação acompanha a nova senha, mesmo quando ela muda depois', async () => {
    const tela = await abrirTela('/', [{ path: '', component: AlterarSenha }]);
    await tela.preencher({
      'Senha atual': 'Antiga@1',
      'Nova senha': 'Senha@123',
      'Confirme a nova senha': 'Senha@123'
    });
    expect(tela.texto).not.toContain('As senhas não conferem.');

    await tela.preencher({ 'Nova senha': 'Senha@1234' });
    expect(tela.texto).toContain('As senhas não conferem.');

    await tela.clicar('Salvar');
    tela.api.verify();
  });
});
