// Name pools for fillers and regens, by nation. M = male first names, F = female, S = surnames.
const sp = s => s.split(' ').map(x => x.replace('_', ' '));
export const NAMES = {
  AUS: {
    M: sp('Jack Lachlan Tom Mitchell Ryan Jayden Cooper Blake Kobe Harrison Jake Brodie Liam Zac Tyler Riley Corey Bailey Josh Cameron Kade Jesse Hayden Brock Sam Will Nathan Isaac Kai Darcy Max Jai Connor Lewis Charlie Fletcher Tate Beau Jett Seth'),
    F: sp('Chloe Jess Emma Tayla Mikayla Olivia Lily Georgia Bree Ruby Jaime Kayla Sophie Tiana Hannah Shaylee Abbey Mia Zoe Ella Grace Holli Paige Tamika Keeley Kirra Shannon Brooke Isabelle Maddie'),
    S: sp('Smith Johnson Walker Roberts Morgan Kelly Harris Martin Thompson Mitchell Campbell Stewart Clarke Ryan Murray Graham Fraser Hall Ford Bennett Cook Reid Shaw Collins Jennings Moore Taylor Wright Cleary Hughes Burke Lane Wells Kerr Doyle Cassidy Hogan Brennan Quinn Webb Field Lyons Barnes Sutton Gill Pearce Dwyer'),
  },
  IND: { // Indigenous Australian surnames are common family names; first names shared with AUS
    M: sp('Latrell Jamal Cody Tyrone Kotoni Jayden Shaquai Kalyn Jesse Tyrell Jordan Ezra Keano Bailey Laitrell'),
    F: sp('Shaylee Bobbi Taliah Jaime Kyra Mahalia Tyra Jakiya Shakiah Caitlan Ash Destiny'),
    S: sp('Roberts Walker Thurston Peachey Davis Simpson Kennedy Ingram Little Mitchell Andrews Doolan Peckham Wright Thompson Hill Bowman Kelly Tighe Gordon Mundine Scott'),
  },
  NZL: {
    M: sp('Rangi Tane Wiremu Hemi Ropata Nikora Kahu Manaia Ari Ihaia Rawiri Jordan Blake Ryan Sam Jesse Tom Kayden Tamati'),
    F: sp('Aroha Mere Kiri Hine Ngaire Tui Anahera Huia Moana Mihi Jade Madison Kayla Tayla'),
    S: sp('Ngata Parata Tuhiwai Harawira Tipene Walker Henare Morehu Te_Aho Wharekura Pomare Rihari Smith Paewai Kereama Whaanga Taurima Paki Tapsell Brown'),
  },
  SAM: {
    M: sp('Junior Sione Tevita Iosefa Faalogo Siosaia Lafaele Tuimavave Ioane Fa\'amanu Pita Taniela Tama Leilua Losa Malakai Talanoa Ronaldo Moses'),
    F: sp('Leilani Malia Sina Fetu Lagi Selina Mele Tusi Faith Teuila Ana Christian Ella'),
    S: sp('Leota Fa\'asuamaleaui Su\'a Tuimavave Lafai Taufa Afoa Sao Sapolu Tupou Pouono Lauina Tuala Fonoti Seumanufagai Lemalu Maiava Aiono Faleolo Talakai'),
  },
  TON: {
    M: sp('Sione Viliami Tevita Siosaia Taniela Semisi Pita Mosese Lisiate Kelepi Paea Hufanga Fifita Lehi Sitani'),
    F: sp('Mele Salote Ana Lose Losana Ofa Seini Kalo Pauline Sela Lusia'),
    S: sp('Fifita Tupou Taufa Havili Vaka Fonua Hopoate Kata Lolo Mahe Folau Taumalolo Moala Tu\'ipulotu Piutau Pangai Aloiai Kaufusi Talakai Latu Vaipulu'),
  },
  FIJ: {
    M: sp('Semi Josaia Maika Viliame Waisale Apisai Taniela Penioni Joseva Suliasi Ratu Mesake Vuniani'),
    F: sp('Adi Litia Mere Vika Salote Losana Ana Kelera'),
    S: sp('Radradra Kikau Naiqama Ravalawa Koroisau Tuivasa Lomani Vatuvei Nayacalevu Tuqiri Rokocakau Nadolo Vunivalu Cakacaka'),
  },
  PNG: {
    M: sp('Edwin Justin Watson Nixon Kyle Rhyse Lachlan Junior Emmanuel Wellington Zev'),
    F: sp('Della Elsie Martha Naomi Belinda Ana'),
    S: sp('Ipape Olam Kapi Boas Laybutt Sinaro Lam Kuveta Moi Norman Apa Albert'),
  },
  COK: { M: sp('Tepai Dylan Brad Tukaroa Moana'), F: sp('Teina Mii Tupe'), S: sp('Tamatea Moeroa Tangiiti Marsters Strickland Takairangi') },
  FRA: {
    M: sp('Hugo Lucas Théo Louis Arthur Mathieu Benjamin Thomas Romain Julien Maxime Paul Clément Léo Tristan Enzo Baptiste Antoine Rémi Jordan'),
    F: sp('Léa Chloé Manon Camille Inès Clara Jade Lucie'),
    S: sp('Garcia Martin Bousquet Navarrete Laguerre Maria Marion Belmas Jussaume Stefani Lacans Marcon Pons Rouge Tison Bernard Dupont Lambert Fontaine Mercier Roux Sanchez Fabre Gonzalez'),
  },
  ENG: {
    M: sp('Harry Jack Oliver George James Charlie Thomas Joe Sam Danny Luke Ben Josh Callum Owen Morgan Lewis Kieran Liam Tom Ryan Mikey Jake'),
    F: sp('Amy Fran Georgia Hollie Caitlin Jodie Ellie Tara Courtney Shannon Isabel'),
    S: sp('Smith Jones Taylor Brown Wilson Walker Johnson Clark Watson Hardaker Burgess Hall McGillvary Lomax Whitehead Miller Hodgson Briscoe Crosby Wood Ashworth Williams Hill Thompson Robinson Leeming'),
  },
};

// Club recruitment flavour: weights per nation for regens.
export const NATION_MIX = {
  NSW: [['AUS', 55], ['IND', 10], ['SAM', 12], ['TON', 12], ['NZL', 6], ['FIJ', 3], ['COK', 2]],
  QLD: [['AUS', 55], ['IND', 14], ['SAM', 9], ['TON', 8], ['NZL', 6], ['PNG', 5], ['FIJ', 3]],
  VIC: [['AUS', 45], ['SAM', 16], ['TON', 14], ['NZL', 15], ['FIJ', 5], ['IND', 5]],
  NZ: [['NZL', 45], ['SAM', 22], ['TON', 18], ['COK', 8], ['FIJ', 4], ['AUS', 3]],
  ACT: [['AUS', 60], ['IND', 8], ['SAM', 10], ['TON', 10], ['NZL', 8], ['FIJ', 4]],
  WA: [['AUS', 60], ['IND', 12], ['NZL', 10], ['SAM', 8], ['TON', 6], ['ENG', 4]],
  UK: [['ENG', 82], ['AUS', 5], ['NZL', 3], ['TON', 3], ['SAM', 3], ['FIJ', 2], ['PNG', 2]],
  FRA: [['FRA', 72], ['ENG', 10], ['AUS', 7], ['TON', 5], ['NZL', 3], ['SAM', 3]],
  PNG: [['PNG', 100]],
};
