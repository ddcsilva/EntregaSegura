/** Lê o conteúdo de um JWT, sem conferir a assinatura: quem a confere é a API. */
export function lerToken(token: string): Record<string, unknown> | null {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    // atob devolve um caractere por byte, então os acentos precisam ser decodificados à parte
    const bytes = Uint8Array.from(atob(base64), caractere => caractere.charCodeAt(0));

    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}
