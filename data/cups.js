// Reserve grade. NSW Cup sides are NRL clubs' reserves (affiliates from Wikipedia's 2026 NRL reserves affiliations).
// Queensland Cup 2027 clubs from the QRL 2027 draw (8 Dec 2026). Four are the main affiliate of a Queensland NRL club and field
// its reserves; the other ten have their own squads, mostly generated. Clubs with parent take their players from that NRL club.
export const NSWC = {
  id: 'NSWC', name: 'NSW Cup', short: 'NSW Cup', gender: 'M', fk: 'M', level: 0, kind: 'reserve', tier: 2, season: 2027,
  clubs: [
{ id: 'CAN-R', name: "Canberra Raiders", short: "Raiders", parent: 'CAN', ground: '', rep: 12, players: '' },
{ id: 'CBY-R', name: "Canterbury-Bankstown Bulldogs", short: "Bulldogs", parent: 'CBY', ground: '', rep: 12, players: '' },
{ id: 'CRO-R', name: "Newtown Jets", short: "Jets", parent: 'CRO', ground: '', rep: 12, players: '' },
{ id: 'MAN-R', name: "Manly Sea Eagles", short: "Sea Eagles", parent: 'MAN', ground: '', rep: 12, players: '' },
{ id: 'MEL-R', name: "Melbourne Storm", short: "Storm", parent: 'MEL', ground: '', rep: 12, players: '' },
{ id: 'NEW-R', name: "Newcastle Knights", short: "Knights", parent: 'NEW', ground: '', rep: 12, players: '' },
{ id: 'NZW-R', name: "NZ Warriors", short: "Warriors", parent: 'NZW', ground: '', rep: 12, players: '' },
{ id: 'PAR-R', name: "Parramatta Eels", short: "Eels", parent: 'PAR', ground: '', rep: 12, players: '' },
{ id: 'PEN-R', name: "Penrith Panthers", short: "Panthers", parent: 'PEN', ground: '', rep: 12, players: '' },
{ id: 'SOU-R', name: "South Sydney Rabbitohs", short: "Rabbitohs", parent: 'SOU', ground: '', rep: 12, players: '' },
{ id: 'STI-R', name: "St George Illawarra Dragons", short: "Dragons", parent: 'STI', ground: '', rep: 12, players: '' },
{ id: 'SYD-R', name: "Sydney Roosters", short: "Roosters", parent: 'SYD', ground: '', rep: 12, players: '' },
{ id: 'WST-R', name: "Western Suburbs Magpies", short: "Magpies", parent: 'WST', ground: '', rep: 12, players: '' },
{ id: 'PTH-R', name: "North Sydney Bears", short: "Bears", parent: 'PTH', ground: '', rep: 12, players: '' },
  ],
};
export const QCUP = {
  id: 'QCUP', name: 'Queensland Cup', short: 'Q Cup', gender: 'M', fk: 'QC', level: -3.2, kind: 'cup', tier: 2, season: 2027,
  clubs: [
{ id: 'QC-SL', name: "Souths Logan Magpies", short: "Magpies", parent: 'BRI', region: 'QLD', colours: ['#111111', '#ffffff'], ground: "Davies Park", rep: 11, players: '' },
{ id: 'QC-RED', name: "Redcliffe Dolphins", short: "Redcliffe", parent: 'DOL', region: 'QLD', colours: ['#c8102e', '#ffffff'], ground: "Kayo Stadium", rep: 12, players: '' },
{ id: 'QC-TWE', name: "Tweed Seagulls", short: "Tweed", parent: 'GLD', region: 'QLD', colours: ['#0057b8', '#e4002b'], ground: "Piggabeen Sports Complex", rep: 10, players: '' },
{ id: 'QC-TSV', name: "Townsville Blackhawks", short: "Blackhawks", parent: 'NQL', region: 'QLD', colours: ['#111111', '#c8102e'], ground: "Jack Manski Oval", rep: 11, players: '' },
{ id: 'QC-CQ', name: "Central Queensland Capras", short: "Capras", region: 'QLD', colours: ['#003a70', '#ffd100'], ground: "Browne Park", rep: 10, players: `

` },
{ id: 'QC-WM', name: "Wynnum Manly Seagulls", short: "Seagulls", region: 'QLD', colours: ['#003a70', '#ffffff'], ground: "BMD Kougari Oval", rep: 11, players: `

` },
{ id: 'QC-NP', name: "Northern Pride", short: "Pride", region: 'QLD', colours: ['#1d428a', '#f2c230'], ground: "Barlow Park", rep: 10, players: `
Kieran Rush|SR|24|AUS|9|10||2028|177|86
Ellis Gillam|SR|26|ENG|9|9||2028
` },
{ id: 'QC-SC', name: "Sunshine Coast Falcons", short: "Falcons", region: 'QLD', colours: ['#002b5c', '#f2c230'], ground: "Sunshine Coast Stadium", rep: 10, players: `

` },
{ id: 'QC-BT', name: "Brisbane Tigers", short: "Tigers", region: 'QLD', colours: ['#f78f1e', '#111111'], ground: "Totally Workwear Park", rep: 10, players: `
Daejarn Asi|FE|26|NZL|11|11||2028|186|97
` },
{ id: 'QC-PNG', name: "PNG Hunters", short: "Hunters", region: 'PNG', colours: ['#c8102e', '#f2c230'], ground: "Santos National Football Stadium", rep: 10, players: `
Gairo Voro|FE/WG|23|PNG|11|13|PACE|2028|184|87
Alex Max|CE|25|PNG|9|9||2028|178|95
Epel Kapinias|SR|29|PNG|9|9||2028|186|106
Robert Mathias|CE|23|PNG|9|9||2028|184|107
` },
{ id: 'QC-IPS', name: "Ipswich Jets", short: "Jets", region: 'QLD', colours: ['#f78f1e', '#1d3d8f'], ground: "North Ipswich Reserve", rep: 10, players: `

` },
{ id: 'QC-MAC', name: "Mackay Cutters", short: "Cutters", region: 'QLD', colours: ['#b21f2d', '#ffffff'], ground: "BB Print Stadium", rep: 10, players: `

` },
{ id: 'QC-NOR', name: "Norths Devils", short: "Devils", region: 'QLD', colours: ['#c8102e', '#111111'], ground: "Bishop Park", rep: 10, players: `

` },
{ id: 'QC-WC', name: "Western Clydesdales", short: "Clydesdales", region: 'QLD', colours: ['#003a70', '#f2c230'], ground: "Clive Berghofer Stadium", rep: 9, players: `

` },
  ],
};
