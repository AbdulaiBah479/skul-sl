import type { Question } from "../types";
import type { Objective } from "./types";

// Rotate the options by a running count so the right answer is not always first in the source (they are shuffled again at run time).
let turn = 0;
const q = (text: string, options: string[], answer: number, why: string): Question => {
  const k = turn++ % options.length;
  const rotated = options.map((_, i) => options[(i + k) % options.length]);
  return { q: text, options: rotated, answer: (answer - k + options.length) % options.length, why };
};

/**
 * Social Studies skills. Topics follow the themes of the MBSSE "Social Studies (Class 1 – Form 3)" outline syllabus (effective 2020):
 * community, location and districts, West Africa, transport and communication, early humans, the Earth, ecosystems and government.
 * Strand-level only: no teacher has reviewed these questions yet.
 */
export const SOCIAL: Objective[] = [
  {
    id: "ss-community", subject: "social", stage: "lower", title: "Family, community and rules",
    can: "Describe the family and community, the services in a community and why rules matter.",
    prereqs: [],
    teach: [
      "A family is a group of people related by blood, marriage or adoption. A community is a group of people living in the same place and sharing things.",
      "Community services help everyone: schools, clinics and hospitals, markets, police, water and roads.",
      "Rules keep us safe and fair at home, in school and in the community. Breaking rules can hurt others.",
      "Good members of a community help others, keep the place clean and respect elders and one another.",
    ],
    worked: { problem: "Name two services in a community and who they help.", steps: ["A clinic helps sick people.", "A school helps children learn."] },
    items: [
      q("A group of people living in the same place is a", ["community", "rock", "market", "river"], 0, "That describes a community."),
      q("Which place treats sick people?", ["a clinic", "a stadium", "a bakery", "a bus park"], 0, "Clinics and hospitals provide health care."),
      q("Why do schools have rules?", ["to keep everyone safe and fair", "to make learners sad", "to stop learning", "for no reason"], 0, "Rules protect and treat people fairly."),
      q("A family is people", ["who never meet", "related by blood, marriage or adoption", "who only play football", "in another country only"], 1, "That is what a family is."),
      q("A good community member", ["litters the street", "helps keep the place clean", "ignores elders", "breaks rules"], 1, "Care for the shared place is good citizenship."),
      q("Which is a community service?", ["a school", "a toy", "a mobile game", "a cloud"], 0, "Schools serve the community."),
    ],
  },
  {
    id: "ss-map-skills", subject: "social", stage: "upper", title: "Maps, directions and map keys",
    can: "Use the compass points, map keys and scale to read a simple map.",
    prereqs: ["ss-community"],
    teach: [
      "The four main (cardinal) directions are North, East, South and West. Between them: North-East, South-East, South-West, North-West.",
      "A map is a drawing of an area from above. The key (legend) explains the symbols, and the title tells what the map shows.",
      "Scale shows how distance on the map matches real distance, for example 1 cm = 10 km.",
      "To find a place: use the direction, the key and the scale together.",
    ],
    worked: { problem: "On a map 1 cm = 10 km. Two towns are 3 cm apart. How far apart are they?", steps: ["Each centimetre is 10 km.", "3 × 10 = 30 km."] },
    items: [
      q("Which direction is opposite to North?", ["East", "West", "South", "North-East"], 2, "South is opposite north."),
      q("The key on a map explains the", ["symbols", "weather tomorrow", "date only", "price"], 0, "The key says what each symbol means."),
      q("On a map 1 cm = 10 km. Two towns are 3 cm apart. The real distance is", ["13 km", "30 km", "3 km", "300 km"], 1, "3 × 10 = 30 km."),
      q("Which is a cardinal direction?", ["North-East", "East", "Up", "Left"], 1, "East is one of the four main directions."),
      q("A map is a drawing of an area seen from", ["above", "the side only", "memory only", "underground"], 0, "Maps show a bird's-eye view."),
      q("The direction halfway between North and West is", ["South-East", "North-West", "North-East", "South-West"], 1, "That is north-west."),
    ],
  },
  {
    id: "ss-sl-geography", subject: "social", stage: "upper", title: "Sierra Leone: location, regions and districts",
    can: "Describe where Sierra Leone is, name its capital, regions and neighbours, and read about its districts.",
    prereqs: ["ss-community"],
    teach: [
      "Sierra Leone is in West Africa on the Atlantic Ocean. Its capital and largest city is Freetown. Its neighbours are Guinea (north and east) and Liberia (south-east).",
      "The country has 16 districts, grouped into five regions: Northern, North West, Southern, Eastern and the Western Area.",
      "The country became independent from Britain on 27 April 1961. English is the official language and the currency is the leone.",
      "Each district has a district headquarters town and local councils that provide services.",
    ],
    worked: { problem: "Which country lies to the north and east of Sierra Leone?", steps: ["Look at the map: the long border runs along the north and east.", "That is Guinea."] },
    items: [
      q("What is the capital of Sierra Leone?", ["Bo", "Kenema", "Freetown", "Makeni"], 2, "Freetown is the capital."),
      q("Sierra Leone is found in", ["West Africa", "East Africa", "Europe", "Asia"], 0, "It is on the west coast of Africa."),
      q("How many districts does Sierra Leone have?", ["12", "14", "16", "18"], 2, "The syllabus lists 16 districts."),
      q("Which country is a neighbour of Sierra Leone?", ["Liberia", "Kenya", "Egypt", "Chad"], 0, "Liberia is to the south-east."),
      q("Sierra Leone became independent on", ["27 April 1961", "1 January 1900", "4 July 1776", "15 March 1990"], 0, "Independence Day is 27 April."),
      q("Which ocean borders Sierra Leone?", ["Indian Ocean", "Atlantic Ocean", "Arctic Ocean", "Pacific Ocean"], 1, "It lies on the Atlantic coast."),
    ],
  },
  {
    id: "ss-west-africa", subject: "social", stage: "upper", title: "West Africa: position, physical features and climate",
    can: "Locate West Africa, name major features and describe the climate and seasons.",
    prereqs: ["ss-sl-geography", "ss-map-skills"],
    teach: [
      "West Africa lies on the western side of Africa, with the Sahara Desert to the north, the Atlantic Ocean to the west and the Gulf of Guinea to the south.",
      "Main features: the River Niger (the longest river in West Africa), the River Senegal and the River Gambia, the Futa Jallon highlands, and the Sahel and savanna grasslands.",
      "The south has a hot, wet tropical climate with forest. Moving north it becomes drier: savanna, then the Sahel, then desert.",
      "Sierra Leone has two main seasons: the rainy season (about May to October) and the dry season (about November to April), with the dusty Harmattan wind from the Sahara in December to February.",
    ],
    worked: { problem: "Why is the north of West Africa drier than the south?", steps: ["The north is close to the Sahara Desert.", "The south is near the ocean and gets more rain."] },
    items: [
      q("Which desert lies to the north of West Africa?", ["Kalahari", "Sahara", "Namib", "Gobi"], 1, "The Sahara is north of West Africa."),
      q("The longest river in West Africa is the", ["Nile", "Congo", "Niger", "Zambezi"], 2, "The Niger flows through several West African countries."),
      q("The Harmattan is a", ["dry, dusty wind", "river", "type of rice", "mountain"], 0, "It blows from the Sahara in the dry season."),
      q("Sierra Leone's rainy season is roughly", ["November to April", "May to October", "all year", "January only"], 1, "The rains come from about May to October."),
      q("Moving north in West Africa, the climate generally becomes", ["wetter", "drier", "colder than the Arctic", "exactly the same"], 1, "It gets closer to the desert."),
      q("The Gulf of Guinea is on the", ["north of West Africa", "south of West Africa", "inside Sahara", "east of Asia"], 1, "It borders the southern coast."),
    ],
  },
  {
    id: "ss-transport", subject: "social", stage: "upper", title: "Transport and communication",
    can: "Name ways of transport and communication and explain their importance and problems.",
    prereqs: ["ss-sl-geography"],
    teach: [
      "Transport moves people and goods: road (cars, buses, okadas, keke), water (boats, ferries), air (planes) and rail.",
      "Communication passes messages: talking, letters, radio, television, newspapers, telephones, the internet and social media.",
      "Good transport and communication help trade, health care, education, government and keep families in touch.",
      "Problems include bad roads, accidents, high fares, poor network and the spread of false news. Road safety rules save lives.",
    ],
    worked: { problem: "Which transport is fastest for travelling between countries?", steps: ["Air travel covers long distances quickly.", "Aeroplanes are fastest."] },
    items: [
      q("Which is a means of water transport?", ["a ferry", "a bicycle", "a motorbike", "a train"], 0, "Ferries carry people on water."),
      q("A radio is used for", ["communication", "ploughing", "cooking", "swimming"], 0, "It broadcasts messages."),
      q("Which is a benefit of good roads?", ["goods reach markets faster", "more accidents always", "no trade", "closed schools"], 0, "Better roads speed up trade."),
      q("Which is a problem of transport?", ["road accidents", "faster trade", "easier visits", "cheap fares only"], 0, "Accidents are a common problem."),
      q("Which of these is a modern way of communication?", ["the internet", "smoke signals", "a drum only", "none"], 0, "Internet messages travel instantly."),
      q("Fast long-distance travel is best done by", ["air", "walking", "canoe", "bicycle"], 0, "Planes travel fastest."),
    ],
  },
  {
    id: "ss-citizenship", subject: "social", stage: "upper", title: "Citizenship: rights and responsibilities",
    can: "Explain what a citizen is, and give examples of rights and responsibilities.",
    prereqs: ["ss-community"],
    teach: [
      "A citizen is a person who belongs to a country by birth, descent or registration, and who has rights and duties.",
      "Rights are things every person should have or be free to do: the right to life, education, health care, and to be protected from harm.",
      "Responsibilities are what we must do: obey the law, pay taxes where required, respect others, protect public property and vote when old enough.",
      "Rights and responsibilities go together. Enjoying your own rights means respecting the rights of others.",
    ],
    worked: { problem: "Is going to school a right or a responsibility?", steps: ["Every child has the right to education.", "Attending and working hard is also a responsibility, so it is both."] },
    items: [
      q("A citizen is a person who", ["belongs to a country with rights and duties", "lives nowhere", "has no rights", "is always a visitor"], 0, "Citizens belong to a country."),
      q("Which is a responsibility of a citizen?", ["obeying the law", "breaking the law", "damaging a road", "ignoring neighbours"], 0, "Obeying the law is a duty."),
      q("Which is a right of a child?", ["the right to education", "the right to harm others", "the right to skip all rules", "the right to burn a school"], 0, "Education is a child's right."),
      q("Rights and responsibilities", ["go together", "are never connected", "cancel each other", "apply to nobody"], 0, "Rights come with duties to others."),
      q("Protecting public property is a", ["responsibility", "crime", "joke", "waste"], 0, "We all share public things."),
      q("Voting is a duty of", ["adult citizens", "babies", "visitors only", "nobody"], 0, "Citizens who are old enough should vote."),
    ],
  },
  {
    id: "ss-early-humans", subject: "social", stage: "jss", title: "Early humans, the Stone Age and the first towns",
    can: "Describe how early people lived, how farming changed life and why towns grew.",
    prereqs: ["ss-citizenship"],
    teach: [
      "Early humans lived in the Stone Age, when tools were made of stone, bone and wood. The Stone Age is split into the Early, Middle and Late Stone Age.",
      "Early people were hunters and gatherers. They moved from place to place to find food, used fire, and lived in caves or simple shelters.",
      "Later people began to grow crops and keep animals. This is the agricultural revolution. They settled in one place, so villages grew.",
      "Surplus food let some people become craftspeople and traders. This led to towns (urbanisation), trade, new tools and governments.",
    ],
    worked: { problem: "Why did people start settling in villages?", steps: ["Farming gave them food in one place.", "They no longer had to wander to hunt, so they settled."] },
    items: [
      q("Early people in the Stone Age made tools from", ["stone, bone and wood", "plastic", "steel only", "glass"], 0, "That is why it is called the Stone Age."),
      q("People who live by hunting animals and gathering wild foods are", ["farmers", "hunter-gatherers", "traders", "teachers"], 1, "They found food in the wild."),
      q("What made people settle in one place?", ["farming", "television", "cars", "telephones"], 0, "Growing crops tied them to one place."),
      q("A surplus of food allowed", ["some people to do other work such as crafts and trade", "nobody to work", "all farming to stop", "no villages"], 0, "Extra food freed people to specialise."),
      q("The growth of towns is called", ["urbanisation", "migration to space", "farming", "hunting"], 0, "Urbanisation means growth of towns and cities."),
      q("Early people used fire to", ["cook food and keep warm", "send emails", "ride bicycles", "build planes"], 0, "Fire gave warmth, light and cooked food."),
    ],
  },
  {
    id: "ss-earth", subject: "social", stage: "jss", title: "The Earth: shape, rotation, seasons and position",
    can: "Explain day and night and the seasons, and locate places by latitude and longitude.",
    prereqs: ["ss-map-skills"],
    teach: [
      "The Earth is nearly round (a sphere). It spins on its axis once in about 24 hours (rotation), which gives day and night.",
      "It travels round the Sun once in about 365¼ days (revolution). Because the axis is tilted, different places get more or less sunlight through the year, which gives seasons.",
      "Latitude lines run east–west and measure distance north or south of the Equator (0°). Longitude lines run north–south and measure east or west of the Prime Meridian (0°, through Greenwich).",
      "Sierra Leone is just north of the Equator, so it is hot all year with a wet and a dry season.",
    ],
    worked: { problem: "What causes day and night?", steps: ["The Earth spins once every 24 hours.", "The side facing the Sun has day and the other side has night."] },
    items: [
      q("Day and night are caused by the Earth's", ["rotation", "revolution", "shape only", "moon"], 0, "Spinning on its axis gives day and night."),
      q("The Earth goes once round the Sun in about", ["24 hours", "30 days", "365¼ days", "10 years"], 2, "That is a year."),
      q("The Equator is the line of", ["0° latitude", "0° longitude", "90° north", "180° east"], 0, "The Equator is 0° latitude."),
      q("The Prime Meridian is the line of", ["0° longitude", "0° latitude", "90° south", "the Sun"], 0, "It passes through Greenwich."),
      q("Seasons happen because the Earth's axis is", ["tilted", "flat", "square", "missing"], 0, "The tilt changes how sunlight falls through the year."),
      q("Lines of latitude run", ["east–west", "north–south", "diagonally only", "up and down"], 0, "Latitudes run east to west and are measured north or south."),
    ],
  },
  {
    id: "ss-government", subject: "social", stage: "jss", title: "Government and how it is organised",
    can: "Name the three arms of government and what each does, and the role of local councils.",
    prereqs: ["ss-citizenship"],
    teach: [
      "Government makes and applies the rules for a country. In Sierra Leone it has three arms: the Executive, the Legislature (Parliament) and the Judiciary.",
      "The Executive (the President, Vice-President and ministers) runs the country and carries out the laws. The Legislature makes the laws. The Judiciary (courts and judges) explains the laws and settles disputes.",
      "Separating the arms stops any one person or group from having too much power.",
      "Local councils run services in districts and towns, such as markets, waste and local roads. Citizens choose leaders in elections.",
    ],
    worked: { problem: "Which arm of government makes laws?", steps: ["Laws are written and passed in Parliament.", "That is the Legislature."] },
    items: [
      q("Which arm of government makes the laws?", ["Executive", "Legislature", "Judiciary", "Police"], 1, "Parliament is the Legislature."),
      q("Which arm of government settles disputes in court?", ["Judiciary", "Legislature", "Executive", "Media"], 0, "Judges and courts form the Judiciary."),
      q("How many arms of government are there?", ["two", "three", "five", "ten"], 1, "Executive, Legislature and Judiciary."),
      q("The President belongs to the", ["Executive", "Legislature", "Judiciary", "none"], 0, "The Executive runs the country."),
      q("Why are the powers separated?", ["to prevent abuse of power", "to make government slow on purpose", "to create more taxes", "for fun"], 0, "Checks and balances protect citizens."),
      q("Local councils help by", ["providing local services", "making national laws", "judging national crimes", "printing money"], 0, "They run markets, waste collection and more."),
    ],
  },
  {
    id: "ss-economy", subject: "social", stage: "jss", title: "Needs, wants, production and trade",
    can: "Tell needs from wants, explain scarcity, and describe production, consumption and trade.",
    prereqs: ["ss-community"],
    teach: [
      "Needs are things we must have to live: food, water, shelter, clothing. Wants are things we would like but can live without: a new phone, toys.",
      "Resources are limited but wants are unlimited. This is scarcity, so we must choose, and what we give up is the opportunity cost.",
      "Production makes goods (rice, shoes) or services (teaching, transport). Consumers use them. Money lets us buy and sell instead of swapping (barter).",
      "Trade inside a country is internal trade; trade with other countries is external trade (exports leave, imports come in). Saving some income helps in the future.",
    ],
    worked: { problem: "Is a mobile phone a need or a want?", steps: ["A person can live without a phone.", "So a phone is usually a want, though it can be useful."] },
    items: [
      q("Which of these is a basic need?", ["food", "a video game", "a bicycle", "jewellery"], 0, "People must eat to live."),
      q("Goods that a country sells to other countries are", ["exports", "imports", "gifts", "taxes"], 0, "Exports leave the country."),
      q("Scarcity means", ["resources are limited but wants are unlimited", "there is too much of everything", "nothing is needed", "all goods are free"], 0, "We cannot have everything, so we choose."),
      q("Exchanging goods without money is called", ["barter", "banking", "tax", "budgeting"], 0, "Barter is swapping goods."),
      q("Teaching is an example of a", ["service", "raw material", "export crop", "tool"], 0, "A service is work done for others."),
      q("Buying goods from another country is called", ["importing", "exporting", "saving", "barter only"], 0, "Imports come into the country."),
    ],
  },
  {
    id: "ss-environment", subject: "social", stage: "jss", title: "Ecosystems, environmental problems and conservation",
    can: "Describe an ecosystem, name environmental problems in West Africa and ways to protect the environment.",
    prereqs: ["ss-west-africa"],
    teach: [
      "An ecosystem is a community of living things and the non-living things around them, such as a forest, a mangrove swamp or a river.",
      "Environmental problems: deforestation (cutting trees), soil erosion, bush burning, pollution, overfishing, desert spreading south (desertification) and climate change.",
      "Climate change is caused mainly by burning fuels that add greenhouse gases. It brings heavier floods, stronger storms and hotter weather, and low-lying coasts such as Freetown's are at risk.",
      "Ways to protect the environment: plant trees, reduce and recycle waste, avoid bush burning, use clean energy and follow fishing and forestry laws.",
    ],
    worked: { problem: "Name one effect of cutting down forests.", steps: ["Without trees, rain washes the soil away and habitats are lost.", "So deforestation causes soil erosion and loss of wildlife."] },
    items: [
      q("Cutting down large areas of trees is called", ["deforestation", "irrigation", "fertilising", "reforestation"], 0, "Deforestation destroys forests."),
      q("Which action protects the environment?", ["planting trees", "bush burning", "dumping waste in rivers", "overfishing"], 0, "Trees protect soil and give oxygen."),
      q("A forest with its plants, animals and soil is an", ["ecosystem", "airport", "mine only", "market"], 0, "It is a community of living and non-living things."),
      q("Desertification means the", ["desert spreading into fertile land", "desert becoming a lake", "soil becoming richer", "forest growing larger"], 0, "Dry land spreads."),
      q("Which gas added by burning fuels causes global warming?", ["carbon dioxide", "oxygen", "nitrogen", "helium"], 0, "Carbon dioxide is a major greenhouse gas."),
      q("Overfishing causes", ["fish stocks to fall", "more fish forever", "rain", "stronger soil"], 0, "Taking too many fish leaves too few to breed."),
    ],
  },
];
