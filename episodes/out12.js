// Sektor A1, místo 12: Nádraží. Sídlo Kapitána Rexe a jeho nájezdníků (boss 2). Za nádražím vedou koleje k rádiové věži.
window.OUT12 = {
  bg: "outside12.webp",
  place: "Nádraží",
  start: [1, 4],
  cols: 9, rows: 7,
  entries: { out11: [1, 4], out13: [7, 4] },
  tier: 5, respawn: 0, goal: 4,
  foes: [{ type: "captain", x: 6, y: 2, loot: ["$30", "weapon:rifle", "battery"] }, { type: "raider", x: 4, y: 2, loot: ["$5", "bottle"] }, { type: "raider", x: 6, y: 4, loot: ["$5", "screws"] }],
  foesIntro: "Kapitán a dva nájezdníci! Kapitán má pušku a střílí zdaleka. Kryj se za lavičkami a kufry.",
  boss: {
    name: "Kapitán Rex", img: "art/cu/captain.webp",
    lines: [["Well, well. The man from the vault.", "Ale, ale. Chlap z trezoru."], ["This is my station. My trains, my town.", "Tohle je moje nádraží. Moje vlaky, moje město."], ["Nobody walks to the tower. Nobody.", "K věži nikdo nechodí. Nikdo."], ["You want the tower? Come and take it.", "Chceš věž? Pojď si pro ni."]]
  },
  bossWin: "Kapitán padl. Nádraží je volné. Koleje vedou k věži.",
  lookText: "Rozhlédni se: hodiny, jízdní řád, kiosek, pokladna, vagon…",
  doneText: "Vím dost. Koleje vpravo vedou k rádiové věži.",
  goalToast: "Vím dost. Vpravo jsou koleje k věži.",
  self: { say: "Hand.", word: "hand", cz: "ruka", sent: ["My hands are cold. But I am not afraid.", "Ruce mám studené. Ale nebojím se."], props: [["strong", "silný"], ["ready", "připravený"]] },
  objects: [
    { id: "west", kind: "road", x: 0, y: 4, w: 1, h: 1, block: false, go: "out11", img: "ico/arrow.webp", flip: true },
    { id: "east", kind: "road", x: 8, y: 4, w: 1, h: 1, block: false, go: "out13", need: "out12", key: "key", img: "ico/arrow.webp", wait: "Koleje k věži. Nejdřív se rozhlédnu tady.", locked: "Brána k věži je zamčená. Na zámku je napsáno TOWER. Potřebuju klíč." },
    { id: "sclock", kind: "c12_clock", x: 0, y: -2, w: 4, h: 2, look: true, say: "Station.", word: "station", cz: "nádraží", also: [["clock", "hodiny"]], sent: ["Greenfield Station. The clock stopped at six.", "Nádraží Greenfield. Hodiny se zastavily v šest."], props: [["big", "velký"], ["old", "starý"]] },
    { id: "timetable", kind: "c12_timetable", x: 4, y: -2, w: 2, h: 2, look: true, say: "Friday, six o'clock.", word: "friday", cz: "pátek", also: [["train", "vlak"], ["morning", "ráno"]], sent: ["Trains to the north: Friday, six o'clock in the morning.", "Vlaky na sever: pátek, šest hodin ráno."], note: "Poslední vlak na sever. Kolik let už nejede?", props: [["early", "brzy"], ["late", "pozdě"]] },
    { id: "kiosk", kind: "c12_kiosk", x: 6, y: -2, w: 2, h: 2, look: true, pick: "disk:volno", actText: "Kiosek s časopisy. Mezi nimi leží disketa.", say: "Magazines.", word: "magazine", cz: "časopis", also: [["newspaper", "noviny"]], sent: ["Old magazines and newspapers. Sport, music, movies.", "Staré časopisy a noviny. Sport, hudba, filmy."], props: [["old", "starý"], ["funny", "vtipný"]] },
    { id: "tickets", kind: "c12_tickets", x: 8, y: -2, w: 1, h: 2, look: true, pick: "disk:slovesa2", actText: "Pokladna. Za okýnkem je disketa.", say: "Tickets.", word: "ticket", cz: "lístek", also: [["passport", "pas"]], sent: ["Tickets. Show your passport, please.", "Jízdenky. Ukažte prosím pas."], props: [["closed", "zavřený"], ["small", "malý"]] },
    { id: "bench1", kind: "c12_bench", x: 2, y: 1, w: 2, h: 1, look: true, say: "Wait here.", word: "wait", cz: "čekat", also: [["visitor", "návštěvník"]], sent: ["A bench. People waited for the train here.", "Lavička. Tady lidé čekali na vlak."], props: [["long", "dlouhý"], ["hard", "tvrdý"]] },
    { id: "bags", kind: "c12_bags", x: 3, y: 5, w: 1, h: 1, look: true, pick: "rope", actText: "Staré kufry. Jeden je převázaný provazem.", say: "A trip.", word: "trip", cz: "cesta", also: [["vacation", "dovolená"]], sent: ["Old bags. A trip to the sea? A vacation?", "Staré kufry. Cesta k moři? Dovolená?"], props: [["heavy", "těžký"], ["old", "starý"]] },
    { id: "wagon", kind: "c12_wagon", x: 4, y: 6, w: 5, h: 1, look: true, say: "A train.", word: "train", cz: "vlak", also: [["travel", "cestovat"]], sent: ["A train. It will never travel again.", "Vlak. Už nikdy nepojede."], props: [["long", "dlouhý"], ["dead", "mrtvý"]] },
    { id: "barrel12", kind: "c12_barrel", x: 1, y: 6, w: 1, h: 1, look: true, say: "Fire.", word: "fire", cz: "oheň", also: [["warm", "teplý"]], sent: ["A fire in a barrel. The raiders cook here.", "Oheň v sudu. Nájezdníci tu vaří."], props: [["hot", "horký"], ["bright", "jasný"]] }
  ],
  journal: "Day twelve. The train station. The captain is dead. An old sign says: last train north, Friday, six o'clock. The station clock stopped at six zero five.",
  journalCz: "Den dvanáctý. Nádraží. Kapitán je mrtvý. Stará cedule říká: poslední vlak na sever, pátek, šest hodin. Nádražní hodiny se zastavily v šest nula pět."
};
