// Which picture belongs to which food, thing or emoji. All pictures are small 3D pictures in web/img.
// Foods were made for this app. The emoji are Microsoft Fluent Emoji (MIT, see img/LICENSES.txt).
import { POSES, poseFile } from './helper.js';

const FOODS = new Set(`
  coconutladdu peanutladdu ragiladdu oatsladdu gondladdu methiladdu alsiladdu moongladdu sattuladdu makhanaladdu rajgiraladdu attaladdu
  murmuraladdu chanaladdu seedsladdu besangudladdu bajraladdu uradladdu anjeerladdu soyaladdu abcjuice carrotjuice carrotorangejuice papayaorangejuice
  tomatojuice anarjuice beetjuice beetanarjuice applejuice grapejuice mixfruitjuice palakjuice greenjuice laukijuice pethajuice pearjuice
  karelajuice amlajuice amlabeetjuice mosambijuice guavajuice kiwijuice pineappleorangejuice strawberryjuice cucumberjuice watermelonjuice muskmelonjuice pineapplejuice
  litchijuice jamunjuice blackgrapes kinnow phalsa shahtoot tadgola khubani japaniphal loquat kacchaaam passionfruit
  ravaladdu boondiladdu churmaladdu mawacoconutladdu
  adai ajwainwater almonds aloocurry aloogobi aloomatar aloomethi aloopalak alooparatha alooshimla amla arbisabzi baingan bajrakhichdi bajraroti
  beansaloo besanchilla besanshimla bhelpuri bhindi blackcoffee bluepeatea brownrice butterchicken buttermilk chai chainosugar chamomiletea chanadaltadka chia chickenbiryani
  chickencurry chickenpulao chickentikka chocbanana chole cinnamonwater coconutchutney coconutwater coffee corncup curd curdrice daldhokli daliyakhichdi
  daliyamilk daliyaveg dalmakhani dalpalak dates dhaniawater dhokla dosa eggbhurji eggcurry fishcurry fishtawa flax gajarmatar gattecurry gingerwater
  gobimatar greekcurd greentea grilledchicken gulabjamun gurhaltea haldimilk haldiwater hotcocoa idli jalebi jeerarice jeerawater jowarroti juice kadaipaneer
  kaddusabzi kadhi kalachanachaat karela kathalsabzi kheer khichdi laddu lassi laukichana laukisabzi lemonrice lemongrasstea lemonwater lobiacurry makhana
  makhanakheer mango masaladosa masalakhichdi masoordal matarmushroom matarpaneer meduvada methisabzi methiwater milk milkwalnut missiroti mixsabzi
  momos moongchilla moongdalbowl moongsoup muttonbiryani muttoncurry naan nimbupani oatsmasala oatsmilk pakora palakkhichdi palakpaneer palaksabzi
  palaksoya panchmel paneerbhurji paneerchilla paneercubes paneerparatha paneertikka panipuri papaya paratha parwalsabzi pattagobi pavbhaji peanuts
  pitla pohabowl prawnmasala pudinatea pumpkinseeds puri ragidosa ragimilk ragisoup raisins raita rajmacurry rice roastedchana roti rotighee rotipizza salad
  sambar samosa sattudrink saunfwater sevtamatar soup soyabhurji soyaboiled soyacurry soyakhichdi soyamatar soyapoha soyapulao soyasaute soymilk
  sproutschaat tandoorichicken tawachaat tawafries thali thepla til tilladdu tindasabzi tofubhurji tofusabzi toordal torisabzi tulsiwater upma uraddal
  uttapam vadapav vegbasket vegbiryani vegnoodles vegpulao walnuts warmapple warmmilk watermelon whey
  aampanna appleoatssmoothie beetcarrotjuice belsharbat chanasalad chikki chocobananashake datealmondshake dryfruitladdu eggparatha eggroll fruitbowl
  grapes kokumsharbat lemoncoriandersoup makhanabadamshake makkiroti mangocurdsmoothie oatsbananashake palakbananasmoothie paneerroll
  papayacurdsmoothie pbbananashake pear pesarattu pomegranate ragiidli rajmarice ravaidli sarsonsaag sattubananashake soyabananashake soyaroll
  sunflowerseeds tomatosoup vegappe vegseviyan
  achar akkiroti aloobaingan alootikki anjeer appam arbipatta avial babycornmasala badammilk barfi bathuasaag beansporiyal beetsalad ber bhakri
  bharwabaingan bharwabhindi bhujia bisibele boondiraita breadjam breadomelette breadpakora breadupma brownie cabbageporiyal cashews chanajor
  chicken65 chickenkeema chickenkorma chickensoup chikoo chillichicken chillipaneer chillipotato chokha cholebhature coconutrice cornflakes dabeli
  dahipuri dahivada dalbaati dalmethi dalparatha dragonfruit dumaloo eggbiryani falooda fishfry freshfig friedegg friedmomos friedrice gajarhalwa
  garlicbread gawarphali gheespoon ghevar ghugni gobimasala gobiparatha gudpiece gujiya hakkahome hakkanoodles haleem handvo homeburger homepasta
  hotsoursoup idiyappam imlichutney jamun jeeraaloo kachakela kachori kachumber kadhipakora kajukatli kalachanacurry kamalkakdi kamrakh kelakofta
  khakhra khandvi kulcha kulfi kulthidal lachhaparatha lalsaag laukikofta laukiraita litchi littichokha macaroni malaikofta malpua manchurian marie
  masalapapad matarpulao mathri matkiusal methimalai methimuthia methiparatha misalpav mishtidoi mixednuts mooliparatha moolisabzi moonghalwa muesli
  murmurachivda mushroommasala mushroomsoup muttonkeema mysorepak nachos namkeen navratankorma nuggets onionparatha palakchicken palaksoup
  paneerbutter paneerdosa paneerpulao paneertikkamasala papad papdichaat pastawhite pav peda phirni pista plum pohachivda pongal prawncoconut
  pudinachutney puranpoli puttu rabri ragiroti rajgiraroti rasam rasgulla rasmalai ravadosa ripejackfruit roganjosh rosemilk rumaliroti rusk
  sabudanakhichdi sabudanavada sabutmoong sahjan samakrice sandesh sattuparatha seekhkebab semsabzi seviyankheer sevpuri shahipaneer sheera shrikhand
  singhara sitaphal soanpapdi soyakeema springroll sugarcanejuice sujichilla suransabzi sweetcornsoup tamarindrice tandooriroti tehri thalipeeth
  thandai tomatochutney tomatorice undhiyu vegcutlet vegkolhapuri vegpuff vegstew
  acharipaneer aloobhindi aloochana aloomatarsandwich aloomushroom alooparwal aloopattagobi aloopyaz alooraita aloosoya anarapplejuice anarcucumbersalad
  anarraita applesandwich applewalnutsalad avocadosalad bananapbsandwich bananaraita bangdafry bathuaraita beanssalad beetapplejuice beetchilla
  beetorangejuice beetraita beetrootsandwich belphal bengalikhichdi besantoast bhindikadhi blackberries boiledchicken boiledvegsalad bombaygrilled
  broccolisalad broccolisoup brownricekhichdi cabbagesalad carrotapplejuice carrotbeetjuice carrotbeetsalad carrotcucumbersalad carrotgingerjuice
  carrotlemonsalad carrotmoolisalad carrotmoongsalad carrotpeanutsalad carrotraisinsalad carrotraita chakotra chanadalcutlet chanadalkhichdi
  chanadalsoup chanapaneersalad chanasandwich cheesechutneysandwich cheeseomelette chickenclubsandwich chickencornsoup chickencutlet chickendalsoup
  chickenliver chickenmayosandwich chickenricebowl chickensalad chickenstew chickentikkasandwich chilkakhichdi chillicheesetoast chillisoya chillitofu
  chocolatesandwich cholecutlet cholesoup coconutmalai corncheesesandwich cornsalad cornsandwich crabcurry cucumberapplejuice cucumberpeanutsalad
  cucumbersandwich curdnutsbowl dahialoo dahisandwich dietsandwich drymoongdal edamame eggbhurjisandwich eggchaat eggcheesesandwich eggcutlet eggdosa
  eggkhichdi eggmayosandwich eggsalad eggsoup eggwhitebhurji elaichibanana fishcutlet fishsoup fishtikka freshkhajoor gangaimli garlicprawns garlicraita
  grapefruit grapesmintjuice greeksalad greenapple greengrapes grilledfish grilledsalmon guavaorangejuice gujaratikadhi harabharacutlet hariyalichicken
  hummus jamrul jowarchilla jowarkhichdi kachchasandwich kadaichicken kaith kalachanacutlet kalachanasalad kalachanasoup kalimirchchicken karonda
  kiwicucumberjuice kosambari kulthisoup lachhapyaz laukichilla laukikhichdi laukimoong laukimoongsoup laxmanphal lemonpepperchicken lettucesalad
  lobiacutlet lobiasalad lobiasoup longan lowfatpaneer maharashtriankadhi mangojuice mangosalad mangosteen masalaeggs masalatoast masoorchilla
  masoorcutlet masoorkhichdi masoorsoup matarsoup matartofu methichilla methikadhi methikhichdi mixdalchilla mixdalcutlet mixdalkhichdi mixdalsoup
  mixsproutsusal moolisalad moongappe moongcurry moongdalfry moongdhokla moongidli moongkadhi moongkebab moongpalaksoup moongparatha moongsandwich
  moongsprouts moongtikki moonguttapam mushroomcapsicumsandwich mushroomcheesesandwich mushroomchilla mushroomsandwich muttoncutlet muttonsoup nectarine
  oatschilla oatskhichdi oatspaneercutlet onionraita orangebeetsalad palakchilla palakcornsandwich palakkadhi palakmoong palakomelette
  palakpineapplejuice palakraita palaksalad palaktofu paneerbhurjisandwich paneercutlet paneerkhichdi paneermoongchilla paneeromelette paneerpepper
  paneerproteinsalad paneerproteinsandwich paneersalad paneersoup paneertikkasandwich papayapineapplejuice pastasalad peachjuice peanutchaat
  pineapplemintjuice pineappleraita pizzasandwich plaintomatojuice plantshake plumjuice prawncutlet prawnpepper prawnsoup proteinbar pudinaraita
  quaileggs quinoachilla quinoacutlet quinoakhichdi quinoapulao quinoasalad quinoaupma ragichilla rajasthanikadhi rajmacutlet rajmasalad rajmasandwich
  rajmasoup rambutan ramphal rasbhari raspberries ravatoast rawmangojuice rawpapayasalad redbanana rohucurry sabutkhichdi sabutmoongsoup sahjandalsoup
  sattuchilla sattucutlet schezwanpaneersandwich seekhmutton sevsandwich sindhikadhi skimmedmilk soyachilla soyacutlet soyakeemasandwich soyanuts
  soyapaneercutlet soyasalad soyasoup soyatikka soyaupma sproutsbhel sproutschilla sproutskhichdi sproutspoha sproutssalad sproutssandwich sproutssoup
  squidfry steamedfish sukhialoo tawachicken tawapaneer tempehfry tofucutlet tofusalad tofusoup tofutikka tomatochilla tomatomasoorsoup tomatoonionsalad
  toorkhichdi toorsoup tunacutlet tunasalad tunasandwich turkeytawa uradsoup vegchilla vegclubsandwich vegmayosandwich vegraita watermelonsalad
  wheybananashake wheyoats
  tandoorichaap seitanfry chaapmasala palakchaap valusal bhattdal pithla threebeans moringadal tofufriedrice lentilpastabowl fishbiryani prawnbiryani
  proteinroti soyaparatha tofuparatha proteinpancake wheypancake peanutoats rajgiraporridge falafel matarchaat soyabhel seedmix hempseeds chaasprotein
  roastedkabuli cholechaat lobiachaat rajmachaat roastedmoong roastedbhatt makhanapeanuts trailmix curdfruit fruitseedbowl vegcurddip applepb datespb
  paneerfruit paneertomato
  milkpowdershake sattumilk duckeggs eggveggies chickenwrap chickenlegs chickenbroccoli chickensukka batertandoori muttonboti muttonchops duckcurry
  saaggosht keemamatar muttonlivermasala katlacurry hilsacurry mathicurry clamsukka oystermasala lobstermasala pomfrettawa surmaitawa rawastikka
  basalemon tilapiatawa nethilifry bombiltawa adrakgudkadha ajwaingudkadha tilgudkadha suvawater
`.trim().split(/\s+/));
const THINGS = new Set('bottle scale water'.split(' '));
const EMOJI = new Set(`
  1f305 1f30b 1f319 1f321-fe0f 1f327-fe0f 1f331 1f334 1f336-fe0f 1f338 1f33d 1f33e 1f33f 1f344 1f345 1f346 1f347 1f348 1f349 1f34a 1f34b 1f34c 1f34e
  1f350 1f354 1f355 1f356 1f357 1f35a 1f35b 1f35c 1f35e 1f35f 1f360 1f362 1f368 1f369 1f36a 1f36b 1f36c 1f372 1f373 1f375 1f37d-fe0f 1f37f 1f382 1f383
  1f388 1f392 1f393 1f3a8 1f3ad 1f3af 1f3b2 1f3b6 1f3bf 1f3c3 1f3c3-200d-2640-fe0f 1f3c3-200d-2642-fe0f 1f3ca 1f3cb-fe0f-200d-2640-fe0f
  1f3cb-fe0f-200d-2642-fe0f 1f3cf 1f3d3 1f3db-fe0f 1f3e0 1f3e1 1f3eb 1f3f8 1f41f 1f44d 1f45f 1f483 1f487 1f48a 1f48c 1f497 1f49a 1f4a1 1f4aa 1f4bb 1f4bc 1f4be
  1f4c5 1f4cb 1f4cc 1f4cf 1f4d6 1f4da 1f4e4 1f4e5 1f4f1 1f4f6 1f4f7 1f501 1f512 1f525 1f53c 1f5d1-fe0f 1f5d3-fe0f 1f60a 1f60b 1f614 1f61f 1f623 1f624 1f634
  1f646 1f695 1f6a3 1f6ab 1f6b2 1f6b4 1f6b6 1f6b6-200d-2640-fe0f 1f6b6-200d-2642-fe0f 1f6bd 1f6c1 1f6cc 1f6cd-fe0f 1f7e0 1f7e2 1f7e4 1f7e8 1f915 1f917
  1f930 1f931 1f932 1f938 1f94a 1f952 1f954 1f955 1f957 1f958 1f95a 1f95b 1f95d 1f95c 1f95e 1f95f 1f963 1f964 1f965 1f966 1f968 1f96a 1f96c 1f96d 1f971
  1f98b 1f990 1f998 1f999 1f9b4 1f9b5 1f9b6 1f9c0 1f9c3 1f9c6 1f9c8 1f9ca 1f9ce-200d-2640-fe0f 1f9d1-200d-1f373 1f9d8 1f9d8-200d-2640-fe0f 1f9e1 1f9e3
  1f9f0 1f9f4 1f9fa 1fa78 1fa7a 1fa91 1fa9c 1faa2 1faab 1fab6 1fad1 1fad3 1fad8 1fadb 1fae7 1faf6 2600-fe0f 2615 2696-fe0f 26a1 26aa 270f-fe0f 2728
  2764-fe0f 2b50 1f380 1f451 1f452 1f45c 1f484 1f485 1f490 1f576-fe0f 1f9f8 1faa5 1f50a 1f514 23f0
  1f3e5 1f3e6 1f4ca 1f69c 1f6e1-fe0f 1f6d2 1f4dd 1f9c2
  1f32d 1f32e 1f32f 1f34d 1f351 1f352 1f353 1f35d 1f366 1f370 1f951 1f9c1 1f9cb 1fad0
`.trim().split(/\s+/));

const codeOf = (text, keep) => [...text].filter((c) => keep || c !== '\uFE0F').map((c) => c.codePointAt(0).toString(16)).join('-');
export function pictureOf(what) {
  if (!what) return null;
  if (typeof what === 'object') return FOODS.has(what.id) ? `img/food/${what.id}.webp` : pictureOf(what.icon);
  if (THINGS.has(what)) return `img/things/${what}.webp`;
  if (FOODS.has(what)) return `img/food/${what}.webp`;
  const code = [codeOf(what, true), codeOf(what)].find((c) => EMOJI.has(c));
  return code ? `img/e/${code}.webp` : null;
}
export const allPictures = () => [...POSES.map(poseFile), ...[...THINGS].map((x) => `img/things/${x}.webp`), ...[...FOODS].map((x) => `img/food/${x}.webp`), ...[...EMOJI].map((x) => `img/e/${x}.webp`)];
