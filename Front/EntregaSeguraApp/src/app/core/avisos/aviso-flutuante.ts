import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';
import { MatIcon } from '@angular/material/icon';
import { MatIconButton } from '@angular/material/button';

export interface Aviso {
  tipo: 'sucesso' | 'atencao' | 'erro';
  titulo: string;
  mensagens: string[];
}

@Component({
    selector: 'app-aviso',
    templateUrl: './aviso-flutuante.html',
    styleUrl: './aviso-flutuante.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIcon, MatIconButton]
})
export class AvisoFlutuante {
  readonly aviso = inject<Aviso>(MAT_SNACK_BAR_DATA);
  private readonly referencia = inject<MatSnackBarRef<AvisoFlutuante>>(MatSnackBarRef);

  public readonly icone = { sucesso: 'check_circle', atencao: 'warning', erro: 'error' }[this.aviso.tipo];

  public fechar(): void {
    this.referencia.dismiss();
  }
}
