import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'formatarCnpj',
    standalone: false
})
export class FormatarCnpjPipe implements PipeTransform {
  /** Aceita também o CNPJ com letras. Um valor fora do padrão é exibido como veio. */
  transform(cnpj: string | null | undefined): string {
    return (cnpj ?? '').replace(/^(\w{2})(\w{3})(\w{3})(\w{4})(\d{2})$/, '$1.$2.$3/$4-$5');
  }
}
