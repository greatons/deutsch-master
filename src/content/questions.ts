import type { BankQuestion } from '../lib/types';

type Q = Omit<BankQuestion, 'id' | 'lesson_id'>;
const bank: Record<string, Q[]> = {};
const add = (lesson: string, ...qs: Q[]) => { bank[lesson] = [...(bank[lesson] ?? []), ...qs]; };

const fill = (sentence: string, translation: string, options: string[], answer: string, explanation: string, category: string): Q =>
  ({ type: 'fill_article', prompt: 'Fill in the missing word.', sentence, translation, options, answer, explanation, category });
const mc = (prompt: string, options: string[], answer: string, explanation: string, category: string, sentence?: string, translation?: string): Q =>
  ({ type: 'grammar_mc', prompt, options, answer, explanation, category, sentence, translation });
const fix = (prompt: string, options: string[], answer: string, explanation: string, category: string): Q =>
  ({ type: 'correction', prompt, options, answer, explanation, category });
const caseId = (sentence: string, translation: string, phrase: string, answer: string, explanation: string): Q =>
  ({ type: 'case_id', prompt: `Which case is "${phrase}" in?`, sentence, translation, options: ['Nominativ', 'Akkusativ', 'Dativ', 'Genitiv'], answer, explanation, category: `case:${answer.toLowerCase()}` });

// ---------------- Unit 1 ----------------
add('a1-u1-l1',
  mc('Which article does every plural noun take in the Nominativ?', ['der', 'die', 'das', 'den'], 'die', 'In the Nominativ, all plural nouns use die, regardless of gender: die Tische, die Lampen, die Bücher.', 'plural'),
  mc('Which statement is true about German nouns?', ['All nouns are capitalised', 'Only names are capitalised', 'Nouns are never capitalised', 'Only masculine nouns are capitalised'], 'All nouns are capitalised', 'Every German noun starts with a capital letter: der Hund, die Stadt, das Haus.', 'gender'),
);
add('a1-u1-l2',
  mc('Which group of nouns is masculine?', ['Days of the week', 'Nouns ending in -ung', 'Nouns ending in -chen', 'Nouns ending in -heit'], 'Days of the week', 'Days, months and seasons are masculine: der Montag, der Mai, der Winter. -ung and -heit are feminine; -chen is neuter.', 'gender:masculine'),
  fix('Which sentence is correct?', ['Der Winter ist kalt.', 'Die Winter ist kalt.', 'Das Winter ist kalt.'], 'Der Winter ist kalt.', 'Seasons are masculine: der Winter.', 'gender:masculine'),
);
add('a1-u1-l3',
  mc('Which ending always signals a feminine noun?', ['-ung', '-chen', '-ling', '-ment'], '-ung', '-ung nouns are always feminine: die Wohnung, die Zeitung. -chen and -ment are neuter, -ling is masculine.', 'gender:feminine'),
  mc('Which noun ending in -e is NOT feminine?', ['der Junge', 'die Lampe', 'die Tasche', 'die Straße'], 'der Junge', 'About 90% of -e nouns are feminine, but male people like der Junge are masculine.', 'gender:feminine'),
);
add('a1-u1-l4',
  fix('Which sentence is correct?', ['Das Mädchen spielt.', 'Die Mädchen spielt.', 'Der Mädchen spielt.'], 'Das Mädchen spielt.', 'Nouns ending in -chen are always neuter, even for people: das Mädchen. ("Die Mädchen spielen" would be plural.)', 'gender:neuter'),
  mc('Which noun is neuter?', ['das Museum', 'die Musik', 'der Motor', 'die Meinung'], 'das Museum', '-um nouns are usually neuter: das Museum, das Zentrum.', 'gender:neuter'),
);
add('a1-u1-l5',
  mc('What is the plural of "das Kind"?', ['die Kinder', 'die Kinds', 'die Kinde', 'die Kindern'], 'die Kinder', 'das Kind → die Kinder (plural with -er). "Kindern" is only used in the Dativ plural.', 'plural', undefined, 'the child → the children'),
  mc('What is the plural of "die Lampe"?', ['die Lampen', 'die Lampes', 'die Lämpe', 'die Lampe'], 'die Lampen', 'Feminine nouns ending in -e add -n: die Lampe → die Lampen.', 'plural'),
  mc('What is the plural of "der Apfel"?', ['die Äpfel', 'die Apfels', 'die Apfeln', 'die Äpfeln'], 'die Äpfel', 'der Apfel → die Äpfel: umlaut, no ending.', 'plural'),
  mc('What is the plural of "das Auto"?', ['die Autos', 'die Auto', 'die Autoen', 'die Äutos'], 'die Autos', 'Nouns ending in a vowel other than -e often take -s: die Autos, die Fotos.', 'plural'),
);

// ---------------- Unit 2 ----------------
add('a1-u2-l1',
  caseId('Der Hund spielt im Garten.', 'The dog is playing in the garden.', 'Der Hund', 'Nominativ', 'Ask "Wer spielt?" → der Hund. It is the subject, so it is Nominativ.'),
  caseId('Heute kocht die Mutter.', 'Today the mother is cooking.', 'die Mutter', 'Nominativ', 'Ask "Wer kocht?" → die Mutter. The subject can come after the verb.'),
  caseId('Das ist der Lehrer.', 'That is the teacher.', 'der Lehrer', 'Nominativ', 'After sein (ist), the noun stays in the Nominativ.'),
);
add('a1-u2-l2',
  fill('___ Kinder spielen im Park.', 'The children are playing in the park.', ['Die', 'Der', 'Das', 'Den'], 'Die', 'Plural subject → die (Nominativ plural).', 'case:nominativ'),
  fill('___ Zug kommt um acht.', 'The train arrives at eight.', ['Der', 'Die', 'Das', 'Den'], 'Der', 'Zug is masculine and the subject → der.', 'case:nominativ'),
);
add('a1-u2-l3',
  fill('Da ist ___ Katze.', 'There is a cat.', ['eine', 'ein', 'einen', 'einer'], 'eine', 'Katze is feminine; Nominativ feminine indefinite = eine.', 'indefinite'),
  fill('Das ist ___ Fahrrad.', 'That is a bicycle.', ['ein', 'eine', 'einen', 'einem'], 'ein', 'Fahrrad is neuter; Nominativ neuter indefinite = ein.', 'indefinite'),
);
add('a1-u2-l4',
  mc('Replace the noun: "Der Computer ist neu." → "___ ist neu."', ['Er', 'Sie', 'Es', 'Ihn'], 'Er', 'der Computer is masculine, so the pronoun is er — even though English says "it".', 'pronouns'),
  mc('Replace the noun: "Die Tasche ist schwer." → "___ ist schwer."', ['Sie', 'Er', 'Es', 'Ihr'], 'Sie', 'die Tasche is feminine → sie.', 'pronouns'),
  mc('Replace the noun: "Das Buch ist spannend." → "___ ist spannend."', ['Es', 'Er', 'Sie', 'Ihm'], 'Es', 'das Buch is neuter → es.', 'pronouns'),
  mc('Which pronoun is the polite form of "you"?', ['Sie', 'sie', 'du', 'ihr'], 'Sie', 'Capitalised Sie is the formal "you", used with strangers, customers and officials.', 'pronouns'),
);
add('a1-u2-l5',
  fix('Which sentence is correct?', ['Ich lerne Deutsch.', 'Ich lernst Deutsch.', 'Ich bin lernen Deutsch.'], 'Ich lerne Deutsch.', 'ich takes the ending -e: ich lerne. German has no "am learning" form.', 'sentence'),
  fill('Wir ___ in Berlin.', 'We live in Berlin.', ['wohnen', 'wohnt', 'wohne', 'wohnst'], 'wohnen', 'wir takes -en: wir wohnen.', 'sentence'),
);

// ---------------- Unit 3 ----------------
add('a1-u3-l1',
  caseId('Ich sehe den Hund.', 'I see the dog.', 'den Hund', 'Akkusativ', 'Ask "Wen sehe ich?" → den Hund. It is the direct object, so Akkusativ (der → den).'),
  caseId('Den Mann kenne ich nicht.', 'I don\'t know the man.', 'Den Mann', 'Akkusativ', '"den" shows Akkusativ even at the start of the sentence. The subject is ich.'),
  caseId('Der Mann kauft Brot.', 'The man is buying bread.', 'Der Mann', 'Nominativ', 'Ask "Wer kauft?" → der Mann: the subject.'),
);
add('a1-u3-l2',
  { type: 'fill_article', prompt: 'Choose the correct article.', sentence: 'Ich sehe ___ Mann.', translation: 'I see the man.', options: ['der', 'den', 'dem', 'des'], answer: 'den', explanation: 'Mann is masculine and the direct object of sehen → Akkusativ → den.', category: 'case:akkusativ' },
  fix('Which sentence is correct?', ['Ich habe den Schlüssel.', 'Ich habe der Schlüssel.', 'Ich habe dem Schlüssel.'], 'Ich habe den Schlüssel.', 'haben takes the Akkusativ; der Schlüssel → den Schlüssel.', 'case:akkusativ'),
  fix('Which sentence is correct?', ['Ich lese die Zeitung.', 'Ich lese den Zeitung.', 'Ich lese der Zeitung.'], 'Ich lese die Zeitung.', 'Feminine nouns keep die in the Akkusativ.', 'case:akkusativ'),
  mc('Which article changes from Nominativ to Akkusativ?', ['der', 'die', 'das', 'die (plural)'], 'der', 'Only the masculine article changes: der → den.', 'case:akkusativ'),
);
add('a1-u3-l3',
  fill('Wir besuchen ___ Großvater.', 'We are visiting the grandfather.', ['den', 'der', 'dem', 'die'], 'den', 'besuchen takes the Akkusativ; Großvater is masculine → den.', 'case:akkusativ'),
  fill('Ich sehe ___ Jungen.', 'I see the boy.', ['den', 'der', 'dem', 'das'], 'den', 'Junge is a weak masculine noun: den Jungen (article and noun both change).', 'case:akkusativ'),
);
add('a1-u3-l4',
  fill('Ich habe ___ Bruder.', 'I have a brother.', ['einen', 'ein', 'eine', 'einem'], 'einen', 'Bruder is masculine and the object of haben → einen.', 'indefinite'),
  fix('Which sentence is correct?', ['Es gibt einen Park.', 'Es gibt ein Park.', 'Es gibt einem Park.'], 'Es gibt einen Park.', '"Es gibt" always takes the Akkusativ: einen Park.', 'indefinite'),
);
add('a1-u3-l5',
  fill('Ich möchte ___ Kaffee, bitte.', 'I would like a coffee, please.', ['einen', 'ein', 'eine', 'einem'], 'einen', 'möchten takes the Akkusativ; Kaffee is masculine → einen.', 'case:akkusativ'),
  mc('Which verb does NOT take an Akkusativ object?', ['helfen', 'sehen', 'kaufen', 'brauchen'], 'helfen', 'helfen takes the Dativ: Ich helfe dem Mann.', 'case:akkusativ'),
  fill('Wir suchen ___ Bahnhof.', 'We are looking for the station.', ['den', 'der', 'dem', 'des'], 'den', 'suchen takes the Akkusativ; der Bahnhof → den Bahnhof.', 'case:akkusativ'),
);

// ---------------- Unit 4 ----------------
add('a1-u4-l1',
  caseId('Ich gebe dem Kind das Buch.', 'I give the child the book.', 'dem Kind', 'Dativ', 'Ask "Wem gebe ich das Buch?" → dem Kind: the receiver → Dativ.'),
  caseId('Ich gebe dem Kind das Buch.', 'I give the child the book.', 'das Buch', 'Akkusativ', 'Ask "Was gebe ich?" → das Buch: the thing given → Akkusativ.'),
  caseId('Sie zeigt der Frau den Weg.', 'She shows the woman the way.', 'der Frau', 'Dativ', 'der Frau is the receiver. Feminine Dativ: die → der.'),
);
add('a1-u4-l2',
  { type: 'fill_article', prompt: 'Choose the correct article.', sentence: 'Ich helfe ___ Mann.', translation: 'I am helping the man.', options: ['dem', 'den', 'der', 'des'], answer: 'dem', explanation: 'helfen takes the Dativ; Mann is masculine → dem.', category: 'case:dativ' },
  fill('Er spielt mit ___ Kindern.', 'He plays with the children.', ['den', 'dem', 'die', 'der'], 'den', 'Dativ plural is den, and the noun adds -n: den Kindern.', 'case:dativ'),
  fill('Wir danken ___ Lehrerin.', 'We thank the teacher.', ['der', 'die', 'dem', 'den'], 'der', 'danken takes the Dativ; feminine Dativ = der.', 'case:dativ'),
);
add('a1-u4-l3',
  fill('Das Auto gehört ___ Vater.', 'The car belongs to the father.', ['dem', 'den', 'der', 'des'], 'dem', 'gehören takes the Dativ → dem Vater.', 'case:dativ'),
  fix('Which sentence is correct?', ['Ich helfe dir.', 'Ich helfe dich.', 'Ich helfe du.'], 'Ich helfe dir.', 'helfen takes the Dativ: dir.', 'case:dativ'),
  mc('"Das Buch gefällt mir." What does it mean?', ['I like the book.', 'The book likes me.', 'I give the book.', 'I am the book.'], 'I like the book.', 'gefallen = to please. The thing is the subject, the person is Dativ (mir).', 'case:dativ'),
);
add('a1-u4-l4',
  fill('Ich fahre mit ___ Bus.', 'I am going by bus.', ['dem', 'den', 'der', 'das'], 'dem', 'mit always takes the Dativ; der Bus → dem Bus.', 'prepositions'),
  fill('Sie kommt aus ___ Schweiz.', 'She comes from Switzerland.', ['der', 'die', 'dem', 'den'], 'der', 'aus takes the Dativ; die Schweiz → der Schweiz.', 'prepositions'),
  mc('What is "zu + dem" contracted to?', ['zum', 'zur', 'zun', 'zem'], 'zum', 'zu + dem = zum (masculine/neuter). zu + der = zur.', 'prepositions'),
  mc('Which preposition always takes the Dativ?', ['mit', 'für', 'durch', 'ohne'], 'mit', 'mit is a Dativ preposition. für, durch and ohne take the Akkusativ.', 'prepositions'),
);
add('a1-u4-l5',
  fix('Which sentence means "I am cold"?', ['Mir ist kalt.', 'Ich bin kalt.', 'Mich ist kalt.'], 'Mir ist kalt.', 'German expresses feelings of temperature with the Dativ: Mir ist kalt.', 'case:dativ'),
  fill('Ich schenke ___ Mutter eine Blume.', 'I give my mother a flower.', ['meiner', 'meine', 'meinem', 'meinen'], 'meiner', 'The receiver is Dativ; feminine Dativ ending -er → meiner Mutter.', 'case:dativ'),
);

// ---------------- Unit 5 ----------------
add('a1-u5-l1',
  fill('Das ist das Auto ___ Vaters.', 'That is the father\'s car.', ['des', 'der', 'dem', 'den'], 'des', 'Masculine Genitiv: des + noun + s → des Vaters.', 'case:genitiv'),
  fix('Which is correct for "Anna\'s book"?', ['Annas Buch', 'Anna\'s Buch', 'das Buch von Annas'], 'Annas Buch', 'Names take -s without an apostrophe in German.', 'case:genitiv'),
);
add('a1-u5-l2',
  fill('Die Tür ___ Wohnung ist offen.', 'The door of the apartment is open.', ['der', 'die', 'des', 'dem'], 'der', 'Feminine Genitiv = der: der Wohnung.', 'case:genitiv'),
  fill('Die Farbe ___ Autos ist rot.', 'The colour of the car is red.', ['des', 'das', 'dem', 'der'], 'des', 'Neuter Genitiv = des + -s: des Autos.', 'case:genitiv'),
  fill('Die Spielsachen ___ Kinder liegen überall.', 'The children\'s toys are everywhere.', ['der', 'die', 'den', 'des'], 'der', 'Plural Genitiv = der.', 'case:genitiv'),
);
add('a1-u5-l3',
  mc('Which Genitiv form is correct?', ['des Mannes', 'des Manns', 'des Mann', 'der Mannes'], 'des Mannes', 'One-syllable masculine nouns usually take -es: des Mannes.', 'case:genitiv'),
  mc('Which Genitiv form is correct?', ['des Studenten', 'des Studentens', 'des Students', 'der Student'], 'des Studenten', 'Student is a weak noun: des Studenten (no -s).', 'case:genitiv'),
  mc('Which Genitiv form is correct?', ['des Lehrers', 'des Lehreres', 'des Lehrer', 'der Lehrers'], 'des Lehrers', 'Multi-syllable masculine nouns take -s: des Lehrers.', 'case:genitiv'),
);
add('a1-u5-l4',
  fill('___ des Regens bleiben wir zu Hause.', 'Because of the rain we are staying at home.', ['Wegen', 'Mit', 'Für', 'Durch'], 'Wegen', 'wegen (because of) takes the Genitiv: wegen des Regens.', 'case:genitiv'),
  fill('Während ___ Urlaubs lese ich viel.', 'During the holiday I read a lot.', ['des', 'dem', 'den', 'der'], 'des', 'während takes the Genitiv; der Urlaub → des Urlaubs.', 'case:genitiv'),
  fill('Trotz ___ Wetters gehen wir spazieren.', 'Despite the weather we go for a walk.', ['des', 'dem', 'das', 'der'], 'des', 'trotz takes the Genitiv; das Wetter → des Wetters.', 'case:genitiv'),
);

// ---------------- Unit 6 ----------------
add('a1-u6-l1',
  mc('Which noun takes "eine" in the Nominativ?', ['Lampe', 'Tisch', 'Buch', 'Stuhl'], 'Lampe', 'die Lampe is feminine → eine Lampe.', 'indefinite'),
);
add('a1-u6-l2',
  fill('Hast du ___ Stift?', 'Do you have a pen?', ['einen', 'ein', 'eine', 'einem'], 'einen', 'der Stift, object of haben → einen.', 'indefinite'),
  fix('Which sentence is correct?', ['Ich kaufe einen Apfel.', 'Ich kaufe ein Apfel.', 'Ich kaufe eine Apfel.'], 'Ich kaufe einen Apfel.', 'der Apfel as an object → einen Apfel.', 'indefinite'),
);
add('a1-u6-l3',
  fill('Ich wohne bei ___ Familie.', 'I live with a family.', ['einer', 'eine', 'einem', 'einen'], 'einer', 'bei + Dativ; die Familie → einer Familie.', 'indefinite'),
  fill('Er spricht mit ___ Freund.', 'He is talking to a friend.', ['einem', 'einen', 'einer', 'ein'], 'einem', 'mit + Dativ; der Freund → einem Freund.', 'indefinite'),
  fill('Ich wohne seit ___ Jahr hier.', 'I have lived here for a year.', ['einem', 'einen', 'ein', 'einer'], 'einem', 'seit + Dativ; das Jahr → einem Jahr.', 'indefinite'),
);
add('a1-u6-l4',
  fill('Das ist das Auto ___ Freundes.', 'That is a friend\'s car.', ['eines', 'einem', 'einen', 'einer'], 'eines', 'Masculine Genitiv: eines Freundes.', 'indefinite'),
  fill('Das ist der Name ___ Stadt.', 'That is the name of a city.', ['einer', 'eines', 'eine', 'einem'], 'einer', 'Feminine Genitiv: einer Stadt.', 'indefinite'),
);
add('a1-u6-l5',
  fill('Ich habe ___ Hunger.', 'I am not hungry.', ['keinen', 'kein', 'keine', 'nicht'], 'keinen', 'der Hunger, Akkusativ → keinen Hunger.', 'negation'),
  fill('Wir haben ___ Zeit.', 'We have no time.', ['keine', 'kein', 'keinen', 'nicht'], 'keine', 'die Zeit → keine Zeit.', 'negation'),
  fix('Which sentence is correct?', ['Ich habe kein Auto.', 'Ich habe nicht ein Auto.', 'Ich habe keinen Auto.'], 'Ich habe kein Auto.', 'Use kein instead of "nicht ein"; das Auto → kein Auto.', 'negation'),
  fill('Das sind ___ Äpfel, das sind Birnen.', 'These are not apples, these are pears.', ['keine', 'kein', 'keinen', 'nicht'], 'keine', 'Plural → keine.', 'negation'),
);

// ---------------- Unit 7 ----------------
add('a1-u7-l1',
  fill('Wie ___ du?', 'What is your name?', ['heißt', 'heiße', 'heißen', 'heißst'], 'heißt', 'du takes -st, but verbs ending in -ß/-s just add -t: du heißt.', 'pronouns'),
  fill('Ich ___ aus Spanien.', 'I come from Spain.', ['komme', 'kommst', 'kommt', 'kommen'], 'komme', 'ich takes -e: ich komme.', 'pronouns'),
  fill('Du ___ sehr nett.', 'You are very nice.', ['bist', 'bin', 'ist', 'seid'], 'bist', 'sein: ich bin, du bist, er ist.', 'pronouns'),
);
add('a1-u7-l2',
  mc('"Der Kaffee ist kalt. ___ schmeckt nicht."', ['Er', 'Es', 'Sie', 'Ihn'], 'Er', 'der Kaffee → er.', 'pronouns'),
  mc('"Die Suppe ist heiß. ___ ist lecker."', ['Sie', 'Er', 'Es', 'Ihr'], 'Sie', 'die Suppe → sie.', 'pronouns'),
  mc('"Wo ist das Handy? ___ liegt auf dem Tisch."', ['Es', 'Er', 'Sie', 'Ihm'], 'Es', 'das Handy → es.', 'pronouns'),
);
add('a1-u7-l3',
  fill('Ihr ___ spät!', 'You (all) are late!', ['seid', 'sind', 'seit', 'ist'], 'seid', 'sein with ihr: ihr seid. (seit is a preposition meaning "since".)', 'pronouns'),
  fill('Woher ___ Sie?', 'Where do you come from?', ['kommen', 'kommt', 'kommst', 'komme'], 'kommen', 'Formal Sie takes -en: Sie kommen.', 'pronouns'),
  mc('"Sie lernt Deutsch." Who is "Sie" here?', ['she', 'they', 'you (formal)', 'we'], 'she', 'The verb ending -t shows singular: sie lernt = she is learning.', 'pronouns'),
  mc('"Sie lernen Deutsch." (at the start of a sentence) Who could "Sie" be?', ['they or you (formal)', 'only she', 'only we', 'only I'], 'they or you (formal)', 'With -en, sie/Sie means "they" or polite "you". At the start of a sentence you can\'t see the capital, so context decides.', 'pronouns'),
);
add('a1-u7-l4',
  fill('Kannst du ___ helfen?', 'Can you help me?', ['mir', 'mich', 'ich', 'mein'], 'mir', 'helfen takes the Dativ: mir.', 'pronouns'),
  fill('Ich sehe ___ morgen.', 'I will see him tomorrow.', ['ihn', 'ihm', 'er', 'sein'], 'ihn', 'sehen takes the Akkusativ: er → ihn.', 'pronouns'),
  fill('Ich liebe ___.', 'I love you.', ['dich', 'dir', 'du', 'dein'], 'dich', 'lieben takes the Akkusativ: du → dich.', 'pronouns'),
  fill('Das Buch gehört ___.', 'The book belongs to us.', ['uns', 'wir', 'unser', 'euch'], 'uns', 'gehören takes the Dativ: wir → uns.', 'pronouns'),
  fill('Ich gebe ___ das Buch.', 'I give her the book.', ['ihr', 'sie', 'ihm', 'ihn'], 'ihr', 'The receiver is Dativ: sie → ihr.', 'pronouns'),
);

// ---------------- Unit 8 ----------------
add('a1-u8-l1',
  fix('Which word order sounds most natural?', ['Ich fahre morgen mit dem Zug nach Berlin.', 'Ich fahre nach Berlin mit dem Zug morgen.', 'Ich fahre mit dem Zug nach Berlin morgen.'], 'Ich fahre morgen mit dem Zug nach Berlin.', 'Time – manner – place: morgen – mit dem Zug – nach Berlin.', 'sentence'),
  fix('Which word order sounds most natural?', ['Wir essen heute im Restaurant.', 'Wir essen im Restaurant heute.', 'Wir heute essen im Restaurant.'], 'Wir essen heute im Restaurant.', 'Time (heute) comes before place (im Restaurant).', 'sentence'),
);
add('a1-u8-l2',
  fix('Which sentence is correct?', ['Heute spiele ich Tennis.', 'Heute ich spiele Tennis.', 'Heute Tennis spiele ich.'], 'Heute spiele ich Tennis.', 'The verb must be in position 2. When heute comes first, the subject moves behind the verb.', 'sentence'),
  fix('Which sentence is correct?', ['Ich möchte heute Tennis spielen.', 'Ich möchte spielen heute Tennis.', 'Ich heute möchte Tennis spielen.'], 'Ich möchte heute Tennis spielen.', 'With a modal verb, the infinitive goes to the end.', 'sentence'),
  fix('Which sentence is correct?', ['Am Montag kommt mein Bruder.', 'Am Montag mein Bruder kommt.', 'Am Montag kommen mein Bruder.'], 'Am Montag kommt mein Bruder.', 'Verb second, subject after it; mein Bruder is singular → kommt.', 'sentence'),
);
add('a1-u8-l3',
  fill('___ wohnst du?', 'Where do you live?', ['Wo', 'Wer', 'Was', 'Wann'], 'Wo', 'wo = where.', 'sentence'),
  fill('___ kommst du? – Aus Italien.', 'Where do you come from? – From Italy.', ['Woher', 'Wohin', 'Wo', 'Wie'], 'Woher', 'woher = where from; wohin = where to.', 'sentence'),
  fix('Which is a correct yes/no question?', ['Hast du einen Bruder?', 'Du hast einen Bruder?', 'Hast einen Bruder du?'], 'Hast du einen Bruder?', 'Yes/no questions start with the verb, followed by the subject.', 'sentence'),
  fill('___ heißt du?', 'What is your name? (literally: How are you called?)', ['Wie', 'Was', 'Wer', 'Wo'], 'Wie', 'German says "Wie heißt du?" — literally "How are you called?"', 'sentence'),
);
add('a1-u8-l4',
  fill('Ich komme heute ___.', 'I am not coming today.', ['nicht', 'kein', 'keine', 'keinen'], 'nicht', 'Negating a verb → nicht.', 'negation'),
  fill('Er trinkt ___ Kaffee.', 'He doesn\'t drink coffee.', ['keinen', 'nicht', 'kein', 'keine'], 'keinen', 'A noun without an article is negated with kein; der Kaffee, Akkusativ → keinen.', 'negation'),
  fill('Das Hotel ist ___ teuer.', 'The hotel is not expensive.', ['nicht', 'kein', 'keine', 'keines'], 'nicht', 'Negating an adjective → nicht.', 'negation'),
);
add('a1-u8-l5',
  mc('How do you politely order a water?', ['Ich möchte ein Wasser, bitte.', 'Gib mir Wasser.', 'Ich bin ein Wasser.', 'Wasser ich möchte.'], 'Ich möchte ein Wasser, bitte.', '"Ich möchte … bitte" is the standard polite way to order.', 'sentence'),
  mc('What does "Wie geht es Ihnen?" mean?', ['How are you? (formal)', 'Where are you going?', 'What is your name?', 'How old are you?'], 'How are you? (formal)', 'Ihnen is the formal Dativ "you". Informal: Wie geht es dir?', 'sentence'),
  mc('Which word is a goodbye?', ['Tschüss', 'Hallo', 'Bitte', 'Entschuldigung'], 'Tschüss', 'Tschüss is an informal goodbye. Auf Wiedersehen is the formal version.', 'sentence'),
);

// ---------------- Unit 9 ----------------
add('a1-u9-l1',
  fill('Das Geschenk ist für ___ Vater.', 'The present is for the father.', ['den', 'dem', 'der', 'des'], 'den', 'für takes the Akkusativ → den Vater.', 'prepositions'),
  fill('Wir gehen durch ___ Park.', 'We walk through the park.', ['den', 'dem', 'der', 'das'], 'den', 'durch takes the Akkusativ → den Park.', 'prepositions'),
  fill('Ich trinke Kaffee ___ Zucker.', 'I drink coffee without sugar.', ['ohne', 'mit', 'aus', 'bei'], 'ohne', 'ohne = without (+ Akkusativ).', 'prepositions'),
  mc('Which preposition takes the Akkusativ?', ['gegen', 'mit', 'bei', 'seit'], 'gegen', 'gegen (against) is an Akkusativ preposition; mit, bei, seit take the Dativ.', 'prepositions'),
);
add('a1-u9-l2',
  fill('Ich gehe ___ Arzt.', 'I am going to the doctor.', ['zum', 'zur', 'nach', 'bei'], 'zum', 'zu + dem Arzt = zum Arzt. Use zu for people.', 'prepositions'),
  fill('Sie fährt ___ Arbeit.', 'She is going to work.', ['zur', 'zum', 'nach', 'in'], 'zur', 'zu + der Arbeit = zur Arbeit.', 'prepositions'),
  fill('Wir fliegen ___ Berlin.', 'We are flying to Berlin.', ['nach', 'zu', 'in', 'bei'], 'nach', 'Use nach for cities and countries without an article.', 'prepositions'),
  fill('___ dem Frühstück gehe ich spazieren.', 'After breakfast I go for a walk.', ['Nach', 'Seit', 'Bei', 'Aus'], 'Nach', 'nach + Dativ = after.', 'prepositions'),
);
add('a1-u9-l3',
  fill('Ich lege das Buch auf ___ Tisch.', 'I put the book on the table.', ['den', 'dem', 'der', 'des'], 'den', 'Movement to a destination (wohin?) → Akkusativ → den Tisch.', 'prepositions'),
  fill('Das Buch liegt auf ___ Tisch.', 'The book is lying on the table.', ['dem', 'den', 'der', 'das'], 'dem', 'Location (wo?) → Dativ → dem Tisch.', 'prepositions'),
  fill('Ich gehe ___ Kino.', 'I am going to the cinema.', ['ins', 'im', 'in', 'zum'], 'ins', 'Movement into a place → Akkusativ: in + das = ins.', 'prepositions'),
  fill('Ich bin ___ Kino.', 'I am at the cinema.', ['im', 'ins', 'in', 'am'], 'im', 'Location → Dativ: in + dem = im.', 'prepositions'),
  fill('Das Bild hängt an ___ Wand.', 'The picture hangs on the wall.', ['der', 'die', 'dem', 'den'], 'der', 'Location → Dativ; die Wand → der Wand.', 'prepositions'),
);
add('a1-u9-l4',
  fill('Die Katze schläft unter ___ Bett.', 'The cat sleeps under the bed.', ['dem', 'das', 'den', 'der'], 'dem', 'Location → Dativ; das Bett → dem Bett.', 'prepositions'),
  fill('Ich fahre mit ___ Rad zur Arbeit.', 'I cycle to work.', ['dem', 'das', 'den', 'der'], 'dem', 'mit + Dativ; das Rad → dem Rad.', 'prepositions'),
  fill('Er stellt die Flasche in ___ Kühlschrank.', 'He puts the bottle in the fridge.', ['den', 'dem', 'der', 'das'], 'den', 'stellen = movement → Akkusativ; der Kühlschrank → den Kühlschrank.', 'prepositions'),
  fill('Die Flasche steht im ___.', 'The bottle is in the fridge.', ['Kühlschrank', 'Kühlschranks', 'Kühlschranken', 'Kühlschränke'], 'Kühlschrank', 'im = in dem; masculine singular Dativ needs no noun ending.', 'prepositions'),
);

export const QUESTIONS: BankQuestion[] = Object.entries(bank).flatMap(([lesson, qs]) =>
  qs.map((q, i) => ({ ...q, id: `${lesson}-q${i + 1}`, lesson_id: lesson, difficulty: 1 })));
