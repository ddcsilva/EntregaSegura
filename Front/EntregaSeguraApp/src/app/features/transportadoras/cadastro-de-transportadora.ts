import { Component, inject, input } from '@angular/core';
import { criarCadastro, lerId } from '@app/core/cadastro/cadastro';
import { CampoDeTexto } from '@app/shared/formulario/campo-de-texto';
import { MASCARA_DE_CNPJ, MASCARA_DE_TELEFONE } from '@app/shared/formulario/mascaras';
import { MolduraDeFormulario } from '@app/shared/formulario/moldura-de-formulario';
import { cnpj, email, telefone, textoObrigatorio } from '@app/shared/validacao/regras';
import { TransportadorasApi } from './transportadoras-api';

@Component({
  selector: 'app-cadastro-de-transportadora',
  template: `
    <app-moldura-de-formulario icone="local_shipping" [tela]="cadastro">
      <h2>Informações da Transportadora</h2>

      <div class="campos">
        <app-campo-de-texto rotulo="Nome" icone="business" [campo]="formulario.nome" />
        <app-campo-de-texto
          rotulo="CNPJ"
          icone="business_center"
          maiusculas
          [mascara]="mascaraDeCnpj"
          [campo]="formulario.cnpj"
        />
        <app-campo-de-texto rotulo="E-mail" icone="mail" tipo="email" [campo]="formulario.email" />
        <app-campo-de-texto
          rotulo="Telefone"
          icone="phone"
          [mascara]="mascaraDeTelefone"
          [campo]="formulario.telefone"
        />
      </div>
    </app-moldura-de-formulario>
  `,
  imports: [CampoDeTexto, MolduraDeFormulario]
})
export class CadastroDeTransportadora {
  readonly id = input(null, { transform: lerId });

  readonly cadastro = criarCadastro({
    api: inject(TransportadorasApi),
    id: this.id,
    rotaDaLista: '/transportadoras',
    tituloDeCriacao: 'Nova Transportadora',
    valoresIniciais: { nome: '', cnpj: '', email: '', telefone: '' },
    regras: campos => {
      textoObrigatorio(campos.nome, 100);
      cnpj(campos.cnpj);
      email(campos.email);
      telefone(campos.telefone);
    },
    paraFormulario: transportadora => ({
      nome: transportadora.nome,
      cnpj: transportadora.cnpj ?? '',
      email: transportadora.email ?? '',
      telefone: transportadora.telefone ?? ''
    }),
    // A API guarda como nulo o que não foi informado
    paraApi: valores => ({
      nome: valores.nome,
      cnpj: valores.cnpj || null,
      email: valores.email || null,
      telefone: valores.telefone || null
    }),
    descrever: transportadora => transportadora.nome
  });

  protected readonly formulario = this.cadastro.formulario;
  protected readonly mascaraDeCnpj = MASCARA_DE_CNPJ;
  protected readonly mascaraDeTelefone = MASCARA_DE_TELEFONE;
}
