// Sektor A1, místo 9: Škola, třída. Rváči tu hledají kluka Toma. Robot učitel Profesor B7 a disketa Škola a práce.
window.OUT9 = {
  bg: "outside9.webp",
  place: "Škola",
  start: [1, 4],
  cols: 9, rows: 7,
  entries: { out6: [1, 4], out11: [7, 4] },
  tier: 4, respawn: 0.4, goal: 5,
  foes: [{ type: "thug", x: 5, y: 4, loot: ["$4", "pipe"] }, { type: "thug", x: 6, y: 6, loot: ["$3"] }],
  foesIntro: "Dva chlapi s tyčemi! Hledají tu někoho.",
  waveIntro: "Zase rváči! Tahle škola je pro ně lákavá.",
  lookText: "Rozhlédni se: tabule, mapa světa, hodiny, katedra, lavice…",
  doneText: "Vím dost. Zadní dveře vpravo vedou na cestu na východ.",
  goalToast: "Vím dost. Vpravo je cesta na východ.",
  self: { say: "Hand.", word: "hand", cz: "ruka", sent: ["I was a student once. I think.", "Kdysi jsem byl student. Myslím."], props: [["young", "mladý"], ["interested", "zaujatý"]] },
  objects: [
    { id: "west", kind: "road", x: 0, y: 4, w: 1, h: 1, block: false, go: "out6", img: "ico/arrow.webp", flip: true },
    { id: "east", kind: "road", x: 8, y: 4, w: 1, h: 1, block: false, go: "out11", need: "out9", img: "ico/arrow.webp", wait: "Zadní dveře vedou na cestu k farmám. Nejdřív se rozhlédnu tady." },
    { id: "window9", kind: "c9_window", x: 0, y: -2, w: 1, h: 2, look: true, say: "Classroom.", word: "classroom", cz: "učebna", also: [["school", "škola"]], sent: ["An empty classroom. The children are gone.", "Prázdná učebna. Děti jsou pryč."], props: [["empty", "prázdný"], ["quiet", "tichý"]] },
    { id: "blackboard", kind: "c9_board", x: 1, y: -2, w: 4, h: 2, look: true, say: "Today is Monday.", word: "lesson", cz: "lekce", also: [["monday", "pondělí"], ["question", "otázka"]], sent: ["Today is Monday. Lesson one: the days of the week.", "Dnes je pondělí. Lekce jedna: dny v týdnu."], note: "Na tabuli jsou napsané dny v týdnu a měsíce. Někdo to každé ráno přepisuje.", props: [["black", "černý"], ["long", "dlouhý"]] },
    { id: "worldmap", kind: "c9_map", x: 5, y: -2, w: 2, h: 2, look: true, say: "The world.", word: "world", cz: "svět", also: [["geography", "zeměpis"], ["ocean", "oceán"]], sent: ["A map of the world. The ocean is blue.", "Mapa světa. Oceán je modrý."], props: [["big", "velký"], ["blue", "modrý"]] },
    { id: "clock9", kind: "c9_clock", x: 7, y: -2, w: 2, h: 2, look: true, say: "Nine o'clock.", word: "o'clock", cz: "hodin", also: [["minute", "minuta"]], sent: ["It is nine o'clock. Time for school.", "Je devět hodin. Čas do školy."], props: [["round", "kulatý"], ["white", "bílý"]] },
    { id: "tdesk", kind: "c9_desk", x: 6, y: 1, w: 2, h: 1, look: true, pick: "disk:skola", actText: "Katedra. V šuplíku leží disketa.", say: "Teacher.", word: "teacher", cz: "učitel", also: [["pen", "pero"], ["pencil", "tužka"]], sent: ["The teacher's desk. A pen and a red pencil.", "Učitelský stůl. Pero a červená tužka."], props: [["brown", "hnědý"], ["full", "plný"]] },
    { id: "desk1", kind: "c9_desks", x: 1, y: 2, w: 2, h: 1, look: true, say: "Students.", word: "student", cz: "student", also: [["homework", "domácí úkol"]], sent: ["Small desks. Old homework on one desk.", "Malé lavice. Na jedné starý domácí úkol."], props: [["small", "malý"], ["dirty", "špinavý"]] },
    { id: "desk2", kind: "c9_desks2", x: 4, y: 2, w: 2, h: 1, look: true, pick: "screws", actText: "Lavice. Jedna se rozpadá, šrouby jdou vyndat.", say: "A book.", word: "page", cz: "stránka", also: [["word", "slovo"], ["sentence", "věta"]], sent: ["An English book. Page ten: new words.", "Učebnice angličtiny. Strana deset: nová slova."], props: [["interesting", "zajímavý"], ["easy", "snadný"]] },
    { id: "balls", kind: "c9_balls", x: 7, y: 6, w: 2, h: 1, look: true, pick: "cat", actText: "Hromada míčů z tělocvičny. Na nich spí malá černá kočka!", say: "A ball.", word: "ball", cz: "míč", also: [["basketball", "basketbal"], ["cat", "kočka"]], sent: ["Balls from the gym. A small black cat sleeps on them.", "Míče z tělocvičny. Spí na nich malá černá kočka."], props: [["round", "kulatý"], ["black", "černý"]] },
    { id: "robot", npc: "robot", kind: "npc_robot", x: 7, y: 2, w: 1, h: 1, img: "npc/robot.png", tall: true },
    { id: "tom", npc: "tom", kind: "npc_tom", x: 2, y: 6, w: 1, h: 1, img: "npc/tom.png", tall: true, unless: "tom_safe", afterFight: true }
  ],
  journal: "Day nine. A school. A robot says it is Monday, again and again. Under a desk I see two small shoes. His name is Tom. He is ten.",
  journalCz: "Den devátý. Škola. Robot pořád dokola říká, že je pondělí. Pod lavicí vidím dvě malé boty. Jmenuje se Tom. Je mu deset."
};
