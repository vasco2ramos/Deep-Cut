"""Answer lists in EN/PT/IT. One string per item:  "English|Português|Italiano|alt1;alt2|tag1;tag2"
Alts are extra accepted names in any language. Tags drive sub-prompts.
Written by hand for Deep Cut; Portuguese follows pt-PT, Brazilian spellings mostly match after accent stripping.
"""

LISTS = {
"animals": """
Dog|Cão|Cane|Cachorro|mammal;farm
Cat|Gato|Gatto||mammal;cat
Horse|Cavalo|Cavallo||mammal;farm
Cow|Vaca|Mucca|Bull;Touro;Toro|mammal;farm
Pig|Porco|Maiale|Suíno|mammal;farm
Sheep|Ovelha|Pecora|Lamb;Carneiro|mammal;farm
Goat|Cabra|Capra||mammal;farm
Rabbit|Coelho|Coniglio|Bunny|mammal;farm;forest
Mouse|Rato|Topo||mammal
Rat|Ratazana|Ratto||mammal
Hamster|Hamster|Criceto||mammal
Guinea pig|Porquinho-da-índia|Porcellino d'India|Cavia|mammal
Fox|Raposa|Volpe||mammal;forest
Wolf|Lobo|Lupo||mammal;forest
Bear|Urso|Orso|Brown bear|mammal;forest
Deer|Veado|Cervo|Corço;Capriolo;Stag|mammal;forest
Moose|Alce|Alce|Elk|mammal;forest
Squirrel|Esquilo|Scoiattolo||mammal;forest
Hedgehog|Ouriço|Riccio|Ouriço-cacheiro;Porcospino|mammal;forest
Badger|Texugo|Tasso||mammal;forest
Otter|Lontra|Lontra||mammal
Beaver|Castor|Castoro||mammal;forest
Raccoon|Guaxinim|Procione||mammal;forest
Skunk|Doninha-fedorenta|Moffetta|Gambá|mammal
Weasel|Doninha|Donnola||mammal;forest
Wild boar|Javali|Cinghiale|Boar|mammal;forest
Bat|Morcego|Pipistrello||mammal;forest
Mole|Toupeira|Talpa||mammal;forest
Lion|Leão|Leone||mammal;cat;savanna
Tiger|Tigre|Tigre||mammal;cat
Leopard|Leopardo|Leopardo||mammal;cat;savanna
Cheetah|Chita|Ghepardo|Guepardo|mammal;cat;savanna
Jaguar|Jaguar|Giaguaro|Onça;Onça-pintada|mammal;cat
Panther|Pantera|Pantera|Black panther|mammal;cat
Lynx|Lince|Lince||mammal;cat;forest
Puma|Puma|Puma|Cougar;Mountain lion;Suçuarana|mammal;cat
Ocelot|Jaguatirica|Ocelot|Ocelote|mammal;cat
Snow leopard|Leopardo-das-neves|Leopardo delle nevi||mammal;cat
Elephant|Elefante|Elefante||mammal;savanna
Giraffe|Girafa|Giraffa||mammal;savanna
Zebra|Zebra|Zebra||mammal;savanna
Hippopotamus|Hipopótamo|Ippopotamo|Hippo|mammal;savanna
Rhinoceros|Rinoceronte|Rinoceronte|Rhino|mammal;savanna
Gorilla|Gorila|Gorilla||mammal
Chimpanzee|Chimpanzé|Scimpanzé|Chimp|mammal;savanna
Orangutan|Orangotango|Orango|Orangutan;Orangutango|mammal
Monkey|Macaco|Scimmia||mammal
Kangaroo|Canguru|Canguro||mammal
Koala|Coala|Koala||mammal
Panda|Panda|Panda|Giant panda|mammal
Camel|Camelo|Cammello|Dromedary;Dromedário;Dromedario|mammal
Llama|Lama|Lama||mammal
Alpaca|Alpaca|Alpaca||mammal
Donkey|Burro|Asino|Jumento|mammal;farm
Buffalo|Búfalo|Bufalo||mammal;savanna
Bison|Bisonte|Bisonte||mammal
Hyena|Hiena|Iena||mammal;savanna
Meerkat|Suricata|Suricato||mammal;savanna
Antelope|Antílope|Antilope||mammal;savanna
Gazelle|Gazela|Gazzella||mammal;savanna
Sloth|Preguiça|Bradipo|Bicho-preguiça|mammal
Armadillo|Tatu|Armadillo||mammal
Anteater|Papa-formigas|Formichiere|Tamanduá|mammal
Platypus|Ornitorrinco|Ornitorinco||mammal
Opossum|Opossum|Opossum|Possum;Gambá-comum|mammal;forest
Whale|Baleia|Balena|Blue whale|mammal;sea
Dolphin|Golfinho|Delfino||mammal;sea
Seal|Foca|Foca||mammal;sea
Walrus|Morsa|Tricheco||mammal;sea
Sea lion|Leão-marinho|Leone marino||mammal;sea
Polar bear|Urso-polar|Orso polare||mammal
Eagle|Águia|Aquila||bird
Owl|Coruja|Gufo|Mocho;Civetta;Barbagianni|bird;forest
Falcon|Falcão|Falco|Hawk|bird
Parrot|Papagaio|Pappagallo|Macaw;Arara|bird
Pigeon|Pombo|Piccione|Dove;Pomba;Colomba|bird
Sparrow|Pardal|Passero||bird
Robin|Pisco-de-peito-ruivo|Pettirosso|Pisco|bird;forest
Crow|Corvo|Cornacchia|Raven|bird;forest
Penguin|Pinguim|Pinguino||bird
Flamingo|Flamingo|Fenicottero||bird;savanna
Swan|Cisne|Cigno||bird
Duck|Pato|Anatra||bird;farm
Goose|Ganso|Oca||bird;farm
Chicken|Galinha|Gallina|Hen;Frango;Pollo|bird;farm
Rooster|Galo|Gallo|Cockerel|bird;farm
Turkey|Peru|Tacchino||bird;farm
Ostrich|Avestruz|Struzzo||bird;savanna
Peacock|Pavão|Pavone||bird
Stork|Cegonha|Cicogna||bird
Seagull|Gaivota|Gabbiano|Gull|bird
Woodpecker|Pica-pau|Picchio||bird;forest
Hummingbird|Beija-flor|Colibrì|Colibri|bird
Pelican|Pelicano|Pellicano||bird
Kingfisher|Guarda-rios|Martin pescatore|Martim-pescador|bird
Toucan|Tucano|Tucano||bird
Vulture|Abutre|Avvoltoio|Urubu|bird;savanna
Swallow|Andorinha|Rondine||bird
Blackbird|Melro|Merlo||bird;forest
Canary|Canário|Canarino||bird
Heron|Garça|Airone||bird
Magpie|Pega|Gazza||bird;forest
Nightingale|Rouxinol|Usignolo||bird;forest
Kiwi|Quivi|Kiwi|Kiwi|bird
Shark|Tubarão|Squalo|Great white shark|sea
Octopus|Polvo|Polpo||sea
Squid|Lula|Calamaro||sea
Jellyfish|Medusa|Medusa|Alforreca|sea
Crab|Caranguejo|Granchio||sea
Lobster|Lagosta|Aragosta||sea
Shrimp|Camarão|Gambero|Prawn|sea
Starfish|Estrela-do-mar|Stella marina|Sea star|sea
Seahorse|Cavalo-marinho|Cavalluccio marino||sea
Turtle|Tartaruga|Tartaruga|Sea turtle;Tortoise;Cágado;Testuggine|sea;reptile
Salmon|Salmão|Salmone||sea
Tuna|Atum|Tonno||sea
Cod|Bacalhau|Merluzzo||sea
Sardine|Sardinha|Sardina||sea
Clownfish|Peixe-palhaço|Pesce pagliaccio||sea
Stingray|Raia|Razza|Ray;Manta ray;Manta|sea
Eel|Enguia|Anguilla||sea
Oyster|Ostra|Ostrica||sea
Snake|Cobra|Serpente|Serpent;Serpente;Python;Viper;Víbora;Vipera|reptile
Crocodile|Crocodilo|Coccodrillo||reptile;savanna
Alligator|Aligátor|Alligatore|Jacaré|reptile
Lizard|Lagarto|Lucertola|Lagartixa|reptile
Iguana|Iguana|Iguana||reptile
Chameleon|Camaleão|Camaleonte||reptile
Gecko|Osga|Geco||reptile
Frog|Rã|Rana||reptile
Toad|Sapo|Rospo||reptile
Salamander|Salamandra|Salamandra|Newt;Tritão;Tritone|reptile
Komodo dragon|Dragão-de-komodo|Drago di Komodo||reptile
Bee|Abelha|Ape|Bumblebee;Abelhão;Bombo|insect
Ant|Formiga|Formica||insect
Butterfly|Borboleta|Farfalla||insect
Mosquito|Mosquito|Zanzara|Melga|insect
Fly|Mosca|Mosca|Housefly|insect
Ladybird|Joaninha|Coccinella|Ladybug|insect
Grasshopper|Gafanhoto|Cavalletta|Locust|insect
Cricket|Grilo|Grillo||insect
Beetle|Escaravelho|Scarabeo|Besouro|insect
Wasp|Vespa|Vespa|Hornet|insect
Dragonfly|Libélula|Libellula||insect
Moth|Traça|Falena|Mariposa|insect
Cockroach|Barata|Scarafaggio||insect
Termite|Térmita|Termite|Cupim|insect
Flea|Pulga|Pulce||insect
Firefly|Pirilampo|Lucciola|Vaga-lume|insect
Praying mantis|Louva-a-deus|Mantide|Mantis|insect
Caterpillar|Lagarta|Bruco||insect
Spider|Aranha|Ragno|Tarantula;Tarântula;Tarantola|
Scorpion|Escorpião|Scorpione||
Snail|Caracol|Lumaca|Chiocciola|
Worm|Minhoca|Lombrico|Earthworm|
""",
"fruits": """
Apple|Maçã|Mela||
Banana|Banana|Banana||tropical
Orange|Laranja|Arancia||citrus
Lemon|Limão|Limone||citrus
Lime|Lima|Lime|Limão-galego|citrus
Grapefruit|Toranja|Pompelmo|Pomelo|citrus
Mandarin|Tangerina|Mandarino|Clementine;Clementina;Tangerine|citrus
Bergamot|Bergamota|Bergamotto||citrus
Strawberry|Morango|Fragola||berry
Raspberry|Framboesa|Lampone||berry
Blueberry|Mirtilo|Mirtillo||berry
Blackberry|Amora|Mora||berry
Cranberry|Arando|Mirtillo rosso||berry
Gooseberry|Groselha-espinhosa|Uva spina||berry
Redcurrant|Groselha|Ribes|Currant|berry
Cherry|Cereja|Ciliegia||
Grape|Uva|Uva||
Pear|Pera|Pera||
Peach|Pêssego|Pesca||
Apricot|Damasco|Albicocca|Alperce|
Plum|Ameixa|Prugna|Susina|
Watermelon|Melancia|Anguria|Cocomero|
Melon|Melão|Melone|Cantaloupe|
Pineapple|Ananás|Ananas|Abacaxi|tropical
Mango|Manga|Mango||tropical
Papaya|Papaia|Papaya|Mamão|tropical
Kiwi|Quivi|Kiwi|Kiwi|tropical
Coconut|Coco|Cocco||tropical
Avocado|Abacate|Avocado||tropical
Fig|Figo|Fico||
Pomegranate|Romã|Melograno||
Passion fruit|Maracujá|Frutto della passione||tropical
Lychee|Líchia|Litchi|Lichia|tropical
Dragon fruit|Pitaia|Pitaya|Pitahaya|tropical
Guava|Goiaba|Guava||tropical
Date|Tâmara|Dattero||
Quince|Marmelo|Mela cotogna|Cotogna|
Persimmon|Dióspiro|Cachi|Caqui;Kaki|
Nectarine|Nectarina|Nettarina||
Olive|Azeitona|Oliva||
Jackfruit|Jaca|Giaca||tropical
Star fruit|Carambola|Carambola||tropical
""",
"vegetables": """
Carrot|Cenoura|Carota||
Potato|Batata|Patata||
Tomato|Tomate|Pomodoro||
Onion|Cebola|Cipolla||
Garlic|Alho|Aglio||
Lettuce|Alface|Lattuga||
Cabbage|Couve|Cavolo|Repolho|
Broccoli|Brócolos|Broccoli|Brócolis|
Cauliflower|Couve-flor|Cavolfiore||
Spinach|Espinafre|Spinaci||
Cucumber|Pepino|Cetriolo||
Pepper|Pimento|Peperone|Bell pepper;Pimentão|
Courgette|Curgete|Zucchina|Zucchini;Abobrinha|
Aubergine|Beringela|Melanzana|Eggplant;Berinjela|
Pumpkin|Abóbora|Zucca|Squash|
Pea|Ervilha|Pisello|Peas|
Bean|Feijão|Fagiolo|Beans|
Green bean|Feijão-verde|Fagiolino|Vagem|
Asparagus|Espargo|Asparago|Aspargo|
Artichoke|Alcachofra|Carciofo||
Celery|Aipo|Sedano|Salsão|
Leek|Alho-francês|Porro|Alho-poró|
Radish|Rabanete|Ravanello||
Beetroot|Beterraba|Barbabietola|Beet|
Turnip|Nabo|Rapa||
Sweet potato|Batata-doce|Patata dolce||
Corn|Milho|Mais|Sweetcorn;Maize|
Mushroom|Cogumelo|Fungo|Champignon|
Kale|Couve-galega|Cavolo riccio|Couve kale|
Brussels sprouts|Couves-de-bruxelas|Cavolini di Bruxelles||
Rocket|Rúcula|Rucola|Arugula|
Fennel|Funcho|Finocchio||
Okra|Quiabo|Gombo||
Parsnip|Pastinaca|Pastinaca|Cherovia|
Chickpea|Grão-de-bico|Cece|Ceci|
Lentil|Lentilha|Lenticchia|Lentils|
Ginger|Gengibre|Zenzero||
Shallot|Chalota|Scalogno||
""",
"spices": """
Basil|Manjericão|Basilico||
Oregano|Orégão|Origano|Orégano|
Rosemary|Alecrim|Rosmarino||
Thyme|Tomilho|Timo||
Parsley|Salsa|Prezzemolo||
Coriander|Coentros|Coriandolo|Cilantro;Coentro|
Mint|Hortelã|Menta||
Sage|Salva|Salvia||
Dill|Endro|Aneto|Aneto|
Chives|Cebolinho|Erba cipollina||
Bay leaf|Louro|Alloro|Bay;Laurel|
Cinnamon|Canela|Cannella||
Black pepper|Pimenta|Pepe|Pepper;Pimenta-preta|
Paprika|Colorau|Paprica|Pimentão-doce|
Cumin|Cominho|Cumino||
Turmeric|Curcuma|Curcuma|Açafrão-da-terra|
Saffron|Açafrão|Zafferano||
Nutmeg|Noz-moscada|Noce moscata||
Clove|Cravinho|Chiodo di garofano|Cravo-da-índia;Cloves|
Cardamom|Cardamomo|Cardamomo||
Vanilla|Baunilha|Vaniglia||
Chilli|Malagueta|Peperoncino|Chili;Chilli pepper|
Star anise|Anis-estrelado|Anice stellato||
Mustard|Mostarda|Senape||
Tarragon|Estragão|Dragoncello||
Marjoram|Manjerona|Maggiorana||
Lemongrass|Erva-príncipe|Citronella|Capim-limão|
Sesame|Sésamo|Sesamo|Gergelim|
Fennel seeds|Sementes de funcho|Semi di finocchio|Erva-doce|
""",
"pasta": """
Spaghetti|Esparguete|Spaghetti|Espaguete|
Penne|Penne|Penne||
Fusilli|Fusilli|Fusilli||
Farfalle|Farfalle|Farfalle|Laçarotes|
Rigatoni|Rigatoni|Rigatoni||
Tagliatelle|Tagliatelle|Tagliatelle|Talharim|
Fettuccine|Fettuccine|Fettuccine||
Linguine|Linguine|Linguine||
Lasagne|Lasanha|Lasagne|Lasagna|
Ravioli|Ravioli|Ravioli|Raviolis|
Tortellini|Tortellini|Tortellini||
Gnocchi|Nhoque|Gnocchi||
Orecchiette|Orecchiette|Orecchiette||
Conchiglie|Conchiglie|Conchiglie|Shells;Conchinhas|
Macaroni|Macarrão|Maccheroni||
Cannelloni|Canelone|Cannelloni||
Pappardelle|Pappardelle|Pappardelle||
Bucatini|Bucatini|Bucatini||
Ziti|Ziti|Ziti||
Orzo|Orzo|Risoni|Pevide|
Vermicelli|Aletria|Vermicelli|Cabelo de anjo|
Capellini|Capellini|Capellini|Angel hair|
Cavatappi|Cavatappi|Cavatappi||
Paccheri|Paccheri|Paccheri||
Tortelloni|Tortelloni|Tortelloni||
Agnolotti|Agnolotti|Agnolotti||
Gemelli|Gemelli|Gemelli||
Ditalini|Ditalini|Ditalini||
Trofie|Trofie|Trofie||
Strozzapreti|Strozzapreti|Strozzapreti||
Cavatelli|Cavatelli|Cavatelli||
Radiatori|Radiatori|Radiatori||
Rotini|Rotini|Rotini||
Stelline|Estrelinhas|Stelline||
Pici|Pici|Pici||
Garganelli|Garganelli|Garganelli||
Casarecce|Casarecce|Casarecce||
Campanelle|Campanelle|Campanelle||
Maltagliati|Maltagliati|Maltagliati||
Bigoli|Bigoli|Bigoli||
""",
"cheeses": """
Mozzarella|Mozzarella|Mozzarella|Muçarela|
Parmesan|Parmesão|Parmigiano|Parmigiano Reggiano|
Cheddar|Cheddar|Cheddar||
Brie|Brie|Brie||
Camembert|Camembert|Camembert||
Gorgonzola|Gorgonzola|Gorgonzola||
Feta|Feta|Feta||
Gouda|Gouda|Gouda||
Edam|Flamengo|Edam|Queijo flamengo|
Emmental|Emmental|Emmental|Emmentaler|
Roquefort|Roquefort|Roquefort||
Ricotta|Requeijão|Ricotta||
Mascarpone|Mascarpone|Mascarpone||
Pecorino|Pecorino|Pecorino||
Provolone|Provolone|Provolone||
Manchego|Manchego|Manchego||
Halloumi|Halloumi|Halloumi||
Stilton|Stilton|Stilton||
Gruyère|Gruyère|Gruviera|Gruyere|
Taleggio|Taleggio|Taleggio||
Fontina|Fontina|Fontina||
Asiago|Asiago|Asiago||
Burrata|Burrata|Burrata||
Grana Padano|Grana Padano|Grana Padano|Grana|
Comté|Comté|Comté|Comte|
Raclette|Raclette|Raclette||
Serra da Estrela|Queijo da Serra|Serra da Estrela|Serra|
São Jorge|Queijo São Jorge|São Jorge||
Azeitão|Queijo de Azeitão|Azeitão||
Paneer|Paneer|Paneer||
Havarti|Havarti|Havarti||
Scamorza|Scamorza|Scamorza||
Caciocavallo|Caciocavallo|Caciocavallo||
Stracchino|Stracchino|Stracchino||
Reblochon|Reblochon|Reblochon||
Leerdammer|Leerdammer|Leerdammer||
Idiazabal|Idiazabal|Idiazabal||
Cottage cheese|Queijo cottage|Fiocchi di latte|Cottage|
""",
"colours": """
Red|Vermelho|Rosso||
Blue|Azul|Blu||
Green|Verde|Verde||
Yellow|Amarelo|Giallo||
Orange|Laranja|Arancione|Cor de laranja|
Purple|Roxo|Viola|Púrpura;Porpora|
Pink|Cor-de-rosa|Rosa|Rosa|
Brown|Castanho|Marrone|Marrom|
Black|Preto|Nero|Negro|
White|Branco|Bianco||
Grey|Cinzento|Grigio|Gray;Cinza|
Turquoise|Turquesa|Turchese||
Beige|Bege|Beige||
Burgundy|Bordô|Bordeaux|Maroon;Bordeaux;Grená|
Navy blue|Azul-marinho|Blu navy|Navy|
Teal|Verde-azulado|Verde acqua||
Gold|Dourado|Oro|Golden;Ouro|
Silver|Prateado|Argento|Prata|
Magenta|Magenta|Magenta||
Cyan|Ciano|Ciano||
Lilac|Lilás|Lilla||
Lavender|Lavanda|Lavanda||
Indigo|Índigo|Indaco|Anil|
Violet|Violeta|Violetto||
Ochre|Ocre|Ocra||
Olive green|Verde-azeitona|Verde oliva|Olive|
Coral|Coral|Corallo||
Crimson|Carmesim|Cremisi||
Scarlet|Escarlate|Scarlatto||
Ivory|Marfim|Avorio||
Khaki|Caqui|Cachi||
Salmon|Salmão|Salmone||
Amber|Âmbar|Ambra||
Emerald|Esmeralda|Smeraldo||
Fuchsia|Fúcsia|Fucsia||
Mustard|Mostarda|Senape||
Cream|Creme|Crema||
""",
"instruments": """
Guitar|Guitarra|Chitarra|Violão|string
Violin|Violino|Violino|Fiddle|string
Cello|Violoncelo|Violoncello||string
Viola|Viola d'arco|Viola|Viola|string
Double bass|Contrabaixo|Contrabbasso||string
Harp|Harpa|Arpa||string
Bass guitar|Baixo|Basso|Bass|string
Ukulele|Ukulele|Ukulele|Cavaquinho havaiano|string
Banjo|Banjo|Banjo||string
Mandolin|Bandolim|Mandolino||string
Sitar|Sitar|Sitar||string
Lute|Alaúde|Liuto||string
Cavaquinho|Cavaquinho|Cavaquinho||string
Portuguese guitar|Guitarra portuguesa|Chitarra portoghese||string
Balalaika|Balalaica|Balalaika||string
Piano|Piano|Pianoforte|Piano|keyboard
Organ|Órgão|Organo||keyboard
Harpsichord|Cravo|Clavicembalo||keyboard
Accordion|Acordeão|Fisarmonica|Acordeon;Concertina|keyboard
Synthesizer|Sintetizador|Sintetizzatore|Synth|keyboard
Flute|Flauta|Flauto|Flauta transversal|wind
Clarinet|Clarinete|Clarinetto||wind
Oboe|Oboé|Oboe||wind
Bassoon|Fagote|Fagotto||wind
Saxophone|Saxofone|Sassofono|Sax|wind
Trumpet|Trompete|Tromba||wind
Trombone|Trombone|Trombone||wind
French horn|Trompa|Corno|Horn|wind
Tuba|Tuba|Tuba||wind
Recorder|Flauta de bisel|Flauto dolce|Flauta doce|wind
Harmonica|Harmónica|Armonica|Gaita de boca;Mouth organ|wind
Bagpipes|Gaita de foles|Cornamusa|Zampogna|wind
Piccolo|Flautim|Ottavino||wind
Didgeridoo|Didgeridoo|Didgeridoo||wind
Ocarina|Ocarina|Ocarina||wind
Pan flute|Flauta de Pã|Flauto di Pan|Panpipes|wind
Drums|Bateria|Batteria|Drum;Drum kit|percussion
Xylophone|Xilofone|Xilofono||percussion
Tambourine|Pandeireta|Tamburello|Pandeiro|percussion
Triangle|Triângulo|Triangolo||percussion
Cymbals|Pratos|Piatti|Cymbal|percussion
Marimba|Marimba|Marimba||percussion
Timpani|Tímpanos|Timpani|Kettledrum|percussion
Bongos|Bongós|Bonghi|Bongo|percussion
Maracas|Maracas|Maracas||percussion
Castanets|Castanholas|Nacchere||percussion
Cajón|Cajón|Cajón|Cajon|percussion
Glockenspiel|Glockenspiel|Glockenspiel||percussion
Gong|Gongo|Gong||percussion
Djembe|Djembé|Djembe||percussion
Snare drum|Tarola|Rullante||percussion
""",
"sports": """
Football|Futebol|Calcio|Soccer|ball
Basketball|Basquetebol|Pallacanestro|Basquete;Basket|ball
Tennis|Ténis|Tennis|Tênis|ball
Volleyball|Voleibol|Pallavolo|Vôlei;Volley;Beach volleyball|ball
Handball|Andebol|Pallamano|Handebol|ball
Rugby|Râguebi|Rugby|Rúgbi|ball
Baseball|Basebol|Baseball|Beisebol|ball
Cricket|Críquete|Cricket||ball
Golf|Golfe|Golf||ball
Field hockey|Hóquei em campo|Hockey su prato|Hockey;Hóquei|ball
Badminton|Badminton|Badminton||ball
Table tennis|Ténis de mesa|Tennis tavolo|Ping pong;Pingue-pongue|ball
Squash|Squash|Squash||ball
Padel|Padel|Padel|Paddle|ball
Water polo|Polo aquático|Pallanuoto||ball;water
Bowling|Bowling|Bowling|Ten-pin bowling|ball
Billiards|Bilhar|Biliardo|Snooker;Pool|ball
American football|Futebol americano|Football americano||ball
Softball|Softbol|Softball||ball
Lacrosse|Lacrosse|Lacrosse||ball
Polo|Polo|Polo||ball
Netball|Netball|Netball||ball
Australian football|Futebol australiano|Football australiano|Aussie rules;AFL|ball
Gaelic football|Futebol gaélico|Calcio gaelico||ball
Futsal|Futsal|Calcio a 5|Futebol de salão|ball
Skiing|Esqui|Sci|Alpine skiing|winter
Snowboarding|Snowboard|Snowboard||winter
Ice skating|Patinagem no gelo|Pattinaggio su ghiaccio|Skating;Patinação no gelo|winter
Ice hockey|Hóquei no gelo|Hockey su ghiaccio||winter
Curling|Curling|Curling||winter
Biathlon|Biatlo|Biathlon||winter
Bobsleigh|Bobsleigh|Bob|Bobsled|winter
Luge|Luge|Slittino||winter
Ski jumping|Saltos de esqui|Salto con gli sci||winter
Figure skating|Patinagem artística|Pattinaggio artistico|Patinação artística|winter
Cross-country skiing|Esqui de fundo|Sci di fondo||winter
Skeleton|Skeleton|Skeleton||winter
Swimming|Natação|Nuoto||water
Diving|Saltos para a água|Tuffi|Mergulho|water
Surfing|Surf|Surf|Surfe|water
Sailing|Vela|Vela||water
Rowing|Remo|Canottaggio||water
Canoeing|Canoagem|Canoa||water
Kayaking|Caiaque|Kayak|Kayak|water
Water skiing|Esqui aquático|Sci nautico|Sci d'acqua;Sci sull'acqua;Waterskiing|water
Wakeboarding|Wakeboard|Wakeboard||water
Windsurfing|Windsurf|Windsurf||water
Kitesurfing|Kitesurf|Kitesurf||water
Karate|Karaté|Karate|Caratê|martial
Judo|Judo|Judo|Judô|martial
Taekwondo|Taekwondo|Taekwondo||martial
Boxing|Boxe|Pugilato|Box|martial
Kickboxing|Kickboxing|Kickboxing||martial
Wrestling|Luta livre|Lotta|Luta|martial
Fencing|Esgrima|Scherma||martial
Jiu-jitsu|Jiu-jitsu|Jiu-jitsu|Brazilian jiu-jitsu|martial
Kung fu|Kung fu|Kung fu||martial
Aikido|Aikido|Aikido||martial
Sumo|Sumo|Sumo||martial
Muay Thai|Muay Thai|Muay Thai|Thai boxing|martial
Capoeira|Capoeira|Capoeira||martial
Cycling|Ciclismo|Ciclismo||
Athletics|Atletismo|Atletica leggera|Track and field|
Gymnastics|Ginástica|Ginnastica||
Climbing|Escalada|Arrampicata|Rock climbing|
Archery|Tiro com arco|Tiro con l'arco||
Triathlon|Triatlo|Triathlon||
Horse riding|Equitação|Equitazione|Equestrian|
Skateboarding|Skate|Skateboard||
Darts|Dardos|Freccette||
Chess|Xadrez|Scacchi||
Weightlifting|Halterofilismo|Sollevamento pesi||
Formula 1|Fórmula 1|Formula 1|F1;Motor racing|
Motocross|Motocross|Motocross||
""",
"trees": """
Oak|Carvalho|Quercia||
Pine|Pinheiro|Pino||
Birch|Bétula|Betulla|Vidoeiro|
Maple|Ácer|Acero|Bordo|
Willow|Salgueiro|Salice||
Beech|Faia|Faggio||
Elm|Ulmeiro|Olmo||
Ash|Freixo|Frassino||
Chestnut|Castanheiro|Castagno|Chestnut tree|
Cedar|Cedro|Cedro||
Cypress|Cipreste|Cipresso||
Fir|Abeto|Abete||
Spruce|Espruce|Abete rosso|Picea|
Palm|Palmeira|Palma|Palm tree|
Olive tree|Oliveira|Ulivo|Olivo;Olive|
Cork oak|Sobreiro|Sughera||
Eucalyptus|Eucalipto|Eucalipto||
Poplar|Choupo|Pioppo||
Sequoia|Sequoia|Sequoia|Redwood|
Baobab|Embondeiro|Baobab|Baobá|
Magnolia|Magnólia|Magnolia||
Cherry tree|Cerejeira|Ciliegio|Cherry;Cherry blossom|
Apple tree|Macieira|Melo|Apple|
Orange tree|Laranjeira|Arancio|Orange|
Lemon tree|Limoeiro|Limone|Lemon|
Pear tree|Pereira|Pero|Pear|
Peach tree|Pessegueiro|Pesco|Peach|
Almond tree|Amendoeira|Mandorlo|Almond|
Osmanthus|Osmanto|Osmanto||
Fig tree|Figueira|Fico|Fig|
Walnut|Nogueira|Noce||
Hazel|Aveleira|Nocciolo||
Linden|Tília|Tiglio|Lime tree|
Larch|Lariço|Larice||
Yew|Teixo|Tasso||
Holly|Azevinho|Agrifoglio||
Juniper|Zimbro|Ginepro||
Acacia|Acácia|Acacia||
Bamboo|Bambu|Bambù||
Mahogany|Mogno|Mogano||
Teak|Teca|Tek||
Jacaranda|Jacarandá|Jacaranda||
Rowan|Tramazeira|Sorbo||
Hornbeam|Carpino|Carpino||
Alder|Amieiro|Ontano||
Sycamore|Sicómoro|Sicomoro||
Plane tree|Plátano|Platano||
""",
"flowers": """
Rose|Rosa|Rosa||
Tulip|Túlipa|Tulipano|Tulipa|
Sunflower|Girassol|Girasole||
Daisy|Margarida|Margherita||
Lily|Lírio|Giglio||
Orchid|Orquídea|Orchidea||
Lavender|Lavanda|Lavanda|Alfazema|
Lotus|Lótus|Loto||
Poppy|Papoila|Papavero|Papoula|
Carnation|Cravo|Garofano||
Daffodil|Narciso|Narciso||
Iris|Íris|Iris||
Jasmine|Jasmim|Gelsomino||
Violet|Violeta|Viola||
Hydrangea|Hortênsia|Ortensia||
Peony|Peónia|Peonia||
Chrysanthemum|Crisântemo|Crisantemo||
Dahlia|Dália|Dalia||
Lilac|Lilás|Lillà||
Camellia|Camélia|Camelia||
Geranium|Gerânio|Geranio|Sardinheira|
Hibiscus|Hibisco|Ibisco||
Gardenia|Gardénia|Gardenia||
Cornflower|Centáurea|Fiordaliso||
Hyacinth|Jacinto|Giacinto||
Marigold|Calêndula|Calendula||
Snowdrop|Campainha-branca|Bucaneve||
Forget-me-not|Não-me-esqueças|Nontiscordardimé||
Begonia|Begónia|Begonia||
Azalea|Azálea|Azalea||
Edelweiss|Edelvaisse|Stella alpina|Edelweiss|
Buttercup|Botão-de-ouro|Ranuncolo||
Dandelion|Dente-de-leão|Tarassaco|Soffione|
Bougainvillea|Buganvília|Bouganville||
Freesia|Frésia|Fresia||
Gerbera|Gérbera|Gerbera||
Petunia|Petúnia|Petunia||
Anemone|Anémona|Anemone||
Crocus|Croco|Croco||
Bluebell|Jacinto-dos-bosques|Giacinto dei boschi||
""",
"dinosaurs": """
Tyrannosaurus|Tiranossauro|Tirannosauro|T-Rex;T. rex;Tyrannosaurus rex|
Triceratops|Tricerátopo|Triceratopo||
Velociraptor|Velociraptor|Velociraptor|Raptor|
Stegosaurus|Estegossauro|Stegosauro||
Brachiosaurus|Braquiossauro|Brachiosauro||
Diplodocus|Diplódoco|Diplodoco||
Ankylosaurus|Anquilossauro|Anchilosauro||
Spinosaurus|Espinossauro|Spinosauro||
Allosaurus|Alossauro|Allosauro||
Iguanodon|Iguanodonte|Iguanodonte||
Parasaurolophus|Parassaurolofo|Parasaurolofo||
Pachycephalosaurus|Paquicefalossauro|Pachicefalosauro||
Apatosaurus|Apatossauro|Apatosauro|Brontosaurus;Brontossauro;Brontosauro|
Carnotaurus|Carnotauro|Carnotauro||
Giganotosaurus|Giganotossauro|Giganotosauro||
Argentinosaurus|Argentinossauro|Argentinosauro||
Compsognathus|Compsognato|Compsognato||
Gallimimus|Gallimimus|Gallimimo||
Oviraptor|Oviraptor|Oviraptor||
Deinonychus|Deinonico|Deinonico||
Utahraptor|Utahraptor|Utahraptor||
Dilophosaurus|Dilofossauro|Dilofosauro||
Baryonyx|Barionix|Barionice||
Therizinosaurus|Terizinossauro|Therizinosauro||
Protoceratops|Protocerátopo|Protoceratopo||
Maiasaura|Maiassaura|Maiasaura||
Edmontosaurus|Edmontossauro|Edmontosauro||
Styracosaurus|Estiracossauro|Stiracosauro||
Ceratosaurus|Ceratossauro|Ceratosauro||
Megalosaurus|Megalossauro|Megalosauro||
Lourinhanosaurus|Lourinhanossauro|Lourinhanosauro||
Archaeopteryx|Arqueópterix|Archaeopteryx||
Microraptor|Microraptor|Microraptor||
Troodon|Troodonte|Troodonte||
Albertosaurus|Albertossauro|Albertosauro||
Mamenchisaurus|Mamenquissauro|Mamenchisauro||
""",
"composers": """
Mozart|Mozart|Mozart|Wolfgang Amadeus Mozart|
Beethoven|Beethoven|Beethoven|Ludwig van Beethoven|
Bach|Bach|Bach|Johann Sebastian Bach|
Vivaldi|Vivaldi|Vivaldi|Antonio Vivaldi|
Chopin|Chopin|Chopin|Frédéric Chopin|
Tchaikovsky|Tchaikovsky|Čajkovskij|Tchaikovski;Ciaikovski|
Verdi|Verdi|Verdi|Giuseppe Verdi|
Puccini|Puccini|Puccini|Giacomo Puccini|
Handel|Händel|Händel|Haendel;Handel|
Haydn|Haydn|Haydn||
Schubert|Schubert|Schubert||
Brahms|Brahms|Brahms||
Wagner|Wagner|Wagner|Richard Wagner|
Debussy|Debussy|Debussy||
Ravel|Ravel|Ravel||
Liszt|Liszt|Liszt||
Mendelssohn|Mendelssohn|Mendelssohn||
Rossini|Rossini|Rossini||
Strauss|Strauss|Strauss|Johann Strauss;Richard Strauss|
Stravinsky|Stravinsky|Stravinskij||
Dvořák|Dvořák|Dvořák|Dvorak|
Grieg|Grieg|Grieg||
Mahler|Mahler|Mahler||
Rachmaninoff|Rachmaninov|Rachmaninov|Rachmaninoff|
Prokofiev|Prokofiev|Prokof'ev|Prokofiev|
Shostakovich|Chostakovitch|Šostakovič|Shostakovich|
Schumann|Schumann|Schumann||
Paganini|Paganini|Paganini||
Monteverdi|Monteverdi|Monteverdi||
Satie|Satie|Satie||
Bizet|Bizet|Bizet||
Elgar|Elgar|Elgar||
Holst|Holst|Holst||
Sibelius|Sibelius|Sibelius||
Mussorgsky|Mussorgsky|Musorgskij|Mussorgski|
Rimsky-Korsakov|Rimsky-Korsakov|Rimskij-Korsakov||
Gershwin|Gershwin|Gershwin||
Saint-Saëns|Saint-Saëns|Saint-Saëns|Saint-Saens|
Berlioz|Berlioz|Berlioz||
Bellini|Bellini|Bellini||
Donizetti|Donizetti|Donizetti||
Scarlatti|Scarlatti|Scarlatti||
Albinoni|Albinoni|Albinoni||
Pergolesi|Pergolesi|Pergolesi||
Morricone|Morricone|Morricone|Ennio Morricone|
Einaudi|Einaudi|Einaudi|Ludovico Einaudi|
Philip Glass|Philip Glass|Philip Glass|Glass|
Purcell|Purcell|Purcell||
Telemann|Telemann|Telemann||
Bruckner|Bruckner|Bruckner||
""",
"painters": """
Leonardo da Vinci|Leonardo da Vinci|Leonardo da Vinci|Leonardo;Da Vinci|
Michelangelo|Miguel Ângelo|Michelangelo|Michelangelo Buonarroti|
Raphael|Rafael|Raffaello||
Botticelli|Botticelli|Botticelli||
Caravaggio|Caravaggio|Caravaggio||
Titian|Ticiano|Tiziano||
Rembrandt|Rembrandt|Rembrandt||
Vermeer|Vermeer|Vermeer||
Van Gogh|Van Gogh|Van Gogh|Vincent van Gogh|
Monet|Monet|Monet|Claude Monet|
Manet|Manet|Manet||
Renoir|Renoir|Renoir||
Degas|Degas|Degas||
Cézanne|Cézanne|Cézanne|Cezanne|
Gauguin|Gauguin|Gauguin||
Picasso|Picasso|Picasso|Pablo Picasso|
Dalí|Dalí|Dalí|Dali;Salvador Dalí|
Miró|Miró|Miró|Miro|
Matisse|Matisse|Matisse||
Kandinsky|Kandinsky|Kandinskij||
Klimt|Klimt|Klimt||
Munch|Munch|Munch|Edvard Munch|
Frida Kahlo|Frida Kahlo|Frida Kahlo|Kahlo|
Goya|Goya|Goya||
Velázquez|Velázquez|Velázquez|Velazquez|
El Greco|El Greco|El Greco|Greco|
Rubens|Rubens|Rubens||
Turner|Turner|Turner||
Constable|Constable|Constable||
Warhol|Warhol|Warhol|Andy Warhol|
Pollock|Pollock|Pollock|Jackson Pollock|
Magritte|Magritte|Magritte||
Hokusai|Hokusai|Hokusai||
Seurat|Seurat|Seurat||
Toulouse-Lautrec|Toulouse-Lautrec|Toulouse-Lautrec||
Chagall|Chagall|Chagall||
Modigliani|Modigliani|Modigliani||
Giotto|Giotto|Giotto||
Canaletto|Canaletto|Canaletto||
Bosch|Bosch|Bosch|Hieronymus Bosch|
Bruegel|Bruegel|Bruegel|Brueghel|
Dürer|Dürer|Dürer|Durer|
Paula Rego|Paula Rego|Paula Rego|Rego|
Amadeo de Souza-Cardoso|Amadeo de Souza-Cardoso|Amadeo de Souza-Cardoso|Souza-Cardoso|
Hopper|Hopper|Hopper|Edward Hopper|
Basquiat|Basquiat|Basquiat||
Mondrian|Mondrian|Mondrian||
Rothko|Rothko|Rothko||
""",
"gods": """
Zeus|Zeus|Zeus||greek
Hera|Hera|Era||greek
Poseidon|Poseidon|Poseidone|Posídon|greek
Athena|Atena|Atena|Athene|greek
Apollo|Apolo|Apollo|Apollon|greek;roman
Artemis|Ártemis|Artemide||greek
Ares|Ares|Ares||greek
Aphrodite|Afrodite|Afrodite||greek
Hephaestus|Hefesto|Efesto||greek
Hermes|Hermes|Ermes||greek
Demeter|Deméter|Demetra||greek
Dionysus|Dioniso|Dioniso||greek
Hades|Hades|Ade||greek
Hestia|Héstia|Estia||greek
Persephone|Perséfone|Persefone||greek
Eros|Eros|Eros||greek
Gaia|Gaia|Gea|Gea|greek
Cronus|Cronos|Crono|Kronos|greek
Helios|Hélio|Elio||greek
Pan|Pã|Pan|Pan|greek
Hecate|Hécate|Ecate||greek
Jupiter|Júpiter|Giove||roman
Juno|Juno|Giunone||roman
Neptune|Neptuno|Nettuno||roman
Minerva|Minerva|Minerva||roman
Mars|Marte|Marte||roman
Venus|Vénus|Venere||roman
Vulcan|Vulcano|Vulcano||roman
Mercury|Mercúrio|Mercurio||roman
Ceres|Ceres|Cerere||roman
Bacchus|Baco|Bacco||roman
Pluto|Plutão|Plutone||roman
Vesta|Vesta|Vesta||roman
Diana|Diana|Diana||roman
Cupid|Cupido|Cupido||roman
Janus|Jano|Giano||roman
Saturn|Saturno|Saturno||roman
Odin|Odin|Odino|Woden|norse
Thor|Thor|Thor||norse
Loki|Loki|Loki||norse
Freya|Freia|Freyja|Freyja|norse
Frigg|Frigg|Frigg|Frigga|norse
Baldur|Balder|Baldr|Baldr|norse
Tyr|Tyr|Tyr||norse
Heimdall|Heimdall|Heimdallr||norse
Hel|Hel|Hel||norse
Njord|Njord|Njörðr||norse
Ra|Rá|Ra|Re|egypt
Osiris|Osíris|Osiride||egypt
Isis|Ísis|Iside||egypt
Horus|Hórus|Horus||egypt
Anubis|Anúbis|Anubi||egypt
Set|Set|Seth|Seth|egypt
Thoth|Tot|Thot|Thot|egypt
Bastet|Bastet|Bastet||egypt
Sekhmet|Sekhmet|Sekhmet||egypt
Amun|Amon|Amon|Amun-Ra|egypt
Hathor|Hator|Hathor||egypt
Ptah|Ptá|Ptah||egypt
Sobek|Sobek|Sobek||egypt
""",
"gems": """
Diamond|Diamante|Diamante||
Ruby|Rubi|Rubino||
Emerald|Esmeralda|Smeraldo||
Sapphire|Safira|Zaffiro||
Amethyst|Ametista|Ametista||
Topaz|Topázio|Topazio||
Opal|Opala|Opale||
Pearl|Pérola|Perla||
Garnet|Granada|Granato||
Jade|Jade|Giada||
Turquoise|Turquesa|Turchese||
Aquamarine|Água-marinha|Acquamarina||
Onyx|Ónix|Onice||
Quartz|Quartzo|Quarzo|Rose quartz|
Amber|Âmbar|Ambra||
Lapis lazuli|Lápis-lazúli|Lapislazzuli||
Tourmaline|Turmalina|Tormalina||
Peridot|Peridoto|Peridoto||
Citrine|Citrino|Citrino||
Moonstone|Pedra-da-lua|Pietra di luna||
Tanzanite|Tanzanite|Tanzanite||
Obsidian|Obsidiana|Ossidiana||
Agate|Ágata|Agata||
Malachite|Malaquite|Malachite||
Jasper|Jaspe|Diaspro||
Zircon|Zircão|Zircone||
Spinel|Espinela|Spinello||
""",
"water": """
Pacific Ocean|Oceano Pacífico|Oceano Pacifico|Pacific;Pacífico;Pacifico|ocean
Atlantic Ocean|Oceano Atlântico|Oceano Atlantico|Atlantic;Atlântico;Atlantico|ocean
Indian Ocean|Oceano Índico|Oceano Indiano|Indian;Índico;Indiano|ocean
Arctic Ocean|Oceano Ártico|Oceano Artico|Arctic;Ártico;Artico|ocean
Southern Ocean|Oceano Antártico|Oceano Antartico|Antarctic Ocean;Oceano Austral;Antártico|ocean
Mediterranean Sea|Mar Mediterrâneo|Mar Mediterraneo|Mediterranean;Mediterrâneo;Mediterraneo|sea
Caribbean Sea|Mar das Caraíbas|Mar dei Caraibi|Caribbean;Caraíbas;Caribe;Caraibi|sea
Baltic Sea|Mar Báltico|Mar Baltico|Baltic|sea
North Sea|Mar do Norte|Mare del Nord||sea
Black Sea|Mar Negro|Mar Nero||sea
Red Sea|Mar Vermelho|Mar Rosso||sea
Caspian Sea|Mar Cáspio|Mar Caspio|Caspian|sea
Dead Sea|Mar Morto|Mar Morto||sea
Adriatic Sea|Mar Adriático|Mar Adriatico|Adriatic;Adriático;Adriatico|sea
Aegean Sea|Mar Egeu|Mar Egeo|Aegean;Egeu;Egeo|sea
Tyrrhenian Sea|Mar Tirreno|Mar Tirreno|Tyrrhenian;Tirreno|sea
Ionian Sea|Mar Jónico|Mar Ionio|Ionian;Ionio|sea
Arabian Sea|Mar Arábico|Mar Arabico||sea
South China Sea|Mar da China Meridional|Mar Cinese Meridionale||sea
Sea of Japan|Mar do Japão|Mar del Giappone||sea
Bering Sea|Mar de Bering|Mare di Bering|Bering|sea
Coral Sea|Mar de Coral|Mar dei Coralli||sea
Tasman Sea|Mar da Tasmânia|Mar di Tasman|Tasman|sea
Barents Sea|Mar de Barents|Mare di Barents|Barents|sea
Norwegian Sea|Mar da Noruega|Mare di Norvegia||sea
Ligurian Sea|Mar da Ligúria|Mar Ligure|Ligurian|sea
Irish Sea|Mar da Irlanda|Mare d'Irlanda||sea
Sargasso Sea|Mar dos Sargaços|Mar dei Sargassi|Sargasso|sea
Yellow Sea|Mar Amarelo|Mar Giallo||sea
Amazon|Amazonas|Rio delle Amazzoni|Rio Amazonas;Amazzoni|river
Nile|Nilo|Nilo||river
Mississippi|Mississípi|Mississippi||river
Yangtze|Yangtzé|Fiume Azzurro|Yangtze;Chang Jiang|river
Danube|Danúbio|Danubio||river;europe
Rhine|Reno|Reno||river;europe
Thames|Tamisa|Tamigi||river;europe
Seine|Sena|Senna||river;europe
Tagus|Tejo|Tago|Tajo|river;europe
Douro|Douro|Duero|Duero|river;europe
Po|Pó|Po||river;europe
Tiber|Tibre|Tevere||river;europe
Volga|Volga|Volga||river;europe
Ganges|Ganges|Gange||river
Mekong|Mekong|Mekong||river
Congo|Congo|Congo||river
Niger|Níger|Niger||river
Zambezi|Zambeze|Zambesi||river
Euphrates|Eufrates|Eufrate||river
Tigris|Tigre|Tigri||river
Indus|Indo|Indo||river
Colorado|Colorado|Colorado||river
Rio Grande|Rio Grande|Rio Grande||river
Hudson|Hudson|Hudson||river
Missouri|Missouri|Missouri||river
Elbe|Elba|Elba||river;europe
Loire|Loire|Loira||river;europe
Rhône|Ródano|Rodano|Rhone|river;europe
Ebro|Ebro|Ebro||river;europe
Guadalquivir|Guadalquivir|Guadalquivir||river;europe
Oder|Oder|Oder||river;europe
Vistula|Vístula|Vistola||river;europe
Dnieper|Dniepre|Dnepr|Dnipro|river;europe
Mondego|Mondego|Mondego||river;europe
Arno|Arno|Arno||river;europe
Adige|Ádige|Adige||river;europe
Guadiana|Guadiana|Guadiana||river;europe
Minho|Minho|Miño|Miño|river;europe
St. Lawrence|São Lourenço|San Lorenzo|Saint Lawrence|river
Paraná|Paraná|Paraná|Parana|river
Orinoco|Orinoco|Orinoco||river
Yukon|Yukon|Yukon||river
Jordan|Jordão|Giordano||river
Yellow River|Rio Amarelo|Fiume Giallo|Huang He|river
Limpopo|Limpopo|Limpopo||river
Titicaca|Titicaca|Titicaca|Lake Titicaca|lake
Lake Victoria|Lago Vitória|Lago Vittoria|Victoria|lake
Lake Superior|Lago Superior|Lago Superiore|Superior|lake
Lake Michigan|Lago Michigan|Lago Michigan|Michigan|lake
Lake Huron|Lago Huron|Lago Huron|Huron|lake
Lake Erie|Lago Erie|Lago Erie|Erie|lake
Lake Ontario|Lago Ontário|Lago Ontario|Ontario|lake
Baikal|Baikal|Bajkal|Lake Baikal;Baical|lake
Lake Geneva|Lago Léman|Lago di Ginevra|Léman;Leman|lake
Lake Garda|Lago de Garda|Lago di Garda|Garda|lake
Lake Como|Lago de Como|Lago di Como|Como|lake
Lake Maggiore|Lago Maior|Lago Maggiore|Maggiore|lake
Loch Ness|Lago Ness|Loch Ness|Ness|lake
Lake Tanganyika|Lago Tanganica|Lago Tanganica|Tanganyika|lake
Lake Malawi|Lago Malawi|Lago Malawi||lake
Lake Chad|Lago Chade|Lago Ciad||lake
Lake Constance|Lago de Constança|Lago di Costanza|Bodensee;Constance|lake
Balaton|Balaton|Balaton|Lake Balaton|lake
Ladoga|Ladoga|Ladoga|Lake Ladoga|lake
Lake Tahoe|Lago Tahoe|Lago Tahoe|Tahoe|lake
Great Salt Lake|Grande Lago Salgado|Gran Lago Salato||lake
Trasimeno|Trasimeno|Trasimeno|Lake Trasimeno|lake
Lake Bled|Lago de Bled|Lago di Bled|Bled|lake
Alqueva|Alqueva|Alqueva||lake
Lake Lucerne|Lago dos Quatro Cantões|Lago dei Quattro Cantoni|Lucerne;Lucerna|lake
Lake Ohrid|Lago Ohrid|Lago di Ocrida|Ohrid|lake
""",
"mountains": """
Alps|Alpes|Alpi||range
Himalayas|Himalaias|Himalaya|Himalaya|range
Andes|Andes|Ande||range
Rocky Mountains|Montanhas Rochosas|Montagne Rocciose|Rockies;Rochosas|range
Pyrenees|Pirenéus|Pirenei|Pirineus|range
Apennines|Apeninos|Appennini||range
Carpathians|Cárpatos|Carpazi||range
Ural Mountains|Montes Urais|Urali|Urals;Urais|range
Atlas Mountains|Montes Atlas|Atlante|Atlas|range
Appalachians|Apalaches|Appalachi||range
Dolomites|Dolomitas|Dolomiti||range
Caucasus|Cáucaso|Caucaso||range
Balkan Mountains|Montes Balcãs|Balcani|Balkans|range
Sierra Nevada|Serra Nevada|Sierra Nevada||range
Serra da Estrela|Serra da Estrela|Serra da Estrela||range
Karakoram|Caracórum|Karakorum|Karakorum|range
Hindu Kush|Indocuche|Hindu Kush||range
Tatra Mountains|Montes Tatra|Monti Tatra|Tatra;Tatras|range
Jura|Jura|Giura||range
Vosges|Vosges|Vosgi||range
Altai|Altai|Altaj||range
Mount Everest|Monte Evereste|Monte Everest|Everest|peak
K2|K2|K2||peak
Kilimanjaro|Quilimanjaro|Kilimangiaro|Kilimanjaro|peak
Mont Blanc|Monte Branco|Monte Bianco||peak
Matterhorn|Monte Cervino|Cervino|Cervin|peak
Aconcagua|Aconcágua|Aconcagua||peak
Denali|Denali|Denali|McKinley|peak
Mount Fuji|Monte Fuji|Monte Fuji|Fuji;Fujiyama|peak
Elbrus|Elbrus|Elbrus||peak
Etna|Etna|Etna||peak
Vesuvius|Vesúvio|Vesuvio||peak
Mount Olympus|Monte Olimpo|Monte Olimpo|Olympus;Olimpo|peak
Kangchenjunga|Kanchenjunga|Kangchenjunga|Kanchenjunga|peak
Annapurna|Annapurna|Annapurna||peak
Mount Pico|Montanha do Pico|Monte Pico|Pico|peak
Teide|Teide|Teide||peak
Ben Nevis|Ben Nevis|Ben Nevis||peak
Zugspitze|Zugspitze|Zugspitze||peak
Eiger|Eiger|Eiger||peak
Stromboli|Stromboli|Stromboli||peak
Mount Ararat|Monte Ararat|Monte Ararat|Ararat|peak
Table Mountain|Montanha da Mesa|Table Mountain||peak
Monte Rosa|Monte Rosa|Monte Rosa||peak
Gran Sasso|Gran Sasso|Gran Sasso||peak
Sugarloaf Mountain|Pão de Açúcar|Pan di Zucchero|Sugarloaf|peak
Mount Kosciuszko|Monte Kosciuszko|Monte Kosciuszko|Kosciuszko|peak
Mount Cook|Monte Cook|Monte Cook|Aoraki|peak
Mount St. Helens|Monte Santa Helena|Monte Sant'Elena|St. Helens|peak
""",
"islands": """
Greenland|Gronelândia|Groenlandia|Groenlândia|
Madagascar|Madagáscar|Madagascar||
Borneo|Bornéu|Borneo||
Sumatra|Samatra|Sumatra|Sumatra|
Honshu|Honshu|Honshū||
Great Britain|Grã-Bretanha|Gran Bretagna|Britain|
Iceland|Islândia|Islanda||
Sicily|Sicília|Sicilia||med
Sardinia|Sardenha|Sardegna||med
Corsica|Córsega|Corsica||med
Crete|Creta|Creta||med
Cyprus|Chipre|Cipro||med
Mallorca|Maiorca|Maiorca|Majorca|med
Menorca|Menorca|Minorca|Minorca|med
Ibiza|Ibiza|Ibiza||med
Malta|Malta|Malta||med
Gozo|Gozo|Gozo||med
Capri|Capri|Capri||med
Elba|Elba|Elba||med
Rhodes|Rodes|Rodi||med
Santorini|Santorini|Santorini||med
Mykonos|Míconos|Mykonos||med
Corfu|Corfu|Corfù||med
Ischia|Ísquia|Ischia||med
Lampedusa|Lampedusa|Lampedusa||med
Lesbos|Lesbos|Lesbo||med
Madeira|Madeira|Madera||
São Miguel|São Miguel|São Miguel||
Terceira|Terceira|Terceira||
Porto Santo|Porto Santo|Porto Santo||
Tenerife|Tenerife|Tenerife||
Gran Canaria|Grã Canária|Gran Canaria||
Bali|Bali|Bali||
Java|Java|Giava||
Tasmania|Tasmânia|Tasmania||
Hawaii|Havai|Hawaii|Havaí|
Jamaica|Jamaica|Giamaica||
Cuba|Cuba|Cuba||
Puerto Rico|Porto Rico|Porto Rico||
Sri Lanka|Sri Lanka|Sri Lanka|Ceylon|
Zanzibar|Zanzibar|Zanzibar||
New Guinea|Nova Guiné|Nuova Guinea||
Ireland|Irlanda|Irlanda||
Tahiti|Taiti|Tahiti||
Easter Island|Ilha de Páscoa|Isola di Pasqua|Rapa Nui|
Bora Bora|Bora Bora|Bora Bora||
Isle of Man|Ilha de Man|Isola di Man||
Jersey|Jersey|Jersey||
Phuket|Phuket|Phuket||
Hokkaido|Hokkaido|Hokkaidō||
Okinawa|Okinawa|Okinawa||
Manhattan|Manhattan|Manhattan||
Gotland|Gotlândia|Gotland||
""",
"cars": """
Ferrari|Ferrari|Ferrari||italy
Lamborghini|Lamborghini|Lamborghini||italy
Maserati|Maserati|Maserati||italy
Fiat|Fiat|Fiat||italy
Alfa Romeo|Alfa Romeo|Alfa Romeo|Alfa|italy
Lancia|Lancia|Lancia||italy
Abarth|Abarth|Abarth||italy
Pagani|Pagani|Pagani||italy
Volkswagen|Volkswagen|Volkswagen|VW|germany
BMW|BMW|BMW||germany
Mercedes-Benz|Mercedes-Benz|Mercedes-Benz|Mercedes|germany
Audi|Audi|Audi||germany
Porsche|Porsche|Porsche||germany
Opel|Opel|Opel||germany
Maybach|Maybach|Maybach||germany
Smart|Smart|Smart||germany
Toyota|Toyota|Toyota||japan
Honda|Honda|Honda||japan
Nissan|Nissan|Nissan||japan
Mazda|Mazda|Mazda||japan
Subaru|Subaru|Subaru||japan
Mitsubishi|Mitsubishi|Mitsubishi||japan
Suzuki|Suzuki|Suzuki||japan
Lexus|Lexus|Lexus||japan
Daihatsu|Daihatsu|Daihatsu||japan
Infiniti|Infiniti|Infiniti||japan
Ford|Ford|Ford||
Chevrolet|Chevrolet|Chevrolet|Chevy|
Tesla|Tesla|Tesla||
Jeep|Jeep|Jeep||
Cadillac|Cadillac|Cadillac||
Dodge|Dodge|Dodge||
Chrysler|Chrysler|Chrysler||
Renault|Renault|Renault||
Peugeot|Peugeot|Peugeot||
Citroën|Citroën|Citroën|Citroen|
Dacia|Dacia|Dacia||
Volvo|Volvo|Volvo||
Saab|Saab|Saab||
Škoda|Škoda|Škoda|Skoda|
SEAT|SEAT|SEAT|Seat|
Cupra|Cupra|Cupra||
Hyundai|Hyundai|Hyundai||
Kia|Kia|Kia||
Jaguar|Jaguar|Jaguar||
Land Rover|Land Rover|Land Rover|Range Rover|
Mini|Mini|Mini||
Rolls-Royce|Rolls-Royce|Rolls-Royce|Rolls Royce|
Bentley|Bentley|Bentley||
Aston Martin|Aston Martin|Aston Martin||
McLaren|McLaren|McLaren||
Lotus|Lotus|Lotus||
Bugatti|Bugatti|Bugatti||
Alpine|Alpine|Alpine||
BYD|BYD|BYD||
Lada|Lada|Lada||
Polestar|Polestar|Polestar||
""",
"us_states": """
California|Califórnia|California||
New York|Nova Iorque|New York|Nova York|
Texas|Texas|Texas||
Florida|Flórida|Florida||
Illinois|Illinois|Illinois||
Pennsylvania|Pensilvânia|Pennsylvania|Pensilvania|
Ohio|Ohio|Ohio||
Georgia|Geórgia|Georgia||
North Carolina|Carolina do Norte|Carolina del Nord||
Michigan|Michigan|Michigan||
New Jersey|Nova Jérsia|New Jersey|Nova Jersey|
Virginia|Virgínia|Virginia||
Washington|Washington|Washington|Washington State|
Arizona|Arizona|Arizona||
Massachusetts|Massachusetts|Massachusetts||
Tennessee|Tennessee|Tennessee||
Indiana|Indiana|Indiana||
Missouri|Missouri|Missouri||
Maryland|Maryland|Maryland||
Wisconsin|Wisconsin|Wisconsin||
Colorado|Colorado|Colorado||
Minnesota|Minnesota|Minnesota||
South Carolina|Carolina do Sul|Carolina del Sud||
Alabama|Alabama|Alabama||
Louisiana|Luisiana|Louisiana|Louisiana|
Kentucky|Kentucky|Kentucky||
Oregon|Oregon|Oregon||
Oklahoma|Oklahoma|Oklahoma||
Connecticut|Connecticut|Connecticut||
Utah|Utah|Utah||
Iowa|Iowa|Iowa||
Nevada|Nevada|Nevada||
Arkansas|Arkansas|Arkansas||
Mississippi|Mississípi|Mississippi||
Kansas|Kansas|Kansas||
New Mexico|Novo México|Nuovo Messico||
Nebraska|Nebraska|Nebraska||
Idaho|Idaho|Idaho||
West Virginia|Virgínia Ocidental|Virginia Occidentale||
Hawaii|Havai|Hawaii|Havaí|
New Hampshire|Nova Hampshire|New Hampshire||
Maine|Maine|Maine||
Montana|Montana|Montana||
Rhode Island|Rhode Island|Rhode Island||
Delaware|Delaware|Delaware||
South Dakota|Dakota do Sul|Dakota del Sud||
North Dakota|Dakota do Norte|Dakota del Nord||
Alaska|Alasca|Alaska||
Vermont|Vermont|Vermont||
Wyoming|Wyoming|Wyoming||
""",
"it_regions": """
Lombardy|Lombardia|Lombardia||
Lazio|Lácio|Lazio||
Campania|Campânia|Campania||
Sicily|Sicília|Sicilia||
Veneto|Véneto|Veneto||
Emilia-Romagna|Emília-Romanha|Emilia-Romagna||
Piedmont|Piemonte|Piemonte||
Apulia|Apúlia|Puglia|Puglia|
Tuscany|Toscana|Toscana||
Calabria|Calábria|Calabria||
Sardinia|Sardenha|Sardegna||
Liguria|Ligúria|Liguria||
Marche|Marcas|Marche|Marches|
Abruzzo|Abruzos|Abruzzo||
Friuli-Venezia Giulia|Friul-Veneza Júlia|Friuli-Venezia Giulia|Friuli|
Trentino-Alto Adige|Trentino-Alto Ádige|Trentino-Alto Adige|Trentino;Alto Adige;South Tyrol|
Umbria|Úmbria|Umbria||
Basilicata|Basilicata|Basilicata||
Molise|Molise|Molise||
Aosta Valley|Vale de Aosta|Valle d'Aosta||
""",
"pt_districts": """
Lisbon|Lisboa|Lisbona||
Porto|Porto|Porto|Oporto|
Braga|Braga|Braga||
Setúbal|Setúbal|Setúbal|Setubal|
Aveiro|Aveiro|Aveiro||
Leiria|Leiria|Leiria||
Coimbra|Coimbra|Coimbra||
Faro|Faro|Faro|Algarve|
Viseu|Viseu|Viseu||
Santarém|Santarém|Santarém|Santarem|
Viana do Castelo|Viana do Castelo|Viana do Castelo||
Vila Real|Vila Real|Vila Real||
Castelo Branco|Castelo Branco|Castelo Branco||
Évora|Évora|Évora|Evora|
Guarda|Guarda|Guarda||
Beja|Beja|Beja||
Bragança|Bragança|Bragança|Braganca|
Portalegre|Portalegre|Portalegre||
Madeira|Madeira|Madera||
Azores|Açores|Azzorre||
""",
"es_regions": """
Andalusia|Andaluzia|Andalusia|Andalucía|
Catalonia|Catalunha|Catalogna|Cataluña;Catalunya|
Community of Madrid|Comunidade de Madrid|Comunità di Madrid|Madrid|
Valencian Community|Comunidade Valenciana|Comunità Valenciana|Valencia|
Galicia|Galiza|Galizia|Galicia|
Castile and León|Castela e Leão|Castiglia e León||
Basque Country|País Basco|Paesi Baschi|Euskadi|
Canary Islands|Canárias|Canarie|Ilhas Canárias|
Castilla-La Mancha|Castela-La Mancha|Castiglia-La Mancia|La Mancha|
Murcia|Múrcia|Murcia||
Aragon|Aragão|Aragona|Aragón|
Extremadura|Estremadura|Estremadura|Extremadura|
Balearic Islands|Baleares|Baleari|Ilhas Baleares|
Asturias|Astúrias|Asturie||
Navarre|Navarra|Navarra||
Cantabria|Cantábria|Cantabria||
La Rioja|La Rioja|La Rioja|Rioja|
""",
"br_states": """
São Paulo|São Paulo|San Paolo||
Rio de Janeiro|Rio de Janeiro|Rio de Janeiro||
Minas Gerais|Minas Gerais|Minas Gerais||
Bahia|Bahia|Bahia||
Paraná|Paraná|Paraná|Parana|
Rio Grande do Sul|Rio Grande do Sul|Rio Grande do Sul||
Pernambuco|Pernambuco|Pernambuco||
Ceará|Ceará|Ceará|Ceara|
Pará|Pará|Pará|Para|
Santa Catarina|Santa Catarina|Santa Catarina||
Goiás|Goiás|Goiás|Goias|
Maranhão|Maranhão|Maranhão|Maranhao|
Amazonas|Amazonas|Amazonas||
Espírito Santo|Espírito Santo|Espírito Santo||
Paraíba|Paraíba|Paraíba||
Mato Grosso|Mato Grosso|Mato Grosso||
Rio Grande do Norte|Rio Grande do Norte|Rio Grande do Norte||
Alagoas|Alagoas|Alagoas||
Piauí|Piauí|Piauí|Piaui|
Distrito Federal|Distrito Federal|Distretto Federale|Brasília|
Mato Grosso do Sul|Mato Grosso do Sul|Mato Grosso do Sul||
Sergipe|Sergipe|Sergipe||
Rondônia|Rondônia|Rondônia|Rondonia|
Tocantins|Tocantins|Tocantins||
Acre|Acre|Acre||
Amapá|Amapá|Amapá|Amapa|
Roraima|Roraima|Roraima||
""",
"de_states": """
Bavaria|Baviera|Baviera|Bayern|
Berlin|Berlim|Berlino||
Hamburg|Hamburgo|Amburgo||
Hesse|Hesse|Assia|Hessen|
Saxony|Saxónia|Sassonia|Sachsen|
Baden-Württemberg|Baden-Württemberg|Baden-Württemberg|Baden-Wurttemberg|
North Rhine-Westphalia|Renânia do Norte-Vestfália|Renania Settentrionale-Vestfalia|Nordrhein-Westfalen|
Lower Saxony|Baixa Saxónia|Bassa Sassonia|Niedersachsen|
Rhineland-Palatinate|Renânia-Palatinado|Renania-Palatinato|Rheinland-Pfalz|
Brandenburg|Brandemburgo|Brandeburgo||
Thuringia|Turíngia|Turingia|Thüringen|
Saxony-Anhalt|Saxónia-Anhalt|Sassonia-Anhalt|Sachsen-Anhalt|
Mecklenburg-Vorpommern|Meclemburgo-Pomerânia Ocidental|Meclemburgo-Pomerania Anteriore|Mecklenburg|
Schleswig-Holstein|Schleswig-Holstein|Schleswig-Holstein||
Bremen|Bremen|Brema||
Saarland|Sarre|Saarland||
""",
"ca_provinces": """
Ontario|Ontário|Ontario||
Quebec|Quebeque|Québec|Québec;Quebec|
British Columbia|Colúmbia Britânica|Columbia Britannica||
Alberta|Alberta|Alberta||
Manitoba|Manitoba|Manitoba||
Saskatchewan|Saskatchewan|Saskatchewan||
Nova Scotia|Nova Escócia|Nuova Scozia||
New Brunswick|Nova Brunswick|Nuovo Brunswick||
Newfoundland and Labrador|Terra Nova e Labrador|Terranova e Labrador|Newfoundland;Labrador|
Prince Edward Island|Ilha do Príncipe Eduardo|Isola del Principe Edoardo||
Yukon|Yukon|Yukon||
Northwest Territories|Territórios do Noroeste|Territori del Nord-Ovest||
Nunavut|Nunavut|Nunavut||
""",
"body": """
Heart|Coração|Cuore||organ
Brain|Cérebro|Cervello||organ
Lung|Pulmão|Polmone|Lungs;Pulmões;Polmoni|organ
Liver|Fígado|Fegato||organ
Kidney|Rim|Rene|Kidneys;Rins;Reni|organ
Stomach|Estômago|Stomaco||organ
Intestine|Intestino|Intestino|Bowel;Intestines|organ
Pancreas|Pâncreas|Pancreas||organ
Spleen|Baço|Milza||organ
Gallbladder|Vesícula biliar|Cistifellea|Vesicola biliare|organ
Bladder|Bexiga|Vescica||organ
Skin|Pele|Pelle||organ
Thyroid|Tiroide|Tiroide|Tireoide|organ
Appendix|Apêndice|Appendice||organ
Oesophagus|Esófago|Esofago|Esophagus;Esôfago|organ
Uterus|Útero|Utero|Womb|organ
Larynx|Laringe|Laringe||organ
Tongue|Língua|Lingua||organ
Ovary|Ovário|Ovaia|Ovaries;Ovários;Ovaie|organ
Testicle|Testículo|Testicolo|Testicles;Testículos;Testicoli|organ
Prostate|Próstata|Prostata||organ
Eye|Olho|Occhio||organ
Skull|Crânio|Cranio||bone
Femur|Fémur|Femore|Fêmur|bone
Tibia|Tíbia|Tibia||bone
Fibula|Perónio|Perone|Fíbula|bone
Humerus|Úmero|Omero||bone
Radius|Rádio|Radio||bone
Ulna|Cúbito|Ulna|Ulna|bone
Clavicle|Clavícula|Clavicola|Collarbone|bone
Scapula|Omoplata|Scapola|Shoulder blade|bone
Sternum|Esterno|Sterno|Breastbone|bone
Rib|Costela|Costola|Ribs|bone
Pelvis|Bacia|Bacino|Pélvis;Hip bone|bone
Patella|Rótula|Rotula|Kneecap|bone
Vertebra|Vértebra|Vertebra|Spine;Vertebrae|bone
Mandible|Mandíbula|Mandibola|Jaw;Jawbone|bone
Coccyx|Cóccix|Coccige|Tailbone|bone
Sacrum|Sacro|Osso sacro|Sacro|bone
Stapes|Estribo|Staffa|Stirrup|bone
Hyoid|Hioide|Ioide||bone
Phalanx|Falange|Falange|Phalanges|bone
""",
"moons": """
Moon|Lua|Luna|The Moon|
Io|Io|Io||
Europa|Europa|Europa||
Ganymede|Ganimedes|Ganimede||
Callisto|Calisto|Callisto||
Titan|Titã|Titano||
Enceladus|Encélado|Encelado||
Mimas|Mimas|Mimas||
Rhea|Reia|Rea||
Iapetus|Jápeto|Giapeto||
Dione|Dione|Dione||
Tethys|Tétis|Teti||
Triton|Tritão|Tritone||
Phobos|Fobos|Fobos||
Deimos|Deimos|Deimos||
Charon|Caronte|Caronte||
Miranda|Miranda|Miranda||
Titania|Titânia|Titania||
Oberon|Oberon|Oberon||
Ariel|Ariel|Ariel||
Umbriel|Umbriel|Umbriel||
Hyperion|Hipérion|Iperione||
Phoebe|Febe|Febe||
Amalthea|Amalteia|Amaltea||
""",
"dwarf_planets": """
Pluto|Plutão|Plutone||
Ceres|Ceres|Cerere||
Eris|Éris|Eris||
Haumea|Haumea|Haumea||
Makemake|Makemake|Makemake||
""",
"wonders": """
Great Pyramid of Giza|Grande Pirâmide de Gizé|Grande Piramide di Giza|Pyramids;Pyramid of Giza;Pirâmides;Piramidi|ancient
Hanging Gardens of Babylon|Jardins Suspensos da Babilónia|Giardini pensili di Babilonia|Hanging Gardens;Jardins Suspensos|ancient
Temple of Artemis|Templo de Ártemis|Tempio di Artemide||ancient
Statue of Zeus|Estátua de Zeus|Statua di Zeus|Statue of Zeus at Olympia|ancient
Mausoleum at Halicarnassus|Mausoléu de Halicarnasso|Mausoleo di Alicarnasso|Mausoleum|ancient
Colossus of Rhodes|Colosso de Rodes|Colosso di Rodi|Colossus|ancient
Lighthouse of Alexandria|Farol de Alexandria|Faro di Alessandria|Pharos|ancient
Great Wall of China|Grande Muralha da China|Grande Muraglia cinese|Great Wall;Muralha da China;Muraglia cinese|new7
Petra|Petra|Petra||new7
Christ the Redeemer|Cristo Redentor|Cristo Redentore|Cristo Rei|new7
Machu Picchu|Machu Picchu|Machu Picchu||new7
Chichen Itza|Chichén Itzá|Chichén Itzá|Chichen Itza|new7
Colosseum|Coliseu|Colosseo|Coliseum|new7
Taj Mahal|Taj Mahal|Taj Mahal||new7
""",
}

# (slug, list, tag or None, EN, PT, IT)
PROMPTS = [
("animal-any", "animals", None, "Name an animal", "Diz um animal", "Indica un animale"),
("animal-mammal", "animals", "mammal", "Name a mammal", "Diz um mamífero", "Indica un mammifero"),
("animal-bird", "animals", "bird", "Name a bird", "Diz uma ave", "Indica un uccello"),
("animal-sea", "animals", "sea", "Name a sea creature", "Diz um animal marinho", "Indica un animale marino"),
("animal-insect", "animals", "insect", "Name an insect", "Diz um inseto", "Indica un insetto"),
("animal-forest", "animals", "forest", "Name an animal you might meet in a European forest", "Diz um animal que podes encontrar numa floresta europeia", "Indica un animale che potresti incontrare in un bosco europeo"),
("animal-farm", "animals", "farm", "Name a farm animal", "Diz um animal de quinta", "Indica un animale da fattoria"),
("animal-cat", "animals", "cat", "Name a member of the cat family", "Diz um felino", "Indica un felino"),
("animal-savanna", "animals", "savanna", "Name an animal of the African savanna", "Diz um animal da savana africana", "Indica un animale della savana africana"),
("animal-reptile", "animals", "reptile", "Name a reptile or amphibian", "Diz um réptil ou anfíbio", "Indica un rettile o un anfibio"),
("fruit-any", "fruits", None, "Name a fruit", "Diz uma fruta", "Indica un frutto"),
("fruit-citrus", "fruits", "citrus", "Name a citrus fruit", "Diz um citrino", "Indica un agrume"),
("fruit-berry", "fruits", "berry", "Name a berry", "Diz um fruto vermelho ou baga", "Indica un frutto di bosco"),
("fruit-tropical", "fruits", "tropical", "Name a tropical fruit", "Diz uma fruta tropical", "Indica un frutto tropicale"),
("vegetable", "vegetables", None, "Name a vegetable", "Diz um legume ou vegetal", "Indica un ortaggio"),
("spice", "spices", None, "Name a herb or spice", "Diz uma erva aromática ou especiaria", "Indica un'erba aromatica o una spezia"),
("pasta", "pasta", None, "Name a type of pasta", "Diz um tipo de massa", "Indica un formato di pasta"),
("cheese", "cheeses", None, "Name a cheese", "Diz um queijo", "Indica un formaggio"),
("colour", "colours", None, "Name a colour", "Diz uma cor", "Indica un colore"),
("instrument-any", "instruments", None, "Name a musical instrument", "Diz um instrumento musical", "Indica uno strumento musicale"),
("instrument-string", "instruments", "string", "Name a string instrument", "Diz um instrumento de cordas", "Indica uno strumento a corda"),
("instrument-wind", "instruments", "wind", "Name a wind instrument", "Diz um instrumento de sopro", "Indica uno strumento a fiato"),
("instrument-percussion", "instruments", "percussion", "Name a percussion instrument", "Diz um instrumento de percussão", "Indica uno strumento a percussione"),
("sport-any", "sports", None, "Name a sport", "Diz um desporto", "Indica uno sport"),
("sport-ball", "sports", "ball", "Name a sport played with a ball", "Diz um desporto jogado com bola", "Indica uno sport che si gioca con una palla"),
("sport-winter", "sports", "winter", "Name a winter sport", "Diz um desporto de inverno", "Indica uno sport invernale"),
("sport-water", "sports", "water", "Name a water sport", "Diz um desporto aquático", "Indica uno sport acquatico"),
("sport-martial", "sports", "martial", "Name a martial art or combat sport", "Diz uma arte marcial ou desporto de combate", "Indica un'arte marziale o uno sport da combattimento"),
("tree", "trees", None, "Name a tree", "Diz uma árvore", "Indica un albero"),
("flower", "flowers", None, "Name a flower", "Diz uma flor", "Indica un fiore"),
("dinosaur", "dinosaurs", None, "Name a dinosaur", "Diz um dinossauro", "Indica un dinosauro"),
("composer", "composers", None, "Name a classical composer", "Diz um compositor de música clássica", "Indica un compositore di musica classica"),
("painter", "painters", None, "Name a famous painter", "Diz um pintor famoso", "Indica un pittore famoso"),
("god-any", "gods", None, "Name a god from mythology", "Diz um deus da mitologia", "Indica una divinità della mitologia"),
("god-greek", "gods", "greek", "Name a Greek god or goddess", "Diz um deus ou deusa grega", "Indica un dio o una dea greca"),
("god-roman", "gods", "roman", "Name a Roman god or goddess", "Diz um deus ou deusa romana", "Indica un dio o una dea romana"),
("god-norse", "gods", "norse", "Name a Norse god", "Diz um deus nórdico", "Indica una divinità norrena"),
("god-egypt", "gods", "egypt", "Name an Egyptian god", "Diz um deus egípcio", "Indica una divinità egizia"),
("gem", "gems", None, "Name a gemstone", "Diz uma pedra preciosa", "Indica una pietra preziosa"),
("ocean", "water", "ocean", "Name an ocean", "Diz um oceano", "Indica un oceano"),
("sea", "water", "sea", "Name a sea", "Diz um mar", "Indica un mare"),
("river-any", "water", "river", "Name a river", "Diz um rio", "Indica un fiume"),
("river-europe", "water", "europe", "Name a river in Europe", "Diz um rio da Europa", "Indica un fiume europeo"),
("lake", "water", "lake", "Name a lake", "Diz um lago", "Indica un lago"),
("mountain-range", "mountains", "range", "Name a mountain range", "Diz uma cordilheira", "Indica una catena montuosa"),
("mountain-peak", "mountains", "peak", "Name a famous mountain or volcano", "Diz uma montanha ou vulcão famoso", "Indica una montagna o un vulcano famoso"),
("island-any", "islands", None, "Name an island", "Diz uma ilha", "Indica un'isola"),
("island-med", "islands", "med", "Name a Mediterranean island", "Diz uma ilha do Mediterrâneo", "Indica un'isola del Mediterraneo"),
("car-any", "cars", None, "Name a car brand", "Diz uma marca de automóveis", "Indica una marca di automobili"),
("car-italy", "cars", "italy", "Name an Italian car brand", "Diz uma marca de automóveis italiana", "Indica una marca di automobili italiana"),
("car-germany", "cars", "germany", "Name a German car brand", "Diz uma marca de automóveis alemã", "Indica una marca di automobili tedesca"),
("car-japan", "cars", "japan", "Name a Japanese car brand", "Diz uma marca de automóveis japonesa", "Indica una marca di automobili giapponese"),
("us-state", "us_states", None, "Name a US state", "Diz um estado dos EUA", "Indica uno stato degli USA"),
("it-region", "it_regions", None, "Name an Italian region", "Diz uma região italiana", "Indica una regione italiana"),
("pt-district", "pt_districts", None, "Name a Portuguese district or autonomous region", "Diz um distrito ou região autónoma de Portugal", "Indica un distretto o una regione autonoma del Portogallo"),
("es-region", "es_regions", None, "Name a Spanish autonomous community", "Diz uma comunidade autónoma de Espanha", "Indica una comunità autonoma spagnola"),
("br-state", "br_states", None, "Name a Brazilian state", "Diz um estado do Brasil", "Indica uno stato del Brasile"),
("de-state", "de_states", None, "Name a German state", "Diz um estado federado da Alemanha", "Indica uno stato federato della Germania"),
("ca-province", "ca_provinces", None, "Name a Canadian province or territory", "Diz uma província ou território do Canadá", "Indica una provincia o un territorio del Canada"),
("body-organ", "body", "organ", "Name an organ of the human body", "Diz um órgão do corpo humano", "Indica un organo del corpo umano"),
("body-bone", "body", "bone", "Name a bone in the human body", "Diz um osso do corpo humano", "Indica un osso del corpo umano"),
("moon", "moons", None, "Name a moon in the Solar System", "Diz uma lua do Sistema Solar", "Indica una luna del Sistema Solare"),
("dwarf-planet", "dwarf_planets", None, "Name a dwarf planet", "Diz um planeta anão", "Indica un pianeta nano"),
("wonder-ancient", "wonders", "ancient", "Name one of the Seven Wonders of the Ancient World", "Diz uma das Sete Maravilhas do Mundo Antigo", "Indica una delle sette meraviglie del mondo antico"),
("wonder-new", "wonders", "new7", "Name one of the New Seven Wonders of the World", "Diz uma das Novas Sete Maravilhas do Mundo", "Indica una delle nuove sette meraviglie del mondo"),
]
