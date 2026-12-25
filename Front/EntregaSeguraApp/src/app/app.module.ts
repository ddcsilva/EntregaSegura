import { registerLocaleData } from '@angular/common';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import ptBr from '@angular/common/locales/pt';
import { LOCALE_ID, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { DateAdapter, MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AlterarSenhaComponent } from './components/alterar-senha/alterar-senha.component';
import { CondominiosComponent } from './components/condominios/condominios.component';
import { DetalhesCondominioComponent } from './components/condominios/detalhes-condominio/detalhes-condominio.component';
import { DetalhesEntregaComponent } from './components/entregas/detalhes-entrega/detalhes-entrega.component';
import { EntregasComponent } from './components/entregas/entregas.component';
import { DetalhesFuncionarioComponent } from './components/funcionarios/detalhes-funcionario/detalhes-funcionario.component';
import { FuncionariosComponent } from './components/funcionarios/funcionarios.component';
import { LoginComponent } from './components/login/login.component';
import { MainComponent } from './components/main/main.component';
import { DetalhesMoradorComponent } from './components/moradores/detalhes-morador/detalhes-morador.component';
import { MoradoresComponent } from './components/moradores/moradores.component';
import { DetalhesTransportadoraComponent } from './components/transportadoras/detalhes-transportadora/detalhes-transportadora.component';
import { TransportadorasComponent } from './components/transportadoras/transportadoras.component';
import { DetalhesUnidadeComponent } from './components/unidades/detalhes-unidade/detalhes-unidade.component';
import { UnidadesComponent } from './components/unidades/unidades.component';
import { CarregamentoInterceptor } from './helpers/interceptors/carregamento.interceptor';
import { TokenInterceptor } from './helpers/interceptors/token.interceptor';
import { AvisoComponent } from './shared/components/aviso/aviso.component';
import { CamposPessoaComponent } from './shared/components/campos-pessoa/campos-pessoa.component';
import { ConfirmacaoDialogComponent } from './shared/components/confirmacao-dialog/confirmacao-dialog.component';
import { MolduraFormularioComponent } from './shared/components/moldura-formulario/moldura-formulario.component';
import { TituloComponent } from './shared/components/titulo/titulo.component';
import { DataBrasileiraAdapter } from './shared/config/data-brasileira.adapter';
import { obterPaginatorIntlPortugues } from './shared/config/obter-paginator-intl-portugues';
import { FormatarCnpjPipe } from './shared/helpers/formatar-cnpj.pipe';
import { FormatarTelefonePipe } from './shared/helpers/formatar-telefone.pipe';

registerLocaleData(ptBr);

@NgModule({ declarations: [
        AppComponent,
        LoginComponent,
        MainComponent,
        AlterarSenhaComponent,
        CondominiosComponent,
        DetalhesCondominioComponent,
        UnidadesComponent,
        DetalhesUnidadeComponent,
        MoradoresComponent,
        DetalhesMoradorComponent,
        FuncionariosComponent,
        DetalhesFuncionarioComponent,
        TransportadorasComponent,
        DetalhesTransportadoraComponent,
        EntregasComponent,
        DetalhesEntregaComponent,
        TituloComponent,
        MolduraFormularioComponent,
        CamposPessoaComponent,
        ConfirmacaoDialogComponent,
        AvisoComponent,
        FormatarTelefonePipe,
        FormatarCnpjPipe
    ],
    bootstrap: [AppComponent], imports: [BrowserModule,
        AppRoutingModule,
        BrowserAnimationsModule,
        FormsModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatCardModule,
        MatDatepickerModule,
        MatDialogModule,
        MatDividerModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatNativeDateModule,
        MatPaginatorModule,
        MatProgressBarModule,
        MatProgressSpinnerModule,
        MatSelectModule,
        MatSidenavModule,
        MatSnackBarModule,
        MatSortModule,
        MatTableModule,
        MatToolbarModule,
        MatTooltipModule,
        NgxMaskDirective], providers: [
        provideNgxMask(),
        { provide: LOCALE_ID, useValue: 'pt-BR' },
        { provide: DateAdapter, useClass: DataBrasileiraAdapter },
        { provide: MatPaginatorIntl, useFactory: obterPaginatorIntlPortugues },
        { provide: HTTP_INTERCEPTORS, useClass: CarregamentoInterceptor, multi: true },
        { provide: HTTP_INTERCEPTORS, useClass: TokenInterceptor, multi: true },
        provideHttpClient(withXhr(), withInterceptorsFromDi())
    ] })
export class AppModule { }
