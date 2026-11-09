import type { Team } from './espn'

/**
 * Lista local das 30 franquias. Serve de reserva caso o endpoint /teams da ESPN
 * esteja indisponível ou bloqueado pelo navegador (CORS), para a página nunca ficar vazia.
 */
const base: Array<[abbr: string, city: string, nickname: string, color: string]> = [
  ['ATL', 'Atlanta', 'Hawks', 'c8102e'],
  ['BOS', 'Boston', 'Celtics', '007a33'],
  ['BKN', 'Brooklyn', 'Nets', '5a5a5a'],
  ['CHA', 'Charlotte', 'Hornets', '1d1160'],
  ['CHI', 'Chicago', 'Bulls', 'ce1141'],
  ['CLE', 'Cleveland', 'Cavaliers', '860038'],
  ['DAL', 'Dallas', 'Mavericks', '00538c'],
  ['DEN', 'Denver', 'Nuggets', '0e2240'],
  ['DET', 'Detroit', 'Pistons', 'c8102e'],
  ['GS', 'Golden State', 'Warriors', '1d428a'],
  ['HOU', 'Houston', 'Rockets', 'ce1141'],
  ['IND', 'Indiana', 'Pacers', '002d62'],
  ['LAC', 'LA', 'Clippers', 'c8102e'],
  ['LAL', 'Los Angeles', 'Lakers', '552583'],
  ['MEM', 'Memphis', 'Grizzlies', '5d76a9'],
  ['MIA', 'Miami', 'Heat', '98002e'],
  ['MIL', 'Milwaukee', 'Bucks', '00471b'],
  ['MIN', 'Minnesota', 'Timberwolves', '0c2340'],
  ['NO', 'New Orleans', 'Pelicans', '0c2340'],
  ['NY', 'New York', 'Knicks', '006bb6'],
  ['OKC', 'Oklahoma City', 'Thunder', '007ac1'],
  ['ORL', 'Orlando', 'Magic', '0077c0'],
  ['PHI', 'Philadelphia', '76ers', '006bb6'],
  ['PHX', 'Phoenix', 'Suns', 'e56020'],
  ['POR', 'Portland', 'Trail Blazers', 'e03a3e'],
  ['SAC', 'Sacramento', 'Kings', '5a2d81'],
  ['SA', 'San Antonio', 'Spurs', 'c4ced4'],
  ['TOR', 'Toronto', 'Raptors', 'ce1141'],
  ['UTAH', 'Utah', 'Jazz', '002b5c'],
  ['WSH', 'Washington', 'Wizards', '002b5c'],
]

export const timesReserva: Team[] = base
  .map(([abbr, city, nickname, color]) => ({
    id: abbr,
    abbr,
    city,
    nickname,
    name: `${city} ${nickname}`,
    logo: `https://a.espncdn.com/i/teamlogos/nba/500/${abbr.toLowerCase()}.png`,
    color: `#${color}`,
    altColor: '#111623',
  }))
  .sort((a, b) => a.name.localeCompare(b.name))
