import { MatDatepickerIntl } from '@angular/material/datepicker';

/** Textos lidos pelos leitores de tela. */
export function criarCalendarioEmPortugues(): MatDatepickerIntl {
  return Object.assign(new MatDatepickerIntl(), {
    calendarLabel: 'Calendário',
    openCalendarLabel: 'Abrir calendário',
    closeCalendarLabel: 'Fechar calendário',
    prevMonthLabel: 'Mês anterior',
    nextMonthLabel: 'Próximo mês',
    prevYearLabel: 'Ano anterior',
    nextYearLabel: 'Próximo ano',
    prevMultiYearLabel: '24 anos anteriores',
    nextMultiYearLabel: 'Próximos 24 anos',
    switchToMonthViewLabel: 'Escolher o dia',
    switchToMultiYearViewLabel: 'Escolher o mês e o ano'
  });
}
