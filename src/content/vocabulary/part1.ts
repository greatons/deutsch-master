/**
 * Vocabulary source. One entry per line:
 *   level|word|article|plural|english|example (German)|example (English)[|w]
 * level: 1 = A1, 2 = A2. plural "-" = no common plural. "w" = weak masculine noun (n-Deklination).
 */
export const family = `
1|Familie|die|Familien|family|Meine Familie ist groß.|My family is big.
1|Mutter|die|Mütter|mother|Meine Mutter kocht gern.|My mother likes to cook.
1|Vater|der|Väter|father|Mein Vater arbeitet viel.|My father works a lot.
1|Mama|die|Mamas|mum|Mama ruft mich.|Mum is calling me.
1|Papa|der|Papas|dad|Papa repariert das Fahrrad.|Dad is repairing the bicycle.
1|Sohn|der|Söhne|son|Ihr Sohn ist sechs Jahre alt.|Her son is six years old.
1|Tochter|die|Töchter|daughter|Die Tochter spielt im Garten.|The daughter is playing in the garden.
1|Bruder|der|Brüder|brother|Mein Bruder wohnt in Berlin.|My brother lives in Berlin.
1|Schwester|die|Schwestern|sister|Meine Schwester ist Ärztin.|My sister is a doctor.
1|Kind|das|Kinder|child|Das Kind schläft.|The child is sleeping.
1|Baby|das|Babys|baby|Das Baby lacht.|The baby is laughing.
1|Oma|die|Omas|grandma|Die Oma erzählt eine Geschichte.|Grandma tells a story.
1|Opa|der|Opas|grandpa|Der Opa liest die Zeitung.|Grandpa is reading the newspaper.
1|Großmutter|die|Großmütter|grandmother|Meine Großmutter backt Kuchen.|My grandmother bakes cake.
1|Großvater|der|Großväter|grandfather|Mein Großvater ist achtzig.|My grandfather is eighty.
1|Onkel|der|Onkel|uncle|Mein Onkel hat einen Hund.|My uncle has a dog.
1|Tante|die|Tanten|aunt|Meine Tante wohnt in Wien.|My aunt lives in Vienna.
1|Cousin|der|Cousins|cousin (male)|Mein Cousin studiert Musik.|My cousin studies music.
1|Cousine|die|Cousinen|cousin (female)|Meine Cousine heiratet bald.|My cousin is getting married soon.
2|Neffe|der|Neffen|nephew|Mein Neffe ist sehr klug.|My nephew is very clever.|w
2|Nichte|die|Nichten|niece|Meine Nichte malt gern.|My niece likes to paint.
1|Mann|der|Männer|man; husband|Der Mann trinkt Kaffee.|The man is drinking coffee.
1|Frau|die|Frauen|woman; wife|Die Frau liest ein Buch.|The woman is reading a book.
1|Ehemann|der|Ehemänner|husband|Ihr Ehemann ist Lehrer.|Her husband is a teacher.
1|Ehefrau|die|Ehefrauen|wife|Seine Ehefrau kommt aus Spanien.|His wife comes from Spain.
2|Enkel|der|Enkel|grandson|Der Enkel besucht seine Oma.|The grandson visits his grandma.
2|Enkelin|die|Enkelinnen|granddaughter|Die Enkelin singt ein Lied.|The granddaughter sings a song.
2|Schwiegermutter|die|Schwiegermütter|mother-in-law|Meine Schwiegermutter ist nett.|My mother-in-law is nice.
2|Schwiegervater|der|Schwiegerväter|father-in-law|Mein Schwiegervater spielt Schach.|My father-in-law plays chess.
1|Hochzeit|die|Hochzeiten|wedding|Die Hochzeit ist im Juni.|The wedding is in June.
1|Geburtstag|der|Geburtstage|birthday|Heute ist mein Geburtstag.|Today is my birthday.
2|Ehe|die|Ehen|marriage|Die Ehe ist glücklich.|The marriage is happy.
2|Zwilling|der|Zwillinge|twin|Er ist ein Zwilling.|He is a twin.
2|Schwager|der|Schwäger|brother-in-law|Mein Schwager wohnt in Köln.|My brother-in-law lives in Cologne.
2|Schwägerin|die|Schwägerinnen|sister-in-law|Meine Schwägerin ist Architektin.|My sister-in-law is an architect.
`;

export const people = `
1|Mensch|der|Menschen|person; human being|Jeder Mensch ist anders.|Every person is different.|w
1|Person|die|Personen|person|Die Person wartet draußen.|The person is waiting outside.
1|Freund|der|Freunde|friend (male); boyfriend|Mein Freund heißt Tom.|My friend is called Tom.
1|Freundin|die|Freundinnen|friend (female); girlfriend|Meine Freundin kommt heute.|My friend is coming today.
1|Nachbar|der|Nachbarn|neighbour (male)|Der Nachbar ist sehr freundlich.|The neighbour is very friendly.|w
1|Nachbarin|die|Nachbarinnen|neighbour (female)|Die Nachbarin gießt die Blumen.|The neighbour waters the flowers.
1|Junge|der|Jungen|boy|Der Junge spielt Fußball.|The boy plays football.|w
1|Mädchen|das|Mädchen|girl|Das Mädchen tanzt.|The girl is dancing.
1|Herr|der|Herren|gentleman; Mr|Der Herr trägt einen Hut.|The gentleman is wearing a hat.|w
1|Dame|die|Damen|lady|Die Dame sitzt im Café.|The lady is sitting in the café.
1|Gast|der|Gäste|guest|Der Gast bestellt Suppe.|The guest orders soup.
1|Kunde|der|Kunden|customer (male)|Der Kunde bezahlt bar.|The customer pays cash.|w
1|Kundin|die|Kundinnen|customer (female)|Die Kundin sucht eine Jacke.|The customer is looking for a jacket.
1|Tourist|der|Touristen|tourist (male)|Der Tourist macht ein Foto.|The tourist takes a photo.|w
1|Touristin|die|Touristinnen|tourist (female)|Die Touristin fragt nach dem Weg.|The tourist asks for directions.
2|Teenager|der|Teenager|teenager|Der Teenager hört Musik.|The teenager listens to music.
2|Ausländer|der|Ausländer|foreigner|Viele Ausländer leben hier.|Many foreigners live here.
2|Bürger|der|Bürger|citizen|Der Bürger geht zur Wahl.|The citizen goes to vote.
2|Einwohner|der|Einwohner|inhabitant|Die Stadt hat zehntausend Einwohner.|The town has ten thousand inhabitants.
1|Mitbewohner|der|Mitbewohner|flatmate (male)|Mein Mitbewohner kocht heute.|My flatmate is cooking today.
1|Mitbewohnerin|die|Mitbewohnerinnen|flatmate (female)|Meine Mitbewohnerin studiert Medizin.|My flatmate studies medicine.
1|Partner|der|Partner|partner (male)|Mein Partner kommt aus Italien.|My partner comes from Italy.
1|Partnerin|die|Partnerinnen|partner (female)|Seine Partnerin ist Ärztin.|His partner is a doctor.
1|Nachname|der|Nachnamen|surname|Wie ist Ihr Nachname?|What is your surname?|w
1|Vorname|der|Vornamen|first name|Mein Vorname ist Anna.|My first name is Anna.|w
1|Name|der|Namen|name|Der Name ist schön.|The name is beautiful.|w
1|Alter|das|-|age|Das Alter spielt keine Rolle.|Age doesn't matter.
1|Leben|das|Leben|life|Das Leben ist schön.|Life is beautiful.
2|Held|der|Helden|hero|Der Held rettet die Stadt.|The hero saves the city.|w
2|Star|der|Stars|star (celebrity)|Der Star gibt ein Konzert.|The star gives a concert.
2|Fan|der|Fans|fan|Der Fan jubelt.|The fan cheers.
1|Sänger|der|Sänger|singer (male)|Der Sänger singt laut.|The singer sings loudly.
1|Sängerin|die|Sängerinnen|singer (female)|Die Sängerin hat eine schöne Stimme.|The singer has a beautiful voice.
2|Mitglied|das|Mitglieder|member|Er ist Mitglied im Verein.|He is a member of the club.
1|Gruppe|die|Gruppen|group|Die Gruppe wartet am Bahnhof.|The group is waiting at the station.
1|Paar|das|Paare|couple; pair|Das Paar tanzt zusammen.|The couple dances together.
2|Nationalität|die|Nationalitäten|nationality|Welche Nationalität hast du?|What nationality are you?
2|Österreicher|der|Österreicher|Austrian (male)|Der Österreicher spricht Deutsch.|The Austrian speaks German.
2|Schweizer|der|Schweizer|Swiss man|Der Schweizer wohnt in Zürich.|The Swiss man lives in Zurich.
2|Engländer|der|Engländer|Englishman|Der Engländer trinkt Tee.|The Englishman drinks tea.
2|Amerikaner|der|Amerikaner|American (male)|Der Amerikaner lernt Deutsch.|The American is learning German.
2|Franzose|der|Franzosen|Frenchman|Der Franzose kocht gut.|The Frenchman cooks well.|w
2|Spanier|der|Spanier|Spaniard|Der Spanier wohnt in Madrid.|The Spaniard lives in Madrid.
2|Italiener|der|Italiener|Italian (male)|Der Italiener arbeitet in München.|The Italian works in Munich.
2|Besucher|der|Besucher|visitor (male)|Der Besucher klingelt.|The visitor rings the bell.
2|Besucherin|die|Besucherinnen|visitor (female)|Die Besucherin bringt Blumen mit.|The visitor brings flowers.
2|Zuschauer|der|Zuschauer|spectator|Der Zuschauer klatscht.|The spectator claps.
2|Persönlichkeit|die|Persönlichkeiten|personality|Sie hat eine starke Persönlichkeit.|She has a strong personality.
2|Charakter|der|Charaktere|character|Er hat einen guten Charakter.|He has a good character.
1|Hobby|das|Hobbys|hobby|Mein Hobby ist Lesen.|My hobby is reading.
2|Interesse|das|Interessen|interest|Sein Interesse an Kunst ist groß.|His interest in art is great.
`;

export const home = `
1|Haus|das|Häuser|house|Das Haus hat einen Garten.|The house has a garden.
1|Wohnung|die|Wohnungen|apartment; flat|Die Wohnung ist hell.|The apartment is bright.
1|Zimmer|das|Zimmer|room|Das Zimmer ist klein.|The room is small.
1|Küche|die|Küchen|kitchen|Die Küche ist modern.|The kitchen is modern.
1|Bad|das|Bäder|bathroom; bath|Das Bad ist oben.|The bathroom is upstairs.
1|Badezimmer|das|Badezimmer|bathroom|Das Badezimmer hat eine Dusche.|The bathroom has a shower.
1|Schlafzimmer|das|Schlafzimmer|bedroom|Das Schlafzimmer ist ruhig.|The bedroom is quiet.
1|Wohnzimmer|das|Wohnzimmer|living room|Wir sitzen im Wohnzimmer.|We are sitting in the living room.
1|Kinderzimmer|das|Kinderzimmer|children's room|Das Kinderzimmer ist bunt.|The children's room is colourful.
2|Arbeitszimmer|das|Arbeitszimmer|study (room)|Im Arbeitszimmer steht ein Computer.|There is a computer in the study.
1|Flur|der|Flure|hallway|Der Flur ist lang.|The hallway is long.
1|Keller|der|Keller|cellar; basement|Der Keller ist dunkel.|The cellar is dark.
2|Dachboden|der|Dachböden|attic|Auf dem Dachboden sind alte Kisten.|There are old boxes in the attic.
1|Dach|das|Dächer|roof|Das Dach ist rot.|The roof is red.
1|Wand|die|Wände|wall|An der Wand hängt ein Bild.|A picture hangs on the wall.
1|Boden|der|Böden|floor; ground|Der Boden ist sauber.|The floor is clean.
1|Decke|die|Decken|blanket; ceiling|Die Decke ist warm.|The blanket is warm.
1|Fenster|das|Fenster|window|Das Fenster ist offen.|The window is open.
1|Tür|die|Türen|door|Bitte mach die Tür zu.|Please close the door.
1|Treppe|die|Treppen|stairs|Die Treppe ist steil.|The stairs are steep.
1|Balkon|der|Balkone|balcony|Wir frühstücken auf dem Balkon.|We have breakfast on the balcony.
2|Terrasse|die|Terrassen|terrace; patio|Die Terrasse ist sonnig.|The terrace is sunny.
1|Garten|der|Gärten|garden|Der Garten ist groß.|The garden is big.
1|Garage|die|Garagen|garage|Das Auto steht in der Garage.|The car is in the garage.
1|Aufzug|der|Aufzüge|lift; elevator|Der Aufzug ist kaputt.|The lift is broken.
1|Schlüssel|der|Schlüssel|key|Wo ist der Schlüssel?|Where is the key?
1|Miete|die|Mieten|rent|Die Miete ist hoch.|The rent is high.
2|Vermieter|der|Vermieter|landlord|Der Vermieter repariert die Heizung.|The landlord repairs the heating.
2|Mieter|der|Mieter|tenant|Der Mieter zahlt pünktlich.|The tenant pays on time.
1|Heizung|die|Heizungen|heating|Die Heizung ist warm.|The heating is warm.
2|Strom|der|-|electricity|Der Strom ist teuer.|Electricity is expensive.
1|Licht|das|Lichter|light|Mach bitte das Licht an.|Please turn the light on.
2|Steckdose|die|Steckdosen|power socket|Die Steckdose ist neben dem Bett.|The socket is next to the bed.
2|Haushalt|der|Haushalte|household; housework|Ich mache den Haushalt.|I do the housework.
1|Müll|der|-|rubbish; trash|Ich bringe den Müll raus.|I take the rubbish out.
1|Mülleimer|der|Mülleimer|bin|Der Mülleimer ist voll.|The bin is full.
2|Klingel|die|Klingeln|doorbell|Die Klingel funktioniert nicht.|The doorbell doesn't work.
2|Briefkasten|der|Briefkästen|letterbox; mailbox|Der Briefkasten ist leer.|The letterbox is empty.
1|Adresse|die|Adressen|address|Wie ist deine Adresse?|What is your address?
1|Hausnummer|die|Hausnummern|house number|Die Hausnummer ist zwölf.|The house number is twelve.
2|Stockwerk|das|Stockwerke|floor; storey|Das Haus hat drei Stockwerke.|The house has three floors.
2|Erdgeschoss|das|Erdgeschosse|ground floor|Das Büro ist im Erdgeschoss.|The office is on the ground floor.
1|Ecke|die|Ecken|corner|In der Ecke steht eine Pflanze.|There is a plant in the corner.
1|Dusche|die|Duschen|shower|Die Dusche ist kalt.|The shower is cold.
1|Badewanne|die|Badewannen|bathtub|Das Kind sitzt in der Badewanne.|The child is sitting in the bathtub.
1|Toilette|die|Toiletten|toilet|Wo ist die Toilette?|Where is the toilet?
2|Waschbecken|das|Waschbecken|washbasin|Das Waschbecken ist weiß.|The washbasin is white.
2|Wasserhahn|der|Wasserhähne|tap; faucet|Der Wasserhahn tropft.|The tap is dripping.
1|Spiegel|der|Spiegel|mirror|Der Spiegel hängt im Bad.|The mirror hangs in the bathroom.
2|Umzug|der|Umzüge|move (house)|Der Umzug ist am Samstag.|The move is on Saturday.
2|Kaution|die|Kautionen|deposit|Die Kaution beträgt tausend Euro.|The deposit is a thousand euros.
`;

export const furniture = `
1|Tisch|der|Tische|table|Der Tisch ist aus Holz.|The table is made of wood.
1|Stuhl|der|Stühle|chair|Der Stuhl ist bequem.|The chair is comfortable.
1|Sofa|das|Sofas|sofa|Das Sofa ist grün.|The sofa is green.
1|Sessel|der|Sessel|armchair|Opa sitzt im Sessel.|Grandpa is sitting in the armchair.
1|Bett|das|Betten|bed|Das Bett ist groß.|The bed is big.
1|Schrank|der|Schränke|cupboard; cabinet|Der Schrank ist voll.|The cupboard is full.
1|Kleiderschrank|der|Kleiderschränke|wardrobe|Der Kleiderschrank ist im Schlafzimmer.|The wardrobe is in the bedroom.
1|Regal|das|Regale|shelf|Das Regal ist voller Bücher.|The shelf is full of books.
2|Bücherregal|das|Bücherregale|bookshelf|Das Bücherregal steht an der Wand.|The bookshelf stands against the wall.
1|Schreibtisch|der|Schreibtische|desk|Der Schreibtisch ist ordentlich.|The desk is tidy.
1|Lampe|die|Lampen|lamp|Die Lampe ist hell.|The lamp is bright.
1|Teppich|der|Teppiche|carpet; rug|Der Teppich ist weich.|The carpet is soft.
2|Vorhang|der|Vorhänge|curtain|Der Vorhang ist blau.|The curtain is blue.
2|Kommode|die|Kommoden|chest of drawers|Die Kommode hat drei Schubladen.|The chest of drawers has three drawers.
2|Schublade|die|Schubladen|drawer|Die Schublade klemmt.|The drawer is stuck.
1|Kissen|das|Kissen|cushion; pillow|Das Kissen liegt auf dem Sofa.|The cushion is on the sofa.
2|Matratze|die|Matratzen|mattress|Die Matratze ist neu.|The mattress is new.
1|Kühlschrank|der|Kühlschränke|fridge|Die Milch ist im Kühlschrank.|The milk is in the fridge.
1|Herd|der|Herde|stove; cooker|Der Herd ist heiß.|The stove is hot.
2|Backofen|der|Backöfen|oven|Der Kuchen ist im Backofen.|The cake is in the oven.
1|Mikrowelle|die|Mikrowellen|microwave|Die Mikrowelle ist schnell.|The microwave is fast.
2|Spülmaschine|die|Spülmaschinen|dishwasher|Die Spülmaschine läuft.|The dishwasher is running.
1|Waschmaschine|die|Waschmaschinen|washing machine|Die Waschmaschine ist laut.|The washing machine is loud.
2|Hocker|der|Hocker|stool|Der Hocker steht in der Küche.|The stool is in the kitchen.
2|Möbelstück|das|Möbelstücke|piece of furniture|Das Möbelstück ist alt.|The piece of furniture is old.
1|Bild|das|Bilder|picture|Das Bild hängt über dem Sofa.|The picture hangs above the sofa.
2|Spüle|die|Spülen|kitchen sink|Das Geschirr ist in der Spüle.|The dishes are in the sink.
2|Garderobe|die|Garderoben|coat rack; cloakroom|Die Jacke hängt an der Garderobe.|The jacket hangs on the coat rack.
2|Nachttisch|der|Nachttische|bedside table|Auf dem Nachttisch liegt ein Buch.|There is a book on the bedside table.
2|Esstisch|der|Esstische|dining table|Der Esstisch hat sechs Stühle.|The dining table has six chairs.
2|Gardine|die|Gardinen|net curtain|Die Gardine ist weiß.|The net curtain is white.
2|Kinderbett|das|Kinderbetten|cot; child's bed|Das Baby schläft im Kinderbett.|The baby sleeps in the cot.
1|Vase|die|Vasen|vase|Die Vase steht auf dem Tisch.|The vase is on the table.
1|Kerze|die|Kerzen|candle|Die Kerze brennt.|The candle is burning.
2|Tischdecke|die|Tischdecken|tablecloth|Die Tischdecke ist rot.|The tablecloth is red.
2|Gefrierschrank|der|Gefrierschränke|freezer|Das Eis ist im Gefrierschrank.|The ice cream is in the freezer.
`;

export const food = `
1|Essen|das|-|food; meal|Das Essen ist lecker.|The food is delicious.
1|Brot|das|Brote|bread|Das Brot ist frisch.|The bread is fresh.
1|Brötchen|das|Brötchen|bread roll|Ich kaufe vier Brötchen.|I am buying four bread rolls.
1|Butter|die|-|butter|Die Butter ist im Kühlschrank.|The butter is in the fridge.
1|Käse|der|-|cheese|Der Käse kommt aus Frankreich.|The cheese comes from France.
1|Wurst|die|Würste|sausage|Die Wurst ist scharf.|The sausage is spicy.
1|Schinken|der|Schinken|ham|Der Schinken ist salzig.|The ham is salty.
1|Fleisch|das|-|meat|Das Fleisch ist zart.|The meat is tender.
1|Fisch|der|Fische|fish|Wir essen heute Fisch.|We are eating fish today.
1|Hähnchen|das|Hähnchen|chicken (food)|Das Hähnchen ist knusprig.|The chicken is crispy.
1|Ei|das|Eier|egg|Ich esse ein Ei zum Frühstück.|I eat an egg for breakfast.
1|Reis|der|-|rice|Der Reis ist fertig.|The rice is ready.
1|Nudel|die|Nudeln|noodle; pasta|Die Kinder lieben Nudeln.|The children love pasta.
1|Kartoffel|die|Kartoffeln|potato|Die Kartoffel ist groß.|The potato is big.
1|Gemüse|das|-|vegetables|Das Gemüse kommt vom Markt.|The vegetables come from the market.
1|Obst|das|-|fruit|Obst ist gesund.|Fruit is healthy.
1|Apfel|der|Äpfel|apple|Der Apfel ist rot.|The apple is red.
1|Banane|die|Bananen|banana|Die Banane ist gelb.|The banana is yellow.
1|Orange|die|Orangen|orange|Die Orange ist süß.|The orange is sweet.
1|Birne|die|Birnen|pear|Die Birne ist reif.|The pear is ripe.
1|Erdbeere|die|Erdbeeren|strawberry|Die Erdbeeren sind im Sommer günstig.|Strawberries are cheap in summer.
1|Kirsche|die|Kirschen|cherry|Die Kirsche ist dunkelrot.|The cherry is dark red.
1|Traube|die|Trauben|grape|Die Trauben sind grün.|The grapes are green.
1|Zitrone|die|Zitronen|lemon|Die Zitrone ist sauer.|The lemon is sour.
2|Pfirsich|der|Pfirsiche|peach|Der Pfirsich ist weich.|The peach is soft.
2|Ananas|die|Ananas|pineapple|Die Ananas kommt aus Costa Rica.|The pineapple comes from Costa Rica.
2|Melone|die|Melonen|melon|Die Melone ist saftig.|The melon is juicy.
1|Tomate|die|Tomaten|tomato|Die Tomaten sind aus dem Garten.|The tomatoes are from the garden.
1|Gurke|die|Gurken|cucumber|Die Gurke ist im Salat.|The cucumber is in the salad.
1|Salat|der|Salate|salad; lettuce|Der Salat ist frisch.|The salad is fresh.
1|Zwiebel|die|Zwiebeln|onion|Ich schneide die Zwiebel.|I am cutting the onion.
2|Knoblauch|der|-|garlic|Der Knoblauch riecht stark.|The garlic smells strong.
1|Karotte|die|Karotten|carrot|Die Karotte ist orange.|The carrot is orange.
2|Paprika|die|Paprikas|bell pepper|Die Paprika ist gelb.|The pepper is yellow.
2|Pilz|der|Pilze|mushroom|Ich mag keine Pilze.|I don't like mushrooms.
2|Bohne|die|Bohnen|bean|Die Bohnen sind grün.|The beans are green.
2|Erbse|die|Erbsen|pea|Die Erbsen sind klein.|The peas are small.
2|Mais|der|-|corn; maize|Der Mais ist süß.|The corn is sweet.
2|Kohl|der|-|cabbage|Der Kohl ist im Winter billig.|Cabbage is cheap in winter.
1|Suppe|die|Suppen|soup|Die Suppe ist heiß.|The soup is hot.
2|Soße|die|Soßen|sauce|Die Soße ist lecker.|The sauce is tasty.
1|Pizza|die|Pizzen|pizza|Die Pizza kommt gleich.|The pizza is coming soon.
1|Kuchen|der|Kuchen|cake|Der Kuchen schmeckt gut.|The cake tastes good.
2|Torte|die|Torten|gateau; layer cake|Die Torte ist für den Geburtstag.|The cake is for the birthday.
1|Keks|der|Kekse|biscuit; cookie|Der Keks ist knusprig.|The biscuit is crunchy.
1|Schokolade|die|Schokoladen|chocolate|Die Schokolade ist dunkel.|The chocolate is dark.
1|Eis|das|-|ice cream; ice|Das Eis schmilzt.|The ice cream is melting.
1|Zucker|der|-|sugar|Der Zucker ist im Schrank.|The sugar is in the cupboard.
1|Salz|das|-|salt|Das Salz steht auf dem Tisch.|The salt is on the table.
1|Pfeffer|der|-|pepper (spice)|Der Pfeffer ist scharf.|The pepper is hot.
2|Öl|das|Öle|oil|Das Öl ist heiß.|The oil is hot.
2|Essig|der|-|vinegar|Der Essig ist sauer.|The vinegar is sour.
2|Mehl|das|-|flour|Das Mehl ist für den Kuchen.|The flour is for the cake.
1|Honig|der|-|honey|Der Honig ist süß.|The honey is sweet.
1|Marmelade|die|Marmeladen|jam|Die Marmelade ist aus Erdbeeren.|The jam is made from strawberries.
1|Joghurt|der|Joghurts|yogurt|Der Joghurt ist cremig.|The yogurt is creamy.
2|Quark|der|-|quark (soft cheese)|Der Quark ist gesund.|Quark is healthy.
2|Sahne|die|-|cream|Die Sahne ist frisch.|The cream is fresh.
1|Müsli|das|Müslis|muesli|Ich esse Müsli zum Frühstück.|I eat muesli for breakfast.
1|Frühstück|das|Frühstücke|breakfast|Das Frühstück ist fertig.|Breakfast is ready.
1|Mittagessen|das|Mittagessen|lunch|Das Mittagessen ist um zwölf.|Lunch is at twelve.
1|Abendessen|das|Abendessen|dinner; supper|Das Abendessen ist warm.|Dinner is warm.
2|Mahlzeit|die|Mahlzeiten|meal|Die Mahlzeit ist gesund.|The meal is healthy.
2|Nachtisch|der|Nachtische|dessert|Der Nachtisch ist Eis.|Dessert is ice cream.
2|Rezept|das|Rezepte|recipe; prescription|Das Rezept ist einfach.|The recipe is simple.
2|Steak|das|Steaks|steak|Das Steak ist sehr gut.|The steak is very good.
1|Burger|der|Burger|burger|Der Burger ist groß.|The burger is big.
1|Sandwich|das|Sandwiches|sandwich|Das Sandwich hat Käse.|The sandwich has cheese.
2|Nuss|die|Nüsse|nut|Die Nuss ist hart.|The nut is hard.
2|Rindfleisch|das|-|beef|Das Rindfleisch ist teuer.|The beef is expensive.
2|Schweinefleisch|das|-|pork|Ich esse kein Schweinefleisch.|I don't eat pork.
2|Gewürz|das|Gewürze|spice|Das Gewürz ist sehr scharf.|The spice is very hot.
1|Scheibe|die|Scheiben|slice|Ich möchte eine Scheibe Brot.|I would like a slice of bread.
1|Stück|das|Stücke|piece|Ein Stück Kuchen, bitte.|A piece of cake, please.
2|Portion|die|Portionen|portion|Die Portion ist groß.|The portion is big.
1|Hunger|der|-|hunger|Ich habe großen Hunger.|I am very hungry.
2|Geschmack|der|Geschmäcker|taste; flavour|Der Geschmack ist intensiv.|The taste is intense.
2|Pfannkuchen|der|Pfannkuchen|pancake|Der Pfannkuchen ist dünn.|The pancake is thin.
2|Knödel|der|Knödel|dumpling|Der Knödel ist sehr groß.|The dumpling is very big.
2|Lebensmittel|das|Lebensmittel|food item; groceries|Das Lebensmittel ist abgelaufen.|The food item has expired.
`;

export const drinks = `
1|Getränk|das|Getränke|drink|Das Getränk ist kalt.|The drink is cold.
1|Wasser|das|-|water|Das Wasser ist klar.|The water is clear.
1|Mineralwasser|das|-|mineral water|Ein Mineralwasser, bitte.|A mineral water, please.
1|Kaffee|der|Kaffees|coffee|Der Kaffee ist stark.|The coffee is strong.
1|Tee|der|Tees|tea|Der Tee ist heiß.|The tea is hot.
1|Milch|die|-|milk|Die Milch ist frisch.|The milk is fresh.
1|Saft|der|Säfte|juice|Der Saft ist aus Orangen.|The juice is made from oranges.
1|Orangensaft|der|Orangensäfte|orange juice|Der Orangensaft ist süß.|The orange juice is sweet.
1|Apfelsaft|der|Apfelsäfte|apple juice|Ich trinke gern Apfelsaft.|I like drinking apple juice.
1|Bier|das|Biere|beer|Das Bier ist kalt.|The beer is cold.
1|Wein|der|Weine|wine|Der Wein kommt aus Italien.|The wine comes from Italy.
2|Rotwein|der|Rotweine|red wine|Der Rotwein passt zum Steak.|The red wine goes with the steak.
2|Weißwein|der|Weißweine|white wine|Der Weißwein ist trocken.|The white wine is dry.
2|Sekt|der|Sekte|sparkling wine|Wir trinken Sekt zum Geburtstag.|We drink sparkling wine for the birthday.
1|Cola|die|Colas|cola|Die Cola ist süß.|The cola is sweet.
1|Limonade|die|Limonaden|lemonade|Die Limonade ist erfrischend.|The lemonade is refreshing.
1|Kakao|der|Kakaos|cocoa; hot chocolate|Der Kakao ist warm.|The hot chocolate is warm.
2|Schnaps|der|Schnäpse|schnapps|Der Schnaps ist stark.|The schnapps is strong.
2|Espresso|der|Espressos|espresso|Der Espresso ist klein.|The espresso is small.
2|Cappuccino|der|Cappuccinos|cappuccino|Der Cappuccino hat viel Milchschaum.|The cappuccino has a lot of milk foam.
1|Durst|der|-|thirst|Ich habe Durst.|I am thirsty.
1|Flasche|die|Flaschen|bottle|Die Flasche ist leer.|The bottle is empty.
1|Glas|das|Gläser|glass|Das Glas ist voll.|The glass is full.
1|Tasse|die|Tassen|cup|Die Tasse ist aus Porzellan.|The cup is made of porcelain.
2|Becher|der|Becher|mug; beaker|Der Becher ist groß.|The mug is big.
2|Dose|die|Dosen|can; tin|Die Dose ist aus Metall.|The can is made of metal.
2|Strohhalm|der|Strohhalme|straw|Das Kind trinkt mit einem Strohhalm.|The child drinks with a straw.
2|Eiswürfel|der|Eiswürfel|ice cube|Der Eiswürfel schmilzt.|The ice cube is melting.
2|Smoothie|der|Smoothies|smoothie|Der Smoothie ist grün.|The smoothie is green.
2|Kräutertee|der|Kräutertees|herbal tea|Der Kräutertee hilft gegen Husten.|The herbal tea helps against coughs.
`;
