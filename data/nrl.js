// NRL 2027 squads. Club lists from Zero Tackle's NRL 2027 squad tracker (correct as at 4 Dec 2026):
// https://www.zerotackle.com/nrl-2027-every-clubs-current-full-squad-best-19-ins-and-outs-off-contract-players-232407/
// Positions for 1-13 follow the tracker's jersey order. Nations, ratings and positions for bench,
// squad and development players are Claude's estimates. Ages, sizes and contract years: see tools/facts_2027.txt (checked 22 Dec 2026).
// Players tagged CUP are 2026 NSW Cup / Queensland Cup players from each club's feeder side (NSWRL and QRL team lists);
// their ratings are placeholders (9-10), and so is an age of 22 when the line has no size.
// Line format: Name|Pos(/Pos2)|Age|Nation|CA|PA|Tags|ContractEnd[|Height cm|Weight kg|c]  A trailing c means the contract year is confirmed.  (CA/PA on 1-20; tag DEV = development list)
export const NRL = {
  id: 'NRL', name: 'NRL', gender: 'M', tier: 1, season: 2027,
  clubs: [
{ id: 'BRI', name: 'Brisbane Broncos', short: 'Broncos', region: 'QLD', colours: ['#6a0f2e', '#f6b519'], ground: 'Suncorp Stadium', rep: 19, players: `

Reece Walsh|FB|24|AUS|18|19|PACE,STEP|2029|177|88|c
Deine Mariner|WG/CE|23|AUS|15|17|PACE,OVS|2027|185|89|c
Kotoni Staggs|CE|28|TON|16|16|BIG|2028|183|95|c
Dane Gagai|CE|36|AUS|12|12|LEAD|2027|182|92|c
Josiah Karapani|WG/CE|25|NZL|13|14||2027|183|90|c
Ezra Mam|FE|24|AUS|16|18|STEP,PACE|2029|176|85|c
Jonah Pezet|HB|24|AUS|13|15|KICK,GK|2029|183|84|c
Mitch Barnett|PR|32|AUS|14|14|TACK,LEAD|2029|187|104
Billy Walters|HK|33|AUS|14|15||2028|180|88|c
Xavier Willison|PR|24|NZL|14|16|BIG,OVS|2027|205|123|c
Jordan Riki|SR|27|NZL|14|15||2028|190|105|c
Shawn Blore|SR|26|AUS|14|14|TACK|2028|188|107|c
Pat Carrigan|LK|29|AUS|17|17|TACK,ENG,LEAD|2028|190|106|c
Ben Hunt|HB/HK|36|AUS|13|13|KICK|2027|178|88|c
Brendan Piakura|SR|24|AUS|14|15||2027|189|102|c
Aublix Tawha|PR|27|NZL|11|13|BIG|2027|||c
Ben Talty|LK|28|AUS|11|13||2027|183|102|c
Hayze Perham|FB/WG|27|NZL|11|11||2027|185|93|c
Cory Paix|HK|27|AUS|11|12||2028|178|89|c
Phillip Coates|WG|20|PNG|11|14|PACE|2027|196|100|c
Blake Mozer|HK|22|AUS|11|15||2027|183|85|c
Va'a Semu|SR|22|SAM|10|13||2028|194|110|c
Preston Riki|PR|28|NZL|10|13||2028|195|106
Tom Duffy|HB|23|AUS|10|13|KICK|2028|180|87|c
Antonio Verhoeven|WG/CE|19|AUS|10|12||2029|||c
Cameron Bukowski|SR|21|AUS|10|12||2027|179|83|c
Wilson De Courcey|CE|21|AUS|10|12||2028|184|100|c
Richard Penisini|CE|21|TON|9|13|DEV|2027
Lachlan West|FB|22|AUS|10|12|CUP|2027
Byron Johnson|FB|22|AUS|10|12|CUP|2027
Troy Leo|WG|22|AUS|10|12|CUP|2027
Maika Poese|WG|21|AUS|10|12|CUP|2027
Lee Turner Rau|CE|22|AUS|10|12|CUP|2027
Mitchell Owen|CE|24|AUS|10|12|CUP|2027
Kane Bradley|CE|27|AUS|10|12|CUP|2027|196|107
Kienan Tempest|CE|24|AUS|10|12|CUP|2027` },
{ id: 'CAN', name: 'Canberra Raiders', short: 'Raiders', region: 'ACT', colours: ['#78be20', '#00205b'], ground: 'GIO Stadium', rep: 15, players: `

Kaeo Weekes|FB|25|AUS|14|16|PACE|2029|183|90|c
Savelio Tamale|WG|22|SAM|12|15|PACE|2028|182|96|c
Matthew Timoko|CE|27|NZL|15|16|BIG|2027|183|97|c
Simi Sasagi|CE/SR|25|SAM|13|14|OFFL|2028|184|102|c
Xavier Savage|WG|24|AUS|14|15|PACE|2027|185|95|c
Ethan Strange|FE|22|AUS|15|17|PACE|2028|186|92|c
Ethan Sanders|HB|23|AUS|13|16|KICK|2028|185|91|c
Joseph Tapine|PR|32|NZL|15|15|BIG,ENG,LEAD|2027|190|106|c
Owen Pattie|HK|23|AUS|12|15||2028|175|84|c
Ata Mariota|PR|25|SAM|12|12||2028|184|106|c
Hudson Young|SR|28|AUS|16|16|TACK,OVS|2027|183|98|c
Noah Martin|SR|21|AUS|12|15||2028|185|96|c
Matty Nicholson|SR|23|ENG|13|15|TACK|2030|185|100|c
Malachi Smith|PR|21|AUS|10|13||2028|181|89|c
Zac Hosking|SR|30|AUS|13|13|ENG|2028|189|98|c
Joe Roddy|SR|22|AUS|11|14||2030|184|103|c
Myles Martin|LK|22|AUS|11|14||2027|||c
Coby Black|HB|20|AUS|11|15|KICK|2028|181|89|c
Daine Laurie|FB|27|AUS|12|12||2028|180|87|c
Sione Finau|PR|24|TON|10|12||2028|189|96|c
Seb Kris|CE|27|NZL|13|13|TACK|2027|182|99|c
Jaiyden Hunt|SR|28|AUS|11|13||2028|191|111|c
Lipoi Hopoi|PR|24|TON|11|12||2028|183|105|c
Jed Stuart|CE|25|AUS|10|13||2029|193|97|c
Mark Tuialii|CE|21|SAM|10|13||2028|181|100|c
Josiah Pahulu|SR|22|AUS|11|13||2027|184|104|c
Chevy Stewart|FB|21|AUS|11|15|STEP|2027|183|90|c
Mitchell Brophy|HB|19|AUS|8|12|DEV|2027
Michael Asomua|WG|23|AUS|10|12|CUP|2027|175|94
Ethan Alaia|FE|21|AUS|10|12|CUP|2027|174|79|c
Jesse Milin|PR|22|AUS|10|12|CUP|2027
Shaun Packer|HK|23|AUS|10|12|CUP|2027|176|82
Vena Patuki-Case|PR|22|AUS|10|12|CUP|2027|194|110|c
Jayze Tuigamala|SR|22|AUS|10|12|CUP|2027
Roman Tuaimau|SR|19|AUS|10|12|CUP|2027|185|99` },
{ id: 'CBY', name: 'Canterbury-Bankstown Bulldogs', short: 'Bulldogs', region: 'NSW', colours: ['#005bac', '#ffffff'], ground: 'Accor Stadium', rep: 16, players: `

Connor Tracey|FB|30|AUS|14|14||2028|183|86|c
Jacob Kiraz|WG|25|AUS|15|16|PACE|2028|187|92|c
Matt Burton|CE/FE|26|AUS|15|15|KICK,GK|2027|190|96|c
Enari Tuala|CE|28|SAM|13|13||2028|188|96|c
Jethro Rinakama|WG|20|FIJ|13|15|PACE|2029|192|92|c
Stephen Crichton|FE/CE|26|SAM|17|18|TACK,GK,LEAD|2031|193|99|c
Lachlan Galvin|HB|21|AUS|15|18|KICK,STEP|2028|190|85|c
Max King|PR|29|AUS|14|14|BIG,ENG|2027|188|105|c
Bailey Hayward|HK|25|AUS|12|14||2028|175|83|c
Leo Thompson|PR|26|NZL|14|15|BIG|2029|186|107|c
Viliame Kikau|SR|31|FIJ|15|15|BIG,OFFL|2028|195|116|c
Jacob Preston|SR|25|AUS|15|16|TACK,ENG|2031|189|100|c
Jaeman Salmon|LK|28|AUS|13|14||2027|187|96|c
Freddy Lussick|HK|26|AUS|10|13||2028|180|84|c
Harry Hayes|LK|24|AUS|12|13||2029|190|102|c
Sitili Tupouniua|SR|29|TON|13|13|TACK|2028|186|101|c
Alekolasimi Jones|PR|22|TON|12|14|BIG|2029|185|105|c
Jeral Skelton|WG|27|AUS|12|12|BIG|2027|188|105|c
Mitchell Woods|HB|20|AUS|11|13|KICK|2027|179|83|c
Jack Underhill|SR|22|AUS|11|13||2028|192|111
Sosaia Alatini|CE|22|TON|10|13||2027|||c
Jaxson Allen|CE|20|AUS|10|12||2028|179|82
Gordon Chan Kum Tong|PR|25|AUS|10|12||2027|173|92|c
Logan Spinks|PR|21|AUS|10|12||2027|188|101|c
Connor Votano|HB|20|AUS|10|13|KICK|2028|190|90|c
Jesse McLean|WG|22|AUS|10|12||2028|185|90|c
Alex Conti|CE|20|AUS|8|12|DEV|2028
Kaawyn Patterson|WG|19|AUS|8|12|DEV|2028
Jed Reardon|SR|21|AUS|8|12|DEV|2028
Kade Dykes|FB|25|AUS|10|12|CUP|2027|187|92
Chelden Hayward|WG|22|AUS|10|12|CUP|2027
Nick O'Meley|WG|28|AUS|10|12|CUP|2027|185|97
Joseph Teaupa|FE|21|AUS|10|12|CUP|2027
Lyncoln Cliffe|LK|22|AUS|10|12|CUP|2027
Chase Paterson|SR|22|AUS|10|12|CUP|2027
Broden Konz|FB|22|AUS|9|12|CUP|2027` },
{ id: 'CRO', name: 'Cronulla-Sutherland Sharks', short: 'Sharks', region: 'NSW', colours: ['#00a9d8', '#000000'], ground: 'Ocean Protect Stadium', rep: 15, players: `

William Kennedy|FB|29|AUS|15|15|KICK|2027|185|92|c
Ronaldo Mulitalo|WG|27|NZL|15|15|AIR,PACE|2028|190|95|c
Michael Gabrael|CE|22|AUS|11|14||2029|180|93|c
KL Iro|CE|27|NZL|14|14|PACE|2029|185|94|c
Sam Stonestreet|WG|24|AUS|12|14|PACE|2029|193|97|c
Braydon Trindall|FE|27|AUS|14|14|KICK|2031|180|90|c
Nicho Hynes|HB|30|AUS|16|16|KICK,GK,PACE|2029|188|90|c
Addin Fonua-Blake|PR|31|TON|17|17|BIG,OFFL,ENG|2028|189|123|c
Blayke Brailey|HK|28|AUS|15|16|ENG,TACK|2030|180|80|c
Owen Trout|PR|27|ENG|13|14|BIG|2028|191|102|c
Briton Nikora|SR|29|NZL|15|15|TACK|2027|185|94|c
Teig Wilton|SR|27|AUS|14|14|ENG|2030|186|100|c
Jesse Colquhoun|LK|25|AUS|12|13||2030|190|106|c
Hohepa Puru|HK|24|NZL|11|13||2028|177|92|c
Oregon Kaufusi|PR|27|TON|13|13|BIG|2027|188|114|c
Billy Burns|SR|28|AUS|11|13||2028|191|104|c
Thomas Hazelton|PR|28|AUS|12|13||2028|198|116|c
Riley Jones|CE|25|AUS|10|12||2027|190|92|c
Liam Ison|CE|22|AUS|10|12||2027|180|80|c
Felix Fa'atili|WG|21|SAM|10|13||2028|||c
Leo Jaques|HB|20|AUS|9|13|KICK|2029|||c
Thomas Dellow|SR|22|AUS|10|12||2027|||c
Riley Pollard|PR|21|AUS|9|12||2028|177|83|c
Harrison Hassett|HB|22|AUS|10|12||2027|||c
Blake Hosking|CE|21|AUS|9|12||2027|||c
Brad Fearnley|PR|22|AUS|9|12||2027|||c
Tuku Hau Tapuha|SR|25|NZL|10|12||2028|196|114|c
Kristian Dixon|WG|23|AUS|10|12|CUP|2027|186|97
Taj Ford|FE|22|AUS|10|12|CUP|2027|183|86
Jontay-Junior Betham-Misa|PR|24|AUS|10|12|CUP|2027|185|105
Jayden Berrell|HK|31|AUS|10|12|CUP|2027|177|87
Kobie Wilson|HK|23|AUS|10|12|CUP|2027|175|86
Jaxon Lavender|SR|22|AUS|10|12|CUP|2027|185|96
Sam McCulloch|LK|21|AUS|9|12|CUP|2027` },
{ id: 'DOL', name: 'Dolphins', short: 'Dolphins', region: 'QLD', colours: ['#c8102e', '#ffd100'], ground: 'Suncorp Stadium', rep: 13, players: `

Hamiso Tabuai-Fidow|FB|25|SAM|17|18|PACE,STEP|2029|186|89|c
Tevita Naufahu|WG|21|TON|11|14|PACE|2029|183|87|c
Herbie Farnworth|CE|27|ENG|16|16|STEP|2027|190|106|c
Jack Bostock|CE/WG|23|AUS|13|14|PACE|2027|194|97|c
Selwyn Cobbo|WG|24|AUS|15|16|PACE,AIR|2031|192|105|c
George Williams|FE|32|ENG|14|14|KICK,LEAD|2028|180|91|c
Isaiya Katoa|HB|23|TON|16|18|KICK,LEAD|2028|181|91|c
Tom Flegler|PR|27|AUS|15|16|BIG|2027|190|110|c
Jeremy Marshall-King|HK|31|AUS|13|13||2028|186|83|c
Tom Gilbert|PR|26|AUS|15|15|BIG,ENG|2028|185|100
Kulikefu Finefeuiaki|SR|23|TON|13|14|BIG|2029|190|105|c
Connelly Lemuelu|SR|28|SAM|13|13||2027|190|106|c
Max Plath|HK/SR|25|AUS|14|15|TACK,ENG|2028|178|87|c
Kurt Donoghoe|HB|25|AUS|11|14|KICK,GK|2028|178|90|c
Francis Molo|PR|32|AUS|12|12|BIG|2028|183|112|c
Morgan Knowles|LK|30|ENG|13|13|TACK,ENG|2027|181|96|c
Felise Kaufusi|PR|34|TON|12|12|TACK|2027|189|109|c
Trai Fuller|FB|29|AUS|11|12||2027|170|78|c
Brad Schneider|FE|26|AUS|12|13|KICK|2028|184|88|c
Sebastian Su'a|SR|23|SAM|11|12||2029|196|110|c
Elijah Rasmussen|WG|22|AUS|10|12||2027|193|109|c
John Fineanganofo|PR|21|TON|10|12||2027|||c
Lewis Symonds|CE|21|AUS|10|12||2028|188|97|c
Kilarney Lavender|HK|20|AUS|10|14||2030|||c
Zac Garton|SR|20|AUS|10|12||2028|183|102|c
LJ Nonu|CE|21|NZL|10|12||2027|185|97|c
Kain Anderson|SR|24|AUS|10|12||2028
Brian Pouniu|SR/CE|19|NZL|10|12||2028|185|96
Tyreece Tait|WG|21|AUS|8|12|DEV|2028|193|90
Kyle Coghill|FB|29|AUS|10|12|CUP|2027|187|98
Cooper Marshall|FB|25|AUS|10|12|CUP|2027|183|95
Steven Numambo|WG|25|AUS|10|12|CUP|2027
Bob Tenza|WG|24|AUS|10|12|CUP|2027
Jude Saldanha|CE|24|AUS|10|12|CUP|2027
Blake Anders|CE|23|AUS|10|12|CUP|2027
Montel Lisala|CE|25|AUS|10|12|CUP|2027` },
{ id: 'GLD', name: 'Gold Coast Titans', short: 'Titans', region: 'QLD', colours: ['#009fdf', '#ffcb05'], ground: 'Cbus Super Stadium', rep: 11, players: `

Keano Kini|FB|22|NZL|14|16|PACE|2030|177|84|c
Max Feagai|CE|26|SAM|12|12||2027|186|97|c
AJ Brimson|CE/FB|28|AUS|14|14|STEP,OVS|2027|181|89|c
Mawene Hiroti|CE|27|NZL|12|12||2028|187|95|c
Jojo Fifita|WG/CE|24|TON|14|16|PACE|2029|183|91|c
Jayden Campbell|FE|27|AUS|14|15|KICK,GK|2031|183|80|c
Zane Harrison|HB|20|AUS|11|15|KICK|2029|176|84|c
Tino Fa'asuamaleaui|PR|27|SAM|17|17|BIG,LEAD,ENG|2030|197|115|c
Oliver Pascoe|HK|27|AUS|11|13||2027|183|83|c
Moeaki Fotuaika|PR|27|TON|15|15|BIG|2027|185|110|c
Beau Fermor|SR|28|AUS|14|15|ENG|2029|189|105|c
Arama Hau|SR|22|NZL|12|13||2028|191|107|c
Chris Randall|LK|31|AUS|13|13|TACK|2027|183|92|c
Luke Sommerton|HK|27|AUS|10|12||2027|181|92|c
Kurtis Morrin|SR|26|AUS|12|13||2029|177|95|c
Klese Haas|PR|24|AUS|12|12||2029|185|104|c
Luke Hanson|FE|23|NZL|10|13||2028|174|82|c
Jensen Taumoepeau|WG|26|TON|10|13||2027|193|100|c
Adam Christensen|SR|24|AUS|10|12||2027|190|101|c
Jaylan De Groot|CE/WG|24|AUS|10|13||2027|189|91|c
Tony Francis|PR|24|NZL|12|12||2027|187|97|c
Brock Gray|HK|30|AUS|10|12||2027|188|102|c
Sunny Kama|PR|20|AUS|10|12||2027|||c
Lachlan Ilias|HB|26|AUS|12|12|KICK|2027|184|93|c
Josh Patston|CE|28|AUS|11|13||2028|189|107|c
Tyler Pereira|WG|21|AUS|10|13||2029|||c
Siale Faeamani|SR|22|TON|10|12||2027|175|94|c
Dean Ieremia|WG|25|NZL|11|13||2028|179|91|c
Elijah Salesa-Leaumoana|SR|22|SAM|10|13||2029|189|100|c
Jai Bilish|HB|19|AUS|8|12|DEV|2027
Fynn Laffranchi|SR|19|AUS|8|12|DEV|2027
Bodhi Sharpley|FB|20|AUS|8|13|DEV|2029|||c
Julian Christian|FB|29|AUS|10|12|CUP|2027
Jack Smith|FB|24|AUS|10|12|CUP|2027
Tim Carson|WG|22|AUS|10|12|CUP|2027
Brenton Baira|CE|24|AUS|10|12|CUP|2027|187|88` },
{ id: 'MAN', name: 'Manly Warringah Sea Eagles', short: 'Sea Eagles', region: 'NSW', colours: ['#6f163d', '#ffffff'], ground: '4 Pines Park', rep: 15, players: `

Tom Trbojevic|FB|30|AUS|17|17|STEP,INJ|2029|194|102|c
Lehi Hopoate|WG|22|TON|13|15||2027|190|84|c
Tolutau Koula|CE|24|TON|15|16|PACE|2031|180|88|c
Clayton Faulalo|CE|26|SAM|12|14||2029|188|92|c
Jason Saab|WG|26|AUS|14|14|PACE|2029|199|101|c
Luke Brooks|FE|32|AUS|14|14|KICK|2027|180|88|c
Joey Walsh|HB|20|AUS|12|15|KICK|2029|182|87|c
Jake Trbojevic|LK|33|AUS|15|15|TACK,LEAD,ENG|2027|185|107|c
Brandon Wakeham|HK|28|AUS|12|12||2028|172|78|c
Taniela Paseka|PR|29|TON|14|14|BIG|2029|197|120|c
Haumole Olakau'atu|SR|28|TON|16|16|BIG,TACK|2031|196|113|c
Ben Trbojevic|SR|25|AUS|13|13||2029|193|105|c
Caleb Navale|LK|23|FIJ|12|14|OVS|2027|178|100|c
Jake Simpkin|HK|25|AUS|11|11||2028|181|93|c
Ethan Bullemor|SR|27|AUS|12|12||2029|190|110|c
Kobe Hetherington|PR|27|AUS|13|13|TACK|2029|184|95|c
Kayliss Fatialofa|SR|22|SAM|11|13||2029|||c
Simione Laiafi|PR|20|TON|10|13||2028|191|116|c
Starford To'a|WG|26|TON|12|12||2028|183|97|c
Hugo Hart|CE|22|AUS|10|12||2027|||c
Onitoni Large|CE|19|TON|11|14||2029|180|83|c
Davvy Moale|PR|23|NZL|12|13|BIG|2029|186|112|c
Navren Willett|FB|21|AUS|10|13||2027|200|105|c
Jackson Shereb|SR|25|AUS|10|12||2027|187|100|c
Josh Feledy|CE|22|AUS|10|12||2028|180|91|c
Ashton Large|FE|21|TON|10|13||2029|||c
Toni Mataele|WG|24|TON|10|12||2028|188|108
Corey Waddell|SR|30|AUS|12|12||2027|190|102|c
Tex Hoy|FB|27|AUS|10|12|CUP|2027|184|91
Braith Alexander|FB|24|AUS|10|12|CUP|2027
Samuel Loizou|CE|24|AUS|10|12|CUP|2027|188|96
Beau Newlands|WG|22|AUS|10|12|CUP|2027
Tyler Melrose|HB|22|AUS|10|12|CUP|2027
Aaron Schoupp|PR|25|AUS|10|12|CUP|2027|183|102
Thomas Demeio|HK|22|AUS|10|12|CUP|2027
Zaidas Muagututia|HK|22|AUS|10|12|CUP|2027` },
{ id: 'MEL', name: 'Melbourne Storm', short: 'Storm', region: 'VIC', colours: ['#632390', '#ffd100'], ground: 'AAMI Park', rep: 19, players: `

Sua Fa'alogo|FB|23|SAM|13|16|PACE|2031|175|82|c
Xavier Coates|WG|25|PNG|17|17|AIR,PACE|2029|194|108|c
Jack Howarth|CE|24|AUS|14|15||2027|193|105|c
Bronson Xerri|CE|26|AUS|14|15|BIG|2029|187|99|c
Jamayne Isaako|WG|30|NZL|14|14|GK,PACE|2028|180|95|c
Cameron Munster|FE|32|AUS|17|17|STEP,KICK|2027|185|89|c
Jahrome Hughes|HB|32|NZL|18|18|KICK,LEAD|2030|183|90|c
Josh King|PR|31|AUS|13|13|ENG|2027|187|105|c
Harry Grant|HK|29|AUS|18|18|ENG,PACE|2027|177|87|c
Stefano Utoikamanu|PR|26|TON|15|16|BIG,ENG|2027|194|115|c
Cooper Clarke|SR|20|AUS|12|15||2032|188|110|c
Eliesa Katoa|SR|27|TON|16|17|TACK|2027|193|110|c
Trent Loiero|LK|26|AUS|14|15|ENG|2028|192|104|c
Alec MacDonald|LK|25|AUS|12|12|ENG|2028|185|98|c
Kelma Tuilagi|SR|28|SAM|14|14|BIG|2027|188|109|c
Oryn Keeley|SR|24|AUS|12|13||2028|187|98|c
Ativalu Lisati|SR|26|SAM|12|14||2030|183|99|c
Trent Toelau|HK|27|SAM|11|12||2027|180|87|c
Moses Leo|WG|29|NZL|12|12|PACE|2029|186|96|c
Gabriel Satrick|CE|22|AUS|10|13||2028|||c
Hayden Watson|FB|20|AUS|10|14|PACE|2032|||c
Jai Bowden|HB|20|AUS|10|14|KICK|2030|177|83|c
Manaia Waitere|CE|25|NZL|10|13||2027|183|93|c
Stanley Huen|PR|21|AUS|10|13||2028|182|93|c
Jack Hetherington|PR|30|AUS|12|12||2027|190|107|c
Hugo Peel|WG|22|AUS|10|13||2029|||c
Adam Pompey|CE|28|NZL|13|13||2028|190|101|c
Cooper Bai|LK|20|PNG|10|14||2030|192|104|c
Preston Conn|FB|22|AUS|8|13|DEV|2027
Alize Clarke|WG|22|AUS|10|12|CUP|2027
Liam Williams|CE|22|AUS|10|12|CUP|2027
K-CI Newton-Whare|PR|23|AUS|10|12|CUP|2027
Jak Goulding|FE|21|AUS|9|12|CUP|2027
Jerry Musu|HB|21|AUS|9|12|CUP|2027
Zayvian Langkilde-Fale|PR|21|AUS|9|12|CUP|2027` },
{ id: 'NEW', name: 'Newcastle Knights', short: 'Knights', region: 'NSW', colours: ['#003b73', '#ee3524'], ground: 'McDonald Jones Stadium', rep: 14, players: `

Kalyn Ponga|FB|28|AUS|17|17|STEP,INJ|2030|184|92|c
Greg Marzhew|WG|29|AUS|13|13||2029|177|104|c
Bradman Best|CE|25|AUS|15|16|BIG|2027|182|103|c
Fletcher Sharpe|CE|22|AUS|14|16|PACE|2028|186|86|c
Dominic Young|WG|25|ENG|15|16|PACE,AIR|2030|200|107|c
Sandon Smith|FE|24|AUS|13|15|KICK|2029|176|82|c
Dylan Brown|HB|26|NZL|15|16|STEP,KICK|2035|183|89|c
Jacob Saifiti|PR|30|FIJ|14|14|BIG|2027|195|114|c
Phoenix Crossland|HK|26|AUS|13|13||2028|183|100|c
Trey Mooney|PR|24|AUS|12|14||2029|188|106|c
Dylan Lucas|SR|26|AUS|14|16|TACK|2030|184|96|c
Jermaine McEwen|SR|21|AUS|12|14||2028|185|106|c
Mat Croker|LK|27|AUS|12|14||2027|191|108|c
Harrison Graham|HK|25|AUS|11|13||2027|177|83|c
Cody Hopwood|PR|20|AUS|11|13||2028|196|105|c
Marata Niukore|SR|30|COK|13|13|BIG|2029|191|106
Francis Manuleleua|SR|22|SAM|11|13||2028|186|110|c
Thomas Cant|SR|24|AUS|11|12||2028|181|96|c
Fletcher Hunt|FB|21|AUS|10|13||2028
Lachlan Crouch|HB|24|AUS|10|12||2028|191|106|c
Matthew Hunter|CE|22|AUS|10|12||2028|185|86
Asu Kepaoa|CE|27|SAM|11|12||2027|185|100|c
Wil Sullivan|WG|23|AUS|10|12||2028|194|100|c
Peter Hola|PR|27|TON|10|13||2027|192|109|c
Pasami Saulo|PR|28|SAM|12|12||2027|190|111|c
Matt Arthur|HK|22|AUS|10|12||2027|175|83|c
Finau Latu|PR|20|TON|11|13||2029|||c
Fletcher Baker|PR|27|AUS|12|12||2027|194|107|c
Toby Winter|HB|19|AUS|8|12|DEV|2029|183|88|c
Diesel Hagan|SR|19|AUS|8|12|DEV|2027
Siteni Taukamo|WG|22|AUS|10|12|CUP|2027|185|90
Melchizedek Nonu|WG|22|AUS|10|12|CUP|2027
Mitch Henderson|FE|23|AUS|10|12|CUP|2027
Blake Woodford|LK|23|AUS|10|12|CUP|2027|188|106
Jacob Taulani|SR|22|AUS|10|12|CUP|2027|185|100
Liam Wilkinson|FB|21|AUS|9|12|CUP|2027` },
{ id: 'NQL', name: 'North Queensland Cowboys', short: 'Cowboys', region: 'QLD', colours: ['#002b5c', '#ffdd00'], ground: 'Qld Country Bank Stadium', rep: 14, players: `

Jaxon Purdue|CE/FE|21|AUS|13|15||2030|186|83|c
Sione Katoa|WG|29|TON|14|14|PACE|2028|180|88|c
Jesse Ramien|CE|29|AUS|13|13|BIG|2028|184|98|c
Tom Chester|CE|25|AUS|13|14||2029|182|89|c
Braidon Burns|WG|30|AUS|12|12||2028|187|98|c
Jake Clifford|FE|29|AUS|13|13|KICK,GK|2028|184|95|c
Tom Dearden|HB|25|AUS|16|17|KICK,ENG|2029|177|87|c
Thomas Mikaele|PR|29|SAM|12|12|BIG|2028|192|115|c
Reed Mahoney|HK|28|AUS|15|15|ENG|2028|175|86|c
Jason Taumalolo|PR|33|TON|14|14|BIG,ENG|2027|190|118|c
Heilum Luki|SR|25|NZL|13|14||2029|195|103|c
Jeremiah Nanai|SR|24|SAM|15|17|AIR,BIG,OVS|2027|186|104|c
Reuben Cotter|LK|28|AUS|16|16|ENG,TACK|2028|180|95|c
Soni Luke|HK|31|SAM|11|11||2027|178|85|c
Griffin Neame|PR|26|AUS|14|15|BIG|2029|193|106|c
Coen Hess|PR|30|AUS|13|13|BIG|2027|190|114|c
Kaiden Lahrs|PR|21|AUS|11|13||2027|190|104|c
Joe Chan|SR|24|AUS|11|13||2028|190|99|c
Zac Laybutt|CE|25|PNG|13|15|OVS|2027|190|94|c
Robert Derby|WG|24|AUS|11|13||2028|193|99|c
James Walsh|HK|21|AUS|10|12||2028|||c
Ethan King|CE|24|AUS|10|13||2027|180|90|c
Mason Kira|SR|21|AUS|10|12||2027|184|103|c
Ronald Philitoga|PR|25|SAM|10|12||2027|||c
Liam Sutton|FE|23|AUS|10|12||2027|191|92|c
Archie Mesritz|HB|19|AUS|8|12|DEV|2027
Fanafou Seve|PR|21|SAM|8|12|DEV|2027|191|124
Jake Elliott|CE|21|AUS|8|12|DEV|2027|||c
Xavier Kerrisk|SR|21|AUS|8|12|DEV|2027
Matthew Watts|WG|19|AUS|8|12|DEV|2027
Leeroy Weatherall|FB|20|AUS|8|12|DEV|2027|||c
Lennix Tovo|FB|25|AUS|10|12|CUP|2027|180|81
Raydan Burns|FB|22|AUS|10|12|CUP|2027
Creedence Toia|WG|26|AUS|10|12|CUP|2027
Jimmy Ngutlik|WG|26|AUS|10|12|CUP|2027|186|96
McKenzie Baker|CE|22|AUS|10|12|CUP|2027` },
{ id: 'PAR', name: 'Parramatta Eels', short: 'Eels', region: 'NSW', colours: ['#006eb5', '#ffd200'], ground: 'CommBank Stadium', rep: 14, players: `

Isaiah Iongi|FB|23|SAM|14|16|PACE|2030|180|86|c
Jordan Samrani|CE|25|AUS|11|14||2027|191|104|c
Will Penisini|CE|24|TON|14|15|BIG|2028|183|101|c
Brian Kelly|CE|30|AUS|13|13||2028|181|94|c
Bailey Simonsson|WG|29|NZL|13|13||2027|185|100|c
Jarome Luai|FE|30|SAM|16|16|STEP,LEAD,OVS|2027|184|90|c
Mitchell Moses|HB|32|AUS|16|16|KICK,GK,LEAD|2029|182|87|c
J'maine Hopgood|PR|27|AUS|14|14|ENG|2027|185|102|c
Tallyn Da Silva|HK|21|AUS|13|15||2029|182|89|c
Junior Paulo|PR|33|SAM|14|14|BIG,OFFL,LEAD|2027|185|110|c
Jack Williams|SR|30|AUS|11|11||2030|184|98|c
Jaydn Su'A|SR|29|SAM|13|13|BIG|2029|188|100
Saxon Pryke|LK|23|AUS|11|14||2028|183|100
Kitione Kautoga|SR|24|TON|11|13||2027|185|104|c
Sam Tuivaiti|PR|22|SAM|11|15|BIG|2030|193|116|c
Luca Moretti|SR|26|AUS|11|13||2027|188|102|c
Spencer Leniu|PR|26|SAM|14|15|BIG|2030|183|110|c
Araz Nanva|CE|23|AUS|10|12||2027|||c
Ronald Volkman|FE|24|AUS|12|14||2028|179|91|c
William Latu|PR|23|TON|10|12||2027|||c
Jezaiah Funa-Iuta|CE|20|SAM|10|13||2027|175|104|c
Ryley Smith|HK|24|AUS|11|12||2027|175|85|c
Matt Doorey|SR|26|AUS|10|13||2027|185|101|c
Christopher Petrus|WG|21|AUS|10|12||2028
Ryda Talagi|FB|20|AUS|10|14||2029|189|112|c
Charlie Guymer|SR/PR|22|AUS|10|13||2028|182|98|c
Harrison Edwards|SR|26|AUS|11|12||2027|186|96|c
Teancum Brown|PR|22|AUS|10|12||2028|188|108|c
Joash Papalii|FB/FE|22|AUS|11|12||2027|175|84|c
James Schiller|WG|25|AUS|11|11||2028|190|95|c
Lorenzo Talataina|CE|20|SAM|8|12|DEV|2027
Devonte Vaivela|WG|22|AUS|10|12|CUP|2027
Siamani Leuluai|CE|22|AUS|10|12|CUP|2027
Tyrese Lokeni|SR|22|AUS|10|12|CUP|2027
Max Tupou|LK|22|AUS|10|12|CUP|2027
Kruz Niutili-Schmidt|FB|21|AUS|9|12|CUP|2027` },
{ id: 'PEN', name: 'Penrith Panthers', short: 'Panthers', region: 'NSW', colours: ['#1b1b1b', '#e21b4d'], ground: 'Penrith Stadium', rep: 20, players: `

Dylan Edwards|FB|31|AUS|17|17|ENG,DUR|2028|183|94|c
Thomas Jenkins|WG|25|AUS|13|13||2029|188|94|c
Casey McLean|CE/WG|20|AUS|13|16|PACE|2030|187|95|c
Paul Alamoti|CE|23|SAM|14|16|BIG|2029|183|98|c
Brian To'o|WG|28|SAM|16|16|BIG,ENG,OVS|2027|182|97|c
Blaize Talagi|FE|21|AUS|14|17|STEP|2027|188|90|c
Nathan Cleary|HB|29|AUS|19|19|KICK,GK,LEAD|2027|182|92|c
Moses Leota|PR|31|NZL|14|14|BIG|2030|182|107|c
Mitch Kenny|HK|29|AUS|14|14|ENG,TACK|2031|183|90|c
Lindsay Smith|PR|27|AUS|15|16|BIG,ENG|2029|194|106|c
Isaiah Papali'i|SR|28|SAM|14|14|BIG|2030|182|111|c
Liam Martin|SR|29|AUS|16|16|TACK,ENG|2027|183|103|c
Isaah Yeo|LK|32|AUS|17|17|LEAD,ENG,TACK|2030|195|106|c
Jack Cogger|HB|29|AUS|12|12|KICK|2028|176|90|c
Luke Garner|SR|31|AUS|13|13||2028|190|94|c
Luron Patea|PR|22|NZL|12|13||2027|||c
Billy Phillips|SR|22|AUS|11|14||2029|||c
Izack Tago|CE|24|SAM|14|15||2028|184|93|c
Jaxen Edgar|FB|21|AUS|10|13||2028|||c
Sione Fonua|CE|27|TON|10|12||2027|||c
Billy Scott|PR|22|AUS|10|12||2027|||c
Zakauri Clarke|WG|22|AUS|10|12||2028|||c
Liam Le Blanc|PR|22|AUS|12|12||2027|185|98|c
Tom Ale|PR|27|NZL|11|12||2027|184|109|c
Kalani Leuluai-Going|SR|23|NZL|10|12||2027|||c
Jett Cleary|SR|21|AUS|10|13||2028|182|84|c
Patrick Moimoi|PR|23|AUS|10|12||2027|185|103|c
Nick Murphy|WG|22|AUS|10|12|CUP|2027
Jirah Liddiard|WG|23|AUS|10|12|CUP|2027
Keahn Skipps|FE|22|AUS|10|12|CUP|2027
Kurt Falls|HB|30|AUS|10|12|CUP|2027|184|92
Josh Ruxton|PR|22|AUS|10|12|CUP|2027
Vea Tapa'atoutai|HK|27|AUS|10|12|CUP|2027
Cayne Nicholas|SR|23|AUS|10|12|CUP|2027|181|98
Jenson Tuaoi|FB|21|AUS|9|12|CUP|2027
Jakeb Vailalo|LK|21|AUS|9|12|CUP|2027` },
{ id: 'PTH', name: 'Perth Bears', short: 'Bears', region: 'WA', colours: ['#d11f2f', '#111111'], ground: 'HBF Park', rep: 10, players: `

Te Hurinui Twidle|FB|22|NZL|11|14||2029
Harry Newman|WG/CE|27|ENG|14|14||2028|184|93
Sean Russell|CE|24|AUS|13|14|GK|2030|188|98
Gehamat Shibasaki|CE|29|AUS|13|13||2028|187|96
Nick Meaney|WG/FB|29|AUS|15|15|GK|2029|187|90
Jack Cole|FE|23|AUS|12|14||2029|187|89
Toby Sexton|HB|26|AUS|13|13|KICK|2028|184|86
Liam Henry|PR|25|AUS|12|13||2030
Tyran Wishart|HK|27|AUS|13|14||2031|182|89
Corey Horsburgh|PR|29|AUS|14|14|BIG,OFFL|2029|189|105
Scott Sorensen|SR|33|AUS|12|12|TACK|2028|183|100
Josh Curran|SR|27|AUS|13|13|TACK|2029|185|104
Morgan Smithies|LK|26|ENG|14|15|TACK,ENG|2031|185|101
Siosifa Talakai|CE/SR|29|TON|13|13|BIG|2029|178|100
Mikolaj Oledzki|PR|28|ENG|14|14|BIG,ENG|2029|191|112|c
James McDonnell|LK|27|ENG|13|13|TACK|2028|187|100
Iszac Fa'asuamaleaui|SR|25|SAM|12|14||2028|194|110
Tyson Smoothy|HK|27|AUS|11|11||2029|181|97
Chris Vea'ila|PR|24|TON|11|13||2028|186|97
Luke Laulilii|CE|20|SAM|11|13||2028|175|90
Blake Wilson|WG|26|AUS|11|12||2028|186|95
Kit Laulilii|SR|22|SAM|10|13||2028|178|107
Jope Rauqe|WG|22|FIJ|11|13|PACE|2028
Mason Barber|FB|22|AUS|10|13||2029
Niwhai Puru|HB/FE|24|NZL|10|13||2028|178|91
Mavrik Geyer|SR|26|AUS|11|12||2028|191|106
Luke Smith|HK|23|ENG|10|12||2028|182|91
Jonathan Sua|WG|22|SAM|10|13||2029|189|88
Zac Herdegen|HB|21|AUS|8|12|DEV|2027
Heath Mason|FB|21|AUS|8|12|DEV|2027|176|88|c
Cooper Watters|WG|19|AUS|8|12|DEV|2027
Jake Toby|FB|29|AUS|10|12|CUP|2027|178|77
Abiarthur Toi Tuilaepa|WG|24|AUS|10|12|CUP|2027
Ammaron Gudgeon|CE|22|AUS|10|12|CUP|2027
Ethyn Martin|CE|24|AUS|10|12|CUP|2027
Tuipulotu Katoa|WG|27|AUS|10|12|CUP|2027|184|88` },
{ id: 'SOU', name: 'South Sydney Rabbitohs', short: 'Rabbitohs', region: 'NSW', colours: ['#00843d', '#e4002b'], ground: 'Accor Stadium', rep: 16, players: `

Jye Gray|FB|22|AUS|12|14||2029|170|78|c
Campbell Graham|WG/CE|27|AUS|14|14|TACK|2027|197|99|c
Latrell Mitchell|CE/FB|29|AUS|16|16|BIG,GK,INJ|2027|193|105|c
Jack Wighton|CE/FE|34|AUS|14|14|BIG,KICK|2027|190|96|c
Alex Johnston|WG|32|PNG|14|14|PACE,OVS|2027|185|95|c
Cody Walker|FE|37|AUS|13|13|STEP|2028|179|90|c
Ashton Ward|HB|23|AUS|11|14|KICK|2028|183|74|c
Payne Haas|PR|27|AUS|19|19|BIG,ENG,DUR|2028|194|119|c
Brandon Smith|HK|30|NZL|14|14|STEP|2028|180|98|c
Tevita Tatola|PR|30|TON|14|14|BIG|2028|183|114|c
David Fifita|SR|27|TON|15|15|BIG,PACE|2029|186|115|c
Tallis Duncan|SR|24|AUS|13|15||2030|186|98|c
Cameron Murray|LK|29|AUS|16|16|ENG,LEAD,TACK|2028|184|96|c
Peter Mamouzelos|HK|26|AUS|11|12||2027|178|85|c
Sean Keppie|PR|28|AUS|12|12||2028|193|110|c
Lachlan Hubner|LK|27|AUS|11|13||2028|180|95|c
Euan Aitken|SR|31|AUS|13|13||2027|182|96|c
Latrell Siegwalt|CE|25|AUS|10|13||2027|182|86|c
Jayden Sullivan|HB|25|AUS|12|12|KICK|2027|174|80|c
Edward Kosi|WG|28|NZL|12|13||2027|193|107|c
Bronson Garlick|HK|31|AUS|10|12||2027|185|92|c
Matthew Humphries|SR|20|AUS|10|12||2027|178|83|c
Elijah Keung|CE|21|AUS|10|12||2027|191|110|c
Tyrone Munro|WG|22|AUS|12|15|PACE|2027|187|85|c
Talanoa Penitani|CE|22|TON|10|12||2027|185|94|c
Jonah Glover|FB|24|AUS|10|12||2027|178|88|c
Isaiah Tass|CE|27|PNG|13|13||2027|185|94|c
Jamie Humphreys|HB|25|AUS|11|13|KICK|2028|183|94|c
Taane Milne|CE|31|NZL|11|11||2027|183|99|c
Maddax Fui|PR|19|SAM|8|12|DEV|2027|188|104
Dayne Jennings|CE|19|AUS|8|12|DEV|2028|181|85|c
John Radel|SR|23|AUS|8|12|DEV|2027|190|100
Dean Tauaa|WG|19|SAM|8|12|DEV|2027|179|98
Logan Dickson|FB|22|AUS|10|12|CUP|2027
Jordi Mazzone|WG|22|AUS|10|12|CUP|2027
Bayleigh Bentley-Hape|LK|26|AUS|10|12|CUP|2027|188|90` },
{ id: 'STI', name: 'St George Illawarra Dragons', short: 'Dragons', region: 'NSW', colours: ['#e2231a', '#ffffff'], ground: 'Netstrata Jubilee Stadium', rep: 12, players: `

Scott Drinkwater|FB|29|AUS|15|15|STEP,KICK|2029|181|91|c
Phillip Sami|WG|29|SAM|12|12||2029|186|97|c
Daniel Atkinson|FE/HB|26|AUS|12|13||2028|185|89|c
Moses Suli|CE|28|TON|13|13|BIG|2027|189|109|c
Valentine Holmes|CE|31|AUS|14|14|GK,PACE|2027|181|94|c
Kodi Nikorima|FE|32|NZL|13|13|KICK|2028|174|82|c
Luke Metcalf|HB|28|ENG|13|14|KICK,GK|2029|183|86|c
Toby Couchman|PR|23|AUS|14|15|TACK|2030|188|102|c
Jacob Liddle|HK|30|AUS|11|11||2028|184|91|c
Keaon Koloamatangi|PR/SR|28|TON|15|15|TACK|2031|191|110|c
Dylan Egan|SR|22|AUS|12|13||2029|181|98|c
Hamish Stewart|SR|22|AUS|12|14||2029|||c
Ryan Couchman|LK|23|AUS|12|14||2030|188|100|c
Connor Watson|HK|30|AUS|13|13|STEP,OVS|2027|177|89|c
Jacob Webster|SR|23|AUS|10|12||2028|||c
Jacob Halangahu|PR|20|TON|11|13||2029|185|112|c
Loko Pasifiki Tonga|PR|21|TON|12|13|BIG|2029|196|116|c
Hayden Buchanan|CE|21|AUS|10|12||2027|179|88|c
Clint Gutherson|FB|32|AUS|13|13|ENG,LEAD,GK|2027|190|96|c
Cyrus Stanley-Traill|WG|21|AUS|10|12||2027|||c
Lyhkan King-Togia|FE|21|AUS|11|13||2027|180|92|c
David Fale|WG|26|SAM|10|12||2027|190|100|c
Kyle Flanagan|HB|28|AUS|13|13|KICK,GK|2027|183|85|c
Kade Reed|HB|20|AUS|10|12||2028||80
Nick Tsougranis|HB|22|AUS|10|12||2027|184|100|c
Setu Tu|WG|28|SAM|11|12||2027|186|96|c
Connor Muhleisen|HK|26|AUS|10|12||2028||87|c
Haele Finau|FB|26|AUS|10|12|CUP|2027
Tom Kirk|WG|22|AUS|10|12|CUP|2027
Tyler Peckham-Harris|CE|21|AUS|10|12|CUP|2027
Brad Morkos|WG|24|AUS|10|12|CUP|2027|187|93
Joseph O'Neill|FE|23|AUS|10|12|CUP|2027|175|81
Ryan Hutchinson|PR|21|AUS|10|12|CUP|2027
Dylan Coutts|SR|22|AUS|10|12|CUP|2027
Matthew Alhazim|LK|22|AUS|10|12|CUP|2027
Nick Quinn|LK|21|AUS|9|12|CUP|2027` },
{ id: 'SYD', name: 'Sydney Roosters', short: 'Roosters', region: 'NSW', colours: ['#002b5c', '#e2231a'], ground: 'Allianz Stadium', rep: 18, players: `

James Tedesco|FB|34|AUS|15|15|LEAD|2028|184|95|c
Reuben Garrick|CE|29|AUS|14|14|GK|2029|188|98|c
Billy Smith|CE|27|AUS|13|13||2027|191|99|c
Robert Toia|CE|22|NZL|14|16||2029|183|100|c
Cody Ramsey|WG|27|AUS|12|13|PACE|2027|185|82|c
Hugo Savala|FE|24|AUS|13|15|KICK|2028|194|96|c
Sam Walker|HB|24|AUS|14|16|KICK,GK,OVS|2027|183|78|c
Lindsay Collins|PR|30|AUS|15|15|BIG,ENG|2028|194|106|c
Reece Robson|HK|28|AUS|15|15|ENG|2029|180|93|c
Naufahu Whyte|PR|24|NZL|14|15|BIG|2029|192|106|c
Salesi Foketi|SR|22|TON|12|12||2029|185|97|c
Siua Wong|SR|23|TON|13|15||2028|189|107|c
Victor Radley|LK|28|AUS|15|15|TACK,LEAD|2031|182|92|c
Benaiah Ioelu|HK|23|SAM|11|13||2028|180|91|c
Egan Butcher|SR|26|AUS|11|12||2027|187|96|c
Nat Butcher|SR|29|AUS|14|14|TACK|2029|184|97|c
Braden Uele|PR|32|NZL|12|12|BIG|2027|191|115|c
Rex Bassingthwaighte|WG|20|AUS|10|13||2028|183|85|c
Toby Rodwell|LK|21|AUS|10|13||2028|181|84|c
Taylor Losalu|WG|24|TON|10|12||2027|183|105|c
De La Salle Va'a|PR|21|SAM|11|14|BIG|2027|200|121|c
Tommy Talau|CE|26|SAM|12|12||2027|189|94|c
Blake Steep|LK|21|AUS|10|12||2028|187|99|c
Sam Verrills|HK|28|AUS|13|13||2027|183|86|c
Jackson Stewart|CE|20|AUS|10|12|CUP|2027|187|93
Ben Johnson|CE|25|AUS|10|12|CUP|2027
Tom Rodwell|WG|25|AUS|10|12|CUP|2027|178|87
Reece Foley|FE|22|AUS|10|12|CUP|2027|185|84
Hayden Barton|SR|22|AUS|10|12|CUP|2027|188|92
Max McCathie|SR|23|AUS|10|12|CUP|2027|188|99
Kanaan Magele|FB|20|AUS|9|12|CUP|2027|184|112
Charleston Te Rore|FB|18|AUS|9|12|CUP|2027|192|111
Owen Flaherty|FB|23|AUS|9|12|CUP|2027|181|83
Lachlan Dooner|HB|20|AUS|9|12|CUP|2027|193|95
Dietrich Roache|HK|25|AUS|9|12|CUP|2027|182|92|c` },
{ id: 'NZW', name: 'New Zealand Warriors', short: 'Warriors', region: 'NZ', colours: ['#1d1d1b', '#7ab800'], ground: 'Go Media Stadium', rep: 15, players: `

Taine Tuaupiki|FB|27|NZL|13|14||2029|178|83|c
Alofiana Khan-Pereira|WG|25|NZL|14|15|PACE|2028|183|85|c
Leka Halasima|CE|21|TON|14|17|PACE|2029|185|100|c
Ali Leiataua|CE|24|NZL|13|15|BIG|2027|188|102|c
Will Warbrick|WG|28|NZL|14|14|AIR|2029|193|105
Chanel Harris-Tavita|FE|27|SAM|14|15|STEP|2029|183|89|c
Tanah Boyd|HB|26|AUS|13|13|KICK|2029|176|86|c
James Fisher-Harris|PR|31|NZL|16|16|BIG,ENG,LEAD|2028|187|104|c
Wayde Egan|HK|29|AUS|14|14|ENG|2028|185|91|c
Jackson Ford|PR|29|NZL|13|13||2029|187|101|c
Jacob Laban|SR|22|NZL|13|15||2029|189|110|c
Kurt Capewell|SR|33|AUS|13|13|TACK|2027|189|100|c
Erin Clark|LK|29|NZL|14|14|ENG,TACK|2029|180|98|c
Samuel Healey|HK/LK|24|AUS|12|13||2027|186|89|c
Demitric Vaimauga|PR|22|NZL|13|14|BIG|2028|183|104|c
Sam McIntyre|SR|28|AUS|12|12|TACK|2028|190|103|c
Tanner Stowers-Smith|PR|22|NZL|11|13||2030|186|95|c
Te Maire Martin|HB|31|NZL|12|12||2027|181|87|c
Charnze Nicoll-Klokstad|FB|31|NZL|13|13|ENG|2027|182|96|c
Eddie Ieremia-Toeava|SR|22|NZL|11|13||2030|190|96|c
Haizyn Mellars|WG|22|NZL|10|13||2028|193|100|c
Dallin Watene-Zelezniak|WG|31|NZL|13|13|PACE|2028|186|97|c
Jye Linnane|HB|21|AUS|10|13||2028|179|89|c
Rocco Berry|CE|25|NZL|13|13|TACK|2027|191|96|c
Jason Salalilo|PR|21|SAM|10|13||2029|183|102|c
Grant Anderson|CE|27|NZL|12|12||2029|187|92
Riley Price|FB|25|NZL|10|13||2027|188|96|c
Thomas Fletcher|SR|23|NZL|10|13||2029|190|98|c
Bailey Biondi-Odo|HK|25|NZL|8|12|DEV|2027|173|85|c
Geronimo Doyle|FB|30|AUS|10|12|CUP|2027|178|92
Daeon Amituanai|CE|22|AUS|10|12|CUP|2027|183|92
Jack Thompson|FE|22|AUS|10|12|CUP|2027
Makaia Tafua|HK|22|AUS|10|12|CUP|2027|180|88
Maui Winitana-Patelesio|HB|20|AUS|9|12|CUP|2027|180|87
Tyson Hansen|PR|21|AUS|9|12|CUP|2027
Cooper Page-Wilson|SR|21|AUS|9|12|CUP|2027` },
{ id: 'WST', name: 'Wests Tigers', short: 'Tigers', region: 'NSW', colours: ['#f47920', '#000000'], ground: 'Campbelltown Sports Stadium', rep: 11, players: `

Jahream Bula|FB|25|FIJ|14|15|PACE|2030|187|93|c
Josh Addo-Carr|WG|31|AUS|14|14|PACE|2028|183|90|c
Taylan May|CE|25|SAM|13|14|BIG,PACE|2030|181|97|c
Jake Averillo|CE|26|AUS|13|13||2030|183|92|c
Sunia Turuva|WG|24|FIJ|14|14|PACE|2030|181|88|c
Latu Fainu|HK|21|TON|13|15|KICK|2027|183|88|c
Adam Doueihi|HB|28|AUS|13|13|KICK,GK|2029|190|97|c
Terrell May|PR|27|SAM|15|15|BIG,OFFL|2030|183|108|c
Api Koroisau|HK|34|FIJ|13|13|LEAD|2028|172|88|c
Alex Twal|LK|30|AUS|13|13|ENG,TACK|2029|190|104|c
Samuela Fainu|SR|23|TON|13|15|TACK|2029|194|109|c
Kai Pearce-Paul|SR|26|ENG|13|14||2028|198|108|c
Kurt Mann|HK|34|AUS|11|11||2027|184|88|c
Fonua Pole|PR|24|TON|13|14|BIG|2027|184|110|c
Sione Fainu|SR|25|TON|10|14||2029|183|110|c
Tyson Frizell|SR|35|AUS|11|11|LEAD|2027|183|108|c
Jayden Brailey|LK|30|AUS|12|12||2028|180|86|c
Jock Madden|HB|26|AUS|11|11|KICK|2027|180|85|c
Heamasi Makasini|CE|19|TON|11|14||2029|192|105|c
Alex Seyfarth|PR/LK|28|AUS|12|12||2028|191|105|c
Javon Andrews|HB|20|AUS|10|12||2028|190|98
Patrick Herbert|CE/WG|30|AUS|10|12||2027|181|94|c
Royce Hunt|PR|31|AUS|12|12|BIG|2027|183|114|c
Solomone Saukuru|CE|22|FIJ|11|12||2028|185|115|c
Ethan Roberts|HB|22|AUS|10|12||2027|192|106|c
Jared Haywood|HK|20|AUS|10|12||2028|181|84|c
Junior Tupou|WG|24|TON|10|13||2027|188|98|c
Jack Attard|PR|19|AUS|8|12|DEV|2027
Siotame Havea|SR|19|TON|8|12|DEV|2027
Tino Tavana|WG|22|SAM|8|12|DEV|2029|184|85|c
Brenden Naicori|CE|22|AUS|10|12|CUP|2027
Ben Stevanovic|FB|27|AUS|10|12|CUP|2027
Bailey Hodges|HK|23|AUS|10|12|CUP|2027|183|96
Vaka Aho|PR|23|AUS|10|12|CUP|2027
Lachlan Broederlow|SR|22|AUS|10|12|CUP|2027` },
  ],
};
