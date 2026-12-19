// NRL 2027 squads. Club lists from Zero Tackle's NRL 2027 squad tracker (correct as at 4 Dec 2026):
// https://www.zerotackle.com/nrl-2027-every-clubs-current-full-squad-best-19-ins-and-outs-off-contract-players-232407/
// Positions for 1-13 follow the tracker's jersey order. Ages, nations, ratings and positions for bench,
// squad and development players are Claude's estimates. Contract years come from the tracker where shown.
// Players tagged CUP are 2026 NSW Cup / Queensland Cup players from each club's feeder side (NSWRL and QRL team lists);
// their ages and ratings are placeholders (22, rating 9-10). Line format: Name|Pos(/Pos2)|Age|Nation|CA|PA|Tags|ContractEnd   (CA/PA on 1-20; tag DEV = development list)
export const NRL = {
  id: 'NRL', name: 'NRL', gender: 'M', tier: 1, season: 2027,
  clubs: [
{ id: 'BRI', name: 'Brisbane Broncos', short: 'Broncos', region: 'QLD', colours: ['#6a0f2e', '#f6b519'], ground: 'Suncorp Stadium', rep: 19, players: `

Reece Walsh|FB|24|AUS|18|19|PACE,STEP|2028
Deine Mariner|WG/CE|23|AUS|15|17|PACE,OVS|2028
Kotoni Staggs|CE|28|TON|16|16|BIG|2028
Dane Gagai|CE|36|AUS|12|12|LEAD|2028
Josiah Karapani|WG/CE|23|NZL|13|14||2028
Ezra Mam|FE|23|AUS|16|18|STEP,PACE|2028
Jonah Pezet|HB|24|AUS|13|15|KICK,GK|2029
Mitch Barnett|PR|33|AUS|14|14|TACK,LEAD|2029
Billy Walters|HK|27|AUS|14|15||2028
Xavier Willison|PR|24|NZL|14|16|BIG,OVS|2027
Jordan Riki|SR|26|NZL|14|15||2028
Shawn Blore|SR|27|AUS|14|14|TACK|2028
Pat Carrigan|LK|29|AUS|17|17|TACK,ENG,LEAD|2029
Ben Hunt|HB/HK|37|AUS|13|13|KICK|2028
Brendan Piakura|SR|24|AUS|14|15||2028
Aublix Tawha|PR|23|NZL|11|13|BIG|2028
Ben Talty|LK|23|AUS|11|13||2028
Hayze Perham|FB/WG|28|NZL|11|11||2028
Cory Paix|HK|25|AUS|11|12||2028
Phillip Coates|WG|22|PNG|11|14|PACE|2029
Blake Mozer|HK|22|AUS|11|15||2028
Va'a Semu|SR|22|SAM|10|13||2028
Preston Riki|PR|22|NZL|10|13||2028
Tom Duffy|HB|22|AUS|10|13|KICK|2028
Antonio Verhoeven|WG/CE|24|AUS|10|12||2028
Cameron Bukowski|SR|23|AUS|10|12||2028
Wilson De Courcey|CE|22|AUS|10|12||2028
Richard Penisini|CE|20|TON|9|13|DEV|2027
Lachlan West|FB|22|AUS|10|12|CUP|2027
Byron Johnson|FB|22|AUS|10|12|CUP|2027
Troy Leo|WG|22|AUS|10|12|CUP|2027
Maika Poese|WG|22|AUS|10|12|CUP|2027
Lee Turner Rau|CE|22|AUS|10|12|CUP|2027
Mitchell Owen|CE|22|AUS|10|12|CUP|2027
Kane Bradley|CE|22|AUS|10|12|CUP|2027
Kienan Tempest|CE|22|AUS|10|12|CUP|2027` },
{ id: 'CAN', name: 'Canberra Raiders', short: 'Raiders', region: 'ACT', colours: ['#78be20', '#00205b'], ground: 'GIO Stadium', rep: 15, players: `

Kaeo Weekes|FB|23|AUS|14|16|PACE|2028
Savelio Tamale|WG|21|SAM|12|15|PACE|2028
Matthew Timoko|CE|26|NZL|15|16|BIG|2028
Simi Sasagi|CE/SR|25|SAM|13|14|OFFL|2028
Xavier Savage|WG|23|AUS|14|15|PACE|2028
Ethan Strange|FE|23|AUS|15|17|PACE|2028
Ethan Sanders|HB|22|AUS|13|16|KICK|2028
Joseph Tapine|PR|32|NZL|15|15|BIG,ENG,LEAD|2028
Owen Pattie|HK|22|AUS|12|15||2028
Ata Mariota|PR|30|SAM|12|12||2028
Hudson Young|SR|28|AUS|16|16|TACK,OVS|2027
Noah Martin|SR|21|AUS|12|15||2028
Matty Nicholson|SR|23|ENG|13|15|TACK|2028
Malachi Smith|PR|22|AUS|10|13||2028
Zac Hosking|SR|27|AUS|13|13|ENG|2028
Joe Roddy|SR|22|AUS|11|14||2030
Myles Martin|LK|21|AUS|11|14||2028
Coby Black|HB|21|AUS|11|15|KICK|2028
Daine Laurie|FB|28|AUS|12|12||2028
Sione Finau|PR|22|TON|10|12||2028
Seb Kris|CE|27|NZL|13|13|TACK|2027
Jaiyden Hunt|SR|24|AUS|11|13||2028
Lipoi Hopoi|PR|24|TON|11|12||2028
Jed Stuart|CE|22|AUS|10|13||2029
Mark Tuialii|CE|21|SAM|10|13||2028
Josiah Pahulu|SR|24|AUS|11|13||2027
Chevy Stewart|FB|21|AUS|11|15|STEP|2028
Mitchell Brophy|HB|19|AUS|8|12|DEV|2027
Sebastian Kris|CE|22|AUS|10|12|CUP|2028
Michael Asomua|WG|22|AUS|10|12|CUP|2027
Ethan Alaia|FE|22|AUS|10|12|CUP|2027
Jesse Milin|PR|22|AUS|10|12|CUP|2027
Shaun Packer|HK|22|AUS|10|12|CUP|2027
Vena Patuki-Case|PR|22|AUS|10|12|CUP|2027
Jayze Tuigamala|SR|22|AUS|10|12|CUP|2027
Roman Tuaimau|SR|22|AUS|10|12|CUP|2027` },
{ id: 'CBY', name: 'Canterbury-Bankstown Bulldogs', short: 'Bulldogs', region: 'NSW', colours: ['#005bac', '#ffffff'], ground: 'Accor Stadium', rep: 16, players: `

Connor Tracey|FB|29|AUS|14|14||2028
Jacob Kiraz|WG|26|AUS|15|16|PACE|2028
Matt Burton|CE/FE|27|AUS|15|15|KICK,GK|2028
Enari Tuala|CE|28|SAM|13|13||2028
Jethro Rinakama|WG|23|FIJ|13|15|PACE|2029
Stephen Crichton|FE/CE|27|SAM|17|18|TACK,GK,LEAD|2028
Lachlan Galvin|HB|21|AUS|15|18|KICK,STEP|2028
Max King|PR|31|AUS|14|14|BIG,ENG|2028
Bailey Hayward|HK|24|AUS|12|14||2028
Leo Thompson|PR|26|NZL|14|15|BIG|2028
Viliame Kikau|SR|32|FIJ|15|15|BIG,OFFL|2028
Jacob Preston|SR|25|AUS|15|16|TACK,ENG|2031
Jaeman Salmon|LK|27|AUS|13|14||2028
Freddy Lussick|HK|21|AUS|10|13||2028
Harry Hayes|LK|24|AUS|12|13||2028
Sitili Tupouniua|SR|29|TON|13|13|TACK|2028
Alekolasimi Jones|PR|24|TON|12|14|BIG|2029
Jeral Skelton|WG|29|AUS|12|12|BIG|2027
Mitchell Woods|HB|23|AUS|11|13|KICK|2028
Jack Underhill|SR|23|AUS|11|13||2028
Sosaia Alatini|CE|22|TON|10|13||2028
Jaxson Allen|CE|22|AUS|10|12||2028
Gordon Chan Kum Tong|PR|24|AUS|10|12||2028
Logan Spinks|PR|22|AUS|10|12||2028
Connor Votano|HB|21|AUS|10|13|KICK|2028
Jesse McLean|WG|23|AUS|10|12||2028
Alex Conti|CE|19|AUS|8|12|DEV|2028
Kaawyn Patterson|WG|19|AUS|8|12|DEV|2028
Jed Reardon|SR|19|AUS|8|12|DEV|2028
Kade Dykes|FB|22|AUS|10|12|CUP|2027
Chelden Hayward|WG|22|AUS|10|12|CUP|2027
Nick O'Meley|WG|22|AUS|10|12|CUP|2027
Joseph Teaupa|FE|22|AUS|10|12|CUP|2027
Lyncoln Cliffe|LK|22|AUS|10|12|CUP|2027
Chase Paterson|SR|22|AUS|10|12|CUP|2027
Broden Konz|FB|21|AUS|9|12|CUP|2027` },
{ id: 'CRO', name: 'Cronulla-Sutherland Sharks', short: 'Sharks', region: 'NSW', colours: ['#00a9d8', '#000000'], ground: 'Ocean Protect Stadium', rep: 15, players: `

William Kennedy|FB|30|AUS|15|15|KICK|2028
Ronaldo Mulitalo|WG|27|NZL|15|15|AIR,PACE|2028
Michael Gabrael|CE|22|AUS|11|14||2029
KL Iro|CE|26|NZL|14|14|PACE|2028
Sam Stonestreet|WG|23|AUS|12|14|PACE|2029
Braydon Trindall|FE|28|AUS|14|14|KICK|2028
Nicho Hynes|HB|30|AUS|16|16|KICK,GK,PACE|2028
Addin Fonua-Blake|PR|31|TON|17|17|BIG,OFFL,ENG|2028
Blayke Brailey|HK|27|AUS|15|16|ENG,TACK|2028
Owen Trout|PR|25|ENG|13|14|BIG|2028
Briton Nikora|SR|29|NZL|15|15|TACK|2028
Teig Wilton|SR|27|AUS|14|14|ENG|2028
Jesse Colquhoun|LK|26|AUS|12|13||2030
Hohepa Puru|HK|25|NZL|11|13||2028
Oregon Kaufusi|PR|29|TON|13|13|BIG|2028
Billy Burns|SR|24|AUS|11|13||2028
Thomas Hazelton|PR|26|AUS|12|13||2028
Riley Jones|CE|22|AUS|10|12||2028
Liam Ison|CE|22|AUS|10|12||2028
Felix Fa'atili|WG|21|SAM|10|13||2028
Leo Jaques|HB|20|AUS|9|13|KICK|2029
Thomas Dellow|SR|22|AUS|10|12||2028
Riley Pollard|PR|21|AUS|9|12||2028
Harrison Hassett|HB|22|AUS|10|12||2028
Blake Hosking|CE|21|AUS|9|12||2028
Brad Fearnley|PR|22|AUS|9|12||2028
Tuku Hau Tapuha|SR|22|NZL|10|12||2028
Kristian Dixon|WG|22|AUS|10|12|CUP|2027
Taj Ford|FE|22|AUS|10|12|CUP|2027
Jontay-Junior Betham-Misa|PR|22|AUS|10|12|CUP|2027
Jayden Berrell|HK|22|AUS|10|12|CUP|2027
Kobie Wilson|HK|22|AUS|10|12|CUP|2027
Bradley Fearnley|FB|22|AUS|10|12|CUP|2027
Jaxon Lavender|SR|22|AUS|10|12|CUP|2027
Sam McCulloch|LK|21|AUS|9|12|CUP|2027
Felix Faatili|FB|21|AUS|9|12|CUP|2028` },
{ id: 'DOL', name: 'Dolphins', short: 'Dolphins', region: 'QLD', colours: ['#c8102e', '#ffd100'], ground: 'Suncorp Stadium', rep: 13, players: `

Hamiso Tabuai-Fidow|FB|24|SAM|17|18|PACE,STEP|2029
Tevita Naufahu|WG|22|TON|11|14|PACE|2029
Herbie Farnworth|CE|27|ENG|16|16|STEP|2027
Jack Bostock|CE/WG|24|AUS|13|14|PACE|2028
Selwyn Cobbo|WG|25|AUS|15|16|PACE,AIR|2031
George Williams|FE|32|ENG|14|14|KICK,LEAD|2028
Isaiya Katoa|HB|23|TON|16|18|KICK,LEAD|2028
Tom Flegler|PR|27|AUS|15|16|BIG|2028
Jeremy Marshall-King|HK|31|AUS|13|13||2028
Tom Gilbert|PR|27|AUS|15|15|BIG,ENG|2028
Kulikefu Finefeuiaki|SR|25|TON|13|14|BIG|2029
Connelly Lemuelu|SR|27|SAM|13|13||2027
Max Plath|HK/SR|25|AUS|14|15|TACK,ENG|2028
Kurt Donoghoe|HB|23|AUS|11|14|KICK,GK|2028
Francis Molo|PR|32|AUS|12|12|BIG|2028
Morgan Knowles|LK|31|ENG|13|13|TACK,ENG|2028
Felise Kaufusi|PR|34|TON|12|12|TACK|2028
Trai Fuller|FB|25|AUS|11|12||2027
Brad Schneider|FE|25|AUS|12|13|KICK|2028
Sebastian Su'a|SR|24|SAM|11|12||2028
Elijah Rasmussen|WG|22|AUS|10|12||2028
John Fineanganofo|PR|22|TON|10|12||2028
Lewis Symonds|CE|22|AUS|10|12||2028
Kilarney Lavender|HK|20|AUS|10|14||2030
Zac Garton|SR|22|AUS|10|12||2028
LJ Nonu|CE|21|NZL|10|12||2028
Kain Anderson|SR|22|AUS|10|12||2028
Brian Pouniu|SR/CE|23|NZL|10|12||2028
Tyreece Tait|WG|19|AUS|8|12|DEV|2028
Kyle Coghill|FB|22|AUS|10|12|CUP|2027
Cooper Marshall|FB|22|AUS|10|12|CUP|2027
Steven Numambo|WG|22|AUS|10|12|CUP|2027
Bob Tenza|WG|22|AUS|10|12|CUP|2027
Jude Saldanha|CE|22|AUS|10|12|CUP|2027
Blake Anders|CE|22|AUS|10|12|CUP|2027
Montel Lisala|CE|22|AUS|10|12|CUP|2027` },
{ id: 'GLD', name: 'Gold Coast Titans', short: 'Titans', region: 'QLD', colours: ['#009fdf', '#ffcb05'], ground: 'Cbus Super Stadium', rep: 11, players: `

Keano Kini|FB|23|NZL|14|16|PACE|2028
Max Feagai|CE|25|SAM|12|12||2028
AJ Brimson|CE/FB|28|AUS|14|14|STEP,OVS|2027
Mawene Hiroti|CE|27|NZL|12|12||2028
Jojo Fifita|WG/CE|22|TON|14|16|PACE|2029
Jayden Campbell|FE|25|AUS|14|15|KICK,GK|2031
Zane Harrison|HB|20|AUS|11|15|KICK|2029
Tino Fa'asuamaleaui|PR|27|SAM|17|17|BIG,LEAD,ENG|2028
Oliver Pascoe|HK|23|AUS|11|13||2028
Moeaki Fotuaika|PR|27|TON|15|15|BIG|2028
Beau Fermor|SR|26|AUS|14|15|ENG|2029
Arama Hau|SR|25|NZL|12|13||2028
Chris Randall|LK|31|AUS|13|13|TACK|2028
Luke Sommerton|HK|22|AUS|10|12||2028
Kurtis Morrin|SR|26|AUS|12|13||2029
Klese Haas|PR|28|AUS|12|12||2029
Luke Hanson|FE|22|NZL|10|13||2028
Jensen Taumoepeau|WG|21|TON|10|13||2028
Adam Christensen|SR|22|AUS|10|12||2028
Jaylan De Groot|CE/WG|21|AUS|10|13||2028
Tony Francis|PR|30|NZL|12|12||2028
Brock Gray|HK|23|AUS|10|12||2028
Sunny Kama|PR|22|AUS|10|12||2028
Lachlan Ilias|HB|26|AUS|12|12|KICK|2028
Josh Patston|CE|23|AUS|11|13||2028
Tyler Pereira|WG|21|AUS|10|13||2029
Siale Faeamani|SR|22|TON|10|12||2028
Dean Ieremia|WG|23|NZL|11|13||2028
Elijah Salesa-Leaumoana|SR|21|SAM|10|13||2029
Jai Bilish|HB|19|AUS|8|12|DEV|2027
Fynn Laffranchi|SR|19|AUS|8|12|DEV|2027
Bodhi Sharpley|FB|18|AUS|8|13|DEV|2029
Julian Christian|FB|22|AUS|10|12|CUP|2027
Jack Smith|FB|22|AUS|10|12|CUP|2027
Tim Carson|WG|22|AUS|10|12|CUP|2027
Brenton Baira|CE|22|AUS|10|12|CUP|2027` },
{ id: 'MAN', name: 'Manly Warringah Sea Eagles', short: 'Sea Eagles', region: 'NSW', colours: ['#6f163d', '#ffffff'], ground: '4 Pines Park', rep: 15, players: `

Tom Trbojevic|FB|30|AUS|17|17|STEP,INJ|2028
Lehi Hopoate|WG|25|TON|13|15||2028
Tolutau Koula|CE|24|TON|15|16|PACE|2031
Clayton Faulalo|CE|23|SAM|12|14||2029
Jason Saab|WG|27|AUS|14|14|PACE|2028
Luke Brooks|FE|32|AUS|14|14|KICK|2028
Joey Walsh|HB|22|AUS|12|15|KICK|2029
Jake Trbojevic|LK|33|AUS|15|15|TACK,LEAD,ENG|2028
Brandon Wakeham|HK|27|AUS|12|12||2028
Taniela Paseka|PR|30|TON|14|14|BIG|2028
Haumole Olakau'atu|SR|28|TON|16|16|BIG,TACK|2028
Ben Trbojevic|SR|32|AUS|13|13||2028
Caleb Navale|LK|23|FIJ|12|14|OVS|2027
Jake Simpkin|HK|29|AUS|11|11||2028
Ethan Bullemor|SR|28|AUS|12|12||2028
Kobe Hetherington|PR|27|AUS|13|13|TACK|2028
Kayliss Fatialofa|SR|22|SAM|11|13||2029
Simione Laiafi|PR|22|TON|10|13||2028
Starford To'a|WG|28|TON|12|12||2028
Hugo Hart|CE|22|AUS|10|12||2028
Onitoni Large|CE|22|TON|11|14||2029
Davvy Moale|PR|26|NZL|12|13|BIG|2029
Navren Willett|FB|21|AUS|10|13||2028
Jackson Shereb|SR|22|AUS|10|12||2028
Josh Feledy|CE|23|AUS|10|12||2028
Ashton Large|FE|21|TON|10|13||2029
Toni Mataele|WG|22|TON|10|12||2028
Corey Waddell|SR|27|AUS|12|12||2028
Tex Hoy|FB|22|AUS|10|12|CUP|2027
Braith Alexander|FB|22|AUS|10|12|CUP|2027
Samuel Loizou|CE|22|AUS|10|12|CUP|2027
Beau Newlands|WG|22|AUS|10|12|CUP|2027
Tyler Melrose|HB|22|AUS|10|12|CUP|2027
Aaron Schoupp|PR|22|AUS|10|12|CUP|2027
Thomas Demeio|HK|22|AUS|10|12|CUP|2027
Zaidas Muagututia|HK|22|AUS|10|12|CUP|2027` },
{ id: 'MEL', name: 'Melbourne Storm', short: 'Storm', region: 'VIC', colours: ['#632390', '#ffd100'], ground: 'AAMI Park', rep: 19, players: `

Sua Fa'alogo|FB|23|SAM|13|16|PACE|2028
Xavier Coates|WG|26|PNG|17|17|AIR,PACE|2028
Jack Howarth|CE|25|AUS|14|15||2028
Bronson Xerri|CE|27|AUS|14|15|BIG|2029
Jamayne Isaako|WG|31|NZL|14|14|GK,PACE|2028
Cameron Munster|FE|32|AUS|17|17|STEP,KICK|2028
Jahrome Hughes|HB|32|NZL|18|18|KICK,LEAD|2028
Josh King|PR|31|AUS|13|13|ENG|2028
Harry Grant|HK|28|AUS|18|18|ENG,PACE|2028
Stefano Utoikamanu|PR|27|TON|15|16|BIG,ENG|2028
Cooper Clarke|SR|22|AUS|12|15||2032
Eliesa Katoa|SR|26|TON|16|17|TACK|2028
Trent Loiero|LK|26|AUS|14|15|ENG|2028
Alec MacDonald|LK|27|AUS|12|12|ENG|2028
Kelma Tuilagi|SR|27|SAM|14|14|BIG|2028
Oryn Keeley|SR|26|AUS|12|13||2028
Ativalu Lisati|SR|24|SAM|12|14||2028
Trent Toelau|HK|25|SAM|11|12||2028
Moses Leo|WG|28|NZL|12|12|PACE|2029
Gabriel Satrick|CE|22|AUS|10|13||2028
Hayden Watson|FB|20|AUS|10|14|PACE|2032
Jai Bowden|HB|21|AUS|10|14|KICK|2030
Manaia Waitere|CE|21|NZL|10|13||2028
Stanley Huen|PR|21|AUS|10|13||2028
Jack Hetherington|PR|29|AUS|12|12||2028
Hugo Peel|WG|20|AUS|10|13||2029
Adam Pompey|CE|29|NZL|13|13||2028
Cooper Bai|LK|21|PNG|10|14||2030
Preston Conn|FB|19|AUS|8|13|DEV|2027
Alize Clarke|WG|22|AUS|10|12|CUP|2027
Liam Williams|CE|22|AUS|10|12|CUP|2027
K-CI Newton-Whare|PR|22|AUS|10|12|CUP|2027
Jak Goulding|FE|21|AUS|9|12|CUP|2027
Jerry Musu|HB|21|AUS|9|12|CUP|2027
Zayvian Langkilde-Fale|PR|21|AUS|9|12|CUP|2027` },
{ id: 'NEW', name: 'Newcastle Knights', short: 'Knights', region: 'NSW', colours: ['#003b73', '#ee3524'], ground: 'McDonald Jones Stadium', rep: 14, players: `

Kalyn Ponga|FB|29|AUS|17|17|STEP,INJ|2032
Greg Marzhew|WG|30|AUS|13|13||2029
Bradman Best|CE|25|AUS|15|16|BIG|2028
Fletcher Sharpe|CE|22|AUS|14|16|PACE|2028
Dominic Young|WG|25|ENG|15|16|PACE,AIR|2030
Sandon Smith|FE|24|AUS|13|15|KICK|2028
Dylan Brown|HB|26|NZL|15|16|STEP,KICK|2028
Jacob Saifiti|PR|30|FIJ|14|14|BIG|2028
Phoenix Crossland|HK|28|AUS|13|13||2028
Trey Mooney|PR|24|AUS|12|14||2028
Dylan Lucas|SR|24|AUS|14|16|TACK|2030
Jermaine McEwen|SR|24|AUS|12|14||2028
Mat Croker|LK|24|AUS|12|14||2028
Harrison Graham|HK|22|AUS|11|13||2028
Cody Hopwood|PR|23|AUS|11|13||2028
Marata Niukore|SR|31|COK|13|13|BIG|2029
Francis Manuleleua|SR|23|SAM|11|13||2028
Thomas Cant|SR|25|AUS|11|12||2028
Fletcher Hunt|FB|21|AUS|10|13||2028
Lachlan Crouch|HB|21|AUS|10|12||2028
Matthew Hunter|CE|22|AUS|10|12||2028
Asu Kepaoa|CE|23|SAM|11|12||2028
Wil Sullivan|WG|21|AUS|10|12||2028
Peter Hola|PR|21|TON|10|13||2028
Pasami Saulo|PR|27|SAM|12|12||2028
Matt Arthur|HK|22|AUS|10|12||2028
Finau Latu|PR|23|TON|11|13||2029
Fletcher Baker|PR|30|AUS|12|12||2028
Toby Winter|HB|19|AUS|8|12|DEV|2027
Diesel Hagan|SR|19|AUS|8|12|DEV|2027
Siteni Taukamo|WG|22|AUS|10|12|CUP|2027
Melchizedek Nonu|WG|22|AUS|10|12|CUP|2027
Mitch Henderson|FE|22|AUS|10|12|CUP|2027
Blake Woodford|LK|22|AUS|10|12|CUP|2027
Jacob Taulani|SR|22|AUS|10|12|CUP|2027
Liam Wilkinson|FB|21|AUS|9|12|CUP|2027` },
{ id: 'NQL', name: 'North Queensland Cowboys', short: 'Cowboys', region: 'QLD', colours: ['#002b5c', '#ffdd00'], ground: 'Qld Country Bank Stadium', rep: 14, players: `

Jaxon Purdue|CE/FE|24|AUS|13|15||2030
Sione Katoa|WG|29|TON|14|14|PACE|2028
Jesse Ramien|CE|30|AUS|13|13|BIG|2028
Tom Chester|CE|26|AUS|13|14||2029
Braidon Burns|WG|29|AUS|12|12||2028
Jake Clifford|FE|29|AUS|13|13|KICK,GK|2028
Tom Dearden|HB|26|AUS|16|17|KICK,ENG|2028
Thomas Mikaele|PR|30|SAM|12|12|BIG|2028
Reed Mahoney|HK|29|AUS|15|15|ENG|2028
Jason Taumalolo|PR|34|TON|14|14|BIG,ENG|2028
Heilum Luki|SR|25|NZL|13|14||2028
Jeremiah Nanai|SR|24|SAM|15|17|AIR,BIG,OVS|2027
Reuben Cotter|LK|28|AUS|16|16|ENG,TACK|2028
Soni Luke|HK|28|SAM|11|11||2027
Griffin Neame|PR|26|AUS|14|15|BIG|2028
Coen Hess|PR|30|AUS|13|13|BIG|2028
Kaiden Lahrs|PR|24|AUS|11|13||2027
Joe Chan|SR|24|AUS|11|13||2028
Zac Laybutt|CE|23|PNG|13|15|OVS|2027
Robert Derby|WG|24|AUS|11|13||2028
James Walsh|HK|22|AUS|10|12||2028
Ethan King|CE|21|AUS|10|13||2028
Mason Kira|SR|21|AUS|10|12||2028
Ronald Philitoga|PR|22|SAM|10|12||2028
Liam Sutton|FE|21|AUS|10|12||2028
Archie Mesritz|HB|19|AUS|8|12|DEV|2027
Fanafou Seve|PR|19|SAM|8|12|DEV|2027
Jake Elliott|CE|20|AUS|8|12|DEV|2027
Xavier Kerrisk|SR|19|AUS|8|12|DEV|2027
Matthew Watts|WG|19|AUS|8|12|DEV|2027
Leeroy Weatherall|FB|20|AUS|8|12|DEV|2027
Lennix Tovo|FB|22|AUS|10|12|CUP|2027
Raydan Burns|FB|22|AUS|10|12|CUP|2027
Creedence Toia|WG|22|AUS|10|12|CUP|2027
Jimmy Ngutlik|WG|22|AUS|10|12|CUP|2027
McKenzie Baker|CE|22|AUS|10|12|CUP|2027` },
{ id: 'PAR', name: 'Parramatta Eels', short: 'Eels', region: 'NSW', colours: ['#006eb5', '#ffd200'], ground: 'CommBank Stadium', rep: 14, players: `

Isaiah Iongi|FB|22|SAM|14|16|PACE|2030
Jordan Samrani|CE|22|AUS|11|14||2028
Will Penisini|CE|26|TON|14|15|BIG|2028
Brian Kelly|CE|29|AUS|13|13||2028
Bailey Simonsson|WG|29|NZL|13|13||2028
Jarome Luai|FE|30|SAM|16|16|STEP,LEAD,OVS|2027
Mitchell Moses|HB|33|AUS|16|16|KICK,GK,LEAD|2028
J'maine Hopgood|PR|28|AUS|14|14|ENG|2028
Tallyn Da Silva|HK|23|AUS|13|15||2028
Junior Paulo|PR|33|SAM|14|14|BIG,OFFL,LEAD|2027
Jack Williams|SR|29|AUS|11|11||2028
Jaydn Su'A|SR|30|SAM|13|13|BIG|2029
Saxon Pryke|LK|22|AUS|11|14||2028
Kitione Kautoga|SR|25|TON|11|13||2028
Sam Tuivaiti|PR|21|SAM|11|15|BIG|2030
Luca Moretti|SR|24|AUS|11|13||2028
Spencer Leniu|PR|26|SAM|14|15|BIG|2030
Araz Nanva|CE|23|AUS|10|12||2027
Ronald Volkman|FE|24|AUS|12|14||2028
William Latu|PR|21|TON|10|12||2028
Jezaiah Funa-Iuta|CE|21|SAM|10|13||2028
Ryley Smith|HK|24|AUS|11|12||2028
Matt Doorey|SR|22|AUS|10|13||2028
Christopher Petrus|WG|21|AUS|10|12||2028
Ryda Talagi|FB|20|AUS|10|14||2029
Charlie Guymer|SR/PR|21|AUS|10|13||2028
Harrison Edwards|SR|26|AUS|11|12||2028
Teancum Brown|PR|21|AUS|10|12||2028
Joash Papalii|FB/FE|22|AUS|11|12||2028
James Schiller|WG|27|AUS|11|11||2028
Lorenzo Talataina|CE|19|SAM|8|12|DEV|2027
Devonte Vaivela|WG|22|AUS|10|12|CUP|2027
Siamani Leuluai|CE|22|AUS|10|12|CUP|2027
Tyrese Lokeni|SR|22|AUS|10|12|CUP|2027
Max Tupou|LK|22|AUS|10|12|CUP|2027
Kruz Niutili-Schmidt|FB|21|AUS|9|12|CUP|2027` },
{ id: 'PEN', name: 'Penrith Panthers', short: 'Panthers', region: 'NSW', colours: ['#1b1b1b', '#e21b4d'], ground: 'Penrith Stadium', rep: 20, players: `

Dylan Edwards|FB|31|AUS|17|17|ENG,DUR|2028
Thomas Jenkins|WG|27|AUS|13|13||2029
Casey McLean|CE/WG|21|AUS|13|16|PACE|2030
Paul Alamoti|CE|23|SAM|14|16|BIG|2029
Brian To'o|WG|28|SAM|16|16|BIG,ENG,OVS|2027
Blaize Talagi|FE|22|AUS|14|17|STEP|2028
Nathan Cleary|HB|29|AUS|19|19|KICK,GK,LEAD|2028
Moses Leota|PR|32|NZL|14|14|BIG|2028
Mitch Kenny|HK|28|AUS|14|14|ENG,TACK|2031
Lindsay Smith|PR|26|AUS|15|16|BIG,ENG|2029
Isaiah Papali'i|SR|28|SAM|14|14|BIG|2028
Liam Martin|SR|29|AUS|16|16|TACK,ENG|2028
Isaah Yeo|LK|32|AUS|17|17|LEAD,ENG,TACK|2028
Jack Cogger|HB|30|AUS|12|12|KICK|2028
Luke Garner|SR|31|AUS|13|13||2028
Luron Patea|PR|24|NZL|12|13||2028
Billy Phillips|SR|22|AUS|11|14||2029
Izack Tago|CE|25|SAM|14|15||2028
Jaxen Edgar|FB|21|AUS|10|13||2028
Sione Fonua|CE|22|TON|10|12||2028
Billy Scott|PR|21|AUS|10|12||2028
Zakauri Clarke|WG|21|AUS|10|12||2028
Liam Le Blanc|PR|31|AUS|12|12||2027
Tom Ale|PR|24|NZL|11|12||2027
Kalani Leuluai-Going|SR|23|NZL|10|12||2027
Jett Cleary|SR|21|AUS|10|13||2028
Patrick Moimoi|PR|22|AUS|10|12||2027
Nick Murphy|WG|22|AUS|10|12|CUP|2027
Jirah Liddiard|WG|22|AUS|10|12|CUP|2027
Keahn Skipps|FE|22|AUS|10|12|CUP|2027
Kurt Falls|HB|22|AUS|10|12|CUP|2027
Josh Ruxton|PR|22|AUS|10|12|CUP|2027
Vea Tapa'atoutai|HK|22|AUS|10|12|CUP|2027
Cayne Nicholas|SR|22|AUS|10|12|CUP|2027
Jenson Tuaoi|FB|21|AUS|9|12|CUP|2027
Jakeb Vailalo|LK|21|AUS|9|12|CUP|2027` },
{ id: 'PTH', name: 'Perth Bears', short: 'Bears', region: 'WA', colours: ['#d11f2f', '#111111'], ground: 'HBF Park', rep: 10, players: `

Te Hurinui Twidle|FB|22|NZL|11|14||2029
Harry Newman|WG/CE|27|ENG|14|14||2028
Sean Russell|CE|25|AUS|13|14|GK|2030
Gehamat Shibasaki|CE|27|AUS|13|13||2028
Nick Meaney|WG/FB|29|AUS|15|15|GK|2029
Jack Cole|FE|23|AUS|12|14||2029
Toby Sexton|HB|26|AUS|13|13|KICK|2028
Liam Henry|PR|26|AUS|12|13||2030
Tyran Wishart|HK|26|AUS|13|14||2031
Corey Horsburgh|PR|29|AUS|14|14|BIG,OFFL|2029
Scott Sorensen|SR|35|AUS|12|12|TACK|2028
Josh Curran|SR|30|AUS|13|13|TACK|2029
Morgan Smithies|LK|26|ENG|14|15|TACK,ENG|2031
Siosifa Talakai|CE/SR|30|TON|13|13|BIG|2029
Mikolaj Oledzki|PR|28|ENG|14|14|BIG,ENG|2029
James McDonnell|LK|27|ENG|13|13|TACK|2028
Iszac Fa'asuamaleaui|SR|24|SAM|12|14||2028
Tyson Smoothy|HK|29|AUS|11|11||2029
Chris Vea'ila|PR|25|TON|11|13||2028
Luke Laulilii|CE|22|SAM|11|13||2028
Blake Wilson|WG|25|AUS|11|12||2028
Kit Laulilii|SR|21|SAM|10|13||2028
Jope Rauqe|WG|22|FIJ|11|13|PACE|2028
Mason Barber|FB|22|AUS|10|13||2029
Niwhai Puru|HB/FE|23|NZL|10|13||2028
Mavrik Geyer|SR|26|AUS|11|12||2028
Luke Smith|HK|24|ENG|10|12||2028
Jonathan Sua|WG|22|SAM|10|13||2029
Zac Herdegen|HB|19|AUS|8|12|DEV|2027
Heath Mason|FB|19|AUS|8|12|DEV|2027
Cooper Watters|WG|19|AUS|8|12|DEV|2027
Jake Toby|FB|22|AUS|10|12|CUP|2027
Abiarthur Toi Tuilaepa|WG|22|AUS|10|12|CUP|2027
Ammaron Gudgeon|CE|22|AUS|10|12|CUP|2027
Ethyn Martin|CE|22|AUS|10|12|CUP|2027
Tuipulotu Katoa|WG|22|AUS|10|12|CUP|2027` },
{ id: 'SOU', name: 'South Sydney Rabbitohs', short: 'Rabbitohs', region: 'NSW', colours: ['#00843d', '#e4002b'], ground: 'Accor Stadium', rep: 16, players: `

Jye Gray|FB|24|AUS|12|14||2029
Campbell Graham|WG/CE|28|AUS|14|14|TACK|2028
Latrell Mitchell|CE/FB|30|AUS|16|16|BIG,GK,INJ|2028
Jack Wighton|CE/FE|34|AUS|14|14|BIG,KICK|2028
Alex Johnston|WG|32|PNG|14|14|PACE,OVS|2027
Cody Walker|FE|37|AUS|13|13|STEP|2028
Ashton Ward|HB|22|AUS|11|14|KICK|2028
Payne Haas|PR|27|AUS|19|19|BIG,ENG,DUR|2029
Brandon Smith|HK|31|NZL|14|14|STEP|2028
Tevita Tatola|PR|30|TON|14|14|BIG|2028
David Fifita|SR|27|TON|15|15|BIG,PACE|2028
Tallis Duncan|SR|24|AUS|13|15||2030
Cameron Murray|LK|29|AUS|16|16|ENG,LEAD,TACK|2028
Peter Mamouzelos|HK|26|AUS|11|12||2028
Sean Keppie|PR|31|AUS|12|12||2028
Lachlan Hubner|LK|23|AUS|11|13||2028
Euan Aitken|SR|31|AUS|13|13||2028
Latrell Siegwalt|CE|22|AUS|10|13||2028
Jayden Sullivan|HB|26|AUS|12|12|KICK|2028
Edward Kosi|WG|25|NZL|12|13||2028
Bronson Garlick|HK|23|AUS|10|12||2028
Matthew Humphries|SR|21|AUS|10|12||2028
Elijah Keung|CE|21|AUS|10|12||2028
Tyrone Munro|WG|22|AUS|12|15|PACE|2028
Talanoa Penitani|CE|22|TON|10|12||2028
Jonah Glover|FB|21|AUS|10|12||2028
Isaiah Tass|CE|26|PNG|13|13||2028
Jamie Humphreys|HB|23|AUS|11|13|KICK|2028
Taane Milne|CE|31|NZL|11|11||2027
Maddax Fui|PR|19|SAM|8|12|DEV|2027
Dayne Jennings|CE|19|AUS|8|12|DEV|2027
John Radel|SR|19|AUS|8|12|DEV|2027
Dean Tauaa|WG|19|SAM|8|12|DEV|2027
Logan Dickson|FB|22|AUS|10|12|CUP|2027
Jordi Mazzone|WG|22|AUS|10|12|CUP|2027
Bayleigh Bentley-Hape|LK|22|AUS|10|12|CUP|2027` },
{ id: 'STI', name: 'St George Illawarra Dragons', short: 'Dragons', region: 'NSW', colours: ['#e2231a', '#ffffff'], ground: 'Netstrata Jubilee Stadium', rep: 12, players: `

Scott Drinkwater|FB|29|AUS|15|15|STEP,KICK|2029
Phillip Sami|WG|30|SAM|12|12||2029
Daniel Atkinson|FE/HB|24|AUS|12|13||2028
Moses Suli|CE|28|TON|13|13|BIG|2028
Valentine Holmes|CE|32|AUS|14|14|GK,PACE|2028
Kodi Nikorima|FE|32|NZL|13|13|KICK|2028
Luke Metcalf|HB|27|ENG|13|14|KICK,GK|2029
Toby Couchman|PR|25|AUS|14|15|TACK|2030
Jacob Liddle|HK|30|AUS|11|11||2028
Keaon Koloamatangi|PR/SR|28|TON|15|15|TACK|2031
Dylan Egan|SR|26|AUS|12|13||2029
Hamish Stewart|SR|23|AUS|12|14||2028
Ryan Couchman|LK|24|AUS|12|14||2030
Connor Watson|HK|31|AUS|13|13|STEP,OVS|2027
Jacob Webster|SR|22|AUS|10|12||2028
Jacob Halangahu|PR|22|TON|11|13||2029
Loko Pasifiki Tonga|PR|25|TON|12|13|BIG|2029
Hayden Buchanan|CE|22|AUS|10|12||2028
Clint Gutherson|FB|32|AUS|13|13|ENG,LEAD,GK|2028
Cyrus Stanley-Traill|WG|21|AUS|10|12||2028
Lyhkan King-Togia|FE|23|AUS|11|13||2028
David Fale|WG|22|SAM|10|12||2028
Kyle Flanagan|HB|28|AUS|13|13|KICK,GK|2027
Kade Reed|HB|22|AUS|10|12||2028
Nick Tsougranis|HB|22|AUS|10|12||2028
Setu Tu|WG|25|SAM|11|12||2028
Connor Muhleisen|HK|21|AUS|10|12||2028
Haele Finau|FB|22|AUS|10|12|CUP|2027
Tom Kirk|WG|22|AUS|10|12|CUP|2027
Tyler Peckham-Harris|CE|22|AUS|10|12|CUP|2027
Brad Morkos|WG|22|AUS|10|12|CUP|2027
Joseph O'Neill|FE|22|AUS|10|12|CUP|2027
Ryan Hutchinson|PR|22|AUS|10|12|CUP|2027
Dylan Coutts|SR|22|AUS|10|12|CUP|2027
Matthew Alhazim|LK|22|AUS|10|12|CUP|2027
Nick Quinn|LK|21|AUS|9|12|CUP|2027` },
{ id: 'SYD', name: 'Sydney Roosters', short: 'Roosters', region: 'NSW', colours: ['#002b5c', '#e2231a'], ground: 'Allianz Stadium', rep: 18, players: `

James Tedesco|FB|34|AUS|15|15|LEAD|2027
Reuben Garrick|CE|29|AUS|14|14|GK|2029
Billy Smith|CE|27|AUS|13|13||2028
Robert Toia|CE|22|NZL|14|16||2029
Cody Ramsey|WG|26|AUS|12|13|PACE|2028
Hugo Savala|FE|23|AUS|13|15|KICK|2028
Sam Walker|HB|24|AUS|14|16|KICK,GK,OVS|2027
Lindsay Collins|PR|31|AUS|15|15|BIG,ENG|2028
Reece Robson|HK|28|AUS|15|15|ENG|2028
Naufahu Whyte|PR|26|NZL|14|15|BIG|2028
Salesi Foketi|SR|30|TON|12|12||2028
Siua Wong|SR|25|TON|13|15||2028
Victor Radley|LK|29|AUS|15|15|TACK,LEAD|2028
Benaiah Ioelu|HK|23|SAM|11|13||2028
Egan Butcher|SR|25|AUS|11|12||2028
Nat Butcher|SR|29|AUS|14|14|TACK|2028
Braden Uele|PR|27|NZL|12|12|BIG|2027
Rex Bassingthwaighte|WG|22|AUS|10|13||2028
Toby Rodwell|LK|22|AUS|10|13||2028
Taylor Losalu|WG|21|TON|10|12||2028
De La Salle Va'a|PR|22|SAM|11|14|BIG|2028
Tommy Talau|CE|28|SAM|12|12||2027
Blake Steep|LK|21|AUS|10|12||2028
Sam Verrills|HK|27|AUS|13|13||2027
Fetalaiga Pauga|WG|22|AUS|10|12|CUP|2027
Jackson Stewart|CE|22|AUS|10|12|CUP|2027
Ben Johnson|CE|22|AUS|10|12|CUP|2027
Tom Rodwell|WG|22|AUS|10|12|CUP|2027
Reece Foley|FE|22|AUS|10|12|CUP|2027
Hayden Barton|SR|22|AUS|10|12|CUP|2027
Max McCathie|SR|22|AUS|10|12|CUP|2027
Kanaan Magele|FB|21|AUS|9|12|CUP|2027
Charleston Te Rore|FB|21|AUS|9|12|CUP|2027
Owen Flaherty|FB|21|AUS|9|12|CUP|2027
Lachlan Dooner|HB|21|AUS|9|12|CUP|2027
Dietrich Roache|HK|21|AUS|9|12|CUP|2027` },
{ id: 'NZW', name: 'New Zealand Warriors', short: 'Warriors', region: 'NZ', colours: ['#1d1d1b', '#7ab800'], ground: 'Go Media Stadium', rep: 15, players: `

Taine Tuaupiki|FB|25|NZL|13|14||2029
Alofiana Khan-Pereira|WG|24|NZL|14|15|PACE|2028
Leka Halasima|CE|21|TON|14|17|PACE|2028
Ali Leiataua|CE|24|NZL|13|15|BIG|2028
Will Warbrick|WG|28|NZL|14|14|AIR|2029
Chanel Harris-Tavita|FE|27|SAM|14|15|STEP|2029
Tanah Boyd|HB|26|AUS|13|13|KICK|2029
James Fisher-Harris|PR|31|NZL|16|16|BIG,ENG,LEAD|2028
Wayde Egan|HK|28|AUS|14|14|ENG|2028
Jackson Ford|PR|31|NZL|13|13||2029
Jacob Laban|SR|23|NZL|13|15||2028
Kurt Capewell|SR|33|AUS|13|13|TACK|2027
Erin Clark|LK|29|NZL|14|14|ENG,TACK|2029
Samuel Healey|HK/LK|25|AUS|12|13||2028
Demitric Vaimauga|PR|24|NZL|13|14|BIG|2028
Sam McIntyre|SR|30|AUS|12|12|TACK|2028
Tanner Stowers-Smith|PR|24|NZL|11|13||2030
Te Maire Martin|HB|31|NZL|12|12||2027
Charnze Nicoll-Klokstad|FB|32|NZL|13|13|ENG|2028
Eddie Ieremia-Toeava|SR|24|NZL|11|13||2030
Haizyn Mellars|WG|21|NZL|10|13||2028
Dallin Watene-Zelezniak|WG|31|NZL|13|13|PACE|2028
Jye Linnane|HB|21|AUS|10|13||2028
Rocco Berry|CE|25|NZL|13|13|TACK|2027
Jason Salalilo|PR|22|SAM|10|13||2029
Grant Anderson|CE|28|NZL|12|12||2029
Riley Price|FB|21|NZL|10|13||2028
Thomas Fletcher|SR|21|NZL|10|13||2029
Bailey Biondi-Odo|HK|20|NZL|8|12|DEV|2027
Geronimo Doyle|FB|22|AUS|10|12|CUP|2027
Daeon Amituanai|CE|22|AUS|10|12|CUP|2027
Jack Thompson|FE|22|AUS|10|12|CUP|2027
Makaia Tafua|HK|22|AUS|10|12|CUP|2027
Maui Winitana-Patelesio|HB|21|AUS|9|12|CUP|2027
Tyson Hansen|PR|21|AUS|9|12|CUP|2027
Cooper Page-Wilson|SR|21|AUS|9|12|CUP|2027` },
{ id: 'WST', name: 'Wests Tigers', short: 'Tigers', region: 'NSW', colours: ['#f47920', '#000000'], ground: 'Campbelltown Sports Stadium', rep: 11, players: `

Jahream Bula|FB|24|FIJ|14|15|PACE|2030
Josh Addo-Carr|WG|31|AUS|14|14|PACE|2028
Taylan May|CE|25|SAM|13|14|BIG,PACE|2030
Jake Averillo|CE|27|AUS|13|13||2030
Sunia Turuva|WG|26|FIJ|14|14|PACE|2030
Latu Fainu|HK|22|TON|13|15|KICK|2028
Adam Doueihi|HB|29|AUS|13|13|KICK,GK|2029
Terrell May|PR|28|SAM|15|15|BIG,OFFL|2030
Api Koroisau|HK|34|FIJ|13|13|LEAD|2027
Alex Twal|LK|30|AUS|13|13|ENG,TACK|2029
Samuela Fainu|SR|23|TON|13|15|TACK|2029
Kai Pearce-Paul|SR|26|ENG|13|14||2028
Kurt Mann|HK|34|AUS|11|11||2027
Fonua Pole|PR|26|TON|13|14|BIG|2028
Sione Fainu|SR|21|TON|10|14||2029
Tyson Frizell|SR|35|AUS|11|11|LEAD|2027
Jayden Brailey|LK|31|AUS|12|12||2028
Jock Madden|HB|27|AUS|11|11|KICK|2028
Heamasi Makasini|CE|23|TON|11|14||2029
Alex Seyfarth|PR/LK|30|AUS|12|12||2028
Javon Andrews|HB|22|AUS|10|12||2028
Patrick Herbert|CE/WG|22|AUS|10|12||2028
Royce Hunt|PR|32|AUS|12|12|BIG|2028
Solomone Saukuru|CE|25|FIJ|11|12||2028
Ethan Roberts|HB|21|AUS|10|12||2028
Jared Haywood|HK|21|AUS|10|12||2028
Junior Tupou|WG|22|TON|10|13||2028
Jack Attard|PR|19|AUS|8|12|DEV|2027
Siotame Havea|SR|19|TON|8|12|DEV|2027
Tino Tavana|WG|19|SAM|8|12|DEV|2027
Brenden Naicori|CE|22|AUS|10|12|CUP|2027
Faaletino Tavana|WG|22|AUS|10|12|CUP|2027
Ben Stevanovic|FB|22|AUS|10|12|CUP|2027
Bailey Hodges|HK|22|AUS|10|12|CUP|2027
Vaka Aho|PR|22|AUS|10|12|CUP|2027
Lachlan Broederlow|SR|22|AUS|10|12|CUP|2027` },
  ],
};
