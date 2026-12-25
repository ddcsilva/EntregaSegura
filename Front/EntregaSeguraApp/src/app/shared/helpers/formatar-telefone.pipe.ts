import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'formatarTelefone',
    standalone: false
})
export class FormatarTelefonePipe implements PipeTransform {
  transform(telefone: string | null | undefined): string {
    return (telefone ?? '').replace(/^(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
  }
}
