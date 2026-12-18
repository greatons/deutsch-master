import type { Unit, Lesson } from '../lib/types';

type L = Omit<Lesson, 'unit_id' | 'position' | 'xp_reward'> & { xp_reward?: number };
export interface UnitSource extends Omit<Unit, 'lessons'> { lessons: L[] }

export const unit1: UnitSource = {
  id: 'a1-u1', level: 'A1', position: 1, icon: 'Palette',
  title: 'German Articles and Gender',
  description: 'Learn der, die and das, spot gender patterns, and form plurals.',
  lessons: [
    {
      id: 'a1-u1-l1', title: 'Der, die, das',
      summary: 'Every German noun has a grammatical gender. The article tells you which one.',
      content: {
        intro: 'In English, every noun uses "the". In German, "the" has three forms in the basic (Nominativ) case: der for masculine, die for feminine and das for neuter. Grammatical gender is a property of the word, not of the thing — a table is masculine, a lamp is feminine, a girl (das Mädchen) is grammatically neuter.',
        sections: [
          { heading: 'The three genders', body: 'Learn every noun together with its article, as if the article were part of the word. Say "der Tisch", never just "Tisch". Throughout Deutsch Master, der is blue, die is red, das is green and plurals are orange.',
            table: { head: ['Gender', 'Article', 'Example', 'English'], rows: [['Masculine', 'der', 'der Tisch', 'the table'], ['Feminine', 'die', 'die Lampe', 'the lamp'], ['Neuter', 'das', 'das Buch', 'the book'], ['Plural (all genders)', 'die', 'die Bücher', 'the books']] } },
          { heading: 'Why it matters', body: 'The article changes with the case (der → den → dem → des), and adjective endings depend on it too. If you know a noun\'s gender, every later grammar topic becomes easier.' },
          { heading: 'Capital letters', body: 'All German nouns start with a capital letter: der Hund, die Stadt, das Haus. This helps you spot nouns in a sentence.' },
        ],
        examples: [
          { de: 'Der Tisch ist neu.', en: 'The table is new.', breakdown: ['Der = the (masculine)', 'Tisch = table (masculine noun)', 'ist neu = is new'] },
          { de: 'Die Lampe ist hell.', en: 'The lamp is bright.', breakdown: ['Die = the (feminine)', 'Lampe = lamp (feminine noun)'] },
          { de: 'Das Buch ist spannend.', en: 'The book is exciting.', breakdown: ['Das = the (neuter)', 'Buch = book (neuter noun)'] },
        ],
        tips: ['Learn nouns as colour-coded pairs: picture der Tisch in blue, die Lampe in red, das Buch in green.', 'Say the article out loud every time you practise a noun.'],
        mistakes: ['Learning the noun without its article and guessing later.', 'Assuming natural gender: das Mädchen (girl) and das Kind (child) are neuter.'],
      },
      practice: { types: ['article'], count: 10 },
    },
    {
      id: 'a1-u1-l2', title: 'Masculine nouns',
      summary: 'Patterns that point to der.',
      content: {
        intro: 'About 4 in 10 German nouns are masculine. No rule is perfect, but several groups are reliably masculine.',
        sections: [
          { heading: 'Usually masculine', body: 'Male people and male animals (der Vater, der Lehrer), days, months and seasons (der Montag, der Mai, der Sommer), weather words (der Regen, der Wind, der Schnee), and nouns ending in -ling, -ismus, -ist or -or (der Schmetterling, der Tourismus, der Tourist, der Motor).' },
          { heading: 'Nouns ending in -er', body: 'Many nouns for people and tools that end in -er are masculine: der Lehrer, der Computer, der Drucker. But be careful — das Fenster, das Zimmer, die Butter and die Mutter are exceptions.' },
          { heading: 'Weak masculine nouns', body: 'A small group of masculine nouns adds -n or -en in every case except the Nominativ singular: der Junge → den Jungen, der Student → dem Studenten. You will meet them in the case units.' },
        ],
        examples: [
          { de: 'Der Montag ist anstrengend.', en: 'Monday is tiring.', breakdown: ['Days of the week are masculine.'] },
          { de: 'Der Regen hört nicht auf.', en: 'The rain doesn\'t stop.', breakdown: ['Weather words are usually masculine.'] },
          { de: 'Der Lehrer erklärt die Aufgabe.', en: 'The teacher explains the task.', breakdown: ['Male person ending in -er → der.'] },
        ],
        tips: ['Group masculine nouns by theme: time words, weather words, male roles.'],
        mistakes: ['Saying "die Montag" — all days are der.', 'Assuming every -er noun is masculine (das Fenster, die Butter).'],
      },
      practice: { types: ['article', 'gender'], gender: ['masculine', 'feminine', 'neuter'], count: 10 },
    },
    {
      id: 'a1-u1-l3', title: 'Feminine nouns',
      summary: 'Endings that almost always mean die.',
      content: {
        intro: 'Feminine nouns have the most reliable endings in German. If you learn these suffixes, you can predict the article of thousands of words.',
        sections: [
          { heading: 'Always feminine', body: 'Nouns ending in -ung, -heit, -keit, -schaft, -tion, -sion and -tät are feminine: die Wohnung, die Gesundheit, die Freundschaft, die Nation, die Universität.' },
          { heading: 'Usually feminine', body: 'Nouns ending in -e (about 90%): die Lampe, die Tasche, die Straße. Nouns ending in -ie, -ik and -ei: die Familie, die Musik, die Bäckerei. Female people ending in -in: die Lehrerin, die Ärztin.' },
          { heading: 'Watch out', body: 'Some -e nouns are not feminine: der Junge, der Name, der Käse, das Auge, das Ende.' },
        ],
        examples: [
          { de: 'Die Wohnung ist hell.', en: 'The apartment is bright.', breakdown: ['-ung → always die.'] },
          { de: 'Die Freundschaft ist wertvoll.', en: 'The friendship is precious.', breakdown: ['-schaft → always die.'] },
          { de: 'Die Lehrerin ist nett.', en: 'The teacher is nice.', breakdown: ['-in for a female person → die.'] },
        ],
        tips: ['Memory hook: "Die Ung-Heit-Keit-Schaft" — four suffixes, one article.'],
        mistakes: ['Forgetting that -in nouns get their own plural: die Lehrerinnen (double n).'],
      },
      practice: { types: ['article', 'gender'], count: 10 },
    },
    {
      id: 'a1-u1-l4', title: 'Neuter nouns',
      summary: 'When to use das.',
      content: {
        intro: 'Neuter nouns are the smallest group, which makes their patterns valuable to know.',
        sections: [
          { heading: 'Always neuter', body: 'Diminutives ending in -chen and -lein are always neuter, even for people: das Mädchen, das Brötchen, das Eichhörnchen.' },
          { heading: 'Usually neuter', body: 'Nouns ending in -ment, -um and -tum (das Dokument, das Museum, das Zentrum), verbs used as nouns (das Essen, das Lachen, das Leben), most metals, colours used as nouns, and many words borrowed from English (das Handy, das Internet, das Team).' },
          { heading: 'Ge- nouns', body: 'Many nouns starting with Ge- are neuter: das Gemüse, das Geschenk, das Gesicht, das Gebäude. (Exceptions exist: der Geburtstag, die Geschichte.)' },
        ],
        examples: [
          { de: 'Das Mädchen tanzt.', en: 'The girl is dancing.', breakdown: ['-chen → always das, even for a girl.'] },
          { de: 'Das Museum ist montags geschlossen.', en: 'The museum is closed on Mondays.', breakdown: ['-um → das.'] },
          { de: 'Das Essen ist lecker.', en: 'The food is delicious.', breakdown: ['A verb (essen) used as a noun → das.'] },
        ],
        tips: ['Whenever you turn a verb into a noun, use das: das Schwimmen, das Lesen.'],
        mistakes: ['Saying "die Mädchen" for one girl. One girl is das Mädchen; die Mädchen is the plural.'],
      },
      practice: { types: ['article', 'gender'], count: 10 },
    },
    {
      id: 'a1-u1-l5', title: 'Plural nouns',
      summary: 'All plurals take die — but the noun itself changes in several ways.',
      content: {
        intro: 'Good news: in the Nominativ every plural uses die, no matter the gender. The challenge is the plural ending, which you should learn with each noun.',
        sections: [
          { heading: 'Common plural patterns', body: 'German has five main plural patterns.',
            table: { head: ['Pattern', 'Singular', 'Plural'], rows: [['-e (often with umlaut)', 'der Tisch / der Stuhl', 'die Tische / die Stühle'], ['-er (often with umlaut)', 'das Kind / das Buch', 'die Kinder / die Bücher'], ['-(e)n', 'die Lampe / die Frau', 'die Lampen / die Frauen'], ['-s', 'das Auto / das Handy', 'die Autos / die Handys'], ['no change (sometimes umlaut)', 'der Lehrer / die Mutter', 'die Lehrer / die Mütter']] } },
          { heading: 'Helpful tendencies', body: 'Feminine nouns usually add -n or -en (die Blume → die Blumen). Words from English and words ending in a vowel other than -e often add -s (das Foto → die Fotos). Masculine and neuter nouns ending in -er, -el or -en often do not change (der Koffer → die Koffer).' },
        ],
        examples: [
          { de: 'Die Kinder spielen im Garten.', en: 'The children are playing in the garden.', breakdown: ['das Kind → die Kinder (plural -er)'] },
          { de: 'Die Äpfel sind rot.', en: 'The apples are red.', breakdown: ['der Apfel → die Äpfel (umlaut, no ending)'] },
        ],
        tips: ['Always learn three things: article, singular, plural — der Tisch, die Tische.'],
        mistakes: ['Adding -s to everything as in English: the plural of Kind is Kinder, not Kinds.'],
      },
      practice: { types: ['article'], plural: true, count: 10 },
    },
    {
      id: 'a1-u1-l6', title: 'Vocabulary memorisation',
      summary: 'Lock in articles with spaced repetition.',
      content: {
        intro: 'Memorising gender takes repetition at the right moment. Deutsch Master schedules each word for review just before you are likely to forget it.',
        sections: [
          { heading: 'How the review system works', body: 'Each word has a mastery score from 0 to 100. Fast correct answers raise it more than slow ones. A wrong answer lowers it and brings the word back within minutes. Words you know well come back after days, then weeks.' },
          { heading: 'Study techniques that work', body: 'Use colour (blue/red/green), imagine the object in its colour, say article + noun out loud, and practise a little every day rather than a lot once a week.' },
        ],
        examples: [
          { de: 'der Löffel, die Gabel, das Messer', en: 'the spoon, the fork, the knife', breakdown: ['Three pieces of cutlery, three different genders — a classic memory test.'] },
        ],
        tips: ['Ten minutes a day beats an hour once a week.', 'Review your Mistakes page — those words need the most attention.'],
        mistakes: ['Only reviewing words you already know because it feels good.'],
      },
      practice: { types: ['article', 'de_en', 'en_de'], count: 12 },
    },
  ],
};

export const unit2: UnitSource = {
  id: 'a1-u2', level: 'A1', position: 2, icon: 'User',
  title: 'German Nominativ',
  description: 'Identify the subject and use articles and pronouns in the Nominativ case.',
  lessons: [
    {
      id: 'a1-u2-l1', title: 'Subject identification',
      summary: 'The Nominativ marks who or what does the action.',
      content: {
        intro: 'German uses four cases to show the role a noun plays in a sentence. The Nominativ is the case of the subject: the person or thing doing the action or being described.',
        sections: [
          { heading: 'Ask "Wer oder was?"', body: 'To find the subject, ask "Who or what is doing this?" (Wer oder was?). In "Der Hund bellt", ask "Wer bellt?" → der Hund. That noun is in the Nominativ.' },
          { heading: 'After sein, werden and heißen', body: 'Nouns after sein (to be), werden (to become) and heißen (to be called) are also Nominativ: "Das ist der Lehrer." Both "das" and "der Lehrer" are Nominativ.' },
          { heading: 'Word order is flexible', body: 'The subject does not have to come first. "Heute kommt der Bus spät" — the subject is still der Bus. The article, not the position, tells you the case.' },
        ],
        examples: [
          { de: 'Der Hund bellt.', en: 'The dog is barking.', breakdown: ['Wer bellt? → der Hund', 'der Hund = subject → Nominativ'] },
          { de: 'Heute kocht die Mutter.', en: 'Today the mother is cooking.', breakdown: ['The subject comes after the verb, but it is still Nominativ.'] },
          { de: 'Das ist der Lehrer.', en: 'That is the teacher.', breakdown: ['After "ist", der Lehrer stays Nominativ.'] },
        ],
        tips: ['The Nominativ is the "dictionary form": der, die, das, die.'],
        mistakes: ['Assuming the first noun is always the subject.'],
      },
      practice: { types: ['case_id'], cases: ['nominativ', 'akkusativ'], count: 6 },
    },
    {
      id: 'a1-u2-l2', title: 'Definite articles in the Nominativ',
      summary: 'der, die, das, die',
      content: {
        intro: 'In the Nominativ the definite article is exactly the form you learn with the noun.',
        sections: [
          { heading: 'The forms', body: 'Nominativ uses the dictionary article.', table: { head: ['Masculine', 'Feminine', 'Neuter', 'Plural'], rows: [['der Mann', 'die Frau', 'das Kind', 'die Kinder']] } },
        ],
        examples: [
          { de: 'Der Kaffee ist heiß.', en: 'The coffee is hot.' },
          { de: 'Die Kinder sind laut.', en: 'The children are loud.', breakdown: ['Plural subject → die, and the verb is plural (sind).'] },
        ],
        tips: ['A plural subject needs a plural verb: die Kinder spielen, not spielt.'],
        mistakes: ['Using der for a plural because the singular is masculine: die Tische, not der Tische.'],
      },
      practice: { types: ['definite'], cases: ['nominativ'], count: 10 },
    },
    {
      id: 'a1-u2-l3', title: 'Indefinite articles in the Nominativ',
      summary: 'ein, eine, ein',
      content: {
        intro: 'The indefinite article means "a" or "an". In the Nominativ it is ein for masculine and neuter, eine for feminine. There is no plural indefinite article — you simply drop it: "Kinder spielen."',
        sections: [
          { heading: 'The forms', body: 'Masculine and neuter look the same in the Nominativ.', table: { head: ['Masculine', 'Feminine', 'Neuter', 'Plural'], rows: [['ein Mann', 'eine Frau', 'ein Kind', '— Kinder']] } },
          { heading: 'Using ein to show gender', body: 'Because masculine and neuter share "ein", "ein" alone does not tell you the gender. Always learn nouns with der/die/das.' },
        ],
        examples: [
          { de: 'Da ist ein Hund.', en: 'There is a dog.' },
          { de: 'Das ist eine gute Idee.', en: 'That is a good idea.' },
        ],
        tips: ['ein + e = eine for feminine, just like die ends in -e.'],
        mistakes: ['Saying "eine Kind" — Kind is neuter, so it is ein Kind.'],
      },
      practice: { types: ['indefinite'], cases: ['nominativ'], count: 10 },
    },
    {
      id: 'a1-u2-l4', title: 'Personal pronouns in the Nominativ',
      summary: 'ich, du, er, sie, es, wir, ihr, sie, Sie',
      content: {
        intro: 'Pronouns replace nouns. In German, er/sie/es follow grammatical gender: der Tisch becomes er, die Lampe becomes sie, das Buch becomes es.',
        sections: [
          { heading: 'The pronouns', body: 'Sie with a capital S is the polite "you" (singular and plural).', table: { head: ['Person', 'German', 'English'], rows: [['1st singular', 'ich', 'I'], ['2nd singular (informal)', 'du', 'you'], ['3rd singular', 'er / sie / es', 'he / she / it'], ['1st plural', 'wir', 'we'], ['2nd plural (informal)', 'ihr', 'you (all)'], ['3rd plural', 'sie', 'they'], ['formal', 'Sie', 'you (polite)']] } },
          { heading: 'Pronouns follow grammar, not nature', body: '"Wo ist der Schlüssel? — Er ist hier." Here er means "it", because Schlüssel is masculine.' },
        ],
        examples: [
          { de: 'Der Computer ist neu. Er ist schnell.', en: 'The computer is new. It is fast.', breakdown: ['der Computer → er'] },
          { de: 'Die Tasche ist schwer. Sie ist voll.', en: 'The bag is heavy. It is full.', breakdown: ['die Tasche → sie'] },
        ],
        tips: ['der → er, die → sie, das → es: the pronoun shares the last letter of the article.'],
        mistakes: ['Using "es" for every object, as with English "it".'],
      },
      practice: { types: ['article'], count: 6 },
    },
    {
      id: 'a1-u2-l5', title: 'Basic sentence construction',
      summary: 'Subject + verb + rest.',
      content: {
        intro: 'A basic German statement puts the conjugated verb in second position. The subject usually comes first.',
        sections: [
          { heading: 'Pattern', body: 'Subject (Nominativ) – verb – other information. "Ich lerne Deutsch." "Der Zug kommt um acht."' },
          { heading: 'Verb endings', body: 'Regular verbs in the present tense: ich lerne, du lernst, er/sie/es lernt, wir lernen, ihr lernt, sie/Sie lernen.' },
        ],
        examples: [
          { de: 'Ich lerne Deutsch.', en: 'I am learning German.', breakdown: ['ich = subject', 'lerne = verb in position 2'] },
          { de: 'Wir wohnen in Berlin.', en: 'We live in Berlin.' },
        ],
        tips: ['German present tense covers both "I learn" and "I am learning".'],
        mistakes: ['Translating "I am learning" word by word as "Ich bin lernen".'],
      },
      practice: { types: ['definite', 'indefinite'], cases: ['nominativ'], count: 6 },
    },
  ],
};

export const unit3: UnitSource = {
  id: 'a1-u3', level: 'A1', position: 3, icon: 'Target',
  title: 'German Akkusativ',
  description: 'Direct objects, der → den, and the most common Akkusativ verbs.',
  lessons: [
    {
      id: 'a1-u3-l1', title: 'Direct objects',
      summary: 'The Akkusativ marks who or what receives the action.',
      content: {
        intro: 'The direct object is the person or thing the action is done to. In "I see the dog", the dog is being seen — it is the direct object, and in German it goes in the Akkusativ.',
        sections: [
          { heading: 'Ask "Wen oder was?"', body: 'Find the verb, then ask "Whom or what?" (Wen oder was?). "Ich sehe den Hund." → Wen sehe ich? → den Hund. That is the Akkusativ object.' },
          { heading: 'Subject vs object', body: 'The subject does the action (Nominativ); the direct object receives it (Akkusativ). "Der Hund sieht den Mann" and "Den Mann sieht der Hund" mean the same: the dog sees the man. The articles show who does what.' },
        ],
        examples: [
          { de: 'Ich sehe den Hund.', en: 'I see the dog.', breakdown: ['Ich = I (subject, Nominativ)', 'sehe = see', 'den Hund = the dog (direct object)', 'Hund = masculine noun', 'Akkusativ = direct object, so der → den'] },
          { de: 'Sie kauft die Jacke.', en: 'She buys the jacket.', breakdown: ['die Jacke = direct object; feminine stays die.'] },
        ],
        tips: ['If you can ask "wen oder was?", you have found the Akkusativ.'],
        mistakes: ['Confusing the direct object with the subject when the sentence starts with the object.'],
      },
      practice: { types: ['case_id'], cases: ['nominativ', 'akkusativ'], count: 8 },
    },
    {
      id: 'a1-u3-l2', title: 'Der changes to den',
      summary: 'Only the masculine article changes in the Akkusativ.',
      content: {
        intro: 'This is the single most important rule of the Akkusativ: der becomes den. Feminine, neuter and plural articles do not change.',
        sections: [
          { heading: 'Nominativ vs Akkusativ', body: 'Only one change to learn.', table: { head: ['Case', 'Masculine', 'Feminine', 'Neuter', 'Plural'], rows: [['Nominativ', 'der', 'die', 'das', 'die'], ['Akkusativ', 'den', 'die', 'das', 'die']] } },
          { heading: 'Why does it change?', body: 'German marks roles with endings instead of word order. The -n on den signals "this masculine noun is the object". Feminine and neuter nouns rely on context and word order instead.' },
        ],
        examples: [
          { de: 'Der Mann ist hier. Ich sehe den Mann.', en: 'The man is here. I see the man.', breakdown: ['Subject: der Mann', 'Object: den Mann'] },
          { de: 'Ich trinke den Kaffee.', en: 'I am drinking the coffee.', breakdown: ['der Kaffee → den Kaffee'] },
          { de: 'Ich lese das Buch.', en: 'I am reading the book.', breakdown: ['Neuter: das stays das.'] },
        ],
        tips: ['Memory hook: "Den Mann, den Hund, den Kaffee — only the Herr gets an extra -n."'],
        mistakes: ['Changing die or das in the Akkusativ — they stay the same.', 'Saying "Ich habe der Hund."'],
      },
      practice: { types: ['definite'], cases: ['akkusativ'], count: 10 },
    },
    {
      id: 'a1-u3-l3', title: 'Definite articles in the Akkusativ',
      summary: 'Practise den, die, das, die in real sentences.',
      content: {
        intro: 'Now combine noun gender and case. First recall the gender, then apply the Akkusativ rule.',
        sections: [
          { heading: 'Two-step method', body: 'Step 1: What is the noun\'s gender? (der Tisch). Step 2: What is its role? (object → Akkusativ). Result: den Tisch.' },
        ],
        examples: [
          { de: 'Wir besuchen den Onkel.', en: 'We are visiting the uncle.' },
          { de: 'Er braucht die Brille.', en: 'He needs the glasses.' },
          { de: 'Ich finde das Handy nicht.', en: 'I can\'t find the mobile phone.' },
        ],
        tips: ['Weak masculine nouns add -n too: Ich sehe den Jungen.'],
        mistakes: ['Forgetting the gender step and guessing den for feminine nouns.'],
      },
      practice: { types: ['definite', 'fill_article'], cases: ['akkusativ'], count: 10 },
    },
    {
      id: 'a1-u3-l4', title: 'Indefinite articles in the Akkusativ',
      summary: 'ein becomes einen for masculine nouns.',
      content: {
        intro: 'The same rule applies to "a/an": only the masculine form changes. ein becomes einen.',
        sections: [
          { heading: 'Forms', body: 'Neuter keeps ein; feminine keeps eine.', table: { head: ['Case', 'Masculine', 'Feminine', 'Neuter'], rows: [['Nominativ', 'ein', 'eine', 'ein'], ['Akkusativ', 'einen', 'eine', 'ein']] } },
        ],
        examples: [
          { de: 'Ich habe einen Bruder.', en: 'I have a brother.' },
          { de: 'Ich brauche eine Tasche.', en: 'I need a bag.' },
          { de: 'Sie kauft ein Kleid.', en: 'She is buying a dress.' },
        ],
        tips: ['den and einen both end in -en: the masculine Akkusativ signature.'],
        mistakes: ['Saying "Ich habe ein Hund." — Hund is masculine, so einen Hund.'],
      },
      practice: { types: ['indefinite'], cases: ['akkusativ'], count: 10 },
    },
    {
      id: 'a1-u3-l5', title: 'Common Akkusativ verbs',
      summary: 'haben, sehen, kaufen, brauchen and more.',
      content: {
        intro: 'Most German verbs that take an object use the Akkusativ. These are the ones you will use every day.',
        sections: [
          { heading: 'High-frequency verbs', body: 'haben (have), sehen (see), kaufen (buy), brauchen (need), essen (eat), trinken (drink), lesen (read), besuchen (visit), finden (find), nehmen (take), möchten (would like), lieben (love), fragen (ask), suchen (look for), bestellen (order).' },
          { heading: 'Es gibt + Akkusativ', body: '"Es gibt" (there is / there are) always takes the Akkusativ: "Es gibt einen Park." "Es gibt keinen Kaffee mehr."' },
        ],
        examples: [
          { de: 'Ich möchte einen Kaffee.', en: 'I would like a coffee.' },
          { de: 'Es gibt einen Supermarkt in der Nähe.', en: 'There is a supermarket nearby.' },
          { de: 'Wir suchen den Bahnhof.', en: 'We are looking for the station.' },
        ],
        tips: ['When ordering: "Ich nehme den Salat" — use den for masculine dishes.'],
        mistakes: ['Saying "Es gibt ein Park." — it must be einen Park.'],
      },
      practice: { types: ['definite', 'indefinite'], cases: ['akkusativ'], count: 8 },
    },
  ],
};

export const unit4: UnitSource = {
  id: 'a1-u4', level: 'A1', position: 4, icon: 'Gift',
  title: 'German Dativ',
  description: 'Indirect objects, dative articles, verbs and prepositions.',
  lessons: [
    {
      id: 'a1-u4-l1', title: 'Indirect objects',
      summary: 'The Dativ marks the receiver: to whom or for whom.',
      content: {
        intro: 'In "I give the child the book", the book is what is given (Akkusativ) and the child receives it (Dativ). The Dativ is usually a person.',
        sections: [
          { heading: 'Ask "Wem?"', body: 'Ask "To whom?" (Wem?). "Ich gebe dem Kind das Buch." → Wem gebe ich das Buch? → dem Kind.' },
          { heading: 'Typical verbs with two objects', body: 'geben (give), schenken (give as a present), zeigen (show), erklären (explain), schicken (send), bringen (bring), sagen (say): a person in the Dativ and a thing in the Akkusativ.' },
        ],
        examples: [
          { de: 'Ich gebe dem Kind das Buch.', en: 'I give the child the book.', breakdown: ['dem Kind = to the child (Dativ)', 'das Buch = the book (Akkusativ)'] },
          { de: 'Sie zeigt der Frau den Weg.', en: 'She shows the woman the way.', breakdown: ['der Frau = Dativ feminine', 'den Weg = Akkusativ masculine'] },
        ],
        tips: ['Person → Dativ, thing → Akkusativ (in most two-object sentences).'],
        mistakes: ['Using die for a feminine Dativ — it becomes der.'],
      },
      practice: { types: ['case_id'], cases: ['akkusativ', 'dativ'], count: 8 },
    },
    {
      id: 'a1-u4-l2', title: 'Dative articles',
      summary: 'dem, der, dem, den (+n)',
      content: {
        intro: 'In the Dativ every article changes.',
        sections: [
          { heading: 'Forms', body: 'Plural nouns add -n in the Dativ unless they already end in -n or -s.', table: { head: ['', 'Masculine', 'Feminine', 'Neuter', 'Plural'], rows: [['Definite', 'dem', 'der', 'dem', 'den (+n)'], ['Indefinite', 'einem', 'einer', 'einem', '—'], ['Example', 'dem Mann', 'der Frau', 'dem Kind', 'den Kindern']] } },
          { heading: 'The -m signal', body: 'Masculine and neuter share the same Dativ forms, both ending in -m: dem, einem, keinem, meinem.' },
        ],
        examples: [
          { de: 'Ich helfe dem Mann.', en: 'I am helping the man.' },
          { de: 'Wir danken der Lehrerin.', en: 'We thank the teacher.' },
          { de: 'Er spielt mit den Kindern.', en: 'He plays with the children.', breakdown: ['Plural Dativ: den + Kinder + n'] },
        ],
        tips: ['Rhyme: "-m for him and it, -r for her, -n for them."'],
        mistakes: ['Forgetting the plural -n: mit den Kindern, not mit den Kinder.'],
      },
      practice: { types: ['definite'], cases: ['dativ'], count: 10 },
    },
    {
      id: 'a1-u4-l3', title: 'Common Dativ verbs',
      summary: 'helfen, danken, gehören, gefallen …',
      content: {
        intro: 'Some verbs take a Dativ object even though English uses a direct object. These must simply be learned.',
        sections: [
          { heading: 'Learn these verbs', body: 'helfen (help), danken (thank), gehören (belong to), gefallen (please / be liked by), antworten (answer), gratulieren (congratulate), schmecken (taste good to), passen (fit / suit), folgen (follow), glauben (believe a person).' },
          { heading: 'gefallen and schmecken', body: '"Das Buch gefällt mir" literally means "The book pleases me" — I like the book. The thing is the subject; the person is Dativ.' },
        ],
        examples: [
          { de: 'Ich helfe dem Nachbarn.', en: 'I help the neighbour.', breakdown: ['Nachbar is a weak noun → dem Nachbarn'] },
          { de: 'Das Auto gehört dem Vater.', en: 'The car belongs to the father.' },
          { de: 'Die Jacke gefällt der Frau.', en: 'The woman likes the jacket.' },
        ],
        tips: ['helfen, danken, gehören, gefallen, antworten — "the Dativ five" to learn first.'],
        mistakes: ['Saying "Ich helfe den Mann" (Akkusativ) instead of dem Mann.'],
      },
      practice: { types: ['definite'], cases: ['dativ'], count: 8 },
    },
    {
      id: 'a1-u4-l4', title: 'Dative prepositions',
      summary: 'aus, bei, mit, nach, seit, von, zu',
      content: {
        intro: 'These prepositions are always followed by the Dativ, no matter what.',
        sections: [
          { heading: 'The list', body: 'aus (from, out of), bei (at, near, with), mit (with), nach (after, to), seit (since, for), von (from, of), zu (to). Also gegenüber (opposite).' },
          { heading: 'Contractions', body: 'zu + dem = zum, zu + der = zur, von + dem = vom, bei + dem = beim. "Ich gehe zum Arzt." "Sie fährt zur Arbeit."' },
        ],
        examples: [
          { de: 'Ich fahre mit dem Bus.', en: 'I am going by bus.' },
          { de: 'Sie kommt aus der Schweiz.', en: 'She comes from Switzerland.' },
          { de: 'Ich wohne seit einem Jahr hier.', en: 'I have been living here for a year.' },
        ],
        tips: ['Sing it to "The Blue Danube": aus-bei-mit, nach-seit-von-zu.'],
        mistakes: ['Saying "mit den Bus" — mit always takes Dativ: mit dem Bus.'],
      },
      practice: { types: ['definite'], cases: ['dativ'], count: 6 },
    },
    {
      id: 'a1-u4-l5', title: 'Practical Dativ sentences',
      summary: 'Bring it all together.',
      content: {
        intro: 'Combine Dativ verbs, prepositions and two-object sentences in everyday situations.',
        sections: [
          { heading: 'Everyday patterns', body: '"Wie geht es dir?" (How are you?) uses the Dativ pronoun dir. "Mir ist kalt" (I am cold) uses mir. "Das schmeckt mir" (I like the taste).' },
        ],
        examples: [
          { de: 'Ich schenke meiner Mutter eine Blume.', en: 'I give my mother a flower.' },
          { de: 'Wir gehen nach dem Essen zum Park.', en: 'After the meal we go to the park.' },
        ],
        tips: ['meiner, deiner, einer — feminine Dativ ends in -er.'],
        mistakes: ['Saying "Ich bin kalt" instead of "Mir ist kalt".'],
      },
      practice: { types: ['definite', 'indefinite'], cases: ['dativ'], count: 8 },
    },
  ],
};

export const unit5: UnitSource = {
  id: 'a1-u5', level: 'A1', position: 5, icon: 'Key',
  title: 'German Genitiv',
  description: 'Show possession with des, der and the -(e)s ending.',
  lessons: [
    {
      id: 'a1-u5-l1', title: 'Possession',
      summary: 'The Genitiv answers "Wessen?" — whose?',
      content: {
        intro: 'The Genitiv shows that something belongs to someone: "das Auto des Vaters" means "the father\'s car". In everyday speech Germans often use von + Dativ instead, but the Genitiv is common in writing and in fixed expressions.',
        sections: [
          { heading: 'Ask "Wessen?"', body: '"Wessen Auto ist das?" (Whose car is that?) → "Das ist das Auto des Vaters."' },
          { heading: 'Names', body: 'With names, add -s without an apostrophe and put the name first: Annas Buch, Peters Fahrrad.' },
          { heading: 'von + Dativ', body: 'Spoken alternative: das Auto von dem (vom) Vater. Both are correct; the Genitiv sounds more formal.' },
        ],
        examples: [
          { de: 'Das ist das Auto des Vaters.', en: 'That is the father\'s car.', breakdown: ['des Vaters = of the father', 'masculine Genitiv: des + noun + s'] },
          { de: 'Das ist Annas Buch.', en: 'That is Anna\'s book.' },
        ],
        tips: ['In German the owner usually comes after the thing: der Name des Hotels (the name of the hotel).'],
        mistakes: ['Writing "Anna\'s Buch" with an apostrophe.'],
      },
      practice: { types: ['article'], count: 6 },
    },
    {
      id: 'a1-u5-l2', title: 'Genitiv articles',
      summary: 'des, der, des, der',
      content: {
        intro: 'Genitiv articles mirror the Dativ for feminine (der) but use des for masculine and neuter.',
        sections: [
          { heading: 'Forms', body: 'Masculine and neuter nouns add -s or -es.', table: { head: ['', 'Masculine', 'Feminine', 'Neuter', 'Plural'], rows: [['Definite', 'des …(e)s', 'der', 'des …(e)s', 'der'], ['Indefinite', 'eines …(e)s', 'einer', 'eines …(e)s', '—'], ['Example', 'des Mannes', 'der Frau', 'des Kindes', 'der Kinder']] } },
        ],
        examples: [
          { de: 'die Farbe des Autos', en: 'the colour of the car' },
          { de: 'die Tür der Wohnung', en: 'the door of the apartment' },
          { de: 'die Spielsachen der Kinder', en: 'the children\'s toys' },
        ],
        tips: ['Feminine and plural never add an ending to the noun in the Genitiv.'],
        mistakes: ['Adding -s to feminine nouns: der Frau, not der Fraus.'],
      },
      practice: { types: ['article'], count: 6 },
    },
    {
      id: 'a1-u5-l3', title: 'Masculine and neuter endings',
      summary: 'When to add -s and when to add -es.',
      content: {
        intro: 'Masculine and neuter nouns take -s or -es in the Genitiv singular.',
        sections: [
          { heading: '-es', body: 'Usually with one-syllable nouns and nouns ending in -s, -ß, -x, -z or -sch: des Mannes, des Kindes, des Hauses, des Fußes, des Tisches.' },
          { heading: '-s', body: 'With nouns of more than one syllable and nouns ending in a vowel: des Vaters, des Lehrers, des Autos, des Computers.' },
          { heading: 'Weak nouns', body: 'Weak masculine nouns take -n or -en instead: des Jungen, des Studenten, des Kunden. (Name is special: des Namens.)' },
        ],
        examples: [
          { de: 'das Dach des Hauses', en: 'the roof of the house' },
          { de: 'die Tasche des Lehrers', en: 'the teacher\'s bag' },
          { de: 'das Zimmer des Studenten', en: 'the student\'s room' },
        ],
        tips: ['If you are unsure between -s and -es with a one-syllable noun, -es is usually right in writing.'],
        mistakes: ['Writing "des Studentens" — weak nouns never take -s.'],
      },
      practice: { types: ['article'], count: 6 },
    },
    {
      id: 'a1-u5-l4', title: 'Common Genitiv expressions',
      summary: 'wegen, während, trotz, statt — and fixed phrases.',
      content: {
        intro: 'Some prepositions take the Genitiv in standard German. You will see them in news, signs and formal writing.',
        sections: [
          { heading: 'Genitiv prepositions', body: 'wegen (because of), während (during), trotz (despite), statt / anstatt (instead of), innerhalb (within), außerhalb (outside of).' },
          { heading: 'Fixed expressions', body: 'eines Tages (one day), meines Wissens (as far as I know), letzten Endes (in the end).' },
        ],
        examples: [
          { de: 'Wegen des Regens bleiben wir zu Hause.', en: 'Because of the rain we are staying at home.' },
          { de: 'Während des Urlaubs lese ich viel.', en: 'During the holiday I read a lot.' },
          { de: 'Trotz des Wetters gehen wir spazieren.', en: 'Despite the weather we go for a walk.' },
        ],
        tips: ['In casual speech you will hear "wegen dem Regen" — understandable, but the Genitiv is standard.'],
        mistakes: ['Using the Akkusativ after wegen: wegen des Regens, not wegen den Regen.'],
      },
      practice: { types: ['article'], count: 6 },
    },
  ],
};
