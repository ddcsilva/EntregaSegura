/** Aceita também o CNPJ com letras. Um valor fora do padrão é exibido como veio. */
export function formatarCnpj(cnpj: string | null): string {
  return (cnpj ?? '').replace(/^(\w{2})(\w{3})(\w{3})(\w{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

export function formatarTelefone(telefone: string | null): string {
  return (telefone ?? '').replace(/^(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
}

export function formatarCep(cep: string | null): string {
  return (cep ?? '').replace(/^(\d{5})(\d{3})$/, '$1-$2');
}

/** De aaaa-mm-dd para dd/mm/aaaa. */
export function formatarData(data: string): string {
  return data.split('-').reverse().join('/');
}
