import type { UnitSource } from './units-a';

export const unit6: UnitSource = {
  id: 'a1-u6', level: 'A1', position: 6, icon: 'Shapes',
  title: 'German Indefinite Articles',
  description: 'ein, eine, einen, einem, einer, eines — and the negative kein.',
  lessons: [
    {
      id: 'a1-u6-l1', title: 'Ein and eine',
      summary: 'The Nominativ forms of "a/an".',
      content: {
        intro: 'ein is used for masculine and neuter nouns, eine for feminine nouns. Plural nouns have no indefinite article.',
        sections: [{ heading: 'Overview of all forms', body: 'This is the full table you will master in this unit.', table: { head: ['Case', 'Masculine', 'Feminine', 'Neuter'], rows: [['Nominativ', 'ein', 'eine', 'ein'], ['Akkusativ', 'einen', 'eine', 'ein'], ['Dativ', 'einem', 'einer', 'einem'], ['Genitiv', 'eines', 'einer', 'eines']] } }],
        examples: [{ de: 'Das ist ein Tisch.', en: 'That is a table.' }, { de: 'Das ist eine Lampe.', en: 'That is a lamp.' }, { de: 'Das ist ein Buch.', en: 'That is a book.' }],
        tips: ['The endings of ein- match the endings of der/die/das: ein-e ↔ di-e, ein-en ↔ de-n, ein-em ↔ de-m.'],
        mistakes: ['Using "ein" with plural nouns. "I have friends" is "Ich habe Freunde".'],
      },
      practice: { types: ['indefinite'], cases: ['nominativ'], count: 10 },
    },
    {
      id: 'a1-u6-l2', title: 'Einen',
      summary: 'Masculine Akkusativ.',
      content: {
        intro: 'einen is used for masculine nouns that are direct objects.',
        sections: [{ heading: 'Only masculine changes', body: 'Ich habe einen Hund (m), eine Katze (f), ein Pferd (n).' }],
        examples: [{ de: 'Ich kaufe einen Apfel.', en: 'I am buying an apple.' }, { de: 'Hast du einen Stift?', en: 'Do you have a pen?' }],
        tips: ['After "Ich brauche", "Ich habe" and "Es gibt", masculine nouns take einen.'],
        mistakes: ['"Ich habe ein Bruder" → correct: "Ich habe einen Bruder".'],
      },
      practice: { types: ['indefinite'], cases: ['akkusativ'], count: 10 },
    },
    {
      id: 'a1-u6-l3', title: 'Einem and einer',
      summary: 'Dativ forms.',
      content: {
        intro: 'In the Dativ, masculine and neuter use einem; feminine uses einer.',
        sections: [{ heading: 'With Dativ prepositions', body: 'mit einem Freund, bei einer Firma, nach einem Jahr, seit einer Woche.' }],
        examples: [{ de: 'Ich wohne bei einer Familie.', en: 'I live with a family.' }, { de: 'Er spricht mit einem Kollegen.', en: 'He is talking to a colleague.' }],
        tips: ['einer looks like it should be masculine, but in the Dativ it is feminine.'],
        mistakes: ['Saying "mit einer Freund" — Freund is masculine: mit einem Freund.'],
      },
      practice: { types: ['indefinite'], cases: ['dativ'], count: 10 },
    },
    {
      id: 'a1-u6-l4', title: 'Eines',
      summary: 'Genitiv of ein.',
      content: {
        intro: 'eines is the Genitiv for masculine and neuter nouns, which also add -(e)s. Feminine uses einer.',
        sections: [{ heading: 'Examples', body: 'die Adresse eines Hotels, der Name einer Stadt, das Ende eines Tages.' }],
        examples: [{ de: 'Das ist das Auto eines Freundes.', en: 'That is a friend\'s car.' }],
        tips: ['eines + noun-s: double marking, like des Vaters.'],
        mistakes: ['Forgetting the noun ending: eines Freundes, not eines Freund.'],
      },
      practice: { types: ['indefinite'], cases: ['nominativ', 'akkusativ', 'dativ'], count: 8 },
    },
    {
      id: 'a1-u6-l5', title: 'Kein, keine, keinen',
      summary: 'The negative article: "no / not a".',
      content: {
        intro: 'kein negates nouns that would take ein or no article. It takes exactly the same endings as ein — and it has a plural form.',
        sections: [{ heading: 'Forms', body: 'Use nicht for verbs, adjectives and nouns with der/die/das; use kein for nouns with ein or no article.', table: { head: ['Case', 'Masculine', 'Feminine', 'Neuter', 'Plural'], rows: [['Nominativ', 'kein', 'keine', 'kein', 'keine'], ['Akkusativ', 'keinen', 'keine', 'kein', 'keine'], ['Dativ', 'keinem', 'keiner', 'keinem', 'keinen']] } }],
        examples: [{ de: 'Ich habe keinen Hunger.', en: 'I am not hungry.' }, { de: 'Das ist keine gute Idee.', en: 'That is not a good idea.' }, { de: 'Wir haben keine Kinder.', en: 'We have no children.' }],
        tips: ['Rule of thumb: ein Hund → kein Hund; Hunde → keine Hunde.'],
        mistakes: ['"Ich habe nicht ein Auto" → correct: "Ich habe kein Auto".'],
      },
      practice: { types: ['indefinite'], cases: ['akkusativ'], count: 6 },
    },
  ],
};

export const unit7: UnitSource = {
  id: 'a1-u7', level: 'A1', position: 7, icon: 'Users',
  title: 'German Pronouns',
  description: 'ich, du, er, sie, es, wir, ihr, sie, Sie — and their case forms.',
  lessons: [
    {
      id: 'a1-u7-l1', title: 'Ich and du',
      summary: 'Talking about yourself and to a friend.',
      content: {
        intro: 'ich means "I" (lower case unless it starts a sentence). du is the informal "you" for friends, family, children and fellow students.',
        sections: [{ heading: 'Verb endings', body: 'ich + -e, du + -st: ich wohne, du wohnst; ich komme, du kommst. Irregular: ich bin, du bist; ich habe, du hast.' }],
        examples: [{ de: 'Ich heiße Maria. Wie heißt du?', en: 'My name is Maria. What is your name?' }, { de: 'Du bist sehr nett.', en: 'You are very nice.' }],
        tips: ['When in doubt with adults you don\'t know, use Sie.'],
        mistakes: ['Capitalising ich in the middle of a sentence.'],
      },
      practice: { types: ['de_en'], count: 4 },
    },
    {
      id: 'a1-u7-l2', title: 'Er, sie and es',
      summary: 'He, she, it — following grammatical gender.',
      content: {
        intro: 'er replaces masculine nouns, sie feminine nouns and es neuter nouns — whether they are people or things.',
        sections: [{ heading: 'Same verb ending', body: 'er, sie and es all take -t: er spielt, sie spielt, es spielt. Irregular: er ist, er hat.' }],
        examples: [{ de: 'Der Kaffee ist kalt. Er schmeckt nicht.', en: 'The coffee is cold. It doesn\'t taste good.' }, { de: 'Das Mädchen ist sieben. Es geht zur Schule.', en: 'The girl is seven. She goes to school.' }],
        tips: ['For das Mädchen, everyday German often uses sie — but es is grammatically correct.'],
        mistakes: ['Using "es" for der Tisch. Correct: "Der Tisch ist neu. Er ist schön."'],
      },
      practice: { types: ['article', 'gender'], count: 6 },
    },
    {
      id: 'a1-u7-l3', title: 'Wir, ihr, sie and Sie',
      summary: 'Plural and formal pronouns.',
      content: {
        intro: 'wir means "we", ihr is informal "you (all)", sie is "they" and Sie is formal "you" for one or more people.',
        sections: [{ heading: 'Verb endings', body: 'wir + -en, ihr + -t, sie/Sie + -en: wir lernen, ihr lernt, sie lernen, Sie lernen. Irregular: wir sind, ihr seid, sie/Sie sind.' }, { heading: 'sie or Sie?', body: 'Lowercase sie with -t = she (sie lernt). Lowercase sie with -en = they (sie lernen). Capital Sie = polite you (Sie lernen).' }],
        examples: [{ de: 'Wir wohnen in Hamburg.', en: 'We live in Hamburg.' }, { de: 'Kommen Sie aus England?', en: 'Do you come from England?' }, { de: 'Ihr seid spät!', en: 'You (all) are late!' }],
        tips: ['The verb ending tells you which sie is meant.'],
        mistakes: ['"Ihr sind" → correct: "Ihr seid".'],
      },
      practice: { types: ['de_en'], count: 4 },
    },
    {
      id: 'a1-u7-l4', title: 'Pronouns in the Akkusativ and Dativ',
      summary: 'mich, dich, ihn … mir, dir, ihm …',
      content: {
        intro: 'Pronouns change by case just like articles.',
        sections: [{ heading: 'Full table', body: 'Notice er → ihn in the Akkusativ (like der → den).', table: { head: ['Nominativ', 'Akkusativ', 'Dativ'], rows: [['ich', 'mich', 'mir'], ['du', 'dich', 'dir'], ['er', 'ihn', 'ihm'], ['sie', 'sie', 'ihr'], ['es', 'es', 'ihm'], ['wir', 'uns', 'uns'], ['ihr', 'euch', 'euch'], ['sie / Sie', 'sie / Sie', 'ihnen / Ihnen']] } }],
        examples: [{ de: 'Ich liebe dich.', en: 'I love you.' }, { de: 'Kannst du mir helfen?', en: 'Can you help me?' }, { de: 'Ich sehe ihn morgen.', en: 'I will see him tomorrow.' }],
        tips: ['helfen takes Dativ: "Hilf mir!", not "Hilf mich!"'],
        mistakes: ['Mixing mich (Akkusativ) and mir (Dativ).'],
      },
      practice: { types: ['de_en'], count: 4 },
    },
  ],
};

export const unit8: UnitSource = {
  id: 'a1-u8', level: 'A1', position: 8, icon: 'MessageSquare',
  title: 'Basic German Sentences',
  description: 'Word order, verb position, questions, negation and simple conversations.',
  lessons: [
    {
      id: 'a1-u8-l1', title: 'Sentence structure',
      summary: 'The building blocks of a German sentence.',
      content: {
        intro: 'A German main clause has a fixed place for the conjugated verb (position 2) and flexible places for everything else.',
        sections: [{ heading: 'Time – Manner – Place', body: 'When several details follow the verb, the usual order is time, then manner, then place: "Ich fahre morgen mit dem Zug nach Berlin."' }],
        examples: [{ de: 'Ich fahre morgen mit dem Zug nach Berlin.', en: 'I am going to Berlin by train tomorrow.', breakdown: ['morgen = time', 'mit dem Zug = manner', 'nach Berlin = place'] }],
        tips: ['Remember "TeKaMoLo": temporal, kausal, modal, lokal.'],
        mistakes: ['Putting the place before the time: "Ich fahre nach Berlin morgen" sounds unnatural.'],
      },
      practice: { types: ['definite'], cases: ['nominativ', 'akkusativ'], count: 4 },
    },
    {
      id: 'a1-u8-l2', title: 'Verb position',
      summary: 'The verb is always in second position in statements.',
      content: {
        intro: 'Whatever comes first — subject, time, object — the conjugated verb comes second, and the subject moves behind it if needed.',
        sections: [{ heading: 'Inversion', body: '"Ich spiele heute Tennis." → "Heute spiele ich Tennis." The verb stays in position 2; the subject jumps after it.' }, { heading: 'Two verbs', body: 'With modal verbs, the second verb goes to the end: "Ich möchte heute Tennis spielen."' }],
        examples: [{ de: 'Heute spiele ich Tennis.', en: 'Today I am playing tennis.' }, { de: 'Am Montag kommt mein Bruder.', en: 'My brother is coming on Monday.' }, { de: 'Ich kann gut schwimmen.', en: 'I can swim well.' }],
        tips: ['Count positions in chunks, not words: "Am Montag" is one position.'],
        mistakes: ['"Heute ich spiele Tennis" — the verb must be second.'],
      },
      practice: { types: ['definite'], cases: ['nominativ'], count: 4 },
    },
    {
      id: 'a1-u8-l3', title: 'Questions',
      summary: 'Yes/no questions and W-questions.',
      content: {
        intro: 'German has two question types.',
        sections: [{ heading: 'Yes/no questions', body: 'The verb comes first: "Kommst du heute?" "Hast du Zeit?"' }, { heading: 'W-questions', body: 'A question word comes first, then the verb: wer (who), was (what), wo (where), wann (when), wie (how), warum (why), woher (where from), wohin (where to).' }],
        examples: [{ de: 'Wo wohnst du?', en: 'Where do you live?' }, { de: 'Hast du einen Bruder?', en: 'Do you have a brother?' }, { de: 'Woher kommen Sie?', en: 'Where do you come from?' }],
        tips: ['German has no "do" in questions: "Do you live here?" = "Wohnst du hier?"'],
        mistakes: ['Confusing wo (where) and wer (who).'],
      },
      practice: { types: ['de_en'], count: 4 },
    },
    {
      id: 'a1-u8-l4', title: 'Negation',
      summary: 'nicht or kein?',
      content: {
        intro: 'Use kein for nouns with an indefinite article or no article. Use nicht for everything else.',
        sections: [{ heading: 'nicht', body: 'nicht negates verbs, adjectives, adverbs and nouns with a definite article: "Ich komme nicht." "Das ist nicht teuer." "Ich sehe den Film nicht."' }, { heading: 'kein', body: '"Ich habe kein Auto." "Er trinkt keinen Kaffee." "Wir haben keine Zeit."' }],
        examples: [{ de: 'Ich trinke keinen Alkohol.', en: 'I don\'t drink alcohol.' }, { de: 'Das Wetter ist nicht schön.', en: 'The weather is not nice.' }],
        tips: ['If you could say "a" or nothing in English, use kein.'],
        mistakes: ['"Ich habe nicht Zeit" → correct: "Ich habe keine Zeit".'],
      },
      practice: { types: ['indefinite'], cases: ['akkusativ'], count: 4 },
    },
    {
      id: 'a1-u8-l5', title: 'Simple conversations',
      summary: 'Introduce yourself, order food and ask the way.',
      content: {
        intro: 'Put the grammar to work in short, natural exchanges.',
        sections: [{ heading: 'Useful phrases', body: 'Hallo / Guten Tag. Wie geht es Ihnen? – Gut, danke. Ich heiße … Ich komme aus … Ich möchte einen Kaffee, bitte. Wo ist der Bahnhof? Entschuldigung! Vielen Dank. Tschüss / Auf Wiedersehen.' }],
        examples: [{ de: 'Entschuldigung, wo ist der Bahnhof? – Geradeaus und dann links.', en: 'Excuse me, where is the station? – Straight ahead and then left.' }, { de: 'Ich möchte ein Wasser, bitte.', en: 'I would like a water, please.' }],
        tips: ['"Ich möchte" + Akkusativ is the politest way to order.'],
        mistakes: ['Using du with waiters or officials. Use Sie.'],
      },
      practice: { types: ['de_en', 'en_de'], count: 6 },
    },
  ],
};

export const unit9: UnitSource = {
  id: 'a1-u9', level: 'A1', position: 9, icon: 'MapPin',
  title: 'German Prepositions',
  description: 'Akkusativ, Dativ and two-way prepositions.',
  lessons: [
    {
      id: 'a1-u9-l1', title: 'Akkusativ prepositions',
      summary: 'durch, für, gegen, ohne, um',
      content: {
        intro: 'These prepositions are always followed by the Akkusativ.',
        sections: [{ heading: 'The list', body: 'durch (through), für (for), gegen (against), ohne (without), um (around, at a time), bis (until), entlang (along, placed after the noun).' }],
        examples: [{ de: 'Das Geschenk ist für den Vater.', en: 'The present is for the father.' }, { de: 'Wir gehen durch den Park.', en: 'We walk through the park.' }, { de: 'Ich trinke Kaffee ohne Zucker.', en: 'I drink coffee without sugar.' }],
        tips: ['Mnemonic: DOGFU — durch, ohne, gegen, für, um.'],
        mistakes: ['"für dem Vater" → correct: "für den Vater".'],
      },
      practice: { types: ['definite'], cases: ['akkusativ'], count: 4 },
    },
    {
      id: 'a1-u9-l2', title: 'Dativ prepositions',
      summary: 'aus, bei, mit, nach, seit, von, zu',
      content: {
        intro: 'These are always followed by the Dativ.',
        sections: [{ heading: 'Meanings', body: 'aus (out of, from a country), bei (at someone\'s place, near), mit (with, by transport), nach (after, to a city/country), seit (since, for a period), von (from, of), zu (to a person or place).' }],
        examples: [{ de: 'Ich gehe zum Arzt.', en: 'I am going to the doctor.' }, { de: 'Er wohnt bei seinen Eltern.', en: 'He lives with his parents.' }, { de: 'Nach der Arbeit gehe ich einkaufen.', en: 'After work I go shopping.' }],
        tips: ['nach for cities and countries without an article (nach Berlin), zu for people and buildings (zum Bäcker).'],
        mistakes: ['"Ich gehe nach dem Arzt" — use zu for people: zum Arzt.'],
      },
      practice: { types: ['definite'], cases: ['dativ'], count: 4 },
    },
    {
      id: 'a1-u9-l3', title: 'Two-way prepositions',
      summary: 'an, auf, hinter, in, neben, über, unter, vor, zwischen',
      content: {
        intro: 'These nine prepositions take the Akkusativ for movement towards a destination (Wohin?) and the Dativ for location (Wo?).',
        sections: [{ heading: 'Wohin? vs Wo?', body: '"Ich lege das Buch auf den Tisch" (where to? → Akkusativ). "Das Buch liegt auf dem Tisch" (where? → Dativ).' }, { heading: 'Verb pairs', body: 'Movement: legen, stellen, setzen, hängen (put/hang), gehen, fahren. Position: liegen, stehen, sitzen, hängen (be hanging), sein.' }, { heading: 'Contractions', body: 'in + dem = im, in + das = ins, an + dem = am, an + das = ans.' }],
        examples: [{ de: 'Ich gehe in den Park.', en: 'I am going into the park.', breakdown: ['Movement → Akkusativ'] }, { de: 'Ich bin im Park.', en: 'I am in the park.', breakdown: ['Location → Dativ (im = in dem)'] }, { de: 'Das Bild hängt an der Wand.', en: 'The picture hangs on the wall.' }],
        tips: ['Ask yourself: is something moving to a new place? Akkusativ. Is it just there? Dativ.'],
        mistakes: ['"Ich gehe im Park" means walking around inside the park, not going into it.'],
      },
      practice: { types: ['definite'], cases: ['akkusativ', 'dativ'], count: 4 },
    },
    {
      id: 'a1-u9-l4', title: 'Prepositions in practice',
      summary: 'Mixed real-life sentences.',
      content: {
        intro: 'Test yourself on all three groups of prepositions.',
        sections: [{ heading: 'Quick reference', body: 'Akkusativ: durch, für, gegen, ohne, um. Dativ: aus, bei, mit, nach, seit, von, zu. Two-way: an, auf, hinter, in, neben, über, unter, vor, zwischen.' }],
        examples: [{ de: 'Nach dem Frühstück fahre ich mit dem Rad zur Arbeit.', en: 'After breakfast I cycle to work.' }, { de: 'Die Katze schläft unter dem Bett.', en: 'The cat sleeps under the bed.' }],
        tips: ['Learn prepositions in short phrases: mit dem Bus, für dich, ins Kino.'],
        mistakes: ['Forgetting contractions in natural speech: zum, zur, im, ins.'],
      },
      practice: { types: ['definite'], cases: ['akkusativ', 'dativ'], count: 4 },
    },
  ],
};

const everydayLesson = (
  id: string, title: string, categories: import('../lib/types').Category[], intro: string,
  phrases: string, examples: { de: string; en: string }[],
) => ({
  id, title,
  summary: `Essential vocabulary and phrases: ${title.toLowerCase()}.`,
  content: {
    intro,
    sections: [{ heading: 'Useful phrases', body: phrases }],
    examples,
    tips: ['Learn each noun with its article and plural, then use it in a short sentence about your own life.'],
    mistakes: ['Learning lists of nouns without articles — you will need the gender for every sentence.'],
  },
  practice: { types: ['article', 'de_en', 'en_de'] as import('../lib/types').QuestionType[], categories, count: 10 },
});

export const unit10: UnitSource = {
  id: 'a1-u10', level: 'A1', position: 10, icon: 'Sun',
  title: 'Everyday German',
  description: 'Vocabulary for family, food, shopping, work, travel, housing, school and daily life.',
  lessons: [
    everydayLesson('a1-u10-l1', 'Family', ['family', 'people'], 'Talk about the people closest to you.', 'Das ist meine Mutter. Ich habe einen Bruder und eine Schwester. Wie alt ist dein Sohn? Meine Familie wohnt in …', [{ de: 'Ich habe zwei Schwestern.', en: 'I have two sisters.' }, { de: 'Mein Vater heißt Peter.', en: 'My father is called Peter.' }]),
    everydayLesson('a1-u10-l2', 'Food', ['food', 'drinks'], 'Order in a restaurant and talk about what you like to eat.', 'Ich möchte … Ich nehme den Salat. Die Rechnung, bitte. Das schmeckt gut! Ich esse gern … Ich trinke keinen Alkohol.', [{ de: 'Ich esse gern Nudeln.', en: 'I like eating pasta.' }, { de: 'Ich nehme die Suppe, bitte.', en: 'I\'ll have the soup, please.' }]),
    everydayLesson('a1-u10-l3', 'Shopping', ['shopping', 'clothing'], 'Buy groceries and clothes.', 'Was kostet das? Haben Sie das in Größe M? Kann ich mit Karte zahlen? Ich suche eine Jacke. Ein Kilo Äpfel, bitte.', [{ de: 'Was kostet der Pullover?', en: 'How much is the jumper?' }, { de: 'Ich brauche eine Tüte.', en: 'I need a bag.' }]),
    everydayLesson('a1-u10-l4', 'Work', ['work'], 'Describe your job and workplace.', 'Was sind Sie von Beruf? Ich bin Lehrerin. Ich arbeite bei … Ich habe um zehn einen Termin. Mein Büro ist im Zentrum.', [{ de: 'Ich arbeite in einem Büro.', en: 'I work in an office.' }, { de: 'Ich bin Ingenieur von Beruf.', en: 'I am an engineer by profession.' }]),
    everydayLesson('a1-u10-l5', 'Travel', ['travel', 'transportation'], 'Get around and book a stay.', 'Eine Fahrkarte nach München, bitte. Wann fährt der nächste Zug? Ich habe ein Zimmer reserviert. Wo ist die Haltestelle?', [{ de: 'Wann fährt der Bus?', en: 'When does the bus leave?' }, { de: 'Wir fahren mit dem Zug nach Wien.', en: 'We are going to Vienna by train.' }]),
    everydayLesson('a1-u10-l6', 'Housing', ['home', 'furniture'], 'Describe where you live.', 'Ich wohne in einer Wohnung. Die Wohnung hat drei Zimmer. Die Miete ist hoch. Das Sofa steht im Wohnzimmer.', [{ de: 'Meine Wohnung hat einen Balkon.', en: 'My apartment has a balcony.' }, { de: 'Das Bett steht im Schlafzimmer.', en: 'The bed is in the bedroom.' }]),
    everydayLesson('a1-u10-l7', 'School', ['school'], 'Talk about classes and studying.', 'Ich lerne Deutsch. Ich gehe in die Schule. Die Prüfung ist morgen. Wie sagt man … auf Deutsch? Können Sie das bitte wiederholen?', [{ de: 'Wie sagt man "table" auf Deutsch?', en: 'How do you say "table" in German?' }, { de: 'Ich mache meine Hausaufgaben.', en: 'I am doing my homework.' }]),
    everydayLesson('a1-u10-l8', 'Daily activities', ['time', 'everyday', 'weather'], 'Describe your routine and the weather.', 'Ich stehe um sieben Uhr auf. Am Abend koche ich. Am Wochenende schlafe ich lange. Wie ist das Wetter? Es regnet.', [{ de: 'Am Morgen trinke ich einen Kaffee.', en: 'In the morning I drink a coffee.' }, { de: 'Am Wochenende gehe ich spazieren.', en: 'At the weekend I go for a walk.' }]),
  ],
};
