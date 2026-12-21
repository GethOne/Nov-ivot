/* Zkoušky z gramatiky: vylepšení výbavy chce přesný jazyk. Každé téma má krátké pravidlo (česky) a tři druhy otázek:
   q = vyber správný tvar [věta s ___, správně, [špatně...], překlad], build = slož větu z kartiček [česky, anglicky, [navíc]],
   type = napiš chybějící slovo [věta s ___ (základ), správně]. Zkouška má 5 otázek (3 výběr, 1 skládání, 1 psaní), projde se se 4 správně. */
window.GRAM = {
  be: {
    name: "Sloveso to be: am, is, are",
    rule: "„Být“ má v angličtině tři tvary: I <b>am</b> · you, we, they <b>are</b> · he, she, it <b>is</b>.<br>I am ready. The gun is old. We are safe.",
    q: [["I ___ ready.", "am", ["is", "are"], "Jsem připravený."], ["The gun ___ old.", "is", ["am", "are"], "Zbraň je stará."], ["We ___ in the vault.", "are", ["is", "am"], "Jsme v trezoru."],
        ["You ___ tired.", "are", ["is", "am"], "Jsi unavený."], ["It ___ dark.", "is", ["are", "am"], "Je tma."], ["The dogs ___ hungry.", "are", ["is", "am"], "Psi mají hlad."], ["She ___ alone.", "is", ["am", "are"], "Je sama."]],
    build: [["Jsem připravený.", "I am ready", ["is"]], ["Zbraň je stará.", "The gun is old", ["are"]], ["Jsme v bezpečí.", "We are safe", ["is"]]],
    type: [["She ___ here. (be)", "is"], ["I ___ alone. (be)", "am"], ["They ___ dogs. (be)", "are"]]
  },
  s3: {
    name: "He, she, it: sloveso + s",
    rule: "Když dělá něco <b>on, ona, ono</b> (he, she, it), přidáš ke slovesu <b>-s</b>: I load → he load<b>s</b>.<br>Pozor: have → <b>has</b>. U I, you, we, they žádné -s není.",
    q: [["He ___ the gun.", "loads", ["load"], "Nabíjí zbraň."], ["She ___ a dog.", "sees", ["see"], "Vidí psa."], ["It ___ well.", "works", ["work"], "Funguje to dobře."],
        ["I ___ the barrel.", "clean", ["cleans"], "Čistím hlaveň."], ["The dog ___.", "bites", ["bite"], "Pes kouše."], ["He ___ a vest.", "has", ["have"], "Má vestu."], ["We ___ water.", "need", ["needs"], "Potřebujeme vodu."]],
    build: [["Pes kouše.", "The dog bites", ["bite"]], ["Ona čistí zbraň.", "She cleans the gun", ["clean"]], ["On míří.", "He aims", ["aim"]]],
    type: [["He ___ the trigger. (check)", "checks"], ["It ___ light. (need)", "needs"], ["She ___ a gun. (have)", "has"]]
  },
  cont: {
    name: "Průběhový čas: am / is / are + -ing",
    rule: "Co se děje <b>právě teď</b>: am / is / are + sloveso s <b>-ing</b>.<br>I am load<b>ing</b> the gun. The dog is runn<b>ing</b>. We are wait<b>ing</b>.",
    q: [["I am ___ the gun.", "loading", ["load", "loads"], "Právě nabíjím zbraň."], ["The dog is ___.", "running", ["run", "runs"], "Pes běží."], ["We are ___.", "waiting", ["wait", "waits"], "Čekáme."],
        ["She ___ aiming.", "is", ["are", "am"], "Míří."], ["They ___ coming.", "are", ["is", "am"], "Přicházejí."], ["I ___ fixing the lamp.", "am", ["is", "are"], "Opravuju lampu."]],
    build: [["Právě nabíjím zbraň.", "I am loading the gun", ["load"]], ["Pes běží.", "The dog is running", ["runs"]], ["Čekáme.", "We are waiting", ["is"]]],
    type: [["He is ___ the lamp. (fix)", "fixing"], ["I am ___. (aim)", "aiming"], ["They are ___. (sleep)", "sleeping"]]
  },
  have: {
    name: "Have / has: mít",
    rule: "„Mít“: I, you, we, they <b>have</b> · he, she, it <b>has</b>.<br>I have a vest. It has a plate. We have food.",
    q: [["I ___ a vest.", "have", ["has"], "Mám vestu."], ["It ___ a plate.", "has", ["have"], "Má plát."], ["We ___ food.", "have", ["has"], "Máme jídlo."],
        ["The dog ___ a collar.", "has", ["have"], "Pes má obojek."], ["You ___ a gun.", "have", ["has"], "Máš zbraň."], ["She ___ a rope.", "has", ["have"], "Má lano."]],
    build: [["Mám vestu.", "I have a vest", ["has"]], ["Pes má obojek.", "The dog has a collar", ["have"]], ["Máme jídlo.", "We have food", ["has"]]],
    type: [["He ___ a battery. (have)", "has"], ["They ___ a car. (have)", "have"], ["It ___ a strap. (have)", "has"]]
  },
  can: {
    name: "Can / can't: můžu, umím",
    rule: "<b>can</b> = můžu, umím · <b>can't</b> = nemůžu. Po can je sloveso vždy bez -s a bez „to“:<br>She can shoot. I can't see. Can you help me?",
    q: [["She can ___.", "shoot", ["shoots", "to shoot"], "Umí střílet."], ["I ___ see. It is dark.", "can't", ["can", "am"], "Nevidím. Je tma."], ["___ you help me?", "Can", ["Are", "Is"], "Můžeš mi pomoct?"],
        ["The vest can ___ me.", "protect", ["protects", "protecting"], "Vesta mě může chránit."], ["He can ___ the lamp.", "fix", ["fixes", "fixing"], "Umí opravit lampu."], ["We ___ go now.", "can", ["are", "is"], "Teď můžeme jít."]],
    build: [["Umím střílet.", "I can shoot", ["shoots"]], ["Nevidím.", "I can't see", ["sees"]], ["Můžeš mi pomoct?", "Can you help me", ["Are"]]],
    type: [["She can ___ it. (see)", "see"], ["It can ___ me. (protect)", "protect"], ["I ___ open it. (nemůžu)", "can't"]]
  }
};
