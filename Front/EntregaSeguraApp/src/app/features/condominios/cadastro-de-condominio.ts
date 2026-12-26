import { Fachada } from './fachada';
import { Component, computed, effect, inject, input } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { switchMap } from 'rxjs';
import { Avisos } from '@app/core/avisos/avisos';
import { criarCadastro, lerId } from '@app/core/cadastro/cadastro';
import { Dialogos } from '@app/shared/confirmacao/dialogos';
import { CampoDeSelecao } from '@app/shared/formulario/campo-de-selecao';
import { CampoDeTexto } from '@app/shared/formulario/campo-de-texto';
import { CampoNumerico } from '@app/shared/formulario/campo-numerico';
import { MASCARA_DE_CEP, MASCARA_DE_CNPJ, MASCARA_DE_TELEFONE } from '@app/shared/formulario/mascaras';
import { MolduraDeFormulario } from '@app/shared/formulario/moldura-de-formulario';
import { cep, cnpj, email, inteiroEntre, obrigatorio, telefone, textoObrigatorio } from '@app/shared/validacao/regras';
import { criarBuscaDeCep } from './busca-de-cep';
import { EnderecoDoCep } from './cep-api';
import { Condominio } from './condominio.model';
import { CondominiosApi } from './condominios-api';
import { descreverEstrutura } from './estrutura';
import { ESTADOS } from './estados';
import { LIMITES_DO_CONDOMINIO } from './limites-do-condominio';

type FormularioDeCondominio = Omit<
  Condominio,
  | 'id'
  | 'diasParaAtraso'
  | 'horasParaLembrete'
  | 'estado'
  | 'numero'
  | 'quantidadeBlocos'
  | 'quantidadeAndares'
  | 'quantidadeUnidades'
> & {
  estado: string | null;
  numero: number | null;
  diasParaAtraso: number | null;
  horasParaLembrete: number | null;
  quantidadeBlocos: number | null;
  quantidadeAndares: number | null;
  quantidadeUnidades: number | null;
};

const CONDOMINIO_VAZIO: FormularioDeCondominio = {
  nome: '',
  cnpj: '',
  email: '',
  telefone: '',
  cep: '',
  logradouro: '',
  numero: null,
  bairro: '',
  cidade: '',
  estado: null,
  diasParaAtraso: 3,
  horasParaLembrete: 72,
  quantidadeBlocos: null,
  quantidadeAndares: null,
  quantidadeUnidades: null
};

@Component({
  selector: 'app-cadastro-de-condominio',
  templateUrl: './cadastro-de-condominio.html',
  styles: `
    .cep {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: start;
      gap: 4px;

      button {
        margin-top: 28px;
      }
    }

    .distribuicao {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
      gap: 26px;
    }
    .medidas {
      display: grid;
      gap: 12px;
    }
    .previa {
      display: grid;
      align-content: center;
      justify-items: center;
      gap: 12px;
      padding: 18px;
      border-radius: 12px;
      background: linear-gradient(var(--es-primary-soft), var(--es-bg-surface-subtle));
      text-align: center;
      font-size: var(--es-texto-md);
    }
    .previa app-fachada {
      width: 100%;
      height: 150px;
    }
    @container (max-width:640px) {
      .distribuicao {
        grid-template-columns: minmax(0, 1fr);
        gap: 16px;
      }
    }
    .estrutura {
      margin-top: 16px;
      color: var(--es-text-muted);
      font-size: var(--es-texto-md);
    }
  `,
  imports: [
    Fachada,
    CampoDeSelecao,
    CampoDeTexto,
    CampoNumerico,
    MatIcon,
    MatIconButton,
    MatTooltip,
    MolduraDeFormulario
  ]
})
export class CadastroDeCondominio {
  readonly id = input(null, { transform: lerId });

  private readonly api = inject(CondominiosApi);
  private readonly avisos = inject(Avisos);
  private readonly dialogos = inject(Dialogos);

  readonly cadastro = criarCadastro({
    api: this.api,
    id: this.id,
    rotaDaLista: '/condominios',
    tituloDeCriacao: 'Novo condomínio',
    valoresIniciais: CONDOMINIO_VAZIO,
    regras: campos => {
      textoObrigatorio(campos.nome, 100);
      obrigatorio(campos.cnpj);
      cnpj(campos.cnpj);
      obrigatorio(campos.email);
      email(campos.email);
      obrigatorio(campos.telefone);
      telefone(campos.telefone);
      obrigatorio(campos.cep);
      cep(campos.cep);
      textoObrigatorio(campos.logradouro, 100);
      inteiroEntre(campos.numero, 1, 9999);
      textoObrigatorio(campos.bairro, 50);
      textoObrigatorio(campos.cidade, 50);
      obrigatorio(campos.estado);
      inteiroEntre(campos.diasParaAtraso, 1, 30);
      inteiroEntre(campos.horasParaLembrete, 0, 720);
      inteiroEntre(campos.quantidadeBlocos, 1, LIMITES_DO_CONDOMINIO.blocos);
      inteiroEntre(campos.quantidadeAndares, 1, LIMITES_DO_CONDOMINIO.andares);
      inteiroEntre(campos.quantidadeUnidades, 1, LIMITES_DO_CONDOMINIO.unidadesPorAndar);
    },
    paraFormulario: ({ id: _, unidadesCadastradas: _total, ...valores }) => valores as FormularioDeCondominio,
    paraApi: valores => valores as Omit<Condominio, 'id'>,
    descrever: condominio => condominio.nome,
    aoSalvar: (condominio, novo) => novo && this.oferecerCriacaoDeUnidades(condominio)
  });

  protected readonly formulario = this.cadastro.formulario;
  protected readonly estados = ESTADOS.map(estado => ({ valor: estado, texto: estado }));
  protected readonly mascaraDeCep = MASCARA_DE_CEP;
  protected readonly mascaraDeCnpj = MASCARA_DE_CNPJ;
  protected readonly mascaraDeTelefone = MASCARA_DE_TELEFONE;
  protected readonly limites = LIMITES_DO_CONDOMINIO;
  protected readonly estrutura = computed(() => {
    const { quantidadeBlocos, quantidadeAndares, quantidadeUnidades } = this.formulario().value();
    return quantidadeBlocos &&
      quantidadeAndares &&
      quantidadeUnidades &&
      !this.formulario.quantidadeBlocos().invalid() &&
      !this.formulario.quantidadeAndares().invalid() &&
      !this.formulario.quantidadeUnidades().invalid()
      ? descreverEstrutura({ quantidadeBlocos, quantidadeAndares, quantidadeUnidades })
      : '';
  });

  private readonly buscaDeCep = criarBuscaDeCep(endereco => this.preencherEndereco(endereco));

  constructor() {
    effect(() => {
      const condominio = this.cadastro.registro();
      if (condominio) this.buscaDeCep.considerarBuscado(condominio.cep);
    });
  }

  protected buscarCep(modo: 'sempre' | 'seMudou'): void {
    const campo = this.formulario.cep();
    if (!campo.value() || campo.invalid()) return;

    if (modo === 'sempre') this.buscaDeCep.buscar(campo.value());
    else this.buscaDeCep.buscarSeMudou(campo.value());
  }

  private preencherEndereco(endereco: EnderecoDoCep): void {
    // CEPs únicos de cidades pequenas vêm sem logradouro e bairro
    this.formulario.logradouro().value.set(endereco.logradouro ?? '');
    this.formulario.bairro().value.set(endereco.bairro ?? '');
    this.formulario.cidade().value.set(endereco.localidade);
    this.formulario.estado().value.set(endereco.uf);
  }

  private oferecerCriacaoDeUnidades(condominio: Condominio): void {
    this.dialogos
      .confirmar({
        titulo: 'Criar as unidades agora?',
        mensagem: `${descreverEstrutura(condominio)} Também é possível cadastrar depois, uma a uma.`,
        acao: 'Criar unidades'
      })
      .pipe(switchMap(() => this.api.criarUnidades(condominio)))
      .subscribe({
        next: () => this.avisos.sucesso('Unidades criadas com sucesso!'),
        error: erro => this.avisos.erro(erro)
      });
  }
}
