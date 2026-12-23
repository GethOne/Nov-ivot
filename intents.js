/* Záměry nepřátel: na začátku mého tahu nepřítel anglicky ohlásí, co udělá. Kdo rozumí, stihne uhnout.
   Každý nepřítel nutí k něčemu jinému: pes = vzdálenost, prase = uhnout z dráhy, dron = být blízko, nebo daleko.
   say = varianty [anglicky, česky], tip = co to znamená pro mě, w = klíčové slovo do deníku.
   Klíče typů a vlastní chování jsou ve fight.js (pick, danger, act). */
window.INTENTS = {
  walk: { say: [["I walk to you.", "Jdu k tobě."], ["I go slowly.", "Jdu pomalu."]], w: ["walk", "jít, chodit"], tip: "ujde kousek a kousne" },
  run: { say: [["I run to you!", "Běžím k tobě!"], ["I am very fast now!", "Teď jsem moc rychlý!"]], w: ["run", "běžet"], tip: "doběhne daleko a kousne" },
  stay: { say: [["I stay here.", "Zůstávám tady."], ["Don't come near me.", "Nechoď ke mně blízko."]], w: ["stay", "zůstat"], tip: "nehne se, ale zblízka kousne silně" },
  left: { say: [["I run left!", "Běžím doleva!"], ["I go to the left!", "Jdu doleva!"]], w: ["left", "vlevo"], tip: "rozběhne se rovně doleva" },
  right: { say: [["I run right!", "Běžím doprava!"], ["I go to the right!", "Jdu doprava!"]], w: ["right", "vpravo"], tip: "rozběhne se rovně doprava" },
  up: { say: [["I run up!", "Běžím nahoru!"], ["I go up!", "Jdu nahoru!"]], w: ["up", "nahoru"], tip: "rozběhne se rovně nahoru" },
  down: { say: [["I run down!", "Běžím dolů!"], ["I go down!", "Jdu dolů!"]], w: ["down", "dolů"], tip: "rozběhne se rovně dolů" },
  dizzy: { say: [["My head hurts.", "Bolí mě hlava."]], w: ["head", "hlava"], tip: "je omráčené: neútočí a rány ho bolí dvakrát" },
  near: { say: [["I shoot near me.", "Střílím blízko sebe."], ["It is safe far from me.", "Daleko ode mě je bezpečno."]], w: ["near", "blízko"], tip: "zasáhne všechno do 3 kroků" },
  far: { say: [["I shoot far.", "Střílím daleko."], ["It is safe near me.", "Blízko mě je bezpečno."]], w: ["far", "daleko"], tip: "zasáhne všechno od 4 kroků dál" },
  rest: { say: [["I need power. I wait.", "Potřebuju energii. Čekám."], ["I don't shoot now.", "Teď nestřílím."]], w: ["wait", "čekat"], tip: "nabíjí se, nic neudělá" }
};
