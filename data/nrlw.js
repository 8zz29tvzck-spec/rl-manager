// NRLW squads (2026 season, the latest completed). Club lists from Rugby League Zone's NRLW 2026 season guide:
// https://rugbyleaguezone.com/nrlw/nrlw-2026-season-guide/  and positions from NRL.com round 1 team lists:
// https://www.nrl.com/news/2026/06/30/nrlw-team-lists-round-1/
// Ages, nations, ratings, and positions of players not named in round 1 are Claude's estimates.
// Line format: Name|Pos(/Pos2)|Age|Nation|CA|PA|Tags|ContractEnd
export const NRLW = {
  id: 'NRLW', name: 'NRLW', gender: 'F', tier: 1, season: 2027,
  clubs: [
{ id: 'BRIW', name: 'Brisbane Broncos', short: 'Broncos', region: 'QLD', colours: ["#6a0f2e", "#f6b519"], ground: 'Suncorp Stadium', rep: 19, players: `
Ali Brigginshaw|FE|37|AUS|14|14|KICK,LEAD|2027
Amanii Misa|WG|22|AUS|10|12||2027
Azalleyah Maaka|PR|22|AUS|10|12||2027
Bree Spreadborough|LK|26|AUS|12|13||2027
Brianna Clark|PR|26|AUS|12|13||2027
Caitlin Urwin|WG|26|AUS|12|13||2027
Chelsea Lenarduzzi|SR|34|AUS|12|12|ENG|2027
Destiny Brill|FB|22|AUS|10|12||2027
Georgia Bartlett|CE|26|AUS|12|13||2027
Jada Ferguson|HK|23|AUS|13|15||2027
Jesse Southwell|HB|25|AUS|16|17|KICK,GK,LEAD|2027
Julia Robinson|CE|29|AUS|16|16|BIG|2027
Kerri Johnson|WG|26|AUS|12|13||2027
Lauren Dam|SR|26|AUS|13|13||2027
Lillian Yarrow|PR|26|AUS|12|13||2027
Reegan Hicks|WG|22|AUS|10|12||2027
Rhemy Hinckesman|CE|24|AUS|11|12||2027
Romy Teitzel|SR|31|AUS|13|13|TACK|2027
Shannon Mato|FE|32|NZL|14|14|BIG,ENG|2027
Shalom Sauaso|HB|22|AUS|10|12||2027
Skyla Adams|HK|22|AUS|10|12||2027
Tamika Upton|FB|30|AUS|19|19|PACE,STEP|2027
Tara McGrath-West|PR|22|AUS|10|12||2027
Tavarna Papalii|SR|22|AUS|10|12||2027` },
{ id: 'CANW', name: 'Canberra Raiders', short: 'Raiders', region: 'ACT', colours: ["#78be20", "#00205b"], ground: 'GIO Stadium', rep: 12, players: `
Bobbi Law|CE|26|AUS|12|13||2027
Chanté Temara|HK|25|NZL|12|13||2027
Charlotte Basham|SR|26|AUS|12|13||2027
Chloe Saunders|PR|26|AUS|12|13||2027
Elise Simpson|WG|26|AUS|12|13||2027
Ellie Brander|WG|22|AUS|10|12||2027
Emma Barnes|PR|24|AUS|11|12||2027
Grace Kemp|SR|24|AUS|11|12||2027
Grace Kukutai|FB|24|AUS|11|12||2027
Hollie-Mae Dodd|WG|24|AUS|11|12||2027
Isabella Waterman|CE|22|AUS|10|12||2027
Jordyn Preston|SR|26|AUS|12|13||2027
Krystal Blackwell|FE|30|AUS|12|12||2027
Leianne Tufuga|CE|26|AUS|12|13||2027
Lili Boyle|FE|24|AUS|11|12||2027
Mackenzie Wiki|WG|26|AUS|12|13||2027
Madison Bartlett|HB|22|AUS|10|12||2027
Madyson Tooth|HK|22|AUS|10|12||2027
Relna Wuruki-Hosea|PR|22|AUS|10|12||2027
Sereana Naitokatoka|SR|22|AUS|10|12||2027
Sheridan Gallagher|FB|24|AUS|14|15|PACE|2027
Simaima Taufa|LK|32|TON|14|14|BIG,ENG|2027
Sophie Holyman|PR|36|AUS|12|12|LEAD|2027
Zahara Temara|HB|31|NZL|14|14|KICK,LEAD|2027` },
{ id: 'CBYW', name: 'Canterbury-Bankstown Bulldogs', short: 'Bulldogs', region: 'NSW', colours: ["#005bac", "#ffffff"], ground: 'Belmore Sports Ground', rep: 10, players: `
Alexis Tauaneai|PR|26|AUS|12|13||2027
Andie Robinson|FB|26|AUS|12|13||2027
Angelina Teakaraanga-Katoa|PR|25|NZL|14|15|BIG|2027
Ashleigh Quinlan|WG|27|AUS|12|12||2027
Bridget Hoy|PR|22|AUS|10|12||2027
Daynah Nankivell|CE|26|AUS|12|13||2027
Ebony Prior|HK|26|AUS|12|13||2027
Elizabeth MacGregor|WG|26|AUS|12|13||2027
Evah McEwen|SR|22|AUS|10|12||2027
Evelyn Roberts|LK|24|AUS|11|12||2027
Hope Millard|FB|24|AUS|11|12||2027
Latisha Smythe|WG|22|AUS|10|12||2027
Ma'atuleio Fotu-Moala|CE|22|AUS|10|12||2027
Mary-Jane Taito|FE|24|AUS|11|12||2027
Moana Courtenay|WG|26|AUS|12|13||2027
Monica Tagoai|CE|26|AUS|12|13||2027
Paea Uilou|HB|22|AUS|10|12||2027
Pani Hopoate|HK|24|AUS|11|12||2027
Pauline Suli-Ruka|SR|26|AUS|12|13||2027
Simina Lokotui|PR|22|AUS|10|12||2027
Shaquaylah Mahakitau-Monschau|FE|26|AUS|12|13||2027
Tamika Jones|SR|26|AUS|12|13||2027
Tayla Preston|HB|25|AUS|13|14|KICK|2027
Waimarie Martin|SR|22|AUS|10|12||2027` },
{ id: 'CROW', name: 'Cronulla-Sutherland Sharks', short: 'Sharks', region: 'NSW', colours: ["#00a9d8", "#000000"], ground: 'Ocean Protect Stadium', rep: 14, players: `
Annessa Biddle|CE|25|AUS|13|14|PACE|2027
Anne-Marie Kiria-Ratu|WG|24|AUS|11|12||2027
Caitlan Johnston-Green|PR|26|AUS|15|16|BIG,ENG|2027
Cassie Staples|WG|30|AUS|12|12||2027
Chantay Kiria-Ratu|HB|26|AUS|12|13||2027
China Polata|SR|26|AUS|12|13||2027
Ellie Johnston|PR|26|AUS|12|13||2027
Emma Verran|PR|22|AUS|10|12||2027
Filomina Hanisi|SR|22|AUS|10|12||2027
Georgia Hannaway|FE|26|AUS|12|13||2027
Georgia Ravics|WG|26|AUS|12|13||2027
Grace-Lee Weekes|FB|22|AUS|10|12||2027
Jacinta Carter|WG|22|AUS|10|12||2027
Jada Taylor|FB|25|AUS|13|14||2027
Jaydika Tafua|CE|24|AUS|11|12||2027
Manilita Takapautolo|SR|26|AUS|12|13||2027
Najvada George|FE|24|AUS|11|12||2027
Quincy Dodd|HK|26|AUS|12|13||2027
Rhiannon Byers|CE|26|AUS|12|13||2027
Stephanie Faulkner|HB|24|AUS|11|12||2027
Talei Holmes|HK|22|AUS|10|12||2027
Tegan Dymock|LK|26|AUS|12|13||2027
Tiana Penitani Gray|PR|30|TON|15|15|BIG|2027
Tyla King|SR|22|AUS|10|12||2027` },
{ id: 'GLDW', name: 'Gold Coast Titans', short: 'Titans', region: 'QLD', colours: ["#009fdf", "#ffcb05"], ground: 'Cbus Super Stadium', rep: 13, players: `
Aleksandra Tunufai|WG|22|AUS|10|12||2027
Destiny Mino-Sinapati|FB|23|NZL|13|15|PACE|2027
Enah Desic|WG|22|AUS|10|12||2027
Eta Sikahele|PR|22|AUS|10|12||2027
Evania Pelite|SR|30|SAM|13|13|BIG|2027
Georgia Grey|WG|26|AUS|12|13||2027
Georgia Hale|HK|30|NZL|14|14|TACK,LEAD|2027
Indie Bostock|FB|22|AUS|10|12||2027
Ivana Lolesio|SR|26|AUS|12|13||2027
Jaime Chapman|CE|25|AUS|14|15|PACE|2027
Jasmine Solia|WG|24|AUS|11|12||2027
Jessika Elliston|PR|26|AUS|12|13||2027
Lailani Montgomery|CE|24|AUS|11|12||2027
Laikha Clarke|PR|26|AUS|12|13||2027
Lauren Brown|HB|26|AUS|13|14|KICK,GK|2027
Lily Kolc|FE|24|AUS|11|12||2027
Natasha Penitani|HB|24|AUS|11|12||2027
Pauline Piliae-Rasabale|HK|22|AUS|10|12||2027
Phoenix-Raine Hippi|CE|26|AUS|12|13||2027
Rilee Jorgensen|PR|22|AUS|10|12||2027
Sarina Masaga|SR|24|AUS|11|12||2027
Sienna Lofipo|LK|26|AUS|12|13||2027
Takoda Thompson|SR|26|AUS|12|13||2027
Te Ngaroahiahi Fanua Awhina Rimoni|LK|22|AUS|10|12||2027
Teagan Levi|FE|26|AUS|12|13||2027` },
{ id: 'NEWW', name: 'Newcastle Knights', short: 'Knights', region: 'NSW', colours: ["#003b73", "#ee3524"], ground: 'McDonald Jones Stadium', rep: 15, players: `
Amelia Pasikala|WG|24|AUS|11|12||2027
Botille Vette-Welsh|PR|30|NZL|13|13|STEP|2027
Cheyelle Robins-Reti|SR|24|AUS|11|12||2027
Ella-Jaye Harrison-Leaunoa|FB|22|AUS|10|12||2027
Evie Jones|WG|22|AUS|10|12||2027
Fane Finau|SR|26|AUS|12|13||2027
Georgia Roche|HB|26|AUS|12|13||2027
Joeli Morris|CE|22|AUS|10|12||2027
Jules Kirkpatrick|FE|24|AUS|11|12||2027
Kayla Romaniuk|LK|25|AUS|13|14||2027
Kirra Dibb|FE|31|AUS|13|13|KICK,GK|2027
Lilly-Ann White|FB|26|AUS|12|13||2027
Mercedez Taulelei-Siala|WG|26|AUS|12|13||2027
Nakia Davis-Welsh|HB|22|AUS|10|12||2027
Olivia Higgins|HK|26|AUS|14|15|TACK|2027
Shanice Parker|WG|26|AUS|12|13||2027
Sidney Taylor|CE|26|AUS|12|13||2027
Sienna Yeo|HK|24|AUS|11|12||2027
Simone Karpani|PR|24|AUS|11|12||2027
Stella Lewis|SR|22|AUS|10|12||2027
Tayla Predebon|PR|26|AUS|12|13||2027
Tenika Willison|CE|26|AUS|12|13||2027
Tiana Davison|PR|26|AUS|12|13||2027
Yasmin Meakes|SR|32|AUS|15|15|TACK,ENG,LEAD|2027` },
{ id: 'NQLW', name: 'North Queensland Cowboys', short: 'Cowboys', region: 'QLD', colours: ["#002b5c", "#ffdd00"], ground: 'Qld Country Bank Stadium', rep: 11, players: `
Abigail Roache|FE|26|AUS|12|13||2027
Alisha Foord|WG|22|AUS|10|12||2027
Ana Malupo|PR|22|AUS|10|12||2027
Ashley Marsters|SR|22|AUS|10|12||2027
Bree Chester|LK|26|AUS|12|13||2027
Ebony Raftstrand-Smith|FB|22|AUS|10|12||2027
Emily Veivers|WG|24|AUS|11|12||2027
Emma Manzelmann|HK|27|AUS|12|12||2027
Essay Banu|PR|26|AUS|12|13||2027
Francesca Goldthorp|CE|25|AUS|12|13|PACE|2027
Hailee-Jay Ormond-Maunsell|SR|26|AUS|12|13||2027
Jakiya Whitfeld|CE|23|AUS|12|14|PACE|2027
Jasmine Peters|CE|26|AUS|12|13||2027
Jennifer Kimber|FE|22|AUS|10|12||2027
Lily Peacock|HB|22|AUS|10|12||2027
Lily Dick|HK|24|AUS|11|12||2027
Lydia Turua-Quedley|PR|24|AUS|11|12||2027
Makenzie Weale|PR|26|AUS|12|13||2027
Rosie Kelly|HB|26|AUS|12|13||2027
Sian Williams|WG|26|AUS|12|13||2027
Tafao Asaua|SR|24|AUS|11|12||2027
Tallisha Harden|SR|32|AUS|12|12||2027
Tayla Curtis|LK|24|AUS|11|12||2027
Tiana Raftstrand-Smith|FB|22|AUS|10|12||2027
Tallara Bamblett|FB|26|AUS|12|13||2027
Margot Vella|WG|26|AUS|12|13||2027` },
{ id: 'PARW', name: 'Parramatta Eels', short: 'Eels', region: 'NSW', colours: ["#006eb5", "#ffd200"], ground: 'CommBank Stadium', rep: 11, players: `
Abbi Church|FB|26|AUS|12|13||2027
Boss Kapua|PR|26|AUS|12|13||2027
Cassey Tohi-Hiku|FE|26|AUS|12|13||2027
Chloe Jackson|SR|26|AUS|12|13||2027
Elsie Albert|PR|26|AUS|12|13||2027
Fleur Ginn|WG|26|AUS|12|13||2027
Fontayne Tufuga|WG|22|AUS|10|12||2027
Jasmin Morrissey|PR|22|AUS|10|12||2027
Jayde Herdegen|SR|22|AUS|10|12||2027
Katie Fallon|FB|22|AUS|10|12||2027
Keilee Joseph|WG|22|AUS|10|12||2027
Kennedy Cherrington|LK|29|AUS|13|13|BIG|2027
Layne Morgan|CE|22|AUS|10|12||2027
Lindsay Tui|CE|26|AUS|12|13||2027
Mahalia Murphy|SR|27|AUS|12|12||2027
Martha Mataele|WG|26|AUS|12|13||2027
Rachael Pearson|HB|28|AUS|13|13|KICK,GK|2027
Rory Owen|CE|26|AUS|12|13||2027
Rosemarie Beckett|FE|24|AUS|11|12||2027
Rueben Cherrington|HK|26|AUS|12|13||2027
Ryvrr-Lee Alo|HB|24|AUS|11|12||2027
Taneka Todhunter|HK|24|AUS|11|12||2027
Tess McWilliams|PR|24|AUS|11|12||2027
Zali Fay|SR|24|AUS|11|12||2027` },
{ id: 'STIW', name: 'St George Illawarra Dragons', short: 'Dragons', region: 'NSW', colours: ["#e2231a", "#ffffff"], ground: 'WIN Stadium', rep: 12, players: `
Ahlivia Ingram|WG|22|AUS|10|12||2027
Arabella McKenzie|PR|22|AUS|10|12||2027
Bronte Wilson|SR|22|AUS|10|12||2027
Brooke Anderson|LK|26|AUS|12|13||2027
Ella Koster|FB|24|AUS|11|12||2027
Hannah Southwell|SR|28|AUS|13|13|TACK|2027
Jayme Millard|WG|26|AUS|12|13||2027
Kasey Reh|HB|26|AUS|12|13||2027
Keele Browne|CE|27|NZL|13|14|BIG|2027
Lavinia Kitai|WG|22|AUS|10|12||2027
Madison Mulhall|PR|26|AUS|12|13||2027
Maria Paseka|WG|26|AUS|12|13||2027
Montana Clifford|SR|26|AUS|12|13||2027
Montaya Hudson|CE|22|AUS|10|12||2027
Nita Maynard|HK|32|NZL|13|13||2027
Sara Sautia|FE|22|AUS|10|12||2027
Seriah Palepale|HB|22|AUS|10|12||2027
Shenae Ciesiolka|CE|34|AUS|13|13|LEAD|2027
Taliah Fuimaono|FE|26|AUS|12|13||2027
Teagan Berry|FB|25|AUS|15|16|PACE|2027
Tori Shipton|HK|24|AUS|11|12||2027
Trinity Tauaneai|PR|24|AUS|11|12||2027
Tyra Ekepati|SR|22|AUS|10|12||2027
Zali Hopkins|LK|24|AUS|11|12||2027
Ruby-Jean Kennard-Ellis|PR|26|AUS|12|13||2027
Tahlia O'Brien|FB|24|AUS|11|12||2027` },
{ id: 'SYDW', name: 'Sydney Roosters', short: 'Roosters', region: 'NSW', colours: ["#002b5c", "#e2231a"], ground: 'Allianz Stadium', rep: 19, players: `
Aliyah Nasio|WG|22|AUS|10|12||2027
Amber Hall|PR|22|AUS|10|12||2027
Brydie Parker|WG|28|AUS|13|13|PACE|2027
Corban Baxter|FB|23|AUS|15|17|PACE|2027
Eliza Lopamaua|SR|22|AUS|10|12||2027
Isabelle Kelly|CE|30|AUS|17|17|BIG,LEAD|2027
Jasmin Strange|SR|26|AUS|12|13||2027
Jayme Fressard|WG|26|AUS|12|13||2027
Jessica Sergis|CE|31|AUS|16|16|STEP|2027
Jocelyn Kelleher|FE|26|AUS|13|14||2027
Keeley Nizza|HK|29|AUS|14|14||2027
Macie Carlile|FB|24|AUS|11|12||2027
Mia Wood|WG|24|AUS|11|12||2027
Millie Elliott|PR|33|AUS|13|13|ENG|2027
Olivia Kernick|LK|23|AUS|17|18|TACK,ENG|2027
Otesa Pule|PR|27|AUS|13|13|BIG|2027
Rima Butler|CE|24|AUS|11|12||2027
Sariah Paki|SR|26|AUS|12|13||2027
Shawden Burton|FE|24|AUS|11|12||2027
Taina Naividi|HB|22|AUS|10|12||2027
Talea Tonga|HK|22|AUS|10|12||2027
Taneisha Gray|PR|22|AUS|10|12||2027
Tarryn Aiken|HB|29|AUS|14|14|KICK,GK|2027
Tatum Bird|SR|22|AUS|10|12||2027
Keighley Simpson|LK|24|AUS|11|12||2027` },
{ id: 'NZWW', name: 'New Zealand Warriors', short: 'Warriors', region: 'NZ', colours: ["#1d1d1b", "#7ab800"], ground: 'Go Media Stadium', rep: 11, players: `
Annetta-Claudia Nu'uausala|PR|28|NZL|13|13|BIG|2027
Apii Nicholls|FB|26|NZL|13|14|KICK|2027
Ashlee Matapo|LK|26|NZL|12|13||2027
Capri Paekau|HK|26|NZL|12|13||2027
Charlette Butler|WG|22|NZL|10|12||2027
Emmanita Paki|CE|26|NZL|12|13||2027
Felila Kia|PR|22|NZL|10|12||2027
Gayle Broughton|FE|30|NZL|13|13|STEP|2027
Ivana Lauitiiti|SR|22|NZL|10|12||2027
Jasmin Huriwai|FB|24|NZL|11|12||2027
Kaiyah Atai|WG|22|NZL|10|12||2027
Laishon Albert-Jones|CE|27|AUS|12|12|PACE|2027
Lavinia Tauhalaliku|WG|26|NZL|12|13||2027
Maarire Puketapu|SR|26|NZL|12|13||2027
Matekino Gray|FE|22|NZL|10|12||2027
Mele Hufanga|HB|28|TON|15|15|BIG,STEP|2027
Metanoia Fotu-Moala|HK|22|NZL|10|12||2027
Mya Hill-Moana|PR|26|NZL|12|13||2027
Patricia Maliepo|HB|25|NZL|12|13||2027
Payton Takimoana|WG|26|NZL|12|13||2027
Shakira Baker|SR|33|NZL|12|12||2027
Stacey Waaka|PR|30|NZL|13|13|PACE|2027
Tyra Wetere|SR|22|NZL|10|12||2027
Tysha Ikenasio|CE|26|NZL|12|13||2027` },
{ id: 'WSTW', name: 'Wests Tigers', short: 'Tigers', region: 'NSW', colours: ["#f47920", "#000000"], ground: 'Leichhardt Oval', rep: 11, players: `
Brooke Talataina|WG|24|AUS|11|12||2027
Caitlin Turnbull|FB|26|AUS|12|13||2027
Christian Pio|PR|24|AUS|11|12||2027
Emily Bass|WG|26|AUS|12|13||2027
Faythe Manera|SR|24|AUS|11|12||2027
Harmony Crichton|FB|22|AUS|10|12||2027
Holli Wheeler|LK|26|AUS|12|13||2027
Jade Fonua|WG|22|AUS|10|12||2027
Jetaya Faifua|CE|22|AUS|10|12||2027
Kezie Apps|SR|36|AUS|12|12|TACK,LEAD|2027
Leah Ollerton|FE|22|AUS|10|12||2027
Lily Rogan|WG|24|AUS|12|14||2027
Losana Lutu|FE|26|AUS|12|13||2027
Lucyannah Luamanu-Leiataua|HB|22|AUS|10|12||2027
Namoe Gesa|CE|24|AUS|11|12||2027
Pihuka Berryman-Duff|HK|22|AUS|10|12||2027
Portia Bourke|PR|24|AUS|11|12||2027
Raecene McGregor|HB|30|AUS|14|14|STEP,KICK|2027
Rikeya Horne|SR|22|AUS|10|12||2027
Shenae Lendill|CE|26|AUS|12|13||2027
Sarah Togatuki|PR|29|SAM|12|12|BIG|2027
Shaniece Monschau|PR|26|AUS|12|13||2027
Tara Reinke|LK|24|AUS|11|12||2027
Terina Te Tamaki|FB|22|AUS|10|12||2027
Salma Nour|HK|26|AUS|12|13||2027
Shaylee Bent|SR|26|AUS|12|13||2027` },
  ],
};
