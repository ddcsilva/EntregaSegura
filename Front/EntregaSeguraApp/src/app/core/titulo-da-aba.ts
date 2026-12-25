import { inject, Service } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

/** Põe o nome da página antes do nome do sistema, para distinguir as abas do navegador. */
@Service({ autoProvided: false })
export class TituloDaAba extends TitleStrategy {
  private readonly title = inject(Title);

  override updateTitle(estado: RouterStateSnapshot): void {
    const pagina = this.buildTitle(estado);
    this.title.setTitle(pagina ? `${pagina} | EntregaSegura` : 'EntregaSegura');
  }
}
