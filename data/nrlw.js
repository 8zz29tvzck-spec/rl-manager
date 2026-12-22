// NRLW 2027 squads: 2026 club lists updated with every 2027 gain, loss and release in the NRL.com NRLW signings tracker (21 Dec 2026).
// Players with no announced 2027 deal stay at their 2026 club; a few supplementary players fill gaps. 2026 lists from Rugby League Zone's NRLW 2026 season guide:
// https://rugbyleaguezone.com/nrlw/nrlw-2026-season-guide/  and positions from NRL.com round 1 team lists:
// https://www.nrl.com/news/2026/06/30/nrlw-team-lists-round-1/
// Ages, sizes and contract years: see tools/facts_2027.txt. Nations, ratings, and positions of players not named in round 1 are Claude's estimates.
// Line format: Name|Pos(/Pos2)|Age|Nation|CA|PA|Tags|ContractEnd
export const NRLW = {
  id: 'NRLW', name: 'NRLW', gender: 'F', tier: 1, season: 2027,
  clubs: [
{ id: 'BRIW', name: 'Brisbane Broncos', short: 'Broncos', region: 'QLD', colours: ["#6a0f2e", "#f6b519"], ground: 'Suncorp Stadium', rep: 19, players: `
Azalleyah Maaka|PR|26|AUS|10|12||2027
Bree Spreadborough|LK|28|AUS|12|13||2027|||c
Brianna Clark|PR|31|AUS|12|13||2028|177|89|c
Caitlin Urwin|WG|26|AUS|12|13||2027|165|63
Chelsea Lenarduzzi|SR|31|AUS|12|12|ENG|2027|178|95|c
Destiny Brill|FB|23|AUS|10|12||2027|178|73|c
Georgia Bartlett|CE|26|AUS|12|13||2029|||c
Jada Ferguson|HK|24|AUS|13|15||2029|167|66|c
Jesse Southwell|HB|22|AUS|16|17|KICK,GK,LEAD|2027|163|77|c
Julia Robinson|CE|29|AUS|16|16|BIG|2027|170|73|c
Kerri Johnson|WG|23|AUS|12|13||2027
Lauren Dam|SR|30|AUS|13|13||2027|169|74|c
Lillian Yarrow|PR|22|AUS|12|13||2027|183|85|c
Reegan Hicks|WG|20|AUS|10|12||2027|183|80|c
Rhemy Hinckesman|CE|24|AUS|11|12||2027
Romy Teitzel|SR|28|AUS|13|13|TACK|2027|176|72|c
Shannon Mato|FE|28|NZL|14|14|BIG,ENG|2027|179|86|c
Shalom Sauaso|HB|19|AUS|10|12||2027|||c
Skyla Adams|HK|21|AUS|10|12||2027|177|73
Tamika Upton|FB|29|AUS|19|19|PACE,STEP|2027|178|64|c
Tavarna Papalii|SR|21|AUS|10|12||2027|172|70|c
Annetta-Claudia Nu'uausala|PR|32|NZL|13|13|BIG|2027|175|105|c
Destiny Mino-Sinapati|FB|22|NZL|13|15|PACE|2028|164|67|c
Martha Mataele|WG|27|AUS|12|13||2028|169||c` },
{ id: 'CANW', name: 'Canberra Raiders', short: 'Raiders', region: 'ACT', colours: ["#78be20", "#00205b"], ground: 'GIO Stadium', rep: 12, players: `
Bobbi Law|CE|29|AUS|12|13||2027|159|66|c
Chanté Temara|HK|25|NZL|12|13||2027|154|65|c
Charlotte Basham|SR|21|AUS|12|13||2027|173|75
Chloe Saunders|PR|27|AUS|12|13||2027|173|73|c
Elise Simpson|WG|20|AUS|12|13||2027|175|72
Ellie Brander|WG|19|AUS|10|12||2027|173|82|c
Emma Barnes|PR|22|AUS|11|12||2027|162|56
Grace Kemp|SR|25|AUS|11|12||2027|185|98|c
Grace Kukutai|FB|30|AUS|11|12||2027|177|78|c
Hollie-Mae Dodd|WG|23|AUS|11|12||2029|168|78|c
Isabella Waterman|CE|26|AUS|10|12||2027|182|83|c
Jordyn Preston|SR|24|AUS|12|13||2027|172|74|c
Krystal Blackwell|FE|24|AUS|12|12||2027|162|67|c
Leianne Tufuga|CE|25|AUS|12|13||2027|169|80|c
Lili Boyle|FE|22|AUS|11|12||2027|166|76
Mackenzie Wiki|WG|25|AUS|12|13||2028|173|84|c
Madison Bartlett|HB|32|AUS|10|12||2027|173|71
Madyson Tooth|HK|24|AUS|10|12||2027|168|64
Relna Wuruki-Hosea|PR|21|AUS|10|12||2027|165|72|c
Sheridan Gallagher|FB|25|AUS|14|15|PACE|2027|170|82|c
Simaima Taufa|LK|32|TON|14|14|BIG,ENG|2027|163|80|c
Sophie Holyman|PR|29|AUS|12|12|LEAD|2027|169|72|c
Zahara Temara|HB|29|NZL|14|14|KICK,LEAD|2027|174|79|c
Evie McGrath|FE|21|AUS|9|12||2027|163|63` },
{ id: 'CBYW', name: 'Canterbury-Bankstown Bulldogs', short: 'Bulldogs', region: 'NSW', colours: ["#005bac", "#ffffff"], ground: 'Belmore Sports Ground', rep: 10, players: `
Andie Robinson|FB|24|AUS|12|13||2027|167|65
Daynah Nankivell|CE|25|AUS|12|13||2027|174|83
Evelyn Roberts|LK|19|AUS|11|12||2027
Hope Millard|FB|21|AUS|11|12||2027|170|81
Mary-Jane Taito|FE|19|AUS|11|12||2027
Moana Courtenay|WG|26|AUS|12|13||2027|175|70|c
Monica Tagoai|CE|28|AUS|12|13||2027|170|82
Pani Hopoate|HK|22|AUS|11|12||2027|175|90
Pauline Suli-Ruka|SR|20|AUS|12|13||2027|176|78
Simina Lokotui|PR|20|AUS|10|12||2027|178||c
Tamika Jones|SR|23|AUS|12|13||2027|174|74
Tayla Preston|HB|27|AUS|13|14|KICK|2028|172|71|c
Tara McGrath-West|PR|25|AUS|10|12||2027|180|88|c
Ahlivia Ingram|WG|26|AUS|10|12||2027|||c
Lily Dick|HK|27|AUS|11|12||2029|175|69|c
Rosie Kelly|HB|27|AUS|12|13||2029|159|66|c
Mercedez Taulelei-Siala|WG|20|AUS|12|13||2028|171|74|c
Anneka Wilson|HB|23|AUS|9|10||2027|166|72
Leilani Wilson|SR/PR|23|AUS|9|10||2027|167|85` },
{ id: 'CROW', name: 'Cronulla-Sutherland Sharks', short: 'Sharks', region: 'NSW', colours: ["#00a9d8", "#000000"], ground: 'Ocean Protect Stadium', rep: 14, players: `
Annessa Biddle|CE|24|AUS|13|14|PACE|2027|172|88|c
Anne-Marie Kiria-Ratu|WG|21|AUS|11|12||2027|||c
Caitlan Johnston-Green|PR|26|AUS|15|16|BIG,ENG|2027|173|88|c
Cassie Staples|WG|34|AUS|12|12||2027|170|66
Chantay Kiria-Ratu|HB|22|AUS|12|13||2027|186|82|c
China Polata|SR|25|AUS|12|13||2027|173|69|c
Ellie Johnston|PR|26|AUS|12|13||2027|178|109|c
Filomina Hanisi|SR|25|AUS|10|12||2027|164|77|c
Georgia Hannaway|FE|26|AUS|12|13||2027|170|62|c
Georgia Ravics|WG|33|AUS|12|13||2027|176|78
Grace-Lee Weekes|FB|22|AUS|10|12||2027|170|70|c
Jacinta Carter|WG|23|AUS|10|12||2027|172|94
Jada Taylor|FB|23|AUS|13|14||2027|160|60|c
Jaydika Tafua|CE|21|AUS|11|12||2028|178|79|c
Manilita Takapautolo|SR|20|AUS|12|13||2027|180|88
Najvada George|FE|28|AUS|11|12||2027|170|86
Quincy Dodd|HK|26|AUS|12|13||2027|168|63|c
Rhiannon Byers|CE|27|AUS|12|13||2027|180|95|c
Stephanie Faulkner|HB|22|AUS|11|12||2027|167|83|c
Talei Holmes|HK|26|AUS|10|12||2027|170|69
Tegan Dymock|LK|24|AUS|12|13||2027|178|86|c
Tiana Penitani Gray|PR|31|TON|15|15|BIG|2027|169|70|c
Tyla King|SR|32|AUS|10|12||2027||60
Brooke Anderson|LK|31|AUS|12|13||2028|||c
Hannah Southwell|SR|27|AUS|13|13|TACK|2027|172|75|c
Teagan Berry|FB|24|AUS|15|16|PACE|2028|176|70|c
Madison Ashby|CE/FE|26|AUS|13|14|STEP|2028|165|65|c` },
{ id: 'GLDW', name: 'Gold Coast Titans', short: 'Titans', region: 'QLD', colours: ["#009fdf", "#ffcb05"], ground: 'Cbus Super Stadium', rep: 13, players: `
Enah Desic|WG|19|AUS|10|12||2027|164|72
Eta Sikahele|PR|19|AUS|10|12||2027|172|85|c
Evania Pelite|SR|31|SAM|13|13|BIG|2027|169|80|c
Georgia Grey|WG|22|AUS|12|13||2028|174|68|c
Georgia Hale|HK|31|NZL|14|14|TACK,LEAD|2027|164|70
Indie Bostock|FB|20|AUS|10|12||2027|170|67|c
Ivana Lolesio|SR|23|AUS|12|13||2027|170|82|c
Jaime Chapman|CE|24|AUS|14|15|PACE|2027|176|74|c
Jasmine Solia|WG|30|AUS|11|12||2027|166|69
Jessika Elliston|PR|29|AUS|12|13||2028|176|86|c
Lailani Montgomery|CE|22|AUS|11|12||2027|168|68
Laikha Clarke|PR|25|AUS|12|13||2028|178|89|c
Lauren Brown|HB|31|AUS|13|14|KICK,GK|2027|169|70|c
Lily Kolc|FE|22|AUS|11|12||2027|||c
Natasha Penitani|HB|27|AUS|11|12||2027|175|82|c
Pauline Piliae-Rasabale|HK|35|AUS|10|12||2027|175|78
Phoenix-Raine Hippi|CE|20|AUS|12|13||2027|175|74|c
Rilee Jorgensen|PR|22|AUS|10|12||2027
Sarina Masaga|SR|21|AUS|11|12||2027|167|80|c
Sienna Lofipo|LK|21|AUS|12|13||2028|173|78|c
Takoda Thompson|SR|20|AUS|12|13||2027|178|79|c
Te Ngaroahiahi Fanua Awhina Rimoni|LK|19|AUS|10|12||2027|173|87
Teagan Levi|FE|23|AUS|12|13||2027|173|66
Lily Patston|WG|25|AUS|9|10||2027|170|76|c
Sienna Laing|WG|22|FIJ|10|12||2027|||c` },
{ id: 'NEWW', name: 'Newcastle Knights', short: 'Knights', region: 'NSW', colours: ["#003b73", "#ee3524"], ground: 'McDonald Jones Stadium', rep: 15, players: `
Amelia Pasikala|WG|23|AUS|11|12||2027|164|94|c
Botille Vette-Welsh|PR|30|NZL|13|13|STEP|2027|173|66|c
Cheyelle Robins-Reti|SR|29|AUS|11|12||2027|163|71
Ella-Jaye Harrison-Leaunoa|FB|22|AUS|10|12||2028|||c
Evie Jones|WG|21|AUS|10|12||2027|168|70|c
Fane Finau|SR|20|AUS|12|13||2029|166|83|c
Georgia Roche|HB|26|AUS|12|13||2030|160|75|c
Joeli Morris|CE|25|AUS|10|12||2027|169|70
Jules Kirkpatrick|FE|23|AUS|11|12||2027|168|68|c
Kayla Romaniuk|LK|25|AUS|13|14||2028|163|82|c
Kirra Dibb|FE|29|AUS|13|13|KICK,GK|2028|180|77|c
Lilly-Ann White|FB|21|AUS|12|13||2029|170|66|c
Nakia Davis-Welsh|HB|30|AUS|10|12||2027|156|63
Olivia Higgins|HK|34|AUS|14|15|TACK|2027|169|72|c
Shanice Parker|WG|28|AUS|12|13||2028|164|68|c
Sidney Taylor|CE|24|AUS|12|13||2028|||c
Sienna Yeo|HK|21|AUS|11|12||2029|173|80|c
Stella Lewis|SR|22|AUS|10|12||2027
Tayla Predebon|PR|26|AUS|12|13||2028|174|100|c
Tenika Willison|CE|29|AUS|12|13||2027|167|69|c
Tiana Davison|PR|26|AUS|12|13||2029|174|79|c
Yasmin Meakes|SR|32|AUS|15|15|TACK,ENG,LEAD|2027|172|70|c
Tori Shipton|HK|24|AUS|11|12||2028|||c
Charley Lahmert|PR|22|AUS|10|12||2029|||c
Jayda Peo|WG|22|AUS|10|13|PACE|2029|||c
Lacey Cross|SR|22|AUS|10|12||2028|||c
Rubie Drake-Brockman|CE|22|AUS|10|12||2028|||c` },
{ id: 'NQLW', name: 'North Queensland Cowboys', short: 'Cowboys', region: 'QLD', colours: ["#002b5c", "#ffdd00"], ground: 'Qld Country Bank Stadium', rep: 11, players: `
Abigail Roache|FE|26|AUS|12|13||2028|167|70|c
Alisha Foord|WG|30|AUS|10|12||2027|166|67|c
Ana Malupo|PR|21|AUS|10|12||2028|180|74|c
Ashley Marsters|SR|33|AUS|10|12||2027|165|86|c
Bree Chester|LK|24|AUS|12|13||2028|171|72|c
Ebony Raftstrand-Smith|FB|21|AUS|10|12||2027|167|75|c
Emily Veivers|WG|25|AUS|11|12||2027|164|78|c
Emma Manzelmann|HK|25|AUS|12|12||2028|166|55|c
Essay Banu|PR|24|AUS|12|13||2028|167|97|c
Francesca Goldthorp|CE|24|AUS|12|13|PACE|2028|166|65|c
Hailee-Jay Ormond-Maunsell|SR|23|AUS|12|13||2027|172|79
Jakiya Whitfeld|CE|25|AUS|12|14|PACE|2028|165|66|c
Jasmine Peters|CE|24|AUS|12|13||2027|165|75|c
Jennifer Kimber|FE|22|AUS|10|12||2027|166|61
Lily Peacock|HB|21|AUS|10|12||2028|171|75|c
Lydia Turua-Quedley|PR|27|AUS|11|12||2027|163|66|c
Sian Williams|WG|23|AUS|12|13||2027|171|70|c
Tafao Asaua|SR|22|AUS|11|12||2027|189|116
Tallisha Harden|SR|34|AUS|12|12||2027|178|84
Tayla Curtis|LK|23|AUS|11|12||2027|175|78|c
Tiana Raftstrand-Smith|FB|23|AUS|10|12||2027|173|84|c
Tallara Bamblett|FB|22|AUS|12|13||2027|165|70
Margot Vella|WG|27|AUS|12|13||2027|161|63
Amanii Misa|WG|22|AUS|10|12||2029|||c
Ashleigh Quinlan|WG|32|AUS|12|12||2028|||c
Sara Sautia|FE|24|AUS|10|12||2028|||c
Zali Hopkins|LK|24|AUS|11|12||2029|||c
Simone Karpani|PR|29|AUS|11|12||2028|165|74|c
Krissy Scurfield|WG|23|CAN|11|13|PACE|2027|168|66|c` },
{ id: 'PARW', name: 'Parramatta Eels', short: 'Eels', region: 'NSW', colours: ["#006eb5", "#ffd200"], ground: 'CommBank Stadium', rep: 11, players: `
Abbi Church|FB|28|AUS|12|13||2028|164|70|c
Boss Kapua|PR|22|AUS|12|13||2027|||c
Cassey Tohi-Hiku|FE|23|AUS|12|13||2028|174|79|c
Chloe Jackson|SR|22|AUS|12|13||2029|165|70|c
Elsie Albert|PR|30|AUS|12|13||2027|170|95|c
Fleur Ginn|WG|20|AUS|12|13||2027|163|65|c
Fontayne Tufuga|WG|19|AUS|10|12||2028||81|c
Jasmin Morrissey|PR|23|AUS|10|12||2027|167|71|c
Jayde Herdegen|SR|22|AUS|10|12||2029|171|68|c
Katie Fallon|FB|22|AUS|10|12||2027
Keilee Joseph|WG|25|AUS|10|12||2028|164|75|c
Kennedy Cherrington|LK|28|AUS|13|13|BIG|2027|164|75|c
Layne Morgan|CE|27|AUS|10|12||2027|166|68|c
Lindsay Tui|CE|21|AUS|12|13||2027|168|74|c
Rachael Pearson|HB|33|AUS|13|13|KICK,GK|2027|169|68|c
Rory Owen|CE|23|AUS|12|13||2027|169|67|c
Rosemarie Beckett|FE|23|AUS|11|12||2027|170|80|c
Rueben Cherrington|HK|23|AUS|12|13||2027|165|80|c
Ryvrr-Lee Alo|HB|20|AUS|11|12||2029|175|87|c
Tess McWilliams|PR|21|AUS|11|12||2027|172|89|c
Zali Fay|SR|26|AUS|11|12||2027|173|68
Mamele Misa|SR|18|AUS|9|13||2028|||c
Kiana Takairangi|WG/CE|34|AUS|11|11||2027|173|77
Khyliah Gray|LK|19|AUS|9|12||2027||82` },
{ id: 'STIW', name: 'St George Illawarra Dragons', short: 'Dragons', region: 'NSW', colours: ["#e2231a", "#ffffff"], ground: 'WIN Stadium', rep: 12, players: `
Arabella McKenzie|PR|28|AUS|10|12||2027|171|80
Bronte Wilson|SR|20|AUS|10|12||2027|176|88
Ella Koster|FB|21|AUS|11|12||2027|171|73|c
Kasey Reh|HB|21|AUS|12|13||2027|166|64
Keele Browne|CE|24|NZL|13|14|BIG|2028|167|66|c
Lavinia Kitai|WG|22|AUS|10|12||2028|175|85|c
Madison Mulhall|PR|22|AUS|12|13||2028|||c
Maria Paseka|WG|21|AUS|12|13||2027|165|64
Montana Clifford|SR|22|AUS|12|13||2028|165|78|c
Montaya Hudson|CE|21|AUS|10|12||2027|160|64|c
Nita Maynard|HK|34|NZL|13|13||2027|157|60
Shenae Ciesiolka|CE|29|AUS|13|13|LEAD|2029|171|65|c
Taliah Fuimaono|FE|27|AUS|12|13||2027|171|73|c
Trinity Tauaneai|PR|20|AUS|11|12||2028|||c
Tyra Ekepati|SR|20|AUS|10|12||2027|||c
Ruby-Jean Kennard-Ellis|PR|23|AUS|12|13||2027|175||c
Tahlia O'Brien|FB|24|AUS|11|12||2027
Alexis Tauaneai|PR|22|AUS|12|13||2028|||c
Angelina Teakaraanga-Katoa|PR|24|NZL|14|15|BIG|2027|||c
Emma Verran|PR|31|AUS|10|12||2029||68|c
Makenzie Weale|PR|24|AUS|12|13||2029|168|80|c
Charis Toli|CE|22|AUS|10|12||2027|||c
Chloe Pallisier|PR|22|AUS|10|12||2028|||c
Chelsea Savill|HK|21|AUS|9|11||2027` },
{ id: 'SYDW', name: 'Sydney Roosters', short: 'Roosters', region: 'NSW', colours: ["#002b5c", "#e2231a"], ground: 'Allianz Stadium', rep: 19, players: `
Aliyah Nasio|WG|20|AUS|10|12||2027|171|85|c
Amber Hall|PR|32|AUS|10|12||2027|171|108
Brydie Parker|WG|27|AUS|13|13|PACE|2027|172|70|c
Eliza Lopamaua|SR|22|AUS|10|12||2027|173|92|c
Isabelle Kelly|CE|30|AUS|17|17|BIG,LEAD|2027|170|78
Jasmin Strange|SR|24|AUS|12|13||2028|177|76|c
Jayme Fressard|WG|29|AUS|12|13||2027|158|63|c
Jessica Sergis|CE|29|AUS|16|16|STEP|2027|173|75|c
Jocelyn Kelleher|FE|27|AUS|13|14||2027|172|72|c
Keeley Nizza|HK|26|AUS|14|14||2027|165|68|c
Macie Carlile|FB|25|AUS|11|12||2027|167|92|c
Mia Wood|WG|28|AUS|11|12||2027|174|71
Olivia Kernick|LK|26|AUS|17|18|TACK,ENG|2027|181|83|c
Otesa Pule|PR|23|AUS|13|13|BIG|2028|169|85|c
Sariah Paki|SR|25|AUS|12|13||2027|172|65
Shawden Burton|FE|27|AUS|11|12||2027|160|66|c
Taina Naividi|HB|25|AUS|10|12||2027|162|75|c
Talea Tonga|HK|18|AUS|10|12||2027|165|70
Taneisha Gray|PR|21|AUS|10|12||2027|182|81
Tarryn Aiken|HB|27|AUS|14|14|KICK,GK|2027|167|61|c
Tatum Bird|SR|26|AUS|10|12||2027|166|64
Keighley Simpson|LK|22|AUS|11|12||2027|167|67
Charlotte Caslick|FE/FB|31|AUS|14|14|STEP,PACE|2027|172|68|c
Logan Fletcher|WG|19|AUS|9|13||2027|180|75` },
{ id: 'NZWW', name: 'New Zealand Warriors', short: 'Warriors', region: 'NZ', colours: ["#1d1d1b", "#7ab800"], ground: 'Go Media Stadium', rep: 11, players: `
Apii Nicholls|FB|34|NZL|13|14|KICK|2027|163|62
Ashlee Matapo|LK|20|NZL|12|13||2027|173|93|c
Emmanita Paki|CE|24|NZL|12|13||2027|172|68
Gayle Broughton|FE|30|NZL|13|13|STEP|2027|173|70|c
Ivana Lauitiiti|SR|20|NZL|10|12||2027|182|105|c
Kaiyah Atai|WG|25|NZL|10|12||2027|173|69|c
Maarire Puketapu|SR|24|NZL|12|13||2027|167|79|c
Matekino Gray|FE|21|NZL|10|12||2030|175|75|c
Mele Hufanga|HB|32|TON|15|15|BIG,STEP|2027|183|93|c
Mya Hill-Moana|PR|24|NZL|12|13||2027|170|93|c
Payton Takimoana|WG|23|NZL|12|13||2027|175|76|c
Shakira Baker|SR|35|NZL|12|12||2027|172|92
Stacey Waaka|PR|31|NZL|13|13|PACE|2027|170|72|c
Tyra Wetere|SR|21|NZL|10|12||2027|170|68
Tysha Ikenasio|CE|29|NZL|12|13||2027|165|70|c
Aleksandra Tunufai|WG|22|AUS|10|12||2028|||c
Taneka Todhunter|HK|25|AUS|11|12||2029|164|69|c
Kiarah Siauane|WG/CE|21|NZL|10|13||2029|177|80|c
Nadia Windleborn|HK|20|NZL|10|13||2029|160|61|c
Natalie Wright|HB|24|AUS|10|12||2028|||c
Taylor Fenton|CE|22|AUS|10|12||2027|||c
Christabelle Onesemo-Tuilaepa|SR|22|SAM|9|11||2027|173|84
Ocean Tierney|WG|25|NZL|9|10||2027|172|70` },
{ id: 'WSTW', name: 'Wests Tigers', short: 'Tigers', region: 'NSW', colours: ["#f47920", "#000000"], ground: 'Leichhardt Oval', rep: 11, players: `
Brooke Talataina|WG|22|AUS|11|12||2027
Caitlin Turnbull|FB|26|AUS|12|13||2029|165|68|c
Christian Pio|PR|26|AUS|11|12||2027|175|89|c
Emily Bass|WG|28|AUS|12|13||2027|161|66|c
Faythe Manera|SR|23|AUS|11|12||2028|167|69|c
Holli Wheeler|LK|37|AUS|12|13||2027|176|77|c
Kezie Apps|SR|36|AUS|12|12|TACK,LEAD|2029|182|82|c
Losana Lutu|FE|22|AUS|12|13||2028|172|85|c
Lucyannah Luamanu-Leiataua|HB|22|AUS|10|12||2027|||c
Namoe Gesa|CE|24|AUS|11|12||2027|||c
Raecene McGregor|HB|29|AUS|14|14|STEP,KICK|2027|162|71|c
Rikeya Horne|SR|27|AUS|10|12||2027|164|67|c
Shenae Lendill|CE|26|AUS|12|13||2027|||c
Sarah Togatuki|PR|29|SAM|12|12|BIG|2028|157|65|c
Shaniece Monschau|PR|24|AUS|12|13||2027|172|86|c
Tara Reinke|LK|27|AUS|11|12||2027|163|64|c
Salma Nour|HK|24|AUS|12|13||2027|167|70|c
Shaylee Bent|SR|26|AUS|12|13||2030|174|78|c
Sereana Naitokatoka|SR|25|AUS|10|12||2029|165|65|c
Jayme Millard|WG|26|AUS|12|13||2028|||c
Rima Butler|CE|29|AUS|11|12||2029|178|105|c
Anastasia Leatupue|CE|18|AUS|9|14||2029|168|77|c
Tyla Amiatu|PR|23|AUS|9|11||2027` },
  ],
};
