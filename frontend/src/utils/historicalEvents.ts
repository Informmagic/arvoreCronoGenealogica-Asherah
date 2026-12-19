export interface HistoricalEvent {
  year: number
  date: string
  shortLabel: string
  title: string
  region: 'Brasil' | 'Mundo'
}

export const HISTORICAL_EVENTS: readonly HistoricalEvent[] = [
  { year: 1850, date: '1850-09-04', shortLabel: '1850', title: 'Lei Eusébio de Queirós (fim do tráfico transatlântico)', region: 'Brasil' },
  { year: 1871, date: '1871-09-28', shortLabel: '1871', title: 'Lei do Ventre Livre', region: 'Brasil' },
  { year: 1888, date: '1888-05-13', shortLabel: '1888', title: 'Abolição da Escravatura (Lei Áurea)', region: 'Brasil' },
  { year: 1889, date: '1889-11-15', shortLabel: '1889', title: 'Proclamação da República do Brasil', region: 'Brasil' },
  { year: 1914, date: '1914-07-28', shortLabel: '1914', title: 'Início da 1ª Guerra Mundial', region: 'Mundo' },
  { year: 1918, date: '1918-10-01', shortLabel: '1918', title: 'Pandemia da Gripe Espanhola', region: 'Mundo' },
  { year: 1929, date: '1929-10-24', shortLabel: '1929', title: 'Crise de 1929 (Queda da Bolsa)', region: 'Mundo' },
  { year: 1930, date: '1930-11-03', shortLabel: '1930', title: 'Revolução de 1930 / Era Vargas', region: 'Brasil' },
  { year: 1939, date: '1939-09-01', shortLabel: '1939', title: 'Início da 2ª Guerra Mundial', region: 'Mundo' },
  { year: 1945, date: '1945-05-08', shortLabel: '1945', title: 'Fim da 2ª Guerra Mundial', region: 'Mundo' },
  { year: 1950, date: '1950-07-16', shortLabel: '1950', title: 'Copa do Mundo no Brasil (Maracanã)', region: 'Brasil' },
  { year: 1960, date: '1960-04-21', shortLabel: '1960', title: 'Inauguração de Brasília', region: 'Brasil' },
  { year: 1964, date: '1964-04-01', shortLabel: '1964', title: 'Início do Regime Militar no Brasil', region: 'Brasil' },
  { year: 1969, date: '1969-07-20', shortLabel: '1969', title: 'Chegada do Homem à Lua (Apollo 11)', region: 'Mundo' },
  { year: 1970, date: '1970-06-21', shortLabel: '1970', title: 'Tricampeonato Mundial do Brasil', region: 'Brasil' },
  { year: 1985, date: '1985-03-15', shortLabel: '1985', title: 'Redemocratização do Brasil', region: 'Brasil' },
  { year: 1988, date: '1988-10-05', shortLabel: '1988', title: 'Constituição Federal de 1988', region: 'Brasil' },
  { year: 1989, date: '1989-11-09', shortLabel: '1989', title: 'Queda do Muro de Berlim', region: 'Mundo' },
  { year: 1994, date: '1994-07-01', shortLabel: '1994', title: 'Implantação do Plano Real', region: 'Brasil' },
  { year: 2000, date: '2000-01-01', shortLabel: '2000', title: 'Virada do Milênio', region: 'Mundo' },
  { year: 2020, date: '2020-03-11', shortLabel: '2020', title: 'Pandemia de COVID-19', region: 'Mundo' },
  { year: 2022, date: '2022-09-07', shortLabel: '2022', title: 'Bicentenário da Independência do Brasil', region: 'Brasil' },
]

export function getHistoricalEventsInRange(minYear: number, maxYear: number): HistoricalEvent[] {
  return HISTORICAL_EVENTS.filter(ev => ev.year >= minYear && ev.year <= maxYear)
}
