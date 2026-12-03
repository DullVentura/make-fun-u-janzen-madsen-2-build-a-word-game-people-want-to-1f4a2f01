// The word bank: every word is split into its spoken syllables, with the
// clue the player forges from. All words, splits and clues are original
// writing for this game. Rounds 1-3 draw from tier 1 (two syllables),
// rounds 4-7 from tier 2 (three), rounds 8-10 from tier 3 (four).
// Each entry also carries decoy syllables: plausible pieces that belong to
// no word in the round, so the rack is never a free sort.
export const TIERS = [
  {
    syllables: 2,
    decoys: 1,
    words: [
      { word: 'ROBOT', parts: ['RO', 'BOT'], clue: 'A machine that moves and works on its own' },
      { word: 'RIVER', parts: ['RI', 'VER'], clue: 'Water that flows across the land to the sea' },
      { word: 'TIGER', parts: ['TI', 'GER'], clue: 'A big striped cat that hunts in the jungle' },
      { word: 'GARDEN', parts: ['GAR', 'DEN'], clue: 'A patch of ground where flowers and food grow' },
      { word: 'ROCKET', parts: ['RO', 'CKET'], clue: 'A ship that blasts people into space' },
      { word: 'PUZZLE', parts: ['PUZ', 'ZLE'], clue: 'A game where scattered pieces fit into one picture' },
      { word: 'COFFEE', parts: ['COF', 'FEE'], clue: 'A hot dark drink brewed from roasted beans' },
      { word: 'DRAGON', parts: ['DRA', 'GON'], clue: 'A fire-breathing beast from old legends' },
      { word: 'ISLAND', parts: ['IS', 'LAND'], clue: 'Land with water all around it' },
      { word: 'MIRROR', parts: ['MIR', 'ROR'], clue: 'Glass that shows your own face back to you' },
      { word: 'CASTLE', parts: ['CAS', 'TLE'], clue: 'A stone fortress where kings once lived' },
      { word: 'WINTER', parts: ['WIN', 'TER'], clue: 'The coldest season, when snow may fall' },
      { word: 'SILVER', parts: ['SIL', 'VER'], clue: 'A shiny grey-white metal for coins and rings' },
      { word: 'CANDLE', parts: ['CAN', 'DLE'], clue: 'A stick of wax that burns to give light' },
      { word: 'MONKEY', parts: ['MON', 'KEY'], clue: 'A tree-climbing animal with a long tail' },
      { word: 'TURTLE', parts: ['TUR', 'TLE'], clue: 'A slow animal that carries its home on its back' },
      { word: 'PLANET', parts: ['PLA', 'NET'], clue: 'A world that circles a star, like Earth' },
      { word: 'GUITAR', parts: ['GUI', 'TAR'], clue: 'A stringed instrument you strum and pluck' },
      { word: 'PENGUIN', parts: ['PEN', 'GUIN'], clue: 'A flightless bird that waddles on ice' },
      { word: 'DOLPHIN', parts: ['DOL', 'PHIN'], clue: 'A clever sea mammal that leaps from the waves' },
    ],
    decoyPool: ['ZOR', 'QUA', 'VEX', 'NIX', 'BLU', 'TRA'],
  },
  {
    syllables: 3,
    decoys: 2,
    words: [
      { word: 'LIBRARY', parts: ['LI', 'BRA', 'RY'], clue: 'A quiet hall full of books you can borrow' },
      { word: 'VOLCANO', parts: ['VOL', 'CA', 'NO'], clue: 'A mountain that can erupt with fire and ash' },
      { word: 'ELEPHANT', parts: ['EL', 'E', 'PHANT'], clue: 'The largest land animal, with a trunk and tusks' },
      { word: 'COMPUTER', parts: ['COM', 'PU', 'TER'], clue: 'A machine that runs programs and stores files' },
      { word: 'BUTTERFLY', parts: ['BUT', 'TER', 'FLY'], clue: 'An insect with bright wings, once a caterpillar' },
      { word: 'HOSPITAL', parts: ['HOS', 'PI', 'TAL'], clue: 'A place where doctors heal the sick' },
      { word: 'CHOCOLATE', parts: ['CHOC', 'O', 'LATE'], clue: 'A sweet treat made from cacao beans' },
      { word: 'ADVENTURE', parts: ['AD', 'VEN', 'TURE'], clue: 'An exciting journey into the unknown' },
      { word: 'TELEPHONE', parts: ['TEL', 'E', 'PHONE'], clue: 'A device for talking to someone far away' },
      { word: 'UMBRELLA', parts: ['UM', 'BREL', 'LA'], clue: 'A canopy that keeps the rain off you' },
      { word: 'CARPENTER', parts: ['CAR', 'PEN', 'TER'], clue: 'A builder who shapes wood into homes and furniture' },
      { word: 'KANGAROO', parts: ['KAN', 'GA', 'ROO'], clue: 'An Australian jumper with a pouch for its baby' },
      { word: 'CROCODILE', parts: ['CROC', 'O', 'DILE'], clue: 'An armoured river hunter with a toothy grin' },
      { word: 'MAGAZINE', parts: ['MAG', 'A', 'ZINE'], clue: 'A glossy book of stories and pictures, sold monthly' },
      { word: 'PINEAPPLE', parts: ['PINE', 'AP', 'PLE'], clue: 'A spiky tropical fruit, sweet and golden inside' },
      { word: 'STRAWBERRY', parts: ['STRAW', 'BER', 'RY'], clue: 'A small red fruit with seeds on its skin' },
      { word: 'ASTRONAUT', parts: ['AS', 'TRO', 'NAUT'], clue: 'A traveller who journeys beyond Earth' },
      { word: 'TELESCOPE', parts: ['TEL', 'E', 'SCOPE'], clue: 'A tube of lenses that brings far stars close' },
      { word: 'VIOLIN', parts: ['VI', 'O', 'LIN'], clue: 'A small stringed instrument played with a bow' },
      { word: 'TORNADO', parts: ['TOR', 'NA', 'DO'], clue: 'A spinning funnel of wind that touches the ground' },
      { word: 'HURRICANE', parts: ['HUR', 'RI', 'CANE'], clue: 'A giant storm with winds that howl for days' },
      { word: 'PYRAMID', parts: ['PYR', 'A', 'MID'], clue: 'A stone tomb of the pharaohs, rising from the desert' },
      { word: 'PARACHUTE', parts: ['PAR', 'A', 'CHUTE'], clue: 'A canopy that lets you float gently down from the sky' },
      { word: 'SUBMARINE', parts: ['SUB', 'MA', 'RINE'], clue: 'A ship that dives and sails beneath the waves' },
      { word: 'SKELETON', parts: ['SKEL', 'E', 'TON'], clue: 'The frame of bones that holds a body up' },
    ],
    decoyPool: ['ZUM', 'FRO', 'KEL', 'WOB', 'JIN', 'YAR'],
  },
  {
    syllables: 4,
    decoys: 2,
    words: [
      { word: 'HELICOPTER', parts: ['HEL', 'I', 'COP', 'TER'], clue: 'An aircraft that lifts straight up on spinning blades' },
      { word: 'ALLIGATOR', parts: ['AL', 'LI', 'GA', 'TOR'], clue: 'A swamp hunter with a broad snout and armoured back' },
      { word: 'CATERPILLAR', parts: ['CAT', 'ER', 'PIL', 'LAR'], clue: 'A crawling larva that will one day grow wings' },
      { word: 'WATERMELON', parts: ['WA', 'TER', 'MEL', 'ON'], clue: 'A giant green fruit, red and juicy inside' },
      { word: 'CELEBRATION', parts: ['CEL', 'E', 'BRA', 'TION'], clue: 'A joyful party for a happy day' },
      { word: 'INFORMATION', parts: ['IN', 'FOR', 'MA', 'TION'], clue: 'Facts and news that tell you what you need to know' },
      { word: 'CHAMELEON', parts: ['CHA', 'ME', 'LE', 'ON'], clue: 'A lizard that changes colour to hide in plain sight' },
      { word: 'RHINOCEROS', parts: ['RHI', 'NOC', 'ER', 'OS'], clue: 'A grey giant with a horn on its nose' },
      { word: 'TELEVISION', parts: ['TEL', 'E', 'VI', 'SION'], clue: 'A box that shows moving pictures and stories' },
      { word: 'KALEIDOSCOPE', parts: ['KA', 'LEI', 'DO', 'SCOPE'], clue: 'A tube of mirrors that turns light into patterns' },
      { word: 'ESCALATOR', parts: ['ES', 'CA', 'LA', 'TOR'], clue: 'A moving staircase that carries you between floors' },
      { word: 'THERMOMETER', parts: ['THER', 'MOM', 'E', 'TER'], clue: 'A tool that measures how hot or cold it is' },
      { word: 'DISCOVERY', parts: ['DIS', 'COV', 'ER', 'Y'], clue: 'Finding something new that no one knew before' },
      { word: 'EXPLORATION', parts: ['EX', 'PLO', 'RA', 'TION'], clue: 'A journey to map places no one has seen' },
      { word: 'GENERATOR', parts: ['GEN', 'ER', 'A', 'TOR'], clue: 'A machine that makes power from motion or fuel' },
      { word: 'CONSTELLATION', parts: ['CON', 'STEL', 'LA', 'TION'], clue: 'A pattern of stars drawn in the night sky' },
      { word: 'PHOTOGRAPHY', parts: ['PHO', 'TOG', 'RA', 'PHY'], clue: 'The art of catching light in a picture' },
      { word: 'GEOGRAPHY', parts: ['GE', 'OG', 'RA', 'PHY'], clue: 'The study of lands, seas and peoples' },
      { word: 'MATHEMATICS', parts: ['MATH', 'E', 'MAT', 'ICS'], clue: 'The study of numbers, shapes and patterns' },
      { word: 'LIBRARIAN', parts: ['LI', 'BRAR', 'I', 'AN'], clue: 'One who keeps a library’s books in order' },
    ],
    decoyPool: ['ZEP', 'VRO', 'QUIL', 'NAB', 'FEX', 'DRO'],
  },
];

/** Which tier a round draws its word from. */
export function tierForRound(round) {
  if (round <= 3) return TIERS[0];
  if (round <= 7) return TIERS[1];
  return TIERS[2];
}
