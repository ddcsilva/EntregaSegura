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
    templateUrl: './aviso.component.html',
    styleUrls: ['./aviso.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIcon, MatIconButton]
})
export class AvisoComponent {
  readonly aviso = inject<Aviso>(MAT_SNACK_BAR_DATA);
  private readonly referencia = inject<MatSnackBarRef<AvisoComponent>>(MatSnackBarRef);

  public readonly icone = { sucesso: 'check_circle', atencao: 'warning', erro: 'error' }[this.aviso.tipo];

  public fechar(): void {
    this.referencia.dismiss();
  }
}
