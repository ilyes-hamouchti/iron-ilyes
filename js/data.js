// ============================================================
//  DONNÉES : Fitness Park Livry-Gargan — machines & exercices
//  Sources : fitnesspark.fr/club/livry-gargan (équipements officiels)
//  "confirmed: true"  = listé officiellement par le club
//  "confirmed: false" = machine standard des gammes Technogym / Hammer
//                       Strength utilisées par le club → à valider sur place
// ============================================================

export const GYM = {
  name: "Fitness Park Livry-Gargan",
  address: "47-53 Boulevard de l'Europe, 93190 Livry-Gargan",
  hours: "Salle 6h – 23h, 7j/7 · Accueil 9h – 23h",
  surface: "1 100 m²",
  brands: "Technogym · Hammer Strength · Eleiko · Gym80",
  phone: "+33 1 88 59 80 58",
};

export const ZONES = [
  { id: "libre",  name: "Poids libres",        icon: "🏋️" },
  { id: "force",  name: "Zone force Eleiko",   icon: "⚡" },
  { id: "hammer", name: "Hammer Strength",     icon: "🔩" },
  { id: "techno", name: "Technogym guidées",   icon: "⚙️" },
  { id: "poulie", name: "Poulies vis-à-vis",   icon: "🪢" },
  { id: "cardio", name: "Cardio & Cross",      icon: "🔥" },
];

export const MACHINES = [
  // ---- Officiellement listées ----
  { id: "bancs", zone: "libre", name: "Bancs plat / incliné / décliné", brand: "×8", confirmed: true, muscles: ["pecs","epaules","bras"],
    tip: "Règle l'inclinaison à 30° pour le haut des pecs : au-delà de 45° ce sont surtout les épaules qui bossent." },
  { id: "halteres", zone: "libre", name: "Haltères 2 → 60 kg", brand: "Râtelier", confirmed: true, muscles: ["pecs","dos","epaules","bras","jambes"],
    tip: "Les haltères corrigent les déséquilibres gauche/droite. Commence chaque exo par ton côté faible." },
  { id: "kettle", zone: "libre", name: "Kettlebells 2 → 24 kg", brand: "", confirmed: true, muscles: ["jambes","abdos"],
    tip: "Parfaits pour l'échauffement (swings, goblet squat) avant les grosses charges." },
  { id: "cage", zone: "force", name: "Cage à squat libre", brand: "Eleiko", confirmed: true, muscles: ["jambes","dos","pecs"],
    tip: "Toujours régler les sécurités à hauteur de ta position basse : tu peux pousser à fond sans pareur." },
  { id: "smith", zone: "force", name: "Cage guidée (Smith)", brand: "", confirmed: true, muscles: ["jambes","pecs","epaules"],
    tip: "Idéale pour aller près de l'échec en sécurité : développé incliné, squat pieds avancés, fentes." },
  { id: "barres", zone: "force", name: "Barres & disques olympiques", brand: "Eleiko", confirmed: true, muscles: ["jambes","dos","pecs"],
    tip: "Barre olympique = 20 kg. Note toujours le poids TOTAL dans l'app (barre + disques)." },
  { id: "poulies", zone: "poulie", name: "4 poulies vis-à-vis", brand: "", confirmed: true, muscles: ["pecs","dos","epaules","bras"],
    tip: "La poulie garde la tension tout le long du mouvement : top pour l'isolation et les finishers." },
  { id: "cardio", zone: "cardio", name: "Tapis, vélos, rameurs, stairs", brand: "Technogym", confirmed: true, muscles: ["cardio"],
    tip: "En prise de masse : 2 × 20 min de cardio léger / semaine suffisent pour le cœur sans freiner la prise." },
  { id: "cross", zone: "cardio", name: "Cross : rameur, air bike, SkiErg, box", brand: "", confirmed: true, muscles: ["cardio","jambes"],
    tip: "Air bike 5 × 15 s à fond = un finisher qui ne mange pas ta récup." },
  { id: "sac", zone: "cardio", name: "Sac de frappe", brand: "", confirmed: true, muscles: ["cardio"],
    tip: "3 rounds de 2 min en échauffement = cardio fun et épaules chaudes." },

  // ---- Stations guidées (gammes du club, à valider sur place) ----
  { id: "hs_chest", zone: "hammer", name: "Iso-Lateral Chest Press", brand: "Hammer Strength", confirmed: false, muscles: ["pecs"],
    tip: "Pousse un bras à la fois sur la dernière série pour grappiller 2-3 reps de plus." },
  { id: "hs_incline", zone: "hammer", name: "Iso-Lateral Incline Press", brand: "Hammer Strength", confirmed: false, muscles: ["pecs","epaules"],
    tip: "Siège réglé pour que les poignées soient au niveau du haut des pecs." },
  { id: "hs_lat", zone: "hammer", name: "Iso-Lateral Front Lat Pulldown", brand: "Hammer Strength", confirmed: false, muscles: ["dos"],
    tip: "Tire les coudes vers les hanches, pas vers l'arrière : tu sens beaucoup plus les dorsaux." },
  { id: "hs_row", zone: "hammer", name: "Iso-Lateral Row / High Row", brand: "Hammer Strength", confirmed: false, muscles: ["dos"],
    tip: "Pause d'1 seconde omoplates serrées à chaque rep." },
  { id: "hs_shoulder", zone: "hammer", name: "Iso-Lateral Shoulder Press", brand: "Hammer Strength", confirmed: false, muscles: ["epaules"],
    tip: "Ne verrouille pas les coudes en haut : garde la tension sur les deltoïdes." },
  { id: "legpress", zone: "hammer", name: "Presse à cuisses", brand: "Hammer / Technogym", confirmed: false, muscles: ["jambes"],
    tip: "Pieds hauts = fessiers/ischios. Pieds bas = quadriceps. Le bas du dos ne décolle jamais." },
  { id: "hack", zone: "hammer", name: "Hack squat / V-squat", brand: "Hammer Strength", confirmed: false, muscles: ["jambes"],
    tip: "Descends lentement (3 s), remonte fort. La meilleure machine quadriceps." },
  { id: "tg_legext", zone: "techno", name: "Leg extension", brand: "Technogym", confirmed: false, muscles: ["jambes"],
    tip: "Tiens 1 s en haut, contraction maximale des quadriceps." },
  { id: "tg_legcurl", zone: "techno", name: "Leg curl (assis / allongé)", brand: "Technogym", confirmed: false, muscles: ["jambes"],
    tip: "Assis > allongé pour l'hypertrophie des ischios (étirement plus grand)." },
  { id: "tg_pecdeck", zone: "techno", name: "Pec deck / Butterfly", brand: "Technogym", confirmed: false, muscles: ["pecs","epaules"],
    tip: "Assis à l'envers = oiseau pour l'arrière d'épaule. 2 machines en 1." },
  { id: "tg_latpull", zone: "techno", name: "Tirage vertical (lat machine)", brand: "Technogym", confirmed: false, muscles: ["dos"],
    tip: "Prise un peu plus large que les épaules, buste légèrement incliné en arrière." },
  { id: "tg_lowrow", zone: "techno", name: "Tirage horizontal (low row)", brand: "Technogym", confirmed: false, muscles: ["dos"],
    tip: "Laisse les épaules s'avancer en position étirée, puis tire avec les coudes." },
  { id: "tg_shoulder", zone: "techno", name: "Shoulder press guidé", brand: "Technogym", confirmed: false, muscles: ["epaules"],
    tip: "Dos bien collé au dossier, poignées démarrent au niveau des oreilles." },
  { id: "tg_dips", zone: "techno", name: "Dips / tractions assistées", brand: "Technogym", confirmed: false, muscles: ["pecs","bras","dos"],
    tip: "Réduis l'assistance de 5 kg chaque fois que tu fais toutes tes reps." },
  { id: "tg_calf", zone: "techno", name: "Mollets (debout / assis)", brand: "Technogym", confirmed: false, muscles: ["jambes"],
    tip: "Pause de 2 s en bas en étirement : c'est là que les mollets grandissent." },
  { id: "tg_adduct", zone: "techno", name: "Adducteurs / abducteurs", brand: "Technogym", confirmed: false, muscles: ["jambes"],
    tip: "Les adducteurs sont un gros muscle : ils participent beaucoup au volume des cuisses." },
  { id: "tg_abs", zone: "techno", name: "Crunch machine / banc à abdos", brand: "Technogym", confirmed: false, muscles: ["abdos"],
    tip: "Enroule la colonne, ne tire pas avec les bras." },
];

export const MUSCLES = {
  pecs: "Pectoraux", dos: "Dos", epaules: "Épaules", bras: "Bras",
  biceps: "Biceps", triceps: "Triceps", quads: "Quadriceps", ischios: "Ischios",
  fessiers: "Fessiers", mollets: "Mollets", abdos: "Abdos", jambes: "Jambes", cardio: "Cardio",
};

// type: c = polyarticulaire (compound) · i = isolation
export const EXERCISES = [
  // PECS
  { id: "dc_halt_incl", name: "Développé incliné haltères", m: "pecs", eq: ["bancs","halteres"], t: "c", r: [6,10], rest: 150, alt: ["smith_incl","hs_incline_p"],
    cue: "Banc à 30°, omoplates serrées, descends les haltères jusqu'à l'étirement des pecs." },
  { id: "smith_incl", name: "Développé incliné à la Smith", m: "pecs", eq: ["smith","bancs"], t: "c", r: [6,10], rest: 150, alt: ["dc_halt_incl","hs_incline_p"],
    cue: "Barre qui touche le haut des pecs, coudes à ~60° du buste." },
  { id: "hs_incline_p", name: "Incline Press Hammer", m: "pecs", eq: ["hs_incline"], t: "c", r: [8,12], rest: 120, alt: ["smith_incl","dc_halt_incl"],
    cue: "Contrôle la descente 2-3 s, pousse explosif." },
  { id: "dc_barre", name: "Développé couché barre", m: "pecs", eq: ["bancs","barres"], t: "c", r: [5,8], rest: 180, alt: ["hs_chest_p","dc_halt"],
    cue: "Pieds ancrés, légère cambrure, la barre touche le bas des pecs." },
  { id: "dc_halt", name: "Développé couché haltères", m: "pecs", eq: ["bancs","halteres"], t: "c", r: [8,12], rest: 150, alt: ["dc_barre","hs_chest_p"],
    cue: "Amplitude max en bas, ne cogne pas les haltères en haut." },
  { id: "hs_chest_p", name: "Chest Press Hammer", m: "pecs", eq: ["hs_chest"], t: "c", r: [8,12], rest: 120, alt: ["dc_halt","dc_barre"],
    cue: "Termine la dernière série unilatérale pour aller plus loin." },
  { id: "dips", name: "Dips (lestés ou assistés)", m: "pecs", eq: ["tg_dips"], t: "c", r: [6,12], rest: 120, alt: ["hs_chest_p"],
    cue: "Buste penché en avant pour cibler les pecs." },
  { id: "pecdeck", name: "Pec deck", m: "pecs", eq: ["tg_pecdeck"], t: "i", r: [10,15], rest: 75, alt: ["cable_fly"],
    cue: "Bras légèrement fléchis, serre comme pour enlacer un arbre." },
  { id: "cable_fly", name: "Écarté poulies vis-à-vis", m: "pecs", eq: ["poulies"], t: "i", r: [12,15], rest: 75, alt: ["pecdeck"],
    cue: "Poulies hautes pour le bas des pecs, basses pour le haut." },

  // DOS
  { id: "traction", name: "Tractions (lestées / assistées)", m: "dos", eq: ["tg_dips"], t: "c", r: [6,10], rest: 150, alt: ["hs_lat_p","latpull"],
    cue: "Poitrine vers la barre, descends bras complètement tendus." },
  { id: "hs_lat_p", name: "Front Lat Pulldown Hammer", m: "dos", eq: ["hs_lat"], t: "c", r: [8,12], rest: 120, alt: ["latpull","traction"],
    cue: "Coudes vers les hanches, un bras à la fois possible." },
  { id: "latpull", name: "Tirage vertical", m: "dos", eq: ["tg_latpull"], t: "c", r: [8,12], rest: 120, alt: ["hs_lat_p","traction"],
    cue: "Tire jusqu'au menton, pas derrière la nuque." },
  { id: "row_barre", name: "Rowing barre buste penché", m: "dos", eq: ["barres"], t: "c", r: [6,10], rest: 150, alt: ["hs_row_p","row_halt"],
    cue: "Buste à ~45°, barre vers le nombril, dos neutre." },
  { id: "hs_row_p", name: "Iso-Lateral Row Hammer", m: "dos", eq: ["hs_row"], t: "c", r: [8,12], rest: 120, alt: ["row_halt","lowrow"],
    cue: "Poitrine collée au pad, serre les omoplates 1 s." },
  { id: "row_halt", name: "Rowing haltère un bras", m: "dos", eq: ["halteres","bancs"], t: "c", r: [8,12], rest: 90, alt: ["hs_row_p","lowrow"],
    cue: "Tire l'haltère vers la hanche, pas vers l'épaule." },
  { id: "lowrow", name: "Tirage horizontal", m: "dos", eq: ["tg_lowrow"], t: "c", r: [10,12], rest: 90, alt: ["hs_row_p","row_halt"],
    cue: "Étire bien vers l'avant, puis tire les coudes derrière toi." },
  { id: "pullover", name: "Pull-over poulie haute", m: "dos", eq: ["poulies"], t: "i", r: [12,15], rest: 75, alt: ["latpull"],
    cue: "Bras quasi tendus, ramène la barre jusqu'aux cuisses." },

  // ÉPAULES
  { id: "dm_halt", name: "Développé militaire haltères assis", m: "epaules", eq: ["halteres","bancs"], t: "c", r: [8,12], rest: 120, alt: ["hs_sh_p","tg_sh_p"],
    cue: "Banc à 80°, haltères descendent jusqu'au niveau des oreilles." },
  { id: "hs_sh_p", name: "Shoulder Press Hammer", m: "epaules", eq: ["hs_shoulder"], t: "c", r: [8,12], rest: 120, alt: ["dm_halt","tg_sh_p"],
    cue: "Pousse au-dessus de la tête sans verrouiller." },
  { id: "tg_sh_p", name: "Shoulder press guidé", m: "epaules", eq: ["tg_shoulder"], t: "c", r: [8,12], rest: 120, alt: ["dm_halt","hs_sh_p"],
    cue: "Dos plaqué, abdos serrés." },
  { id: "elev_lat", name: "Élévations latérales haltères", m: "epaules", eq: ["halteres"], t: "i", r: [12,20], rest: 60, alt: ["elev_lat_cable"],
    cue: "Monte avec les coudes, petit doigt légèrement plus haut. Léger et strict." },
  { id: "elev_lat_cable", name: "Élévations latérales poulie", m: "epaules", eq: ["poulies"], t: "i", r: [12,20], rest: 60, alt: ["elev_lat"],
    cue: "Poulie basse derrière toi : tension max en bas du mouvement." },
  { id: "reverse_fly", name: "Oiseau au pec deck inversé", m: "epaules", eq: ["tg_pecdeck"], t: "i", r: [12,20], rest: 60, alt: ["face_pull"],
    cue: "Bras tendus, écarte vers l'arrière sans serrer les trapèzes." },
  { id: "face_pull", name: "Face pull poulie", m: "epaules", eq: ["poulies"], t: "i", r: [12,20], rest: 60, alt: ["reverse_fly"],
    cue: "Corde vers le front, coudes hauts, rotation externe à la fin." },

  // BRAS
  { id: "curl_incl", name: "Curl incliné haltères", m: "bras", sub: "biceps", eq: ["halteres","bancs"], t: "i", r: [8,12], rest: 75, alt: ["curl_cable","curl_barre"],
    cue: "Banc à 45°, bras derrière le buste : étirement max du biceps." },
  { id: "curl_barre", name: "Curl barre EZ / droite", m: "bras", sub: "biceps", eq: ["barres"], t: "i", r: [8,12], rest: 75, alt: ["curl_incl","curl_cable"],
    cue: "Coudes fixes collés au corps, pas d'élan." },
  { id: "curl_cable", name: "Curl poulie basse", m: "bras", sub: "biceps", eq: ["poulies"], t: "i", r: [10,15], rest: 60, alt: ["curl_incl"],
    cue: "Contraction 1 s en haut, descente lente." },
  { id: "hammer_curl", name: "Curl marteau", m: "bras", sub: "biceps", eq: ["halteres"], t: "i", r: [10,12], rest: 60, alt: ["curl_cable"],
    cue: "Prise neutre : brachial + avant-bras = bras plus épais." },
  { id: "triceps_rope", name: "Extension triceps corde", m: "bras", sub: "triceps", eq: ["poulies"], t: "i", r: [10,15], rest: 60, alt: ["triceps_oh"],
    cue: "Écarte la corde en bas, coudes fixes." },
  { id: "triceps_oh", name: "Extension nuque poulie", m: "bras", sub: "triceps", eq: ["poulies"], t: "i", r: [10,15], rest: 60, alt: ["triceps_rope","skull"],
    cue: "Bras au-dessus de la tête = la longue portion du triceps s'étire (la plus grosse)." },
  { id: "skull", name: "Barre au front", m: "bras", sub: "triceps", eq: ["barres","bancs"], t: "i", r: [8,12], rest: 75, alt: ["triceps_oh"],
    cue: "Barre derrière la tête, coudes qui pointent au plafond." },

  // JAMBES
  { id: "squat", name: "Squat barre", m: "jambes", sub: "quads", eq: ["cage","barres"], t: "c", r: [5,8], rest: 180, alt: ["hack_p","smith_squat"],
    cue: "Pieds largeur d'épaules, genoux dans l'axe des pieds, descends sous la parallèle si ta mobilité le permet." },
  { id: "hack_p", name: "Hack squat", m: "jambes", sub: "quads", eq: ["hack"], t: "c", r: [8,12], rest: 150, alt: ["squat","legpress_p"],
    cue: "Descente 3 s, amplitude complète." },
  { id: "smith_squat", name: "Squat à la Smith", m: "jambes", sub: "quads", eq: ["smith"], t: "c", r: [8,10], rest: 150, alt: ["squat","hack_p"],
    cue: "Pieds légèrement devant : quadriceps en feu, dos protégé." },
  { id: "legpress_p", name: "Presse à cuisses", m: "jambes", sub: "quads", eq: ["legpress"], t: "c", r: [10,15], rest: 120, alt: ["hack_p"],
    cue: "Descends tant que le bassin ne s'enroule pas." },
  { id: "rdl", name: "Soulevé de terre roumain", m: "jambes", sub: "ischios", eq: ["barres"], t: "c", r: [6,10], rest: 150, alt: ["rdl_halt","legcurl"],
    cue: "Hanches vers l'arrière, barre qui frôle les cuisses, dos plat." },
  { id: "rdl_halt", name: "Roumain haltères", m: "jambes", sub: "ischios", eq: ["halteres"], t: "c", r: [8,12], rest: 120, alt: ["rdl"],
    cue: "Étire les ischios, genoux légèrement fléchis." },
  { id: "legcurl", name: "Leg curl assis", m: "jambes", sub: "ischios", eq: ["tg_legcurl"], t: "i", r: [10,15], rest: 75, alt: ["rdl_halt"],
    cue: "Buste penché en avant = ischios encore plus étirés." },
  { id: "legext", name: "Leg extension", m: "jambes", sub: "quads", eq: ["tg_legext"], t: "i", r: [12,15], rest: 75, alt: ["legpress_p"],
    cue: "Contraction 1 s en haut." },
  { id: "fente", name: "Fentes bulgares haltères", m: "jambes", sub: "fessiers", eq: ["halteres","bancs"], t: "c", r: [8,12], rest: 90, alt: ["smith_squat"],
    cue: "Buste penché = fessiers, buste droit = quadriceps." },
  { id: "adduct", name: "Machine adducteurs", m: "jambes", sub: "fessiers", eq: ["tg_adduct"], t: "i", r: [12,15], rest: 60, alt: ["fente"],
    cue: "Ouvre au max pour l'étirement." },
  { id: "calf", name: "Mollets debout", m: "jambes", sub: "mollets", eq: ["tg_calf"], t: "i", r: [10,15], rest: 60, alt: ["calf_press"],
    cue: "Pause 2 s en bas, monte sur la pointe complète." },
  { id: "calf_press", name: "Mollets à la presse", m: "jambes", sub: "mollets", eq: ["legpress"], t: "i", r: [12,20], rest: 60, alt: ["calf"],
    cue: "Uniquement l'avant du pied sur la plateforme." },

  // ABDOS
  { id: "crunch_cable", name: "Crunch à la poulie", m: "abdos", eq: ["poulies"], t: "i", r: [10,15], rest: 60, alt: ["crunch_machine"],
    cue: "À genoux, enroule le buste, coudes vers les genoux." },
  { id: "crunch_machine", name: "Crunch machine", m: "abdos", eq: ["tg_abs"], t: "i", r: [12,15], rest: 60, alt: ["crunch_cable"],
    cue: "Expire en contractant." },
];

// ------- Templates de séances : chaque slot = liste d'exos par ordre de préférence -------
const S = (ids, sets) => ({ ids, sets });

export const SPLITS = {
  3: { name: "Full Body ×3", days: [
    { key: "FB-A", name: "Full Body A", focus: "Pecs · Dos · Quadriceps", slots: [
      S(["squat","hack_p","smith_squat"],3), S(["dc_halt_incl","smith_incl","hs_incline_p"],3), S(["hs_lat_p","latpull","traction"],3),
      S(["rdl","rdl_halt"],2), S(["elev_lat","elev_lat_cable"],3), S(["curl_incl","curl_cable"],2), S(["triceps_oh","triceps_rope"],2) ]},
    { key: "FB-B", name: "Full Body B", focus: "Dos · Épaules · Ischios", slots: [
      S(["rdl","rdl_halt"],3), S(["dm_halt","hs_sh_p","tg_sh_p"],3), S(["hs_row_p","row_barre","row_halt"],3),
      S(["legpress_p","hack_p"],3), S(["pecdeck","cable_fly"],2), S(["hammer_curl","curl_barre"],2), S(["calf","calf_press"],3) ]},
    { key: "FB-C", name: "Full Body C", focus: "Pecs · Jambes · Bras", slots: [
      S(["hack_p","squat","legpress_p"],3), S(["dc_barre","hs_chest_p","dc_halt"],3), S(["traction","hs_lat_p","latpull"],3),
      S(["legcurl","rdl_halt"],3), S(["elev_lat_cable","elev_lat"],3), S(["skull","triceps_oh"],2), S(["curl_cable","curl_incl"],2) ]},
  ]},
  4: { name: "Haut / Bas ×2", days: [
    { key: "UP-A", name: "Haut A", focus: "Force · Pecs · Dos", slots: [
      S(["dc_barre","hs_chest_p","dc_halt"],4), S(["row_barre","hs_row_p","row_halt"],4), S(["dc_halt_incl","smith_incl"],3),
      S(["hs_lat_p","latpull","traction"],3), S(["elev_lat","elev_lat_cable"],3), S(["curl_incl","curl_barre"],3), S(["triceps_oh","triceps_rope"],3) ]},
    { key: "LO-A", name: "Bas A", focus: "Quadriceps", slots: [
      S(["squat","hack_p","smith_squat"],4), S(["rdl","rdl_halt"],3), S(["legpress_p","hack_p"],3),
      S(["legext"],3), S(["legcurl"],3), S(["calf","calf_press"],4), S(["crunch_cable","crunch_machine"],3) ]},
    { key: "UP-B", name: "Haut B", focus: "Épaules · Bras", slots: [
      S(["hs_incline_p","dc_halt_incl","smith_incl"],3), S(["traction","hs_lat_p","latpull"],3), S(["dm_halt","hs_sh_p","tg_sh_p"],3),
      S(["lowrow","hs_row_p","row_halt"],3), S(["elev_lat_cable","elev_lat"],3), S(["reverse_fly","face_pull"],3),
      S(["hammer_curl","curl_cable"],3), S(["triceps_rope","skull"],3) ]},
    { key: "LO-B", name: "Bas B", focus: "Ischios · Fessiers", slots: [
      S(["rdl","rdl_halt"],4), S(["hack_p","legpress_p","smith_squat"],3), S(["fente"],3),
      S(["legcurl"],3), S(["adduct"],3), S(["calf_press","calf"],4), S(["crunch_machine","crunch_cable"],3) ]},
  ]},
  5: { name: "Push / Pull / Legs / Haut / Bas", days: [
    { key: "PUSH", name: "Push", focus: "Pecs · Épaules · Triceps", slots: [
      S(["dc_halt_incl","smith_incl","hs_incline_p"],4), S(["hs_chest_p","dc_barre","dc_halt"],3), S(["dm_halt","hs_sh_p","tg_sh_p"],3),
      S(["cable_fly","pecdeck"],3), S(["elev_lat","elev_lat_cable"],4), S(["triceps_oh","triceps_rope"],3) ]},
    { key: "PULL", name: "Pull", focus: "Dos · Arrière épaules · Biceps", slots: [
      S(["traction","hs_lat_p","latpull"],4), S(["hs_row_p","row_barre","row_halt"],3), S(["lowrow","row_halt"],3),
      S(["pullover"],2), S(["face_pull","reverse_fly"],3), S(["curl_incl","curl_barre"],3), S(["hammer_curl","curl_cable"],2) ]},
    { key: "LEGS", name: "Legs", focus: "Jambes complètes", slots: [
      S(["squat","hack_p","smith_squat"],4), S(["rdl","rdl_halt"],3), S(["legpress_p","hack_p"],3),
      S(["legcurl"],3), S(["legext"],3), S(["calf","calf_press"],4) ]},
    { key: "UP", name: "Haut", focus: "Volume haut du corps", slots: [
      S(["hs_incline_p","dc_halt_incl"],3), S(["hs_lat_p","latpull"],3), S(["dips","hs_chest_p"],3), S(["hs_row_p","row_halt"],3),
      S(["elev_lat_cable","elev_lat"],3), S(["curl_cable","curl_incl"],3), S(["triceps_rope","skull"],3) ]},
    { key: "LO", name: "Bas", focus: "Ischios · Fessiers · Abdos", slots: [
      S(["hack_p","legpress_p"],3), S(["rdl_halt","rdl"],3), S(["fente"],3), S(["legcurl"],3),
      S(["adduct"],2), S(["calf_press","calf"],3), S(["crunch_cable","crunch_machine"],3) ]},
  ]},
  6: { name: "Push / Pull / Legs ×2", days: [] }, // construit plus bas
};
// PPL ×2 : réutilise le 5 jours + variantes B
SPLITS[6].days = [
  SPLITS[5].days[0], SPLITS[5].days[1], SPLITS[5].days[2],
  { key: "PUSH-B", name: "Push B", focus: "Épaules · Haut des pecs", slots: [
    S(["dm_halt","hs_sh_p","tg_sh_p"],3), S(["smith_incl","hs_incline_p","dc_halt_incl"],3), S(["dips","hs_chest_p"],3),
    S(["pecdeck","cable_fly"],3), S(["elev_lat_cable","elev_lat"],4), S(["skull","triceps_rope"],3) ]},
  { key: "PULL-B", name: "Pull B", focus: "Épaisseur du dos · Biceps", slots: [
    S(["row_barre","hs_row_p"],4), S(["hs_lat_p","latpull","traction"],3), S(["row_halt","lowrow"],3),
    S(["reverse_fly","face_pull"],3), S(["curl_barre","curl_incl"],3), S(["curl_cable","hammer_curl"],2) ]},
  { key: "LEGS-B", name: "Legs B", focus: "Ischios · Fessiers", slots: [
    S(["rdl","rdl_halt"],4), S(["hack_p","smith_squat"],3), S(["fente"],3), S(["legcurl"],3),
    S(["adduct"],2), S(["calf_press","calf"],4), S(["crunch_cable","crunch_machine"],3) ]},
];

export const TIPS = [
  { cat: "Entraînement", icon: "📈", title: "Surcharge progressive", text: "Chaque séance, essaie de battre la précédente : +1 rep ou +2,5 kg. L'app te propose l'objectif automatiquement à chaque série." },
  { cat: "Entraînement", icon: "🎯", title: "Proche de l'échec", text: "Arrête tes séries à 0-2 reps de l'échec (RIR). Trop loin de l'échec = stimulus faible, échec sur tout = récup détruite." },
  { cat: "Entraînement", icon: "🧮", title: "10 à 20 séries / muscle / semaine", text: "C'est la zone qui fait grossir la plupart des gens. L'onglet Programme compte tes séries par muscle." },
  { cat: "Entraînement", icon: "🐢", title: "La descente compte", text: "2-3 s en phase négative, surtout en position étirée. Les muscles grossissent le plus quand ils travaillent étirés." },
  { cat: "Entraînement", icon: "⏱️", title: "Repos : 2-3 min sur les gros exos", text: "Sur squat / développé / rowing, des repos courts te font perdre des reps donc du volume. 60-90 s suffisent en isolation." },
  { cat: "Entraînement", icon: "🔁", title: "Deload toutes les 6-8 semaines", text: "Une semaine à -40 % de séries. Tu reviens plus fort, articulations reposées." },
  { cat: "Entraînement", icon: "🔥", title: "Échauffement pyramide", text: "Avant le 1er gros exo : 2 séries légères (50 % × 10, 75 % × 5) puis tes séries de travail." },
  { cat: "Nutrition", icon: "🍗", title: "Protéines : ~2 g / kg", text: "Réparties sur 3-5 repas d'environ 0,4 g/kg. L'app calcule ta cible exacte." },
  { cat: "Nutrition", icon: "⚖️", title: "Surplus modéré", text: "+200 à +400 kcal / jour. Vise +0,25 à 0,5 % de ton poids par semaine. Plus vite = surtout du gras." },
  { cat: "Nutrition", icon: "🧂", title: "Créatine monohydrate", text: "3-5 g par jour, tous les jours, n'importe quelle heure. Le complément le plus étudié pour la force et la masse." },
  { cat: "Nutrition", icon: "🍚", title: "Glucides autour de la séance", text: "Un repas riche en glucides 1-3 h avant = plus d'énergie et plus de reps." },
  { cat: "Nutrition", icon: "💧", title: "Hydratation", text: "~35 ml / kg / jour + 500 ml les jours de séance. Urine claire = bon signe." },
  { cat: "Récup", icon: "😴", title: "Sommeil 7-9 h", text: "Le sommeil est l'anabolisant gratuit n°1. Moins de 6 h = moins de force et plus de gras stocké." },
  { cat: "Récup", icon: "🚶", title: "Les pas, oui mais", text: "7 000 à 10 000 pas / jour pour la santé. Si tu marches beaucoup plus, mange plus pour compenser." },
  { cat: "Ta salle", icon: "🕐", title: "Ouvert 6h - 23h, 7j/7", text: "Les salles sont en général blindées vers 18h-20h. Si tu peux, vise le matin, le midi ou après 21h pour avoir la cage et les Hammer libres." },
  { cat: "Ta salle", icon: "🔩", title: "Hammer Strength = plaque", text: "Les Hammer se chargent avec des disques : note le poids total des disques dans l'app (sans le poids de la machine)." },
  { cat: "Ta salle", icon: "🪢", title: "4 poulies vis-à-vis", text: "Les poulies partent vite aux heures de pointe : place tes exos poulies en fin de séance ou remplace-les par l'alternative proposée." },
  { cat: "Mental", icon: "📓", title: "Note TOUT", text: "Ce qui est mesuré progresse. Chaque série notée = l'app peut te dire exactement quoi battre la prochaine fois." },
];
