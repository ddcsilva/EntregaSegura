import { Service } from '@angular/core';
import { NativeDateAdapter } from '@angular/material/core';
import { criarData, deDataIso } from '../helpers/datas';

/** O adaptador nativo lê datas digitadas no formato americano: 10/08 viraria 8 de outubro. */
@Service({ autoProvided: false })
export class DataBrasileiraAdapter extends NativeDateAdapter {
  override parse(valor: unknown): Date | null {
    if (typeof valor !== 'string' || !valor.trim()) return null;

    const partes = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(valor.trim());
    return (partes && criarData(+partes[3], +partes[2], +partes[1])) ?? this.invalid();
  }

  /** Recebe os valores do formulário, que vêm da API como aaaa-mm-dd. */
  override deserialize(valor: unknown): Date | null {
    return (typeof valor === 'string' && deDataIso(valor)) || super.deserialize(valor);
  }
}
