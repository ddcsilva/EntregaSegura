import { Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { CondominiosApi } from '@app/features/condominios';
import { EntregasApi, ResumoEntregas } from '@app/features/entregas';
import { deDataIso, paraDataIso } from '@app/shared/datas/datas';
import { EsqueletoLista } from '@app/shared/esqueleto/esqueleto-lista';
import { EstadoVazio } from '@app/shared/estado-vazio/estado-vazio';
import { EstadoDaLista } from '@app/shared/tabela/estado-da-lista';
import { contar } from '@app/shared/texto';
import { Titulo } from '@app/shared/titulo/titulo';

function somar(locais: ResumoEntregas['locais']) {
  const pendentes = locais.reduce((n, x) => n + x.recebidas + x.notificadas, 0);
  const atrasadas = locais.reduce((n, x) => n + x.atrasadas, 0);
  return { pendentes, atrasadas, taxa: pendentes ? atrasadas / pendentes : 0 };
}

@Component({
  selector: 'app-inicio-gestao',
  templateUrl: './inicio-gestao.html',
  styleUrl: './inicio-gestao.scss',
  imports: [MatButton, MatIcon, RouterLink, EsqueletoLista, EstadoVazio, Titulo]
})
export class InicioGestao {
  protected readonly admin = inject(Sessao).possuiPerfil(Perfil.Administrador);
  protected readonly resumo = inject(EntregasApi).resumo();
  protected readonly consulta = inject(CondominiosApi).obterTodos();
  private readonly rota = inject(ActivatedRoute);
  private readonly estado = inject(EstadoDaLista);
  protected readonly percentual = signal(this.rota.snapshot.queryParamMap.get('ordem') === 'taxa');
  protected readonly contar = contar;
  protected readonly locais = computed(() => (this.resumo.hasValue() ? this.resumo.value().locais : []));
  protected readonly totais = computed(() => somar(this.locais()));
  protected readonly semUnidade = computed(
    () => somar(this.locais().filter(x => (this.admin ? !x.condominio : !x.bloco))).pendentes
  );
  protected readonly linhas = computed(() => {
    if (!this.consulta.hasValue()) return [];
    const todos = this.locais();
    const regioes = this.consulta.value().flatMap(c =>
      Array.from({ length: this.admin ? 1 : c.quantidadeBlocos }, (_, i) => {
        const bloco = this.admin ? null : i + 1;
        const dados = somar(todos.filter(x => x.condominio === c.id && (!bloco || x.bloco === bloco)));
        return {
          ...dados,
          id: c.id,
          bloco,
          nome: this.admin ? c.nome : 'Bloco ' + bloco,
          cor: (bloco ?? c.id) % 2 ? 'azul' : 'verde',
          porcentagem: Math.round(100 * dados.taxa)
        };
      })
    );
    const max = Math.max(1, ...regioes.map(r => r.atrasadas));
    const valor = (r: (typeof regioes)[number]) => (this.percentual() ? r.taxa : r.atrasadas / max);
    return regioes
      .sort(
        (a, b) =>
          valor(b) - valor(a) || b.atrasadas - a.atrasadas || a.nome.localeCompare(b.nome, 'pt-BR', { numeric: true })
      )
      .map(r => ({ ...r, largura: 100 * valor(r) }));
  });
  protected readonly dias = computed(() => {
    const valores = this.resumo.hasValue() ? this.resumo.value().recebimentos : [];
    const max = Math.max(1, ...valores.map(v => v.total));
    const hoje = deDataIso(new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date()))!;
    return Array.from({ length: 30 }, (_, i) => {
      const dia = new Date(hoje);
      dia.setDate(dia.getDate() - 29 + i);
      const iso = paraDataIso(dia);
      const n = valores.find(v => v.data === iso)?.total ?? 0;
      return { data: iso.slice(8) + '/' + iso.slice(5, 7), total: n, altura: (n * 100) / max };
    });
  });
  protected readonly volume = computed(() => this.dias().reduce((n, d) => n + d.total, 0));
  protected readonly destaque = signal(29);
  constructor() {
    this.estado.iniciar(this.rota);
  }
  protected ordenar(taxa: boolean) {
    this.percentual.set(taxa);
    this.estado.guardar(this.rota, { ordem: taxa ? 'taxa' : null });
  }
}
