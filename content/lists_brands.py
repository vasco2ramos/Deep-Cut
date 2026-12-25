"""Fashion, brand and pop lists.

BRANDS: one name for all languages, "Name;alt;alt #tag,tag".
WORDS: translated, same format as lists_data.py, "English|Português|Italiano|alts|tags".
Brand tags describe where the brand was founded or what it is known for.
"""

BRANDS = {
"fashion_brands": """
Gucci #luxury,italian
Prada #luxury,italian
Versace;Gianni Versace #luxury,italian
Armani;Giorgio Armani;Emporio Armani;Armani Exchange #luxury,italian
Dolce & Gabbana;Dolce e Gabbana;Dolce and Gabbana;D&G;Dolce Gabbana #luxury,italian
Valentino #luxury,italian
Fendi #luxury,italian
Moschino #luxury,italian
Bottega Veneta;Bottega #luxury,italian
Salvatore Ferragamo;Ferragamo #luxury,italian
Miu Miu #luxury,italian
Max Mara;MaxMara #luxury,italian
Missoni #luxury,italian
Roberto Cavalli;Cavalli;Just Cavalli #luxury,italian
Etro #luxury,italian
Marni #luxury,italian
Tod's;Tods #luxury,italian
Loro Piana #luxury,italian
Brunello Cucinelli;Cucinelli #luxury,italian
Ermenegildo Zegna;Zegna #luxury,italian
Golden Goose #luxury,italian
Trussardi #luxury,italian
Pucci;Emilio Pucci #luxury,italian
Stone Island #italian
C.P. Company;CP Company #italian
Diesel #italian
Replay #italian
Benetton;United Colors of Benetton #italian,chain
Furla #italian
Geox #italian
Intimissimi #italian,chain
Calzedonia #italian,chain
Tezenis #italian,chain
OVS #italian,chain
Pinko #italian
Liu Jo;Liu-Jo #italian
Patrizia Pepe #italian
Twinset;Twin-Set #italian
Superga #italian
Napapijri #italian
Colmar #italian
Moncler #luxury,italian,french
Kappa #sport,italian
Fila #sport,italian
Diadora #sport,italian
Ellesse #sport,italian
Lotto #sport,italian
Macron #sport,italian
Chanel;Coco Chanel #luxury,french
Dior;Christian Dior #luxury,french
Louis Vuitton;Vuitton;LV #luxury,french
Hermès;Hermes #luxury,french
Yves Saint Laurent;YSL;Saint Laurent #luxury,french
Givenchy #luxury,french
Balmain #luxury,french
Lanvin #luxury,french
Celine;Céline #luxury,french
Chloé;Chloe #luxury,french
Kenzo #luxury,french
Jean Paul Gaultier;Gaultier #luxury,french
Christian Louboutin;Louboutin #luxury,french
Isabel Marant #luxury,french
Jacquemus #luxury,french
Maison Margiela;Margiela;MM6 #luxury,french
Goyard #luxury,french
Longchamp #french
Ami Paris;Ami #french
Sandro #french
Maje #french
Lacoste #french,sport
Le Coq Sportif #sport,french
Salomon #sport,french
Decathlon;Quechua;Domyos;Kipsta #sport,french,chain
Kiabi #french,chain
Etam #french,chain
Jennyfer #french,chain
Naf Naf #french,chain
Veja #french
Balenciaga #luxury,french,spanish
Loewe #luxury,spanish
Paco Rabanne;Rabanne #luxury,french,spanish
Zara #chain,spanish
Mango #chain,spanish
Bershka #chain,spanish
Pull & Bear;Pull and Bear #chain,spanish
Stradivarius #chain,spanish
Massimo Dutti #chain,spanish
Oysho #chain,spanish
Lefties #chain,spanish
Desigual #chain,spanish
Cortefiel #chain,spanish
Springfield #chain,spanish
Women'secret;Women Secret #chain,spanish
Scalpers #spanish,chain
Bimba y Lola #spanish,chain
Camper #spanish
Joma #sport,spanish
Burberry #luxury,british
Alexander McQueen;McQueen #luxury,british
Vivienne Westwood;Westwood #luxury,british
Stella McCartney #luxury,british
Paul Smith #luxury,british
Jimmy Choo #luxury,british
Barbour #british
Fred Perry #british
Dr. Martens;Doc Martens;Dr Martens #british
Clarks #british
Ted Baker #british
Superdry #british,chain
Topshop #british,chain
Next #british,chain
Marks & Spencer;Marks and Spencer;M&S #british,chain
Primark;Penneys #chain
ASOS #british,chain
Boohoo #british,chain
Gymshark #sport,british
Umbro #sport,british
Reebok #sport,british,american
Speedo #sport
Nike #sport,american
Jordan;Air Jordan #sport,american
Converse;All Star #sport,american
Vans #american,sport
New Balance #sport,american
Under Armour #sport,american
Champion #sport,american
Skechers #sport,american
Columbia #sport,american
The North Face;North Face #sport,american
Patagonia #sport,american
Timberland #american
Everlast #sport,american
Lululemon #sport
Arc'teryx;Arcteryx #sport
Adidas #sport,german
Puma #sport,german
Jack Wolfskin #sport,german
Asics #sport
Mizuno #sport
Yonex #sport
On;On Running #sport
Hoka;Hoka One One #sport
Helly Hansen #sport
Fjällräven;Fjallraven #sport
Quiksilver;Quicksilver #sport,american
Billabong #sport
Rip Curl #sport
O'Neill #sport,american
Oakley #sport,american
Hummel #sport
Saucony #sport,american
Brooks #sport,american
Ralph Lauren;Polo Ralph Lauren;Polo #luxury,american
Calvin Klein;CK #luxury,american
Tommy Hilfiger;Hilfiger #american
Michael Kors #luxury,american
Marc Jacobs #luxury,american
Coach #luxury,american
Kate Spade #luxury,american
Tory Burch #luxury,american
Tom Ford #luxury,american
Off-White #luxury
DKNY;Donna Karan #luxury,american
Oscar de la Renta #luxury,american
Carolina Herrera #luxury,american
Guess #american
Levi's;Levis;Levi Strauss #american
Wrangler #american
Lee #american
Gap;GAP #american,chain
Old Navy #american,chain
Banana Republic #american,chain
Abercrombie & Fitch;Abercrombie #american,chain
Hollister #american,chain
American Eagle #american,chain
Forever 21 #american,chain
Urban Outfitters #american,chain
Victoria's Secret #american,chain
Supreme #american
Stüssy;Stussy #american
Carhartt #american
Dickies #american
Ugg;UGG #american
Crocs #american
Hugo Boss;Boss;Hugo #luxury,german
Jil Sander #luxury,german
Birkenstock #german
Esprit #german,chain
C&A;C and A #chain
New Yorker #german,chain
Triumph #german
H&M;HM;H and M;Hennes & Mauritz #chain
COS #chain
Monki #chain
Weekday #chain
Arket #chain
Uniqlo #chain
Muji #chain
Shein #chain
Temu #chain
Issey Miyake #luxury
Comme des Garçons;Comme des Garcons;CDG #luxury
Yohji Yamamoto #luxury
Acne Studios;Acne #luxury
G-Star;G-Star Raw
Scotch & Soda;Scotch and Soda
Jack & Jones;Jack and Jones #chain
Only #chain
Vero Moda #chain
Pandora
Parfois #chain,portuguese
Salsa;Salsa Jeans #chain,portuguese
Sacoor;Sacoor Brothers #chain,portuguese
Lanidor #chain,portuguese
Mo #chain,portuguese
Tiffosi #chain,portuguese
""",
"watch_brands": """
Rolex #swiss
Omega #swiss
Patek Philippe;Patek #swiss
Audemars Piguet;AP #swiss
TAG Heuer;Tag Heuer #swiss
Breitling #swiss
Cartier
IWC;IWC Schaffhausen #swiss
Hublot #swiss
Longines #swiss
Tissot #swiss
Swatch #swiss
Tudor #swiss
Vacheron Constantin #swiss
Jaeger-LeCoultre #swiss
Zenith #swiss
Panerai
Richard Mille #swiss
Blancpain #swiss
Breguet #swiss
Chopard #swiss
Piaget #swiss
Hamilton #swiss
Rado #swiss
Oris #swiss
Mido #swiss
Certina #swiss
Baume & Mercier;Baume et Mercier #swiss
Bulgari;Bvlgari
Casio;G-Shock
Seiko;Grand Seiko
Citizen
Orient
Timex
Fossil
Garmin
Apple;Apple Watch
Samsung;Galaxy Watch
Daniel Wellington
Festina
Lotus
Michael Kors
Armani;Emporio Armani
Guess
Diesel
Bulova
Invicta
Nomos
A. Lange & Söhne;Lange
Montblanc
Huawei
Fitbit
Xiaomi
Lorus
Ice-Watch;Ice Watch
Sector
Hermès
Gucci
Tommy Hilfiger
Skagen
""",
"beauty_brands": """
L'Oréal;Loreal;L'Oreal Paris
Maybelline
MAC;MAC Cosmetics
Nivea
Dove
Garnier
Lancôme;Lancome
Estée Lauder;Estee Lauder
Clinique
Chanel
Dior
Sephora
Kiko;Kiko Milano
Rimmel
Revlon
Bourjois
Essence
Catrice
NYX
Max Factor
Yves Rocher
The Body Shop;Body Shop
Lush
Rituals
Kiehl's;Kiehls
Shiseido
Clarins
Guerlain
Givenchy
Yves Saint Laurent;YSL
Fenty Beauty;Fenty
Rare Beauty
Huda Beauty
Benefit
Urban Decay
Too Faced
Charlotte Tilbury
Nars
Bobbi Brown
Smashbox
La Roche-Posay
Vichy
Avène;Avene
Eucerin
Bioderma
CeraVe
Neutrogena
The Ordinary
Pantene
Head & Shoulders;Head and Shoulders
Schwarzkopf
Wella
Kérastase;Kerastase
Olay;Oil of Olay
Avon
Oriflame
Mary Kay
Aveda
Aesop
Drunk Elephant
Glossier
Collistar
Pupa
Deborah
Bottega Verde
L'Occitane;L'Occitane en Provence
Mustela
Weleda
Sisley
La Mer
Biotherm
Caudalie
Nuxe
Elizabeth Arden
Helena Rubinstein
Axe;Lynx
Rexona;Sure
Old Spice
Gillette
Palmolive
Colgate
Johnson's;Johnson & Johnson
Labello
Natura
O Boticário;Boticario
Claus Porto
Ach Brito
Babaria
Isdin
Sesderma
Real Techniques
E.l.f.;ELF
""",
"tech_brands": """
Apple;iPhone #phone,computer
Samsung #phone,computer
Google;Google Pixel;Pixel #phone,computer
Microsoft;Surface #computer
Sony;PlayStation;Sony Ericsson #phone,computer
Huawei #phone,computer
Xiaomi;Redmi;Poco #phone,computer
Nokia #phone
Motorola #phone
OnePlus;One Plus #phone
Oppo #phone
Realme #phone
Vivo #phone
Honor #phone,computer
LG #phone,computer
HTC #phone
BlackBerry #phone
Nothing;Nothing Phone #phone
Fairphone #phone
Ericsson #phone
Siemens #phone,computer
Alcatel #phone
ZTE #phone
Asus #phone,computer
Lenovo #phone,computer
Dell #computer
HP;Hewlett-Packard;Hewlett Packard #computer
Acer #computer,phone
Toshiba #computer
MSI #computer
IBM #computer
Razer #computer,phone
Alienware #computer
Fujitsu #computer
Commodore #computer
Panasonic #phone,computer
Compaq #computer
Gateway #computer
Packard Bell #computer
Gigabyte #computer
Framework #computer
Intel
AMD
Nvidia
Qualcomm
Meta
Amazon;Kindle;Fire #phone
Tesla
Philips #phone
Sharp #phone,computer
Hitachi
JBL
Bose
Beats
Sonos
Marshall
Sennheiser
Bang & Olufsen;B&O
Yamaha
Denon
Canon
Nikon
Fujifilm
Kodak
Leica
Olympus
GoPro
DJI
Logitech
Corsair
Kingston
SanDisk
Seagate
Western Digital
Epson
Brother
Xerox
Cisco
TP-Link
Netgear
Dyson
Garmin
Fitbit
Nintendo
Sega
Atari
Valve
TCL #phone
Hisense #phone
Tecno #phone
Infinix #phone
Palm #phone
Adobe
Oracle
SAP
OpenAI
Anthropic
Spotify
Netflix
Raspberry Pi #computer
""",
"soft_drinks": """
Coca-Cola;Coke;Coca Cola;Diet Coke;Coke Zero;Coca
Pepsi;Pepsi Max
Fanta
Sprite
7 Up;7Up;Seven Up
Schweppes
Dr Pepper;Dr. Pepper
Mountain Dew;Mtn Dew
Red Bull
Monster;Monster Energy
Rockstar
Burn
Powerade
Gatorade
Lipton;Lipton Ice Tea;Ice Tea
Nestea
Fuze Tea;Fuze
San Pellegrino;Sanpellegrino
Orangina
Canada Dry
Royal Crown;RC Cola
Mirinda
Sumol
Compal
Frisumo
Guaraná Antarctica;Guarana;Guaraná
Kas
Trina
La Casera
Aquarius
Bitter Kas
Crodino
Chinotto;Chinò
Sanbittèr;Sanbitter
Cedrata Tassoni;Cedrata
Estathé;Estathe
Lemonsoda;Lemon Soda
Oransoda
Irn-Bru;Irn Bru
Vimto
Lucozade
Ribena
Tango
Lilt
Fever-Tree;Fever Tree
Club-Mate;Club Mate
Almdudler
Rivella
Inca Kola
Jarritos
A&W;A&W Root Beer
Barq's
Sunkist
Crush
Snapple
Arizona;AriZona Iced Tea
Capri-Sun;Capri Sun
Tropicana
Minute Maid
Innocent
Oasis
Ramune
Pocari Sweat
Prime;Prime Hydration
Celsius
Fentimans
Bionade
Kombucha
Tab
Moxie
Kinley
Vitaminwater;Vitamin Water
Santal
Yoga
""",
"beers": """
Heineken
Corona
Budweiser;Bud;Bud Light
Guinness
Stella Artois;Stella
Peroni;Nastro Azzurro;Peroni Nastro Azzurro #italian
Moretti;Birra Moretti #italian
Ichnusa #italian
Menabrea #italian
Poretti;Angelo Poretti #italian
Dreher #italian
Messina;Birra Messina #italian
Forst #italian
Super Bock;Superbock #iberian
Sagres #iberian
Cristal #iberian
Coral #iberian
Estrella Damm;Estrella;Damm #iberian
Estrella Galicia #iberian
Mahou #iberian
San Miguel #iberian
Cruzcampo #iberian
Alhambra #iberian
Ambar #iberian
Moritz #iberian
Voll-Damm;Voll Damm #iberian
Carlsberg
Tuborg
Amstel
Beck's;Becks
Paulaner
Erdinger
Franziskaner
Krombacher
Warsteiner
Bitburger
Weihenstephaner
Augustiner
Hofbräu;Hofbrau
Löwenbräu;Lowenbrau
Spaten
Desperados
Kronenbourg;1664;Kronenbourg 1664
Leffe
Hoegaarden
Duvel
Chimay
Delirium Tremens;Delirium
Westmalle
Orval
Grimbergen
La Chouffe;Chouffe
Affligem
Jupiler
Kwak
Grolsch
Bavaria
Pilsner Urquell
Staropramen
Kozel
Budvar;Budweiser Budvar
Tyskie
Żywiec;Zywiec
Asahi
Kirin
Sapporo
Tsingtao
Singha
Chang
Tiger
Bintang
Kingfisher
Cobra
Foster's;Fosters
Victoria Bitter;VB
Modelo
Sol
Dos Equis
Tecate
Pacifico
Brahma
Skol
Antarctica
Quilmes
Red Stripe
Coors;Coors Light
Miller;Miller Lite
Samuel Adams
Blue Moon
Pabst Blue Ribbon;PBR;Pabst
Sierra Nevada
Lagunitas
Goose Island
BrewDog;Punk IPA
Newcastle Brown Ale;Newcastle
Murphy's
Kilkenny
Beavertown
Madrí;Madri
Efes
Mythos
Fix
Almaza
""",
"sweets_brands": """
Nutella
Kinder;Kinder Bueno;Kinder Surprise;Kinder Egg
Ferrero Rocher;Ferrero
Lindt;Lindor
Milka
Toblerone
KitKat;Kit Kat
Mars
Snickers
Twix
Bounty
M&M's;M&Ms;M and Ms
Maltesers
Smarties
Milky Way
Oreo
Cadbury;Dairy Milk
Hershey's;Hersheys;Hershey
Reese's;Reeses
Lion
Nestlé;Nestle
Galaxy
Ritter Sport
Côte d'Or;Cote d'Or
Godiva
Baci;Baci Perugina;Perugina
Venchi
Novi
Loacker
Pan di Stelle
Regina
Arcádia;Arcadia
Valor
Lacasa;Lacasitos
Suchard
Huesitos
Conguitos
Raffaello
Mon Chéri;Mon Cheri
Pocket Coffee
After Eight
Tic Tac
Mentos
Haribo
Chupa Chups
Skittles
Starburst
Sugus
Fini
Trident
Orbit
Wrigley's;Wrigley
Hubba Bubba
Halls
Ricola
Fisherman's Friend
Jelly Belly
Butterfinger
Crunch
Almond Joy
Tony's Chocolonely;Tony's
Neuhaus
Leonidas
Guylian
Ghirardelli
Green & Black's
Terry's Chocolate Orange;Terry's
Aero
Wispa
Crunchie
Quality Street
Celebrations
Werther's Original;Werther's
Daim
Freddo
Garoto
Lacta
Pocky
Hello Panda
Feastables
""",
"food_chains": """
McDonald's;McDonalds;McDo;Mc Donald
Burger King
KFC;Kentucky Fried Chicken
Subway
Starbucks
Pizza Hut
Domino's;Dominos;Domino's Pizza
Taco Bell
Five Guys
Wendy's;Wendys
Dunkin';Dunkin Donuts;Dunkin
Krispy Kreme
Popeyes
Chipotle
Papa John's;Papa Johns
Telepizza
TGI Fridays;Fridays
Hard Rock Cafe;Hard Rock Café
Foster's Hollywood
Goiko;Goiko Grill
100 Montaditos;Cien Montaditos
VIPS
Rodilla
Tim Hortons
Costa Coffee;Costa
Pret A Manger;Pret
Greggs
Nando's;Nandos
Wagamama
PizzaExpress;Pizza Express
Vapiano
Quick
Flunch
Paul
Autogrill
Spizzico
Old Wild West
Roadhouse;Roadhouse Grill
Rossopomodoro
La Piadineria
Alice Pizza
Grom
H3
Pans & Company;Pans;Pans and Company
Padaria Portuguesa;A Padaria Portuguesa
Vitaminas
Go Natural
Pasta Caffè
Shake Shack
In-N-Out;In N Out;In-N-Out Burger
Chick-fil-A;Chick fil A
Arby's;Arbys
Sonic
Dairy Queen
Jack in the Box
White Castle
Panda Express
Panera;Panera Bread
Little Caesars
Applebee's;Applebees
Olive Garden
Denny's;Dennys
IHOP
Cheesecake Factory;The Cheesecake Factory
Outback;Outback Steakhouse
Hooters
Baskin-Robbins;Baskin Robbins
Ben & Jerry's;Ben and Jerry's
Häagen-Dazs;Haagen Dazs
Auntie Anne's
Cinnabon
Jollibee
Yoshinoya
Nordsee
Hesburger
Max Burgers;Max
Leon
Itsu
Yo! Sushi;Yo Sushi
Bob's
Habib's
Udon
Ginos
La Tagliatella;Tagliatella
Lizarran
Bubba Gump
Wingstop
""",
"airlines": """
Ryanair #lowcost,europe
easyJet;Easy Jet #lowcost,europe
Vueling #lowcost,europe
Wizz Air;Wizzair #lowcost,europe
TAP;TAP Air Portugal;TAP Portugal #europe
Iberia;Iberia Express #europe
Air Europa #europe
Volotea #lowcost,europe
Lufthansa #europe
British Airways;BA #europe
Air France #europe
KLM #europe
ITA Airways;ITA #europe
Alitalia #europe
Swiss;Swiss Air;Swissair #europe
Austrian Airlines;Austrian #europe
Brussels Airlines #europe
SAS;Scandinavian Airlines #europe
Finnair #europe
Norwegian;Norwegian Air #lowcost,europe
Icelandair #europe
Aer Lingus #europe
Virgin Atlantic #europe
Jet2 #lowcost,europe
TUI;TUI Airways #europe
Eurowings;Germanwings #lowcost,europe
Condor #europe
Transavia #lowcost,europe
LOT;LOT Polish Airlines #europe
Czech Airlines;CSA #europe
airBaltic;Air Baltic #europe
Aegean;Aegean Airlines #europe
Olympic Air;Olympic Airlines #europe
Croatia Airlines #europe
Air Serbia #europe
TAROM #europe
Bulgaria Air #europe
Luxair #europe
Air Malta;KM Malta Airlines #europe
SATA;Azores Airlines;SATA Air Açores #europe
Binter;Binter Canarias #europe
Neos #europe
Air Dolomiti #europe
Turkish Airlines;Turkish
Pegasus;Pegasus Airlines #lowcost
Aeroflot #europe
Emirates
Qatar Airways;Qatar
Etihad;Etihad Airways
flydubai;Fly Dubai #lowcost
Air Arabia #lowcost
Saudia;Saudi Arabian Airlines
El Al
Royal Air Maroc
EgyptAir;Egypt Air
Ethiopian Airlines;Ethiopian
Kenya Airways
South African Airways
TAAG;TAAG Angola
American Airlines;American
Delta;Delta Air Lines
United;United Airlines
Southwest;Southwest Airlines #lowcost
JetBlue;Jet Blue #lowcost
Alaska Airlines
Spirit;Spirit Airlines #lowcost
Frontier #lowcost
Hawaiian Airlines
Pan Am
TWA
Air Canada
WestJet #lowcost
Air Transat
Aeroméxico;Aeromexico
Volaris #lowcost
Avianca
Copa;Copa Airlines
LATAM;LAN;TAM
Gol #lowcost
Azul
Aerolíneas Argentinas;Aerolineas Argentinas
Qantas
Jetstar #lowcost
Virgin Australia
Air New Zealand
Singapore Airlines
Scoot #lowcost
Cathay Pacific
Japan Airlines;JAL
ANA;All Nippon Airways
Korean Air
Asiana;Asiana Airlines
Thai Airways;Thai
AirAsia;Air Asia #lowcost
Malaysia Airlines
Garuda;Garuda Indonesia
Vietnam Airlines
Philippine Airlines
Air China
China Southern
China Eastern
Air India
IndiGo #lowcost
SriLankan Airlines;Sri Lankan
""",
"toy_brands": """
Lego
Playmobil
Barbie
Hot Wheels
Mattel
Hasbro
Fisher-Price;Fisher Price
Nerf
Play-Doh;Play Doh
Monopoly
Transformers
My Little Pony
Polly Pocket
Furby
Tamagotchi
Pokémon;Pokemon
Nintendo
Funko;Funko Pop
Bratz
Scalextric
Meccano
Matchbox
Majorette
Bburago
Chicco
Clementoni
Ravensburger
Trefl
Sylvanian Families
Schleich
Steiff
Jellycat
Beanie Babies;Ty
Build-A-Bear;Build a Bear
Duplo
Bandai
Beyblade
Bakugan
Crayola
VTech
LeapFrog
Little Tikes
Smoby
Imaginarium
Famosa;Nenuco
Science4you
Concentra
Giochi Preziosi
Cicciobello
Tomy
Tonka
Rubik's;Rubik's Cube;Rubik
Action Man
G.I. Joe;GI Joe
Power Rangers
Paw Patrol
Bluey
Melissa & Doug
Hape
Djeco
Brio
Micro Machines
K'Nex;Knex
L.O.L. Surprise;LOL Surprise
Cabbage Patch Kids
Care Bears
Uno
Labubu;Pop Mart
Squishmallows
Geomag
Magna-Tiles
Quercetti
""",
"motorbikes": """
Ducati #italian
Vespa;Piaggio #italian
Aprilia #italian
Moto Guzzi #italian
MV Agusta #italian
Benelli #italian
Bimota #italian
Gilera #italian
Cagiva #italian
Lambretta #italian
Italjet #italian
Honda #japanese
Yamaha #japanese
Kawasaki #japanese
Suzuki #japanese
Harley-Davidson;Harley;Harley Davidson
BMW
KTM
Triumph
Royal Enfield
Husqvarna
Indian
Norton
BSA
Bultaco
Montesa
Derbi
Gas Gas;GasGas
Ossa
Rieju
Peugeot
Sym
Kymco
Hero
Bajaj
TVS
CFMoto
Zero
Buell
Victory
Beta
Sherco
Fantic
Ural
Jawa
Zündapp;Zundapp
Casal
Famel
Vincent
Brough Superior
""",
"websites": """
Instagram;Insta;IG
Facebook;FB
TikTok;Tik Tok
WhatsApp
YouTube
X;Twitter
Snapchat;Snap
LinkedIn
Pinterest
Reddit
Telegram
Discord
Threads
BeReal
Twitch
WeChat
Messenger;Facebook Messenger
Signal
Bluesky
Mastodon
Tumblr
MySpace
Tinder
Bumble
Hinge
Grindr
Badoo
Quora
Vimeo
Weibo
QQ
Line
Viber
Skype
VK;VKontakte
Clubhouse
Flickr
hi5
Orkut
MSN;MSN Messenger
Google Plus;Google+
Vine
Periscope
Strava
Goodreads
Letterboxd
Untappd
Nextdoor
Douyin
Xiaohongshu;RedNote;Red Note
KakaoTalk;Kakao
Substack
Medium
Patreon
OnlyFans
Lemon8
Friendster
ICQ
Meetup
Tuenti
Ask.fm
Slack
""",
"football_clubs": """
Real Madrid #spain,champions
Barcelona;Barça;FC Barcelona;Barca #spain,champions
Atlético Madrid;Atletico Madrid;Atletico;Atlético de Madrid #spain
Sevilla;Siviglia;Sevilha #spain
Valencia #spain
Villarreal #spain
Real Betis;Betis #spain
Real Sociedad #spain
Athletic Bilbao;Athletic Club;Athletic #spain
Celta Vigo;Celta de Vigo;Celta #spain
Espanyol #spain
Getafe #spain
Osasuna #spain
Rayo Vallecano;Rayo #spain
Mallorca;Real Mallorca;Maiorca #spain
Girona #spain
Alavés;Alaves;Deportivo Alavés #spain
Las Palmas #spain
Leganés;Leganes #spain
Valladolid;Real Valladolid #spain
Deportivo La Coruña;Deportivo;Depor #spain
Málaga;Malaga #spain
Zaragoza;Real Zaragoza #spain
Levante #spain
Elche #spain
Real Oviedo;Oviedo #spain
Granada #spain
Cádiz;Cadiz #spain
Almería;Almeria #spain
Benfica;SL Benfica #portugal,champions
Porto;FC Porto #portugal,champions
Sporting;Sporting CP;Sporting Lisbon;Sporting Lisboa #portugal
Braga;Sporting Braga;SC Braga #portugal
Vitória de Guimarães;Vitoria Guimaraes;Guimarães;Vitória SC #portugal
Boavista #portugal
Marítimo;Maritimo #portugal
Rio Ave #portugal
Famalicão;Famalicao #portugal
Gil Vicente #portugal
Moreirense #portugal
Estoril;Estoril Praia #portugal
Casa Pia #portugal
Santa Clara #portugal
Nacional;Nacional da Madeira #portugal
Arouca #portugal
Belenenses #portugal
Académica;Academica #portugal
Vitória de Setúbal;Vitoria Setubal #portugal
Portimonense #portugal
Farense #portugal
Chaves;Desportivo de Chaves #portugal
Tondela #portugal
Estrela da Amadora #portugal
Alverca #portugal
AVS #portugal
Paços de Ferreira;Pacos de Ferreira #portugal
Leixões;Leixoes #portugal
Juventus;Juve #italy,champions
Milan;AC Milan #italy,champions
Inter;Inter Milan;Internazionale #italy,champions
Roma;AS Roma #italy
Lazio #italy
Napoli;Naples;Nápoles #italy
Fiorentina #italy
Atalanta #italy
Torino #italy
Bologna;Bolonha #italy
Udinese #italy
Genoa;Génova #italy
Sampdoria #italy
Cagliari #italy
Verona;Hellas Verona #italy
Lecce #italy
Parma #italy
Palermo #italy
Bari #italy
Sassuolo #italy
Empoli #italy
Monza #italy
Como #italy
Venezia #italy
Cremonese #italy
Pisa #italy
Salernitana #italy
Spezia #italy
Frosinone #italy
Brescia #italy
Chievo #italy
Catania #italy
Perugia #italy
Benevento #italy
Crotone #italy
SPAL #italy
Pescara #italy
Manchester United;Man United;Man Utd;Man U #england,champions
Manchester City;Man City;City #england,champions
Liverpool #england,champions
Chelsea #england,champions
Arsenal #england
Tottenham;Tottenham Hotspur;Spurs #england
Newcastle;Newcastle United #england
Aston Villa #england,champions
Everton #england
West Ham;West Ham United #england
Leicester;Leicester City #england
Leeds;Leeds United #england
Nottingham Forest;Forest #england,champions
Wolves;Wolverhampton;Wolverhampton Wanderers #england
Crystal Palace #england
Brighton;Brighton & Hove Albion #england
Fulham #england
Brentford #england
Bournemouth #england
Southampton #england
Burnley #england
Sunderland #england
Sheffield United #england
Sheffield Wednesday #england
Watford #england
Norwich;Norwich City #england
Ipswich;Ipswich Town #england
Luton;Luton Town #england
Blackburn;Blackburn Rovers #england
Bolton;Bolton Wanderers #england
Portsmouth #england
Stoke;Stoke City #england
Derby;Derby County #england
Middlesbrough #england
Birmingham;Birmingham City #england
West Brom;West Bromwich Albion #england
Queens Park Rangers;QPR #england
Millwall #england
Hull;Hull City #england
Coventry;Coventry City #england
Reading #england
Wigan;Wigan Athletic #england
Blackpool #england
Huddersfield;Huddersfield Town #england
Wrexham #england
Bristol City #england
Preston;Preston North End #england
Charlton;Charlton Athletic #england
Bayern Munich;Bayern;Bayern München;Bayern de Munique;Bayern Monaco #champions
Borussia Dortmund;Dortmund;BVB #champions
Bayer Leverkusen;Leverkusen
RB Leipzig;Leipzig
Schalke;Schalke 04
Borussia Mönchengladbach;Monchengladbach;Gladbach
Wolfsburg
Werder Bremen
Hamburg;Hamburger SV;HSV #champions
Eintracht Frankfurt;Frankfurt
Stuttgart
Freiburg
Union Berlin
Hertha Berlin;Hertha
St. Pauli;Sankt Pauli
Cologne;Köln;FC Köln
Paris Saint-Germain;PSG;Paris Saint Germain #champions
Marseille;Olympique Marseille;Marselha;Marsiglia #champions
Lyon;Olympique Lyonnais
Monaco;AS Monaco
Lille
Nice
Lens
Rennes
Bordeaux
Saint-Étienne;Saint Etienne
Nantes
Ajax #champions
PSV;PSV Eindhoven #champions
Feyenoord #champions
Celtic #champions
Rangers;Glasgow Rangers
Anderlecht
Club Brugge;Bruges;Brugge
Galatasaray
Fenerbahçe;Fenerbahce
Beşiktaş;Besiktas
Olympiacos;Olympiakos
Panathinaikos
AEK Athens;AEK
PAOK
Red Star Belgrade;Red Star;Estrela Vermelha;Stella Rossa #champions
Steaua Bucharest;Steaua;FCSB #champions
Shakhtar Donetsk;Shakhtar
Dynamo Kyiv;Dynamo Kiev
Zenit
Spartak Moscow
Dinamo Zagreb
Copenhagen
Malmö;Malmo
Rosenborg
Bodø/Glimt;Bodo Glimt
Slavia Prague
Sparta Prague
Salzburg;Red Bull Salzburg
Basel
Young Boys
Boca Juniors;Boca
River Plate
Flamengo
Palmeiras
Corinthians
Santos
São Paulo;Sao Paulo
Fluminense
Vasco da Gama;Vasco
Botafogo
Grêmio;Gremio
Inter Miami
LA Galaxy;Los Angeles Galaxy
Al Nassr
Al Hilal
""",
"video_games": """
Super Mario;Mario;Super Mario Bros;Mario Bros
Mario Kart
Zelda;The Legend of Zelda;Breath of the Wild;Tears of the Kingdom
Pokémon;Pokemon
Minecraft
Fortnite
Tetris
Pac-Man;Pacman;Pac Man
Sonic;Sonic the Hedgehog
FIFA;EA FC;EA Sports FC
Pro Evolution Soccer;PES;eFootball
Grand Theft Auto;GTA;GTA V;GTA San Andreas
Call of Duty;COD;Warzone
Counter-Strike;Counter Strike;CS;CS:GO
League of Legends;LoL
Dota;Dota 2
Valorant
Overwatch
World of Warcraft;WoW;Warcraft
Diablo
StarCraft
The Sims;Sims
SimCity
Roblox
Among Us
Animal Crossing
Red Dead Redemption;Red Dead
The Witcher;Witcher 3
Skyrim;The Elder Scrolls;Elder Scrolls
Fallout
Elden Ring
Dark Souls
Bloodborne
God of War
The Last of Us
Uncharted
Tomb Raider
Resident Evil
Silent Hill
Metal Gear Solid;Metal Gear
Final Fantasy
Kingdom Hearts
Halo
Doom
Quake
Half-Life;Half Life
Portal
Assassin's Creed
Far Cry
Watch Dogs
Prince of Persia
Rayman
Crash Bandicoot;Crash
Spyro
Street Fighter
Mortal Kombat
Tekken
Super Smash Bros;Smash Bros
Donkey Kong
Metroid
Kirby
Space Invaders
Pong
Snake
Angry Birds
Candy Crush;Candy Crush Saga
Clash of Clans
Clash Royale
Brawl Stars
Pokémon Go
Rocket League
Fall Guys
Apex Legends
PUBG
Age of Empires
Civilization;Civ
Football Manager;Championship Manager
Gran Turismo
Forza;Forza Horizon
Need for Speed
NBA 2K
Cyberpunk 2077;Cyberpunk
Baldur's Gate;Baldur's Gate 3
Mass Effect
BioShock
Borderlands
Stardew Valley
Hollow Knight;Silksong
Hades
Celeste
Cuphead
Undertale
Terraria
Dead Cells
Balatro
It Takes Two
Split Fiction
Overcooked
Guitar Hero
Just Dance
Wii Sports
Splatoon
Pikmin
Monkey Island
Lemmings
Worms
Command & Conquer
Myst
Horizon Zero Dawn;Horizon
Ghost of Tsushima
Death Stranding
Monster Hunter
Persona
Hearthstone
Genshin Impact
Hitman
Max Payne
Gears of War
Destiny
Titanfall
No Man's Sky
Helldivers
Palworld
Lethal Company
Farming Simulator
Euro Truck Simulator
Rollercoaster Tycoon
Lego Star Wars
Wordle
Solitaire
Minesweeper
""",
}

WORDS = {
"clothes": """
T-shirt|T-shirt|Maglietta|Tshirt;Tee;Camiseta;T shirt|
Shirt|Camisa|Camicia||
Trousers|Calças|Pantaloni|Pants;Slacks|
Jeans|Calças de ganga|Jeans|Jeans;Denim|
Shorts|Calções|Pantaloncini|Bermuda;Bermudas;Shorts|
Skirt|Saia|Gonna|Miniskirt;Minissaia;Minigonna|
Dress|Vestido|Vestito|Abito|
Jacket|Casaco|Giacca|Jaqueta|
Coat|Sobretudo|Cappotto|Overcoat|
Jumper|Camisola|Maglione|Sweater;Pullover;Pulôver|
Cardigan|Casaco de malha|Cardigan|Cardigã|
Hoodie|Camisola com capuz|Felpa con cappuccio|Hoodie|
Sweatshirt|Sweatshirt|Felpa|Moletom|
Blouse|Blusa|Blusa||
Suit|Fato|Completo|Terno;Smoking;Tuxedo;Tailleur|
Blazer|Blazer|Blazer||
Waistcoat|Colete|Gilet|Vest;Panciotto|
Polo shirt|Polo|Polo|Polo|
Tank top|Camisola de alças|Canottiera|Vest top;Regata;Canotta|
Crop top|Top curto|Top|Top;Top corto;Cropped|
Leggings|Leggings|Leggings|Legging|
Tracksuit|Fato de treino|Tuta|Joggers;Sweatpants;Agasalho|
Dungarees|Jardineiras|Salopette|Overalls|
Jumpsuit|Macacão|Tuta intera|Romper;Playsuit|
Raincoat|Impermeável|Impermeabile|Mac;Capa de chuva;K-way|
Trench coat|Gabardina|Trench|Trench;Gabardine|
Parka|Parka|Parka|Anorak;Anoraque|
Puffer jacket|Kispo|Piumino|Down jacket;Blusão de penas|
Denim jacket|Casaco de ganga|Giacca di jeans|Giubbotto di jeans|
Leather jacket|Casaco de cabedal|Giacca di pelle|Biker jacket;Chiodo|
Cape|Capa|Mantella|Cloak;Mantello|
Poncho|Poncho|Poncho||
Kimono|Quimono|Kimono||
Pyjamas|Pijama|Pigiama|Pajamas|
Dressing gown|Roupão|Vestaglia|Bathrobe;Robe;Accappatoio|
Nightgown|Camisa de noite|Camicia da notte|Nightdress|
Swimsuit|Fato de banho|Costume da bagno|Swimming trunks;Costume;Maiô|
Bikini|Biquíni|Bikini||
Bra|Sutiã|Reggiseno||
Underpants|Cuecas|Mutande|Boxers;Boxer;Briefs;Knickers;Panties;Slip;Underwear;Calcinha|
Socks|Meias|Calzini|Sock;Calze;Calza|
Tights|Collants|Collant|Pantyhose;Stockings|
Turtleneck|Camisola de gola alta|Dolcevita|Polo neck;Gola alta;Lupetto|
Kilt|Kilt|Kilt||
Sari|Sari|Sari|Saree|
Corset|Espartilho|Corsetto|Corpete;Bustier|
Bodysuit|Body|Body|Onesie;Leotard|
Apron|Avental|Grembiule||
Uniform|Uniforme|Uniforme|Divisa;Farda|
Wedding dress|Vestido de noiva|Abito da sposa||
""",
"footwear": """
Trainers|Ténis|Scarpe da ginnastica|Sneakers;Sapatilhas;Tênis;Running shoes|
Boots|Botas|Stivali|Boot|
Ankle boots|Botins|Stivaletti||
Sandals|Sandálias|Sandali||
Flip-flops|Chinelos|Infradito|Havaianas;Chinelos de dedo;Thongs;Ciabatte infradito|
High heels|Saltos altos|Tacchi|Heels;Scarpe con il tacco;Tacchi alti;Salto alto|
Stilettos|Stilettos|Tacchi a spillo|Saltos agulha|
Loafers|Mocassins|Mocassini|Moccasins;Slip-ons|
Slippers|Pantufas|Pantofole|Ciabatte|
Ballet flats|Sabrinas|Ballerine|Flats;Sapatilhas de bailarina;Pumps|
Wellies|Galochas|Stivali di gomma|Wellington boots;Rain boots;Galosce|
Clogs|Socas|Zoccoli|Tamancos;Crocs|
Espadrilles|Alpercatas|Espadrillas|Espadrilhas|
Brogues|Brogues|Brogue||
Oxfords|Sapatos Oxford|Oxford|Oxford shoes;Stringate|
Derby shoes|Sapatos Derby|Derby|Derbies|
Cowboy boots|Botas de cowboy|Stivali da cowboy|Camperos;Texani|
Hiking boots|Botas de caminhada|Scarponi|Walking boots;Scarponi da montagna|
Football boots|Chuteiras|Scarpe da calcio|Cleats;Scarpini|
Ski boots|Botas de esqui|Scarponi da sci||
Wedges|Sapatos de cunha|Zeppe|Cunhas|
Platforms|Sapatos de plataforma|Scarpe con la zeppa|Platform shoes;Plataformas|
Mules|Mules|Sabot||
Boat shoes|Sapatos de vela|Scarpe da barca|Deck shoes|
Slides|Slides|Ciabatte da piscina|Sliders|
Desert boots|Botas do deserto|Polacchine|Clarks|
Ballet shoes|Sapatilhas de ballet|Scarpette da ballo|Pointe shoes;Punte|
Roller skates|Patins|Pattini|Rollerblades|
""",
"accessories": """
Belt|Cinto|Cintura||
Scarf|Cachecol|Sciarpa|Foulard;Lenço|
Hat|Chapéu|Cappello||
Cap|Boné|Berretto|Baseball cap;Cappellino|
Beanie|Gorro|Cuffia|Woolly hat;Berretta|
Gloves|Luvas|Guanti|Glove;Mittens|
Tie|Gravata|Cravatta|Necktie|
Bow tie|Laço|Papillon|Farfallino|
Sunglasses|Óculos de sol|Occhiali da sole||
Glasses|Óculos|Occhiali|Spectacles|
Watch|Relógio|Orologio||
Handbag|Mala|Borsa|Bag;Purse;Bolsa;Carteira de senhora;Borsetta|
Backpack|Mochila|Zaino|Rucksack|
Wallet|Carteira|Portafoglio||
Clutch|Clutch|Pochette||
Bum bag|Bolsa de cintura|Marsupio|Fanny pack;Pochete|
Necklace|Colar|Collana|Chain;Fio|
Bracelet|Pulseira|Braccialetto|Bangle;Bracciale|
Earrings|Brincos|Orecchini|Earring;Orecchino|
Ring|Anel|Anello||
Brooch|Broche|Spilla|Pin|
Cufflinks|Botões de punho|Gemelli||
Anklet|Tornozeleira|Cavigliera||
Tiara|Tiara|Tiara|Diadema|
Headband|Fita de cabelo|Cerchietto|Hairband;Bandolete;Fascia|
Hair clip|Gancho|Fermaglio|Hairpin;Molletta;Mollettone|
Scrunchie|Elástico de cabelo|Elastico|Hair tie;Codino|
Shawl|Xaile|Scialle|Wrap;Stola|
Pashmina|Pashmina|Pashmina||
Bandana|Bandana|Bandana||
Umbrella|Guarda-chuva|Ombrello||
Braces|Suspensórios|Bretelle|Suspenders|
Pocket square|Lenço de bolso|Pochette da taschino||
Tie clip|Alfinete de gravata|Fermacravatta||
Piercing|Piercing|Piercing||
Fan|Leque|Ventaglio||
Veil|Véu|Velo||
Keyring|Porta-chaves|Portachiavi|Keychain|
Walking stick|Bengala|Bastone|Cane|
Tote bag|Saco de pano|Borsa di tela|Tote|
""",
"fabrics": """
Cotton|Algodão|Cotone||
Wool|Lã|Lana||
Silk|Seda|Seta||
Linen|Linho|Lino||
Denim|Ganga|Denim|Jeans;Jeans fabric|
Leather|Couro|Pelle|Cabedal;Cuoio|
Polyester|Poliéster|Poliestere||
Nylon|Nylon|Nylon|Nailon|
Velvet|Veludo|Velluto||
Corduroy|Bombazina|Velluto a coste|Bombazine|
Cashmere|Caxemira|Cashmere|Cachemire|
Satin|Cetim|Raso|Satin|
Lace|Renda|Pizzo||
Suede|Camurça|Camoscio||
Flannel|Flanela|Flanella||
Tweed|Tweed|Tweed||
Chiffon|Chiffon|Chiffon||
Tulle|Tule|Tulle||
Lycra|Lycra|Lycra|Spandex;Elastane;Elastano|
Viscose|Viscose|Viscosa|Rayon|
Acrylic|Acrílico|Acrilico||
Felt|Feltro|Feltro||
Fleece|Polar|Pile||
Canvas|Lona|Tela||
Jersey|Jersey|Jersey|Malha|
Organza|Organza|Organza||
Taffeta|Tafetá|Taffetà||
Muslin|Musselina|Mussola||
Mohair|Mohair|Mohair||
Angora|Angorá|Angora||
Merino|Merino|Merino|Merino wool|
Hemp|Cânhamo|Canapa||
Jute|Juta|Iuta||
Gore-Tex|Gore-Tex|Gore-Tex|Goretex|
Crepe|Crepe|Crêpe||
Brocade|Brocado|Broccato||
Damask|Damasco|Damasco||
Gabardine|Gabardine|Gabardina||
Poplin|Popelina|Popeline||
Alpaca|Alpaca|Alpaca||
Bamboo|Bambu|Bambù||
Lyocell|Lyocell|Lyocell|Tencel;Modal|
Fur|Pelo|Pelliccia||
Burel|Burel|Burel||
""",
"hats": """
Baseball cap|Boné|Cappellino da baseball|Cap;Cappellino|
Beanie|Gorro|Cuffia|Woolly hat;Berretta;Bobble hat|
Top hat|Cartola|Cilindro||
Bowler hat|Chapéu de coco|Bombetta|Bowler;Derby|
Beret|Boina|Basco||
Panama|Panamá|Panama|Panama hat|
Fedora|Fedora|Fedora|Borsalino|
Trilby|Trilby|Trilby||
Sombrero|Sombrero|Sombrero||
Cowboy hat|Chapéu de cowboy|Cappello da cowboy|Stetson|
Bucket hat|Panamá de pano|Cappello da pescatore|Pescatore|
Straw hat|Chapéu de palha|Cappello di paglia|Boater;Paglietta|
Flat cap|Boina inglesa|Coppola||
Helmet|Capacete|Casco|Hard hat|
Turban|Turbante|Turbante||
Fez|Fez|Fez||
Chef's hat|Chapéu de cozinheiro|Cappello da cuoco|Toque|
Crown|Coroa|Corona||
Party hat|Chapéu de festa|Cappellino da festa||
Witch's hat|Chapéu de bruxa|Cappello da strega||
Santa hat|Gorro de Pai Natal|Cappello di Babbo Natale|Christmas hat|
Kippah|Quipá|Kippah|Yarmulke;Kippa|
Mitre|Mitra|Mitra||
Deerstalker|Boné de Sherlock Holmes|Cappello da Sherlock Holmes|Sherlock Holmes hat|
Ushanka|Ushanka|Colbacco|Gorro russo|
Balaclava|Balaclava|Passamontagna|Ski mask|
Visor|Pala|Visiera||
Bonnet|Touca|Cuffietta||
Pith helmet|Capacete colonial|Casco coloniale||
Tricorn|Tricórnio|Tricorno||
Swimming cap|Touca de natação|Cuffia da piscina|Swim cap|
Graduation cap|Capelo|Tocco|Mortarboard|
Cloche|Cloche|Cloche||
Pillbox hat|Pillbox|Tamburello||
Sun hat|Chapéu de sol|Cappello da sole||
Alpine hat|Chapéu tirolês|Cappello alpino|Cappello tirolese;Tyrolean hat|
""",
"dogs": """
Labrador|Labrador|Labrador|Labrador Retriever|
Golden Retriever|Golden Retriever|Golden Retriever|Golden|
German Shepherd|Pastor alemão|Pastore tedesco|Alsatian|
Poodle|Caniche|Barboncino|Poodle|
Bulldog|Buldogue|Bulldog|English Bulldog;Bulldog inglês;Bulldog inglese|
French Bulldog|Buldogue francês|Bouledogue francese|Frenchie;Bulldog francês;Bulldog francese|
Beagle|Beagle|Beagle||
Rottweiler|Rottweiler|Rottweiler||
Dachshund|Salsicha|Bassotto|Sausage dog;Teckel;Baixote|
Chihuahua|Chihuahua|Chihuahua||
Boxer|Boxer|Boxer||
Pug|Pug|Carlino||
Husky|Husky|Husky|Siberian Husky;Husky siberiano|
Dalmatian|Dálmata|Dalmata||
Doberman|Doberman|Dobermann|Dobermann|
Great Dane|Dogue alemão|Alano|Grand Danois|
Border Collie|Border Collie|Border Collie||
Collie|Collie|Collie|Rough Collie;Lassie|
Cocker Spaniel|Cocker Spaniel|Cocker Spaniel|Cocker|
Yorkshire Terrier|Yorkshire Terrier|Yorkshire Terrier|Yorkshire;Yorkie|
Shih Tzu|Shih Tzu|Shih Tzu||
Maltese|Maltês|Maltese||
Pomeranian|Lulu da Pomerânia|Volpino di Pomerania|Pomerania;Spitz|
Corgi|Corgi|Corgi|Welsh Corgi|
Shiba Inu|Shiba Inu|Shiba Inu|Shiba|
Akita|Akita|Akita|Akita Inu|
Jack Russell|Jack Russell|Jack Russell|Jack Russell Terrier|
Pit Bull|Pit Bull|Pitbull|Pitbull;Pit Bull Terrier|
Staffordshire Bull Terrier|Staffordshire Bull Terrier|Staffordshire Bull Terrier|Staffy;Staffordshire;Amstaff|
Bull Terrier|Bull Terrier|Bull Terrier||
Saint Bernard|São Bernardo|San Bernardo|St Bernard|
Bernese Mountain Dog|Boiadeiro de Berna|Bovaro del Bernese|Bernese|
Newfoundland|Terra Nova|Terranova||
Greyhound|Galgo|Levriero|Levriero inglese|
Whippet|Whippet|Whippet||
Basset Hound|Basset Hound|Basset Hound|Basset|
Bloodhound|Bloodhound|Bloodhound|Santo Humberto|
Irish Setter|Setter irlandês|Setter irlandese|Setter|
English Setter|Setter inglês|Setter inglese||
Pointer|Pointer|Pointer||
Weimaraner|Weimaraner|Weimaraner||
Vizsla|Vizsla|Vizsla|Bracco ungherese|
Schnauzer|Schnauzer|Schnauzer||
Samoyed|Samoiedo|Samoiedo||
Chow Chow|Chow Chow|Chow Chow|Chow|
Shar Pei|Shar Pei|Shar Pei||
Australian Shepherd|Pastor australiano|Pastore australiano|Aussie|
Belgian Malinois|Malinois|Malinois|Pastor belga;Pastore belga;Belgian Shepherd|
Cane Corso|Cane Corso|Cane Corso||
Mastiff|Mastim|Mastino|Mastino napoletano;Bullmastiff|
Bichon Frise|Bichon Frisé|Bichon Frisé|Bichon|
Havanese|Bichon Havanês|Bichon Havanais||
Cavalier King Charles|Cavalier King Charles|Cavalier King Charles|King Charles Spaniel;Cavalier|
Springer Spaniel|Springer Spaniel|Springer Spaniel||
West Highland Terrier|West Highland Terrier|West Highland Terrier|Westie;Westie Terrier|
Scottish Terrier|Terrier escocês|Scottish Terrier|Scottie|
Fox Terrier|Fox Terrier|Fox Terrier||
Portuguese Water Dog|Cão de água português|Cane d'acqua portoghese|Cão de água|
Serra da Estrela dog|Serra da Estrela|Cane da Serra da Estrela|Cão da Serra da Estrela;Estrela Mountain Dog|
Rafeiro Alentejano|Rafeiro do Alentejo|Rafeiro do Alentejo|Rafeiro|
Podengo|Podengo português|Podengo|Podenco|
Spanish Water Dog|Cão de água espanhol|Cane d'acqua spagnolo||
Lagotto Romagnolo|Lagotto Romagnolo|Lagotto Romagnolo|Lagotto|
Maremma Sheepdog|Pastor maremano|Pastore maremmano|Maremmano;Maremma|
Bolognese|Bolonhês|Bolognese||
Afghan Hound|Galgo afegão|Levriero afgano||
Irish Wolfhound|Wolfhound irlandês|Levriero irlandese||
Rhodesian Ridgeback|Leão da Rodésia|Rhodesian Ridgeback|Ridgeback|
Alaskan Malamute|Malamute do Alasca|Alaskan Malamute|Malamute|
Pekingese|Pequinês|Pechinese||
Papillon|Papillon|Papillon||
Labradoodle|Labradoodle|Labradoodle||
Cockapoo|Cockapoo|Cockapoo||
Bracco|Braco|Bracco italiano|Braco alemão;Kurzhaar|
Basenji|Basenji|Basenji||
Old English Sheepdog|Bobtail|Bobtail||
""",
"cocktails": """
Mojito|Mojito|Mojito||
Margarita|Margarita|Margarita||
Martini|Martini|Martini|Dry Martini|
Cosmopolitan|Cosmopolitan|Cosmopolitan|Cosmo|
Piña Colada|Piña Colada|Piña Colada|Pina Colada|
Daiquiri|Daiquiri|Daiquiri|Strawberry Daiquiri|
Negroni|Negroni|Negroni|Negroni Sbagliato;Sbagliato|
Aperol Spritz|Aperol Spritz|Spritz|Aperol;Campari Spritz|
Gin and Tonic|Gin Tónico|Gin Tonic|G&T;Gin & Tonic|
Bloody Mary|Bloody Mary|Bloody Mary||
Old Fashioned|Old Fashioned|Old Fashioned||
Manhattan|Manhattan|Manhattan||
Whisky Sour|Whisky Sour|Whisky Sour|Whiskey Sour|
Caipirinha|Caipirinha|Caipirinha||
Caipiroska|Caipiroska|Caipiroska|Caipivodka|
Cuba Libre|Cuba Livre|Cuba Libre|Rum and Coke|
Long Island Iced Tea|Long Island Iced Tea|Long Island Iced Tea|Long Island|
Moscow Mule|Moscow Mule|Moscow Mule||
Espresso Martini|Espresso Martini|Espresso Martini||
Pornstar Martini|Pornstar Martini|Pornstar Martini|Passion Fruit Martini|
Mai Tai|Mai Tai|Mai Tai||
Tequila Sunrise|Tequila Sunrise|Tequila Sunrise||
Sex on the Beach|Sex on the Beach|Sex on the Beach||
White Russian|Russo Branco|White Russian||
Black Russian|Black Russian|Black Russian||
Bellini|Bellini|Bellini||
Mimosa|Mimosa|Mimosa|Buck's Fizz|
Rossini|Rossini|Rossini||
Kir Royale|Kir Royal|Kir Royal|Kir|
Americano|Americano|Americano||
Boulevardier|Boulevardier|Boulevardier||
Sidecar|Sidecar|Sidecar||
Sazerac|Sazerac|Sazerac||
Mint Julep|Mint Julep|Mint Julep||
Tom Collins|Tom Collins|Tom Collins||
Gimlet|Gimlet|Gimlet||
Paloma|Paloma|Paloma||
Dark and Stormy|Dark and Stormy|Dark 'n' Stormy|Dark n Stormy|
Hurricane|Hurricane|Hurricane||
Zombie|Zombie|Zombie||
Singapore Sling|Singapore Sling|Singapore Sling||
Blue Lagoon|Blue Lagoon|Blue Lagoon||
Pisco Sour|Pisco Sour|Pisco Sour||
Amaretto Sour|Amaretto Sour|Amaretto Sour||
Gin Fizz|Gin Fizz|Gin Fizz||
French 75|French 75|French 75||
Aviation|Aviation|Aviation||
Clover Club|Clover Club|Clover Club||
Hugo|Hugo|Hugo|Hugo Spritz|
Irish Coffee|Irish Coffee|Irish Coffee|Café irlandês|
Sangria|Sangria|Sangria|Sangría|
Tinto de Verano|Tinto de Verano|Tinto de Verano||
Porto Tónico|Porto Tónico|Porto Tonic|Port and Tonic;Porto Tonico|
Poncha|Poncha|Poncha||
Michelada|Michelada|Michelada||
Screwdriver|Screwdriver|Screwdriver|Vodka Orange|
Harvey Wallbanger|Harvey Wallbanger|Harvey Wallbanger||
Grasshopper|Grasshopper|Grasshopper||
Alexander|Alexander|Alexander|Brandy Alexander|
Last Word|Last Word|Last Word||
Penicillin|Penicillin|Penicillin||
Garibaldi|Garibaldi|Garibaldi|Campari Orange|
Pimm's|Pimm's|Pimm's|Pimms;Pimm's Cup|
B-52|B-52|B-52|B52|
Rusty Nail|Rusty Nail|Rusty Nail||
Vesper|Vesper|Vesper|Vesper Martini|
Mudslide|Mudslide|Mudslide||
""",
"designers": """
Coco Chanel|Coco Chanel|Coco Chanel|Chanel;Gabrielle Chanel|
Christian Dior|Christian Dior|Christian Dior|Dior|
Yves Saint Laurent|Yves Saint Laurent|Yves Saint Laurent|Saint Laurent;YSL|
Gianni Versace|Gianni Versace|Gianni Versace|Versace|
Donatella Versace|Donatella Versace|Donatella Versace|Donatella|
Giorgio Armani|Giorgio Armani|Giorgio Armani|Armani|
Karl Lagerfeld|Karl Lagerfeld|Karl Lagerfeld|Lagerfeld|
Alexander McQueen|Alexander McQueen|Alexander McQueen|McQueen;Lee McQueen|
Vivienne Westwood|Vivienne Westwood|Vivienne Westwood|Westwood|
Stella McCartney|Stella McCartney|Stella McCartney|McCartney|
Jean Paul Gaultier|Jean Paul Gaultier|Jean Paul Gaultier|Gaultier|
Hubert de Givenchy|Hubert de Givenchy|Hubert de Givenchy|Givenchy|
Cristóbal Balenciaga|Cristóbal Balenciaga|Cristóbal Balenciaga|Balenciaga|
Miuccia Prada|Miuccia Prada|Miuccia Prada|Prada|
Guccio Gucci|Guccio Gucci|Guccio Gucci|Gucci|
Valentino Garavani|Valentino Garavani|Valentino Garavani|Valentino|
Domenico Dolce|Domenico Dolce|Domenico Dolce|Dolce;Dolce & Gabbana;Dolce e Gabbana|
Stefano Gabbana|Stefano Gabbana|Stefano Gabbana|Gabbana|
Tom Ford|Tom Ford|Tom Ford||
Ralph Lauren|Ralph Lauren|Ralph Lauren||
Calvin Klein|Calvin Klein|Calvin Klein||
Tommy Hilfiger|Tommy Hilfiger|Tommy Hilfiger|Hilfiger|
Marc Jacobs|Marc Jacobs|Marc Jacobs||
Michael Kors|Michael Kors|Michael Kors||
Donna Karan|Donna Karan|Donna Karan||
Diane von Furstenberg|Diane von Furstenberg|Diane von Furstenberg|DVF|
Vera Wang|Vera Wang|Vera Wang||
Oscar de la Renta|Oscar de la Renta|Oscar de la Renta||
Carolina Herrera|Carolina Herrera|Carolina Herrera||
Paco Rabanne|Paco Rabanne|Paco Rabanne|Rabanne|
Pierre Cardin|Pierre Cardin|Pierre Cardin|Cardin|
Christian Louboutin|Christian Louboutin|Christian Louboutin|Louboutin|
Jimmy Choo|Jimmy Choo|Jimmy Choo||
Manolo Blahnik|Manolo Blahnik|Manolo Blahnik|Blahnik|
Virgil Abloh|Virgil Abloh|Virgil Abloh|Abloh|
Pharrell Williams|Pharrell Williams|Pharrell Williams|Pharrell|
John Galliano|John Galliano|John Galliano|Galliano|
Christian Lacroix|Christian Lacroix|Christian Lacroix|Lacroix|
Thierry Mugler|Thierry Mugler|Thierry Mugler|Mugler|
Kenzo Takada|Kenzo Takada|Kenzo Takada|Kenzo|
Issey Miyake|Issey Miyake|Issey Miyake|Miyake|
Yohji Yamamoto|Yohji Yamamoto|Yohji Yamamoto|Yamamoto|
Rei Kawakubo|Rei Kawakubo|Rei Kawakubo|Kawakubo|
Martin Margiela|Martin Margiela|Martin Margiela|Margiela|
Dries Van Noten|Dries Van Noten|Dries Van Noten||
Raf Simons|Raf Simons|Raf Simons||
Rick Owens|Rick Owens|Rick Owens||
Jil Sander|Jil Sander|Jil Sander||
Hugo Boss|Hugo Boss|Hugo Boss||
Paul Smith|Paul Smith|Paul Smith||
Mary Quant|Mary Quant|Mary Quant|Quant|
Elsa Schiaparelli|Elsa Schiaparelli|Elsa Schiaparelli|Schiaparelli|
Roberto Cavalli|Roberto Cavalli|Roberto Cavalli|Cavalli|
Franco Moschino|Franco Moschino|Franco Moschino|Moschino|
Jeremy Scott|Jeremy Scott|Jeremy Scott||
Gianfranco Ferré|Gianfranco Ferré|Gianfranco Ferré|Ferré;Ferre|
Salvatore Ferragamo|Salvatore Ferragamo|Salvatore Ferragamo|Ferragamo|
Emilio Pucci|Emilio Pucci|Emilio Pucci|Pucci|
Alessandro Michele|Alessandro Michele|Alessandro Michele||
Pierpaolo Piccioli|Pierpaolo Piccioli|Pierpaolo Piccioli|Piccioli|
Maria Grazia Chiuri|Maria Grazia Chiuri|Maria Grazia Chiuri|Chiuri|
Elie Saab|Elie Saab|Elie Saab||
Simon Porte Jacquemus|Simon Porte Jacquemus|Simon Porte Jacquemus|Jacquemus|
Olivier Rousteing|Olivier Rousteing|Olivier Rousteing|Rousteing|
Pierre Balmain|Pierre Balmain|Pierre Balmain|Balmain|
Jeanne Lanvin|Jeanne Lanvin|Jeanne Lanvin|Lanvin|
Jonathan Anderson|Jonathan Anderson|Jonathan Anderson|JW Anderson|
Phoebe Philo|Phoebe Philo|Phoebe Philo|Philo|
Agatha Ruiz de la Prada|Agatha Ruiz de la Prada|Agatha Ruiz de la Prada|Ágatha Ruiz de la Prada|
Adolfo Domínguez|Adolfo Domínguez|Adolfo Domínguez|Adolfo Dominguez|
Fátima Lopes|Fátima Lopes|Fátima Lopes|Fatima Lopes|
Ana Salazar|Ana Salazar|Ana Salazar||
Laura Biagiotti|Laura Biagiotti|Laura Biagiotti|Biagiotti|
Nina Ricci|Nina Ricci|Nina Ricci||
Zac Posen|Zac Posen|Zac Posen||
Victoria Beckham|Victoria Beckham|Victoria Beckham||
""",
}

PROMPTS = [
("fashion-brand", "fashion_brands", None, "Name a fashion brand", "Diz uma marca de moda", "Indica un marchio di moda"),
("fashion-luxury", "fashion_brands", "luxury", "Name a luxury fashion brand", "Diz uma marca de moda de luxo", "Indica un marchio di moda di lusso"),
("fashion-italian", "fashion_brands", "italian", "Name an Italian fashion brand", "Diz uma marca de moda italiana", "Indica un marchio di moda italiano"),
("fashion-french", "fashion_brands", "french", "Name a French fashion brand", "Diz uma marca de moda francesa", "Indica un marchio di moda francese"),
("fashion-spanish", "fashion_brands", "spanish", "Name a Spanish fashion brand", "Diz uma marca de moda espanhola", "Indica un marchio di moda spagnolo"),
("fashion-american", "fashion_brands", "american", "Name an American fashion brand", "Diz uma marca de moda americana", "Indica un marchio di moda americano"),
("fashion-british", "fashion_brands", "british", "Name a British fashion brand", "Diz uma marca de moda britânica", "Indica un marchio di moda britannico"),
("fashion-sport", "fashion_brands", "sport", "Name a sportswear or outdoor brand", "Diz uma marca de roupa desportiva", "Indica un marchio di abbigliamento sportivo"),
("fashion-chain", "fashion_brands", "chain", "Name a clothes shop chain", "Diz uma cadeia de lojas de roupa", "Indica una catena di negozi di abbigliamento"),
("fashion-designer", "designers", None, "Name a fashion designer", "Diz um estilista", "Indica uno stilista"),
("clothing", "clothes", None, "Name an item of clothing", "Diz uma peça de roupa", "Indica un capo di abbigliamento"),
("footwear", "footwear", None, "Name a type of shoe", "Diz um tipo de calçado", "Indica un tipo di scarpa"),
("accessory", "accessories", None, "Name a fashion accessory or piece of jewellery", "Diz um acessório de moda ou uma joia", "Indica un accessorio di moda o un gioiello"),
("fabric", "fabrics", None, "Name a fabric or material for clothes", "Diz um tecido ou material para roupa", "Indica un tessuto o materiale per vestiti"),
("hat", "hats", None, "Name something you wear on your head", "Diz algo que se usa na cabeça", "Indica qualcosa che si indossa in testa"),
("watch-brand", "watch_brands", None, "Name a watch brand", "Diz uma marca de relógios", "Indica una marca di orologi"),
("watch-swiss", "watch_brands", "swiss", "Name a Swiss watch brand", "Diz uma marca suíça de relógios", "Indica una marca svizzera di orologi"),
("beauty-brand", "beauty_brands", None, "Name a beauty or personal care brand", "Diz uma marca de beleza ou higiene", "Indica una marca di bellezza o igiene personale"),
("tech-brand", "tech_brands", None, "Name a technology brand", "Diz uma marca de tecnologia", "Indica una marca di tecnologia"),
("phone-brand", "tech_brands", "phone", "Name a brand that has made mobile phones", "Diz uma marca que já fez telemóveis", "Indica una marca che ha prodotto telefoni cellulari"),
("computer-brand", "tech_brands", "computer", "Name a brand that has made computers", "Diz uma marca que já fez computadores", "Indica una marca che ha prodotto computer"),
("soft-drink", "soft_drinks", None, "Name a soft drink brand", "Diz uma marca de refrigerante ou bebida sem álcool", "Indica una marca di bibite"),
("beer", "beers", None, "Name a beer brand", "Diz uma marca de cerveja", "Indica una marca di birra"),
("beer-iberian", "beers", "iberian", "Name a Spanish or Portuguese beer", "Diz uma cerveja espanhola ou portuguesa", "Indica una birra spagnola o portoghese"),
("sweets-brand", "sweets_brands", None, "Name a brand of chocolate or sweets", "Diz uma marca de chocolate ou guloseimas", "Indica una marca di cioccolato o caramelle"),
("food-chain", "food_chains", None, "Name a restaurant, fast food or café chain", "Diz uma cadeia de restaurantes, fast food ou cafés", "Indica una catena di ristoranti, fast food o caffè"),
("airline", "airlines", None, "Name an airline", "Diz uma companhia aérea", "Indica una compagnia aerea"),
("airline-europe", "airlines", "europe", "Name a European airline", "Diz uma companhia aérea europeia", "Indica una compagnia aerea europea"),
("airline-lowcost", "airlines", "lowcost", "Name a low-cost airline", "Diz uma companhia aérea low cost", "Indica una compagnia aerea low cost"),
("toy-brand", "toy_brands", None, "Name a toy or toy brand", "Diz um brinquedo ou marca de brinquedos", "Indica un giocattolo o una marca di giocattoli"),
("motorbike-brand", "motorbikes", None, "Name a motorbike or scooter brand", "Diz uma marca de motas ou scooters", "Indica una marca di moto o scooter"),
("motorbike-italian", "motorbikes", "italian", "Name an Italian motorbike or scooter brand", "Diz uma marca italiana de motas ou scooters", "Indica una marca italiana di moto o scooter"),
("social-app", "websites", None, "Name a social network or messaging app", "Diz uma rede social ou app de mensagens", "Indica un social network o un'app di messaggistica"),
("football-club", "football_clubs", None, "Name a football club", "Diz um clube de futebol", "Indica una squadra di calcio"),
("football-italy", "football_clubs", "italy", "Name an Italian football club", "Diz um clube de futebol italiano", "Indica una squadra di calcio italiana"),
("football-spain", "football_clubs", "spain", "Name a Spanish football club", "Diz um clube de futebol espanhol", "Indica una squadra di calcio spagnola"),
("football-portugal", "football_clubs", "portugal", "Name a Portuguese football club", "Diz um clube de futebol português", "Indica una squadra di calcio portoghese"),
("football-england", "football_clubs", "england", "Name an English football club", "Diz um clube de futebol inglês", "Indica una squadra di calcio inglese"),
("football-champions", "football_clubs", "champions", "Name a club that has won the European Cup or Champions League", "Diz um clube que já ganhou a Taça dos Campeões ou a Liga dos Campeões", "Indica una squadra che ha vinto la Coppa dei Campioni o la Champions League"),
("video-game", "video_games", None, "Name a video game", "Diz um videojogo", "Indica un videogioco"),
("dog-breed", "dogs", None, "Name a dog breed", "Diz uma raça de cão", "Indica una razza di cane"),
("cocktail", "cocktails", None, "Name a cocktail", "Diz um cocktail", "Indica un cocktail"),
]
