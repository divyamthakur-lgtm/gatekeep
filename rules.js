// GATEKEEP — 365-Day Deterministic Club Rule Engine (Full Year, Verified Against ENABLE1)
(function (global) {
  const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
  const TOP_ROW = new Set('qwertyuiop'.split(''));
  const HOME_ROW = new Set('asdfghjkl'.split(''));
  const BOT_ROW = new Set('zxcvbnm'.split(''));
  const LEFT_HAND = new Set('qwertasdfgzxcvb'.split(''));
  const RIGHT_HAND = new Set('yuiophjklnm'.split(''));
  const SYMMETRIC_V = new Set('ahimotuvwxy'.split(''));
  const SYMMETRIC_H = new Set('bcdehikox'.split(''));
  const STRAIGHT_ONLY = new Set('aefhiklmntvwxyz'.split(''));
  const LOOP_LETTERS = new Set('abdopqr'.split(''));
  const SCRABBLE = {
    a:1,b:3,c:3,d:2,e:1,f:4,g:2,h:4,i:1,j:8,k:5,l:1,m:3,
    n:1,o:1,p:3,q:10,r:1,s:1,t:1,u:1,v:4,w:4,x:8,y:4,z:10
  };
  const COLORS = ['red','blue','green','gold','pink','gray','grey','tan','cyan','teal','plum','lime','jade','rose','rust','ruby','navy'];
  const ANIMALS = ['cat','dog','ant','ape','bat','bee','cow','cub','eel','elk','emu','fox','hen','hog','owl','pig','ram','rat','yak','bear','bird','boar','bull','crow','deer','dove','duck','fish','frog','goat','hare','hawk','lion','lynx','mole','moth','mule','newt','orca','puma','seal','swan','toad','wasp','wolf','worm'];
  const NUMBERS = ['one','two','three','four','five','six','seven','eight','nine','ten','zero'];
  const BODY_PARTS = ['arm','ear','eye','jaw','leg','lip','rib','toe','chin','face','foot','hand','head','heel','knee','neck','nose','palm','shin','skin','back','brow','calf'];
  const DRINKS_FOOD = ['tea','pie','ham','jam','oat','pea','nut','oil','ice','ale','rum','gin','egg','cod','fig','yam','bun','rye'];
  const PRONOUNS = ['she','her','him','his','our','you','who','the'];
  const PRIMES = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23]);

  function clean(word) {
    return String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  }
  function countVowels(w) { let c = 0; for (const ch of w) if (VOWELS.has(ch)) c++; return c; }
  function hasDouble(w) { for (let i = 0; i < w.length - 1; i++) if (w[i] === w[i + 1]) return true; return false; }
  function hasAdjAlpha(w) { for (let i = 0; i < w.length - 1; i++) if (Math.abs(w.charCodeAt(i) - w.charCodeAt(i + 1)) === 1) return true; return false; }
  function isAlpha(w) { for (let i = 0; i < w.length - 1; i++) if (w.charCodeAt(i) > w.charCodeAt(i + 1)) return false; return w.length >= 2; }
  function isRevAlpha(w) { for (let i = 0; i < w.length - 1; i++) if (w.charCodeAt(i) < w.charCodeAt(i + 1)) return false; return w.length >= 2; }
  function isAltCV(w) { if (w.length < 2) return false; for (let i = 0; i < w.length - 1; i++) if (VOWELS.has(w[i]) === VOWELS.has(w[i + 1])) return false; return true; }
  function isUnique(w) { return new Set(w.split('')).size === w.length; }
  function isPal(w) { return w.length >= 2 && w === w.split('').reverse().join(''); }
  function maxFreq(w) { const m = {}; let mx = 0; for (const ch of w) { m[ch] = (m[ch] || 0) + 1; if (m[ch] > mx) mx = m[ch]; } return mx; }
  function scrabbleScore(w) { let s = 0; for (const ch of w) s += SCRABBLE[ch] || 0; return s; }
  function countInSet(w, s) { let c = 0; for (const ch of w) if (s.has(ch)) c++; return c; }
  function distinctVowels(w) { return new Set(w.split('').filter((c) => VOWELS.has(c))).size; }

  function buildTester(kind, arg) {
    switch (kind) {
      case 'double': return (w) => hasDouble(w);
      case 'noDouble': return (w) => !hasDouble(w);
      case 'sameStartEnd': return (w) => w.length >= 2 && w[0] === w[w.length - 1];
      case 'unique': return (w) => w.length >= 2 && isUnique(w);
      case 'hasRepeat': return (w) => !isUnique(w);
      case 'minMaxFreq': return (w) => maxFreq(w) >= arg;
      case 'altCV': return (w) => isAltCV(w);
      case 'alphaOrder': return (w) => isAlpha(w);
      case 'revAlphaOrder': return (w) => isRevAlpha(w);
      case 'palindrome': return (w) => isPal(w);
      case 'adjAlpha': return (w) => hasAdjAlpha(w);
      case 'noAdjAlpha': return (w) => !hasAdjAlpha(w);
      case 'topRow': return (w) => w.length >= 2 && w.split('').every((c) => TOP_ROW.has(c));
      case 'leftHand': return (w) => w.length >= 2 && w.split('').every((c) => LEFT_HAND.has(c));
      case 'rightHand': return (w) => w.length >= 2 && w.split('').every((c) => RIGHT_HAND.has(c));
      case 'homeRowMin': return (w) => countInSet(w, HOME_ROW) >= arg;
      case 'botRowMin': return (w) => countInSet(w, BOT_ROW) >= arg;
      case 'straightCaps': return (w) => w.length >= 2 && w.split('').every((c) => STRAIGHT_ONLY.has(c));
      case 'symV': return (w) => w.length >= 2 && w.split('').every((c) => SYMMETRIC_V.has(c));
      case 'symH': return (w) => w.length >= 2 && w.split('').every((c) => SYMMETRIC_H.has(c));
      case 'noLoops': return (w) => countInSet(w, LOOP_LETTERS) === 0;
      case 'loopsMin': return (w) => countInSet(w, LOOP_LETTERS) >= arg;
      case 'firstHalf': return (w) => w.length >= 2 && w.split('').every((c) => c <= 'm');
      case 'secondHalf': return (w) => w.length >= 2 && w.split('').every((c) => c >= 'n');
      case 'firstBeforeLast': return (w) => w.length >= 2 && w[0] < w[w.length - 1];
      case 'firstAfterLast': return (w) => w.length >= 2 && w[0] > w[w.length - 1];
      case 'hiddenAnimal': return (w) => ANIMALS.some((a) => w.includes(a));
      case 'hiddenColor': return (w) => COLORS.some((c) => w.includes(c));
      case 'hiddenNumber': return (w) => NUMBERS.some((n) => w.includes(n));
      case 'hiddenBody': return (w) => BODY_PARTS.some((b) => w.includes(b));
      case 'hiddenFood': return (w) => DRINKS_FOOD.some((f) => w.includes(f));
      case 'hiddenPronoun': return (w) => PRONOUNS.some((p) => w.includes(p));
      case 'adjVowels': return (w) => /[aeiou]{2}/.test(w);
      case 'noAdjVowels': return (w) => !/[aeiou]{2}/.test(w);
      case 'tripleCons': return (w) => /[^aeiou]{3}/.test(w);
      case 'distinctVowels': return (w) => distinctVowels(w) === arg;
      case 'distinctVowelsMin': return (w) => distinctVowels(w) >= arg;
      case 'moreVowels': return (w) => { const v = countVowels(w); return v > w.length - v; };
      case 'equalVC': return (w) => { const v = countVowels(w); return w.length >= 2 && v === w.length - v; };
      case 'startsVowel': return (w) => w.length >= 1 && VOWELS.has(w[0]);
      case 'endsVowel': return (w) => w.length >= 1 && VOWELS.has(w[w.length - 1]);
      case 'vowelBookends': return (w) => w.length >= 2 && VOWELS.has(w[0]) && VOWELS.has(w[w.length - 1]);
      case 'consBookends': return (w) => w.length >= 2 && !VOWELS.has(w[0]) && !VOWELS.has(w[w.length - 1]);
      case 'secondVowel': return (w) => w.length >= 2 && VOWELS.has(w[1]);
      case 'secondCons': return (w) => w.length >= 2 && !VOWELS.has(w[1]);
      case 'penultVowel': return (w) => w.length >= 2 && VOWELS.has(w[w.length - 2]);
      case 'hasRegex': { const re = new RegExp(arg); return (w) => re.test(w); }
      case 'evenLen': return (w) => w.length >= 2 && w.length % 2 === 0;
      case 'oddLen': return (w) => w.length % 2 === 1;
      case 'mult3Len': return (w) => w.length >= 3 && w.length % 3 === 0;
      case 'primeLen': return (w) => PRIMES.has(w.length);
      case 'evenScrabble': return (w) => scrabbleScore(w) % 2 === 0;
      case 'lenEq': return (w) => w.length === arg;
      case 'lenMin': return (w) => w.length >= arg;
      case 'lenMax': return (w) => w.length <= arg;
      case 'vowelsEq': return (w) => countVowels(w) === arg;
      case 'vowelsMin': return (w) => countVowels(w) >= arg;
      case 'consEq': return (w) => w.length - countVowels(w) === arg;
      case 'scrabbleMin': return (w) => scrabbleScore(w) >= arg;
      case 'noLetter': return (w) => !w.includes(arg);
      case 'hasLetter': return (w) => w.includes(arg);
      case 'bothLetters': return (w) => w.includes(arg[0]) && w.includes(arg[1]);
      case 'neitherLetter': return (w) => !w.includes(arg[0]) && !w.includes(arg[1]);
      case 'hasSub': return (w) => w.includes(arg);
      case 'startRange': return (w) => w.length >= 1 && w[0] >= arg[0] && w[0] <= arg[1];
      case 'endRange': return (w) => w.length >= 1 && w[w.length - 1] >= arg[0] && w[w.length - 1] <= arg[1];
      case 'endsWith': return (w) => w.length >= 1 && w[w.length - 1] === arg;
      case 'startsWith': return (w) => w.length >= 1 && w[0] === arg;
      case 'secondLetter': return (w) => w.length >= 2 && w[1] === arg;
      case 'thirdLetter': return (w) => w.length >= 3 && w[2] === arg;
      case 'letterMin2': return (w) => w.split(arg).length - 1 >= 2;
      case 'reqNoBan': return (w) => w.includes(arg[0]) && !w.includes(arg[1]);
      case 'combo': {
        switch (arg) {
          case 'evenNoE': return (w) => w.length % 2 === 0 && !w.includes('e');
          case 'oddNoA': return (w) => w.length % 2 === 1 && !w.includes('a');
          case 'unique6': return (w) => w.length >= 6 && isUnique(w);
          case 'double6': return (w) => w.length >= 6 && hasDouble(w);
          case 'vowelEven': return (w) => VOWELS.has(w[0]) && w.length % 2 === 0;
          case 'endVowelOdd': return (w) => VOWELS.has(w[w.length - 1]) && w.length % 2 === 1;
          case 'twoVEven': return (w) => countVowels(w) === 2 && w.length % 2 === 0;
          case 'twoVOdd': return (w) => countVowels(w) === 2 && w.length % 2 === 1;
          case 'noE6': return (w) => w.length >= 6 && !w.includes('e');
          case 'noA6': return (w) => w.length >= 6 && !w.includes('a');
          case 'noS6': return (w) => w.length >= 6 && !w.includes('s');
          case 'doubleNoE': return (w) => hasDouble(w) && !w.includes('e');
          case 'threeVUnique': return (w) => countVowels(w) >= 3 && isUnique(w);
          case 'amEven': return (w) => w[0] <= 'm' && w.length % 2 === 0;
          case 'nzOdd': return (w) => w[0] >= 'n' && w.length % 2 === 1;
          case 'endE6': return (w) => w.endsWith('e') && w.length >= 6;
          case 'endR5': return (w) => w.endsWith('r') && w.length >= 5;
          case 'endT5': return (w) => w.endsWith('t') && w.length >= 5;
          case 'endN5': return (w) => w.endsWith('n') && w.length >= 5;
          case 'endY5': return (w) => w.endsWith('y') && w.length >= 5;
          case 'midVowel': return (w) => w.length % 2 === 1 && VOWELS.has(w[Math.floor(w.length / 2)]);
          case 'midCons': return (w) => w.length % 2 === 1 && !VOWELS.has(w[Math.floor(w.length / 2)]);
          case 'scrabOdd10': return (w) => { const s = scrabbleScore(w); return s >= 10 && s % 2 === 1; };
          case 'twoRepeats': return (w) => { const m = {}; for (const c of w) m[c] = (m[c] || 0) + 1; return Object.values(m).filter((v) => v >= 2).length >= 2; };
        }
      }
      default: return () => false;
    }
  }

  const RAW_RULES = [
  {
    "id": "double-letters",
    "clubName": "The Green Glass Lounge",
    "title": "Consecutive Double Letters",
    "explanation": "The word must contain at least one pair of identical letters side by side (like OO, LL, or PP).",
    "hint": "Stop thinking about what the word means — look closely at how it is spelled.",
    "difficulty": "Mild",
    "starterIn": "COFFEE",
    "starterOut": "TEA",
    "exam": [
      "BALLOON",
      "BANANA",
      "APPLE",
      "PLANET",
      "RHYTHM"
    ],
    "kind": "double",
    "arg": null
  },
  {
    "id": "req-f-no-v",
    "clubName": "The Mahogany Attic",
    "title": "Has \"F\" Without \"V\"",
    "explanation": "The word must contain the letter F, and must NOT contain the letter V.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "PREFIGURE",
    "starterOut": "PLIANT",
    "exam": [
      "OPPOSITE",
      "TIFF",
      "INFATUATE",
      "TOMAHAWK",
      "WAYFARER"
    ],
    "kind": "reqNoBan",
    "arg": "fv"
  },
  {
    "id": "ends-with-k",
    "clubName": "The Smoky Terrace",
    "title": "Ends With \"K\"",
    "explanation": "The word must end with the letter K.",
    "hint": "Check the very last letter.",
    "difficulty": "Mild",
    "starterIn": "SNEAK",
    "starterOut": "POLIO",
    "exam": [
      "GIMMICK",
      "ECOLOGY",
      "PORE",
      "TEAK",
      "EPIGRAM"
    ],
    "kind": "endsWith",
    "arg": "k"
  },
  {
    "id": "has-letter-v",
    "clubName": "The Mahogany Salon",
    "title": "Must Contain \"V\"",
    "explanation": "The word must include the letter V somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "CONVENT",
    "starterOut": "WOODCOCK",
    "exam": [
      "POLLINATE",
      "INVIDIOUS",
      "KIPPER",
      "MILESTONE",
      "OVINE"
    ],
    "kind": "hasLetter",
    "arg": "v"
  },
  {
    "id": "has-sub-br",
    "clubName": "The Smoky Corner",
    "title": "Contains \"BR\" Together",
    "explanation": "The exact letter sequence \"BR\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "COBRA",
    "starterOut": "BOAT",
    "exam": [
      "SUBPOENA",
      "TURNTABLE",
      "BRAVE",
      "RUBRIC",
      "LEACH"
    ],
    "kind": "hasSub",
    "arg": "br"
  },
  {
    "id": "req-p-no-a",
    "clubName": "The Hollow Chamber",
    "title": "Has \"P\" Without \"A\"",
    "explanation": "The word must contain the letter P, and must NOT contain the letter A.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "PRISM",
    "starterOut": "ORTOLAN",
    "exam": [
      "POPE",
      "REPEAT",
      "PITIFUL",
      "NARRATE",
      "POET"
    ],
    "kind": "reqNoBan",
    "arg": "pa"
  },
  {
    "id": "two-of-t",
    "clubName": "The Ruby Gallery",
    "title": "At Least Two \"T\"s",
    "explanation": "The letter T must appear at least twice anywhere in the word.",
    "hint": "One specific letter has to show up at least twice.",
    "difficulty": "Tricky",
    "starterIn": "OBSTRUCT",
    "starterOut": "PINNACLE",
    "exam": [
      "WHEEL",
      "LORGNETTE",
      "LITIGATE",
      "UNDERCOAT",
      "TEXTILE"
    ],
    "kind": "letterMin2",
    "arg": "t"
  },
  {
    "id": "third-letter-o",
    "clubName": "The Bourbon Club",
    "title": "3rd Letter Is \"O\"",
    "explanation": "The third letter of the word must be O.",
    "hint": "Count to the 3rd letter in every word.",
    "difficulty": "Tricky",
    "starterIn": "FOOL",
    "starterOut": "TWAIN",
    "exam": [
      "SPONGE",
      "INSCRIBE",
      "RHOMBUS",
      "HATCH",
      "ZOOPHYTE"
    ],
    "kind": "thirdLetter",
    "arg": "o"
  },
  {
    "id": "end-range-m-r",
    "clubName": "The Ivory Bar",
    "title": "Ends With M–R",
    "explanation": "The last letter of the word must fall between M and R.",
    "hint": "Look strictly at where the final letter sits in the alphabet.",
    "difficulty": "Tricky",
    "starterIn": "PUEBLO",
    "starterOut": "SPATE",
    "exam": [
      "CONGRESS",
      "SUNDOWN",
      "SUNNY",
      "FEIGN",
      "SQUIRM"
    ],
    "kind": "endRange",
    "arg": "mr"
  },
  {
    "id": "bot-row-2",
    "clubName": "The Misty Parlor",
    "title": "2+ Bottom-Row Letters",
    "explanation": "The word must contain at least 2 letters from the bottom QWERTY row (Z X C V B N M).",
    "hint": "Look at the bottom row of keys on your keyboard.",
    "difficulty": "Tricky",
    "starterIn": "BRAND",
    "starterOut": "MIFF",
    "exam": [
      "GALLERY",
      "UNDECEIVE",
      "ZEALOUS",
      "QUININE",
      "SILAGE"
    ],
    "kind": "botRowMin",
    "arg": 2
  },
  {
    "id": "req-m-no-e",
    "clubName": "The Copper Attic",
    "title": "Has \"M\" Without \"E\"",
    "explanation": "The word must contain the letter M, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "IMPOUND",
    "starterOut": "TREADLE",
    "exam": [
      "MATRIX",
      "RUSTY",
      "INTERCEPT",
      "MONSOON",
      "MOHAIR"
    ],
    "kind": "reqNoBan",
    "arg": "me"
  },
  {
    "id": "has-letter-e",
    "clubName": "The Lantern Parlor",
    "title": "Must Contain \"E\"",
    "explanation": "The word must include the letter E somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "GRAPE",
    "starterOut": "STACK",
    "exam": [
      "PERPETUAL",
      "SWAN",
      "TAILOR",
      "UNRULY",
      "LEGATE"
    ],
    "kind": "hasLetter",
    "arg": "e"
  },
  {
    "id": "req-n-no-m",
    "clubName": "The Sable Bar",
    "title": "Has \"N\" Without \"M\"",
    "explanation": "The word must contain the letter N, and must NOT contain the letter M.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "INCORRECT",
    "starterOut": "MODULE",
    "exam": [
      "TEACH",
      "INAPT",
      "INVECTIVE",
      "LUKEWARM",
      "KIMONO"
    ],
    "kind": "reqNoBan",
    "arg": "nm"
  },
  {
    "id": "combo-no-a-6",
    "clubName": "The Shadow Cabinet",
    "title": "6+ Letters & No \"A\"",
    "explanation": "Must be at least 6 letters long AND contain no letter A.",
    "hint": "Longer words only, with the first letter of the alphabet banned.",
    "difficulty": "Tricky",
    "starterIn": "WILDFOWL",
    "starterOut": "PREFAB",
    "exam": [
      "VOLTAGE",
      "SAWMILL",
      "BUNKER",
      "SUFFICE",
      "PROTECT"
    ],
    "kind": "combo",
    "arg": "noA6"
  },
  {
    "id": "req-t-no-e",
    "clubName": "The Obsidian Club",
    "title": "Has \"T\" Without \"E\"",
    "explanation": "The word must contain the letter T, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "TRANSIT",
    "starterOut": "SPEW",
    "exam": [
      "STOOL",
      "NIGHTFALL",
      "INFER",
      "SEASHORE",
      "WHIT"
    ],
    "kind": "reqNoBan",
    "arg": "te"
  },
  {
    "id": "has-sub-al",
    "clubName": "The Gilded Alley",
    "title": "Contains \"AL\" Together",
    "explanation": "The exact letter sequence \"AL\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "EVENTUAL",
    "starterOut": "INDOOR",
    "exam": [
      "IMPERIAL",
      "BURDEN",
      "UPSET",
      "SISAL",
      "SENESCHAL"
    ],
    "kind": "hasSub",
    "arg": "al"
  },
  {
    "id": "ends-with-d",
    "clubName": "The Hidden Booth",
    "title": "Ends With \"D\"",
    "explanation": "The word must end with the letter D.",
    "hint": "Check the very last letter.",
    "difficulty": "Mild",
    "starterIn": "MORBID",
    "starterOut": "INFLUENCE",
    "exam": [
      "WOUND",
      "HORRID",
      "UNWOUND",
      "MASK",
      "THEN"
    ],
    "kind": "endsWith",
    "arg": "d"
  },
  {
    "id": "req-u-no-e",
    "clubName": "The Hidden Den",
    "title": "Has \"U\" Without \"E\"",
    "explanation": "The word must contain the letter U, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "OPOSSUM",
    "starterOut": "GRIND",
    "exam": [
      "SERAPH",
      "CRUST",
      "SLAP",
      "THUMB",
      "MUMMIFY"
    ],
    "kind": "reqNoBan",
    "arg": "ue"
  },
  {
    "id": "no-letter-f",
    "clubName": "The Claret Bar",
    "title": "No \"F\" Allowed",
    "explanation": "The letter F is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "UPEND",
    "starterOut": "FAST",
    "exam": [
      "FUDGE",
      "MONOGRAM",
      "TRANSCEND",
      "SHERIFF",
      "TRAFFIC"
    ],
    "kind": "noLetter",
    "arg": "f"
  },
  {
    "id": "both-letters-gr",
    "clubName": "The Chalk Annex",
    "title": "Both \"G\" and \"R\" Required",
    "explanation": "The word must contain BOTH the letter G and the letter R (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "GRIT",
    "starterOut": "FETCH",
    "exam": [
      "STAKE",
      "GENERATE",
      "SCRIMMAGE",
      "GORGEOUS",
      "SOCIETY"
    ],
    "kind": "bothLetters",
    "arg": "gr"
  },
  {
    "id": "has-sub-ol",
    "clubName": "The Indigo Chamber",
    "title": "Contains \"OL\" Together",
    "explanation": "The exact letter sequence \"OL\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "VOLATILE",
    "starterOut": "CLAW",
    "exam": [
      "WHIRLPOOL",
      "POLLARD",
      "QUIDDITY",
      "UNSTAINED",
      "PROLIX"
    ],
    "kind": "hasSub",
    "arg": "ol"
  },
  {
    "id": "end-range-i-p",
    "clubName": "The Cinder Cabinet",
    "title": "Ends With I–P",
    "explanation": "The last letter of the word must fall between I and P.",
    "hint": "Look strictly at where the final letter sits in the alphabet.",
    "difficulty": "Tricky",
    "starterIn": "MEDIEVAL",
    "starterOut": "PUKE",
    "exam": [
      "TARPON",
      "MAUSOLEUM",
      "WHIMPER",
      "PENINSULA",
      "MIST"
    ],
    "kind": "endRange",
    "arg": "ip"
  },
  {
    "id": "has-sub-en",
    "clubName": "The Hollow Den",
    "title": "Contains \"EN\" Together",
    "explanation": "The exact letter sequence \"EN\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "RAIMENT",
    "starterOut": "INKLING",
    "exam": [
      "WHISTLE",
      "HYENA",
      "ENUMERATE",
      "INQUIRE",
      "PARE"
    ],
    "kind": "hasSub",
    "arg": "en"
  },
  {
    "id": "second-letter-n",
    "clubName": "The Copper Lounge",
    "title": "2nd Letter Is \"N\"",
    "explanation": "The second letter of the word must be N.",
    "hint": "Look strictly at the 2nd slot in each word.",
    "difficulty": "Tricky",
    "starterIn": "INSIPID",
    "starterOut": "SIDE",
    "exam": [
      "UNION",
      "OUTRIGGER",
      "WELL",
      "LUFF",
      "UNSTABLE"
    ],
    "kind": "secondLetter",
    "arg": "n"
  },
  {
    "id": "combo-2v-even",
    "clubName": "The Crimson Terrace",
    "title": "Exactly 2 Vowels & Even Length",
    "explanation": "Must have exactly 2 vowels AND an even number of letters.",
    "hint": "Count the vowels and check the total word length.",
    "difficulty": "Diabolical",
    "starterIn": "MILDEW",
    "starterOut": "DIVINE",
    "exam": [
      "QUAY",
      "CASE",
      "KEYBOARD",
      "COSTUME",
      "FAMILY"
    ],
    "kind": "combo",
    "arg": "twoVEven"
  },
  {
    "id": "both-letters-ae",
    "clubName": "The Misty Salon",
    "title": "Both \"A\" and \"E\" Required",
    "explanation": "The word must contain BOTH the letter A and the letter E (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "PINNATE",
    "starterOut": "SLUGGARD",
    "exam": [
      "UNSHIP",
      "FLUFF",
      "VALIDATE",
      "UNDAUNTED",
      "TRANSLATE"
    ],
    "kind": "bothLetters",
    "arg": "ae"
  },
  {
    "id": "rev-alpha-order",
    "clubName": "The Tarnished Study",
    "title": "Reverse Alphabetical Order",
    "explanation": "All letters must run backwards in alphabetical order from left to right (like SPOON or WRONG).",
    "hint": "Read the alphabet backwards as you scan the word.",
    "difficulty": "Diabolical",
    "starterIn": "ROOKIE",
    "starterOut": "YOGI",
    "exam": [
      "FORCE",
      "WOOD",
      "VIPER",
      "WIFE",
      "PECULATE"
    ],
    "kind": "revAlphaOrder",
    "arg": null
  },
  {
    "id": "end-range-a-h",
    "clubName": "The Hollow Alley",
    "title": "Ends With A–H",
    "explanation": "The last letter of the word must fall between A and H.",
    "hint": "Look strictly at where the final letter sits in the alphabet.",
    "difficulty": "Tricky",
    "starterIn": "PUNCTUATE",
    "starterOut": "PIERROT",
    "exam": [
      "PARASITE",
      "EDICT",
      "DARLING",
      "SHARE",
      "MUDDY"
    ],
    "kind": "endRange",
    "arg": "ah"
  },
  {
    "id": "has-sub-or",
    "clubName": "The Cedar Bar",
    "title": "Contains \"OR\" Together",
    "explanation": "The exact letter sequence \"OR\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "MORTIFY",
    "starterOut": "TYRANNY",
    "exam": [
      "LABOR",
      "MEDICINE",
      "JANITOR",
      "CORRUPT",
      "TRUDGE"
    ],
    "kind": "hasSub",
    "arg": "or"
  },
  {
    "id": "ends-with-t",
    "clubName": "The Hidden Basement",
    "title": "Ends With \"T\"",
    "explanation": "The word must end with the letter T.",
    "hint": "Check the very last letter.",
    "difficulty": "Mild",
    "starterIn": "PENCHANT",
    "starterOut": "PASCHAL",
    "exam": [
      "SLUNK",
      "FROND",
      "MESSAGE",
      "TESTAMENT",
      "GIFT"
    ],
    "kind": "endsWith",
    "arg": "t"
  },
  {
    "id": "req-a-no-o",
    "clubName": "The Scarlet Library",
    "title": "Has \"A\" Without \"O\"",
    "explanation": "The word must contain the letter A, and must NOT contain the letter O.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "DRAB",
    "starterOut": "KINK",
    "exam": [
      "GULF",
      "ROSEMARY",
      "RADIANT",
      "CLING",
      "PLAICE"
    ],
    "kind": "reqNoBan",
    "arg": "ao"
  },
  {
    "id": "has-letter-u",
    "clubName": "The Whisper Booth",
    "title": "Must Contain \"U\"",
    "explanation": "The word must include the letter U somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "UPPISH",
    "starterOut": "DISCORD",
    "exam": [
      "ZENITH",
      "NUDGE",
      "COAT",
      "TROUGH",
      "SALUTE"
    ],
    "kind": "hasLetter",
    "arg": "u"
  },
  {
    "id": "vowels-eq-1",
    "clubName": "The Twilight Alley",
    "title": "Exactly 1 Vowel",
    "explanation": "The word must contain exactly 1 vowel (A, E, I, O, U).",
    "hint": "Count the vowels (A, E, I, O, U) inside each word.",
    "difficulty": "Tricky",
    "starterIn": "WORLD",
    "starterOut": "SENATOR",
    "exam": [
      "LASS",
      "JACKAL",
      "PORTER",
      "WRUNG",
      "YUMMY"
    ],
    "kind": "vowelsEq",
    "arg": 1
  },
  {
    "id": "double-vowel",
    "clubName": "The Brass Booth",
    "title": "Two Vowels Touching",
    "explanation": "The word must contain at least two vowels (A, E, I, O, U) sitting side by side (like EA, OU, OO, AI).",
    "hint": "Look for two vowels holding hands side by side.",
    "difficulty": "Tricky",
    "starterIn": "BEACH",
    "starterOut": "SAND",
    "exam": [
      "OCEAN",
      "WAVE",
      "CLOUD",
      "STORM",
      "RAIN"
    ],
    "kind": "adjVowels",
    "arg": null
  },
  {
    "id": "starts-with-s",
    "clubName": "The Marble Corner",
    "title": "Starts With \"S\"",
    "explanation": "The word must start with the letter S.",
    "hint": "Check the very first letter.",
    "difficulty": "Mild",
    "starterIn": "SLIT",
    "starterOut": "PELT",
    "exam": [
      "SHREW",
      "WOAD",
      "SECRETARY",
      "GLINT",
      "SPECIMEN"
    ],
    "kind": "startsWith",
    "arg": "s"
  },
  {
    "id": "two-of-a",
    "clubName": "The Golden Basement",
    "title": "At Least Two \"A\"s",
    "explanation": "The letter A must appear at least twice anywhere in the word.",
    "hint": "One specific letter has to show up at least twice.",
    "difficulty": "Tricky",
    "starterIn": "SAURIAN",
    "starterOut": "INQUIRE",
    "exam": [
      "MARAUD",
      "LUKEWARM",
      "PASSABLE",
      "PASTORAL",
      "ROBOT"
    ],
    "kind": "letterMin2",
    "arg": "a"
  },
  {
    "id": "top-row",
    "clubName": "The Smoked Parlor",
    "title": "Top Keyboard Row Only",
    "explanation": "Every letter must be on the top row of a QWERTY keyboard (Q W E R T Y U I O P).",
    "hint": "Look down at your keyboard right now.",
    "difficulty": "Diabolical",
    "starterIn": "POWER",
    "starterOut": "MAGIC",
    "exam": [
      "TYPEWRITER",
      "PARTY",
      "QUIET",
      "PEPPER",
      "SILVER"
    ],
    "kind": "topRow",
    "arg": null
  },
  {
    "id": "has-sub-el",
    "clubName": "The Pewter Cellar",
    "title": "Contains \"EL\" Together",
    "explanation": "The exact letter sequence \"EL\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "UNSELFISH",
    "starterOut": "INCOMING",
    "exam": [
      "GRATITUDE",
      "TRIREME",
      "TORY",
      "RELENT",
      "EASEL"
    ],
    "kind": "hasSub",
    "arg": "el"
  },
  {
    "id": "both-letters-er",
    "clubName": "The Twilight Bar",
    "title": "Both \"E\" and \"R\" Required",
    "explanation": "The word must contain BOTH the letter E and the letter R (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "INTERFERE",
    "starterOut": "HYPHEN",
    "exam": [
      "MEASURE",
      "VEAL",
      "STIFLE",
      "UNREAD",
      "SNIPER"
    ],
    "kind": "bothLetters",
    "arg": "er"
  },
  {
    "id": "sym-h",
    "clubName": "The Topaz Den",
    "title": "Horizontal-Mirror Capitals",
    "explanation": "Every capital letter must look the same upside-down (B C D E H I K O X).",
    "hint": "Picture each capital letter flipped top-to-bottom.",
    "difficulty": "Diabolical",
    "starterIn": "CHICK",
    "starterOut": "MACAROON",
    "exam": [
      "LICHEN",
      "CHOKE",
      "DOCK",
      "VECTOR",
      "BOOK"
    ],
    "kind": "symH",
    "arg": null
  },
  {
    "id": "has-letter-h",
    "clubName": "The Cinder Study",
    "title": "Must Contain \"H\"",
    "explanation": "The word must include the letter H somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "SHEEN",
    "starterOut": "IMPRECISE",
    "exam": [
      "SHELVE",
      "FROWN",
      "ROUNDEL",
      "SASH",
      "ORDNANCE"
    ],
    "kind": "hasLetter",
    "arg": "h"
  },
  {
    "id": "no-letter-a",
    "clubName": "The Onyx Den",
    "title": "No \"A\" Allowed",
    "explanation": "The letter A is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "SOFTEN",
    "starterOut": "TALLOW",
    "exam": [
      "VAGUE",
      "UMBRELLA",
      "HORDE",
      "QUARRY",
      "JUMP"
    ],
    "kind": "noLetter",
    "arg": "a"
  },
  {
    "id": "has-sub-ch",
    "clubName": "The Hidden Curtain",
    "title": "Contains \"CH\" Together",
    "explanation": "The exact letter sequence \"CH\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "UNSTITCH",
    "starterOut": "INDIGO",
    "exam": [
      "SCHOOL",
      "MAHOGANY",
      "SKETCHY",
      "STRETCH",
      "SUNDIAL"
    ],
    "kind": "hasSub",
    "arg": "ch"
  },
  {
    "id": "both-letters-fl",
    "clubName": "The Claret Hideaway",
    "title": "Both \"F\" and \"L\" Required",
    "explanation": "The word must contain BOTH the letter F and the letter L (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "PLATFORM",
    "starterOut": "INSIDE",
    "exam": [
      "SULFA",
      "NIGHTGOWN",
      "DAINTY",
      "FLORIST",
      "STRIP"
    ],
    "kind": "bothLetters",
    "arg": "fl"
  },
  {
    "id": "second-letter-u",
    "clubName": "The Indigo Attic",
    "title": "2nd Letter Is \"U\"",
    "explanation": "The second letter of the word must be U.",
    "hint": "Look strictly at the 2nd slot in each word.",
    "difficulty": "Tricky",
    "starterIn": "MULCH",
    "starterOut": "HEIR",
    "exam": [
      "VOLUNTEER",
      "DISPENSE",
      "JUNCTION",
      "SURMOUNT",
      "FUTURE"
    ],
    "kind": "secondLetter",
    "arg": "u"
  },
  {
    "id": "two-of-r",
    "clubName": "The Ivory Door",
    "title": "At Least Two \"R\"s",
    "explanation": "The letter R must appear at least twice anywhere in the word.",
    "hint": "One specific letter has to show up at least twice.",
    "difficulty": "Tricky",
    "starterIn": "RASPBERRY",
    "starterOut": "PONTIFF",
    "exam": [
      "CURVE",
      "URINARY",
      "MATERIAL",
      "PROSPER",
      "FRIDGE"
    ],
    "kind": "letterMin2",
    "arg": "r"
  },
  {
    "id": "both-letters-or",
    "clubName": "The Lantern Room",
    "title": "Both \"O\" and \"R\" Required",
    "explanation": "The word must contain BOTH the letter O and the letter R (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "WARLOCK",
    "starterOut": "QUINTUPLE",
    "exam": [
      "PATTER",
      "ORATOR",
      "WORSHIP",
      "LAZY",
      "CROCHET"
    ],
    "kind": "bothLetters",
    "arg": "or"
  },
  {
    "id": "first-before-last",
    "clubName": "The Velvet Keyhole",
    "title": "First Letter Earlier Than Last",
    "explanation": "The first letter must come strictly earlier in the alphabet than the last letter (e.g., C...T, A...Z).",
    "hint": "Compare only the first and last letters in alphabetical order.",
    "difficulty": "Tricky",
    "starterIn": "DIFFER",
    "starterOut": "NINE",
    "exam": [
      "SODA",
      "CAPTAIN",
      "CUTLET",
      "TRUCK",
      "LIGAMENT"
    ],
    "kind": "firstBeforeLast",
    "arg": null
  },
  {
    "id": "two-of-c",
    "clubName": "The Cinder Curtain",
    "title": "At Least Two \"C\"s",
    "explanation": "The letter C must appear at least twice anywhere in the word.",
    "hint": "One specific letter has to show up at least twice.",
    "difficulty": "Tricky",
    "starterIn": "COLLECT",
    "starterOut": "THOUSAND",
    "exam": [
      "MOCCASIN",
      "RULER",
      "OCCULT",
      "COUCH",
      "REDWOOD"
    ],
    "kind": "letterMin2",
    "arg": "c"
  },
  {
    "id": "odd-len",
    "clubName": "The Onyx Corner",
    "title": "Odd Number of Letters",
    "explanation": "The word must have an odd number of letters (3, 5, 7, 9...).",
    "hint": "Count the length of each word.",
    "difficulty": "Mild",
    "starterIn": "TAMBOUR",
    "starterOut": "YAWL",
    "exam": [
      "SCOOP",
      "PICKET",
      "DROWSE",
      "TREATY",
      "SIMILAR"
    ],
    "kind": "oddLen",
    "arg": null
  },
  {
    "id": "first-half-alpha",
    "clubName": "The Garnet Tavern",
    "title": "A-to-M Exclusive",
    "explanation": "Every letter in the word must fall in the first half of the alphabet (A through M).",
    "hint": "Letters N through Z are turned away at the door.",
    "difficulty": "Diabolical",
    "starterIn": "MAGIC",
    "starterOut": "TRICK",
    "exam": [
      "FLAME",
      "BLADE",
      "SMOKE",
      "CHALK",
      "DREAM"
    ],
    "kind": "firstHalf",
    "arg": null
  },
  {
    "id": "no-double-letters",
    "clubName": "The Opal Tavern",
    "title": "No Consecutive Double Letters",
    "explanation": "The word cannot contain any identical letters sitting right next to each other (no LL, EE, PP, etc.).",
    "hint": "Identical twins cannot stand side by side.",
    "difficulty": "Mild",
    "starterIn": "REND",
    "starterOut": "UNERRING",
    "exam": [
      "REVERIE",
      "POSSUM",
      "WAGON",
      "SASSAFRAS",
      "UPROOT"
    ],
    "kind": "noDouble",
    "arg": null
  },
  {
    "id": "ends-with-y",
    "clubName": "The Topaz Cellar",
    "title": "Ends With \"Y\"",
    "explanation": "The word must end with the letter Y.",
    "hint": "Check the very last letter.",
    "difficulty": "Mild",
    "starterIn": "PIETY",
    "starterOut": "ORGANIZE",
    "exam": [
      "PEREGRINE",
      "STATELY",
      "OUTPUT",
      "VARSITY",
      "SONIC"
    ],
    "kind": "endsWith",
    "arg": "y"
  },
  {
    "id": "triple-freq",
    "clubName": "The Sable House",
    "title": "Rule of Three",
    "explanation": "At least one letter must appear 3 or more times anywhere in the word.",
    "hint": "Count how many times the most frequent letter shows up.",
    "difficulty": "Tricky",
    "starterIn": "BANANA",
    "starterOut": "APPLE",
    "exam": [
      "PEPPER",
      "COFFEE",
      "BUBBLE",
      "BALLOON",
      "TATTOO"
    ],
    "kind": "minMaxFreq",
    "arg": 3
  },
  {
    "id": "penultimate-vowel",
    "clubName": "The Golden House",
    "title": "Second-to-Last Letter Is a Vowel",
    "explanation": "The second-to-last letter of the word must be a vowel (A, E, I, O, or U).",
    "hint": "Count one step back from the final letter.",
    "difficulty": "Tricky",
    "starterIn": "SPLENDID",
    "starterOut": "PHARMACY",
    "exam": [
      "UNGUENT",
      "ITCH",
      "LEEK",
      "RELIGIOUS",
      "SQUEEGEE"
    ],
    "kind": "penultVowel",
    "arg": null
  },
  {
    "id": "three-vowel-kinds",
    "clubName": "The Bourbon Tavern",
    "title": "3+ Different Vowels",
    "explanation": "The word must use at least 3 distinct vowel letters out of A, E, I, O, U.",
    "hint": "Look for variety among the vowels A, E, I, O, U.",
    "difficulty": "Tricky",
    "starterIn": "INFUSE",
    "starterOut": "GANG",
    "exam": [
      "YOUTH",
      "LEEK",
      "ORATION",
      "INTROVERT",
      "RHUBARB"
    ],
    "kind": "distinctVowelsMin",
    "arg": 3
  },
  {
    "id": "has-sub-fr",
    "clubName": "The Bourbon Annex",
    "title": "Contains \"FR\" Together",
    "explanation": "The exact letter sequence \"FR\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "FRUMP",
    "starterOut": "SCHMALTZ",
    "exam": [
      "OVERSTATE",
      "FREQUENT",
      "SAXIFRAGE",
      "FUSELAGE",
      "GNASH"
    ],
    "kind": "hasSub",
    "arg": "fr"
  },
  {
    "id": "req-l-no-o",
    "clubName": "The Noir Gallery",
    "title": "Has \"L\" Without \"O\"",
    "explanation": "The word must contain the letter L, and must NOT contain the letter O.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "LEEWAY",
    "starterOut": "SPRAIN",
    "exam": [
      "MIRROR",
      "TELEPHONE",
      "LIMBER",
      "TILDE",
      "PERCH"
    ],
    "kind": "reqNoBan",
    "arg": "lo"
  },
  {
    "id": "starts-with-g",
    "clubName": "The Bourbon Den",
    "title": "Starts With \"G\"",
    "explanation": "The word must start with the letter G.",
    "hint": "Check the very first letter.",
    "difficulty": "Mild",
    "starterIn": "GUITAR",
    "starterOut": "NAVIGATE",
    "exam": [
      "EARL",
      "PROVERB",
      "GROWL",
      "GENTRY",
      "GLORY"
    ],
    "kind": "startsWith",
    "arg": "g"
  },
  {
    "id": "neither-ei",
    "clubName": "The Marble Club",
    "title": "Neither \"E\" Nor \"I\"",
    "explanation": "The word cannot contain E OR I anywhere.",
    "hint": "Two specific letters are completely barred from entry.",
    "difficulty": "Tricky",
    "starterIn": "SULFUR",
    "starterOut": "SUBSIDE",
    "exam": [
      "OMIT",
      "OOZE",
      "ROAD",
      "SWAB",
      "MONARCH"
    ],
    "kind": "neitherLetter",
    "arg": "ei"
  },
  {
    "id": "hidden-color",
    "clubName": "The Alabaster Hideaway",
    "title": "Hides a Color Inside",
    "explanation": "The word must contain a color name spelled out inside it (like RED in CREDIT or TAN in STAND).",
    "hint": "Spot a hidden color hiding inside the spelling.",
    "difficulty": "Diabolical",
    "starterIn": "CREDIT",
    "starterOut": "DEBIT",
    "exam": [
      "STAND",
      "MARIGOLD",
      "SILVER",
      "BLUES",
      "TOAST"
    ],
    "kind": "hiddenColor",
    "arg": null
  },
  {
    "id": "has-letter-l",
    "clubName": "The Alabaster Annex",
    "title": "Must Contain \"L\"",
    "explanation": "The word must include the letter L somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "RECOLLECT",
    "starterOut": "REVERSION",
    "exam": [
      "SLING",
      "UNVARYING",
      "HOLM",
      "GENTRY",
      "VAPOR"
    ],
    "kind": "hasLetter",
    "arg": "l"
  },
  {
    "id": "start-range-i-p",
    "clubName": "The Bourbon Curtain",
    "title": "Starts With I–P",
    "explanation": "The first letter of the word must fall between I and P.",
    "hint": "Check where the first letter sits in the alphabet.",
    "difficulty": "Mild",
    "starterIn": "MEEK",
    "starterOut": "SUCCINCT",
    "exam": [
      "VENGEANCE",
      "SATYR",
      "PUPPY",
      "PLAID",
      "STATE"
    ],
    "kind": "startRange",
    "arg": "ip"
  },
  {
    "id": "has-sub-se",
    "clubName": "The Silver Alley",
    "title": "Contains \"SE\" Together",
    "explanation": "The exact letter sequence \"SE\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "SERAPH",
    "starterOut": "PLACEBO",
    "exam": [
      "SEAFARER",
      "IMPRINT",
      "FEDERAL",
      "DREAM",
      "RESERVE"
    ],
    "kind": "hasSub",
    "arg": "se"
  },
  {
    "id": "combo-end-e-6",
    "clubName": "The Noir Study",
    "title": "Ends in \"E\" & 6+ Letters",
    "explanation": "Must end with the letter E AND be at least 6 letters long.",
    "hint": "Check the ending and the length.",
    "difficulty": "Mild",
    "starterIn": "HECKLE",
    "starterOut": "INTROVERT",
    "exam": [
      "FORTITUDE",
      "IGNITE",
      "PROFUSE",
      "PIPPIN",
      "SPIT"
    ],
    "kind": "combo",
    "arg": "endE6"
  },
  {
    "id": "req-n-no-o",
    "clubName": "The Sepia Corner",
    "title": "Has \"N\" Without \"O\"",
    "explanation": "The word must contain the letter N, and must NOT contain the letter O.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "UNWIELDY",
    "starterOut": "LIMPID",
    "exam": [
      "NARD",
      "TRILLION",
      "UNROBE",
      "PROCEDURE",
      "TUNA"
    ],
    "kind": "reqNoBan",
    "arg": "no"
  },
  {
    "id": "two-of-u",
    "clubName": "The Gilded Hideaway",
    "title": "At Least Two \"U\"s",
    "explanation": "The letter U must appear at least twice anywhere in the word.",
    "hint": "One specific letter has to show up at least twice.",
    "difficulty": "Tricky",
    "starterIn": "UNFURL",
    "starterOut": "UNERRING",
    "exam": [
      "INDEX",
      "UNFAILING",
      "UNDERCUT",
      "UNGUENT",
      "CONFLICT"
    ],
    "kind": "letterMin2",
    "arg": "u"
  },
  {
    "id": "third-letter-a",
    "clubName": "The Velvet Study",
    "title": "3rd Letter Is \"A\"",
    "explanation": "The third letter of the word must be A.",
    "hint": "Count to the 3rd letter in every word.",
    "difficulty": "Tricky",
    "starterIn": "KNACK",
    "starterOut": "UNFEIGNED",
    "exam": [
      "MATCH",
      "GRANITE",
      "RECOVER",
      "LIMPID",
      "STAB"
    ],
    "kind": "thirdLetter",
    "arg": "a"
  },
  {
    "id": "has-sub-pl",
    "clubName": "The Pewter Den",
    "title": "Contains \"PL\" Together",
    "explanation": "The exact letter sequence \"PL\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "PLAICE",
    "starterOut": "PRETENSE",
    "exam": [
      "PLACKET",
      "FREIGHT",
      "UPLAND",
      "MATINEE",
      "EXPLOIT"
    ],
    "kind": "hasSub",
    "arg": "pl"
  },
  {
    "id": "no-adj-vowels",
    "clubName": "The Satin Gallery",
    "title": "No Vowels Touching",
    "explanation": "No two vowels (A, E, I, O, U) may sit next to each other.",
    "hint": "Vowels must be separated by at least one consonant.",
    "difficulty": "Tricky",
    "starterIn": "DROVE",
    "starterOut": "BOOK",
    "exam": [
      "RIGOR",
      "REBUFF",
      "INITIAL",
      "RADIAN",
      "TERRIER"
    ],
    "kind": "noAdjVowels",
    "arg": null
  },
  {
    "id": "unique-letters",
    "clubName": "The Saffron Bar",
    "title": "No Repeated Letters",
    "explanation": "Every letter in the word must appear only once (an isogram).",
    "hint": "Nobody is allowed to bring a twin tonight.",
    "difficulty": "Tricky",
    "starterIn": "NIGHT",
    "starterOut": "MOON",
    "exam": [
      "SPARK",
      "VELVET",
      "CLOUD",
      "BANANA",
      "GHOST"
    ],
    "kind": "unique",
    "arg": null
  },
  {
    "id": "start-range-t-z",
    "clubName": "The Smoked Annex",
    "title": "Starts With T–Z",
    "explanation": "The first letter of the word must fall between T and Z.",
    "hint": "Check where the first letter sits in the alphabet.",
    "difficulty": "Mild",
    "starterIn": "ZENITH",
    "starterOut": "SCULLERY",
    "exam": [
      "TWINGE",
      "POODLE",
      "TRUCULENT",
      "FREIGHT",
      "GENE"
    ],
    "kind": "startRange",
    "arg": "tz"
  },
  {
    "id": "both-letters-en",
    "clubName": "The Ruby Terrace",
    "title": "Both \"E\" and \"N\" Required",
    "explanation": "The word must contain BOTH the letter E and the letter N (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "SEMITONE",
    "starterOut": "VANADIUM",
    "exam": [
      "UNHEARD",
      "PHONY",
      "SNORKEL",
      "IDENTICAL",
      "OUTFIT"
    ],
    "kind": "bothLetters",
    "arg": "en"
  },
  {
    "id": "has-sub-er",
    "clubName": "The Claret Door",
    "title": "Contains \"ER\" Together",
    "explanation": "The exact letter sequence \"ER\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "VERDANT",
    "starterOut": "EXAMINE",
    "exam": [
      "TAVERN",
      "COME",
      "PERCALE",
      "MATTER",
      "TITANIUM"
    ],
    "kind": "hasSub",
    "arg": "er"
  },
  {
    "id": "ends-with-g",
    "clubName": "The Indigo Hideaway",
    "title": "Ends With \"G\"",
    "explanation": "The word must end with the letter G.",
    "hint": "Check the very last letter.",
    "difficulty": "Mild",
    "starterIn": "UNDYING",
    "starterOut": "MISTAKE",
    "exam": [
      "SCAPEGOAT",
      "ZING",
      "VESSEL",
      "NUTMEG",
      "PANCAKE"
    ],
    "kind": "endsWith",
    "arg": "g"
  },
  {
    "id": "no-letter-u",
    "clubName": "The Dim Library",
    "title": "No \"U\" Allowed",
    "explanation": "The letter U is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "STAIN",
    "starterOut": "VORACIOUS",
    "exam": [
      "CHORUS",
      "DUNGEON",
      "UNDO",
      "PACIFIER",
      "FETID"
    ],
    "kind": "noLetter",
    "arg": "u"
  },
  {
    "id": "has-letter-o",
    "clubName": "The Hollow Lounge",
    "title": "Must Contain \"O\"",
    "explanation": "The word must include the letter O somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "OVERBOARD",
    "starterOut": "HYPE",
    "exam": [
      "PITEOUS",
      "KINDLY",
      "PARALLEL",
      "QUEST",
      "VOTIVE"
    ],
    "kind": "hasLetter",
    "arg": "o"
  },
  {
    "id": "req-r-no-l",
    "clubName": "The Emerald Annex",
    "title": "Has \"R\" Without \"L\"",
    "explanation": "The word must contain the letter R, and must NOT contain the letter L.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "TERROR",
    "starterOut": "MATINEE",
    "exam": [
      "SEMITONE",
      "FLING",
      "PINEAPPLE",
      "RESORT",
      "ENRICH"
    ],
    "kind": "reqNoBan",
    "arg": "rl"
  },
  {
    "id": "both-letters-ai",
    "clubName": "The Tarnished Lounge",
    "title": "Both \"A\" and \"I\" Required",
    "explanation": "The word must contain BOTH the letter A and the letter I (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "WINDFALL",
    "starterOut": "TOMORROW",
    "exam": [
      "PATE",
      "FAIR",
      "RATIONAL",
      "WISE",
      "MARINADE"
    ],
    "kind": "bothLetters",
    "arg": "ai"
  },
  {
    "id": "no-letter-o",
    "clubName": "The Cedar Attic",
    "title": "No \"O\" Allowed",
    "explanation": "The letter O is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "PINT",
    "starterOut": "MATTOCK",
    "exam": [
      "WINDLASS",
      "POMPOUS",
      "SHAM",
      "RECIPIENT",
      "TRANSOM"
    ],
    "kind": "noLetter",
    "arg": "o"
  },
  {
    "id": "both-letters-al",
    "clubName": "The Gilded Parlor",
    "title": "Both \"A\" and \"L\" Required",
    "explanation": "The word must contain BOTH the letter A and the letter L (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "SMALL",
    "starterOut": "PLUG",
    "exam": [
      "JEWEL",
      "PARTIAL",
      "LOYAL",
      "TILL",
      "SCULLION"
    ],
    "kind": "bothLetters",
    "arg": "al"
  },
  {
    "id": "req-l-no-e",
    "clubName": "The Smoked House",
    "title": "Has \"L\" Without \"E\"",
    "explanation": "The word must contain the letter L, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "LUXURIANT",
    "starterOut": "SPOT",
    "exam": [
      "SQUIB",
      "MANFUL",
      "JOCULAR",
      "OUTLET",
      "LACONIC"
    ],
    "kind": "reqNoBan",
    "arg": "le"
  },
  {
    "id": "both-letters-le",
    "clubName": "The Bitter Terrace",
    "title": "Both \"L\" and \"E\" Required",
    "explanation": "The word must contain BOTH the letter L and the letter E (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "SIMPLETON",
    "starterOut": "YOWL",
    "exam": [
      "CEDAR",
      "DELAY",
      "VISAGE",
      "SIDEREAL",
      "DEPART"
    ],
    "kind": "bothLetters",
    "arg": "le"
  },
  {
    "id": "combo-mid-vowel",
    "clubName": "The Bordeaux Hideaway",
    "title": "Middle Letter Is a Vowel",
    "explanation": "Must have an odd number of letters AND the exact middle letter must be a vowel (A, E, I, O, U).",
    "hint": "Look at the dead-center letter of odd-length words.",
    "difficulty": "Diabolical",
    "starterIn": "DAIRY",
    "starterOut": "MASCARA",
    "exam": [
      "TURNSTILE",
      "TROLL",
      "STAID",
      "SOLO",
      "HESSIAN"
    ],
    "kind": "combo",
    "arg": "midVowel"
  },
  {
    "id": "starts-with-m",
    "clubName": "The Crimson Bar",
    "title": "Starts With \"M\"",
    "explanation": "The word must start with the letter M.",
    "hint": "Check the very first letter.",
    "difficulty": "Mild",
    "starterIn": "MONOGAMY",
    "starterOut": "SHRUNK",
    "exam": [
      "HEYDAY",
      "MATTER",
      "COLLAR",
      "HORDE",
      "MUTABLE"
    ],
    "kind": "startsWith",
    "arg": "m"
  },
  {
    "id": "both-letters-cl",
    "clubName": "The Hollow Stairwell",
    "title": "Both \"C\" and \"L\" Required",
    "explanation": "The word must contain BOTH the letter C and the letter L (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "ESCALATE",
    "starterOut": "NIGHTFALL",
    "exam": [
      "TAUT",
      "MEDICAL",
      "SYLPH",
      "FLASK",
      "CULINARY"
    ],
    "kind": "bothLetters",
    "arg": "cl"
  },
  {
    "id": "ends-with-p",
    "clubName": "The Tarnished Conservatory",
    "title": "Ends With \"P\"",
    "explanation": "The word must end with the letter P.",
    "hint": "Check the very last letter.",
    "difficulty": "Mild",
    "starterIn": "DEVELOP",
    "starterOut": "FRET",
    "exam": [
      "WOODWORK",
      "UNSTRAP",
      "MELLOW",
      "RESTRICT",
      "FLOP"
    ],
    "kind": "endsWith",
    "arg": "p"
  },
  {
    "id": "no-letter-n",
    "clubName": "The Secret Lounge",
    "title": "No \"N\" Allowed",
    "explanation": "The letter N is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "DORSAL",
    "starterOut": "DOLPHIN",
    "exam": [
      "IMPLY",
      "MINUS",
      "IMPERIAL",
      "RUNT",
      "LANKY"
    ],
    "kind": "noLetter",
    "arg": "n"
  },
  {
    "id": "has-letter-b",
    "clubName": "The Afterhours Attic",
    "title": "Must Contain \"B\"",
    "explanation": "The word must include the letter B somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "BRASS",
    "starterOut": "SKYLIGHT",
    "exam": [
      "MISQUOTE",
      "INSCRIBE",
      "UNPIN",
      "REIMBURSE",
      "SNICK"
    ],
    "kind": "hasLetter",
    "arg": "b"
  },
  {
    "id": "third-letter-n",
    "clubName": "The Sable Attic",
    "title": "3rd Letter Is \"N\"",
    "explanation": "The third letter of the word must be N.",
    "hint": "Count to the 3rd letter in every word.",
    "difficulty": "Tricky",
    "starterIn": "CONTACT",
    "starterOut": "SEAL",
    "exam": [
      "PONDER",
      "SYNTAX",
      "CONSENT",
      "STUTTER",
      "JOKE"
    ],
    "kind": "thirdLetter",
    "arg": "n"
  },
  {
    "id": "both-letters-in",
    "clubName": "The Smoked Library",
    "title": "Both \"I\" and \"N\" Required",
    "explanation": "The word must contain BOTH the letter I and the letter N (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "REINS",
    "starterOut": "THREE",
    "exam": [
      "PLATITUDE",
      "WINCH",
      "TANGLE",
      "SHOULDER",
      "SNIVEL"
    ],
    "kind": "bothLetters",
    "arg": "in"
  },
  {
    "id": "hidden-food",
    "clubName": "The Smoked Conservatory",
    "title": "Hides a Food or Drink",
    "explanation": "The spelling must contain a short food or drink word (like TEA, PIE, HAM, JAM, OAT, PEA, NUT, ICE, ALE, RUM, GIN).",
    "hint": "There is a bite or a sip hidden inside the letters.",
    "difficulty": "Diabolical",
    "starterIn": "MOAT",
    "starterOut": "VERSIFY",
    "exam": [
      "PLAICE",
      "PIXEL",
      "SHATTER",
      "TREFOIL",
      "LOOP"
    ],
    "kind": "hiddenFood",
    "arg": null
  },
  {
    "id": "starts-vowel",
    "clubName": "The Cobalt Study",
    "title": "Opens With a Vowel",
    "explanation": "The word must begin with A, E, I, O, or U.",
    "hint": "The gatekeeper only checks the very first letter.",
    "difficulty": "Mild",
    "starterIn": "OLIVE",
    "starterOut": "LEMON",
    "exam": [
      "AMBER",
      "YACHT",
      "IGLOO",
      "PEARL",
      "UMBRELLA"
    ],
    "kind": "startsVowel",
    "arg": null
  },
  {
    "id": "neither-rs",
    "clubName": "The Bordeaux Speakeasy",
    "title": "Neither \"R\" Nor \"S\"",
    "explanation": "The word cannot contain R OR S anywhere.",
    "hint": "Two specific letters are completely barred from entry.",
    "difficulty": "Tricky",
    "starterIn": "PIGMY",
    "starterOut": "HONOR",
    "exam": [
      "PROFANE",
      "KINK",
      "PLOP",
      "WEEK",
      "SHALE"
    ],
    "kind": "neitherLetter",
    "arg": "rs"
  },
  {
    "id": "req-m-no-n",
    "clubName": "The Noir Basement",
    "title": "Has \"M\" Without \"N\"",
    "explanation": "The word must contain the letter M, and must NOT contain the letter N.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "TITMOUSE",
    "starterOut": "YEAR",
    "exam": [
      "EXTREME",
      "ULTIMATE",
      "VILIFY",
      "HEALTH",
      "TIME"
    ],
    "kind": "reqNoBan",
    "arg": "mn"
  },
  {
    "id": "two-of-i",
    "clubName": "The Misty Den",
    "title": "At Least Two \"I\"s",
    "explanation": "The letter I must appear at least twice anywhere in the word.",
    "hint": "One specific letter has to show up at least twice.",
    "difficulty": "Tricky",
    "starterIn": "IMMINENT",
    "starterOut": "INFAMOUS",
    "exam": [
      "PEEP",
      "CAPITAL",
      "FICTION",
      "UNTIRING",
      "SPECIFIC"
    ],
    "kind": "letterMin2",
    "arg": "i"
  },
  {
    "id": "no-letter-d",
    "clubName": "The Dim Cellar",
    "title": "No \"D\" Allowed",
    "explanation": "The letter D is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "TOPIC",
    "starterOut": "UNSHOD",
    "exam": [
      "RADISH",
      "LUNAR",
      "DANGLE",
      "OVERWEIGH",
      "PLUNDER"
    ],
    "kind": "noLetter",
    "arg": "d"
  },
  {
    "id": "cons-bookends",
    "clubName": "The Cedar Cellar",
    "title": "Consonant Bookends",
    "explanation": "The word must both start AND end with a consonant.",
    "hint": "Check whether the first and last letters are vowels or consonants.",
    "difficulty": "Mild",
    "starterIn": "CROWD",
    "starterOut": "STAGE",
    "exam": [
      "DRINK",
      "MUSIC",
      "APPLE",
      "DANCE",
      "NIGHT"
    ],
    "kind": "consBookends",
    "arg": null
  },
  {
    "id": "req-e-no-a",
    "clubName": "The Bourbon Booth",
    "title": "Has \"E\" Without \"A\"",
    "explanation": "The word must contain the letter E, and must NOT contain the letter A.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "TRICE",
    "starterOut": "UNDYING",
    "exam": [
      "THANK",
      "EXHORT",
      "MUFFIN",
      "EXACT",
      "MITTEN"
    ],
    "kind": "reqNoBan",
    "arg": "ea"
  },
  {
    "id": "both-letters-an",
    "clubName": "The Ivory House",
    "title": "Both \"A\" and \"N\" Required",
    "explanation": "The word must contain BOTH the letter A and the letter N (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "LUNATIC",
    "starterOut": "VENOM",
    "exam": [
      "PUNDIT",
      "SNICKER",
      "SINNER",
      "UNCERTAIN",
      "PLANTAIN"
    ],
    "kind": "bothLetters",
    "arg": "an"
  },
  {
    "id": "req-h-no-e",
    "clubName": "The Cobalt Club",
    "title": "Has \"H\" Without \"E\"",
    "explanation": "The word must contain the letter H, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "THRILL",
    "starterOut": "STIPULATE",
    "exam": [
      "AUTHOR",
      "DODGE",
      "STITCH",
      "NOUN",
      "DIALOGUE"
    ],
    "kind": "reqNoBan",
    "arg": "he"
  },
  {
    "id": "both-letters-cr",
    "clubName": "The Hidden Annex",
    "title": "Both \"C\" and \"R\" Required",
    "explanation": "The word must contain BOTH the letter C and the letter R (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "CONCRETE",
    "starterOut": "GIDDY",
    "exam": [
      "GRIMACE",
      "PROTRACT",
      "PEEVE",
      "TRUCE",
      "CEASE"
    ],
    "kind": "bothLetters",
    "arg": "cr"
  },
  {
    "id": "second-vowel",
    "clubName": "The Gilded Salon",
    "title": "Second Letter Is a Vowel",
    "explanation": "The 2nd letter of the word must be a vowel (A, E, I, O, or U).",
    "hint": "Ignore the first letter — inspect the second slot.",
    "difficulty": "Tricky",
    "starterIn": "PORTFOLIO",
    "starterOut": "BRUISE",
    "exam": [
      "POPULOUS",
      "DROP",
      "RUGGED",
      "EXTERIOR",
      "EXCEPT"
    ],
    "kind": "secondVowel",
    "arg": null
  },
  {
    "id": "combo-mid-cons",
    "clubName": "The Obsidian Speakeasy",
    "title": "Middle Letter Is a Consonant",
    "explanation": "Must have an odd number of letters AND the exact middle letter must be a consonant.",
    "hint": "Check the dead-center letter of odd-length words.",
    "difficulty": "Diabolical",
    "starterIn": "CONQUER",
    "starterOut": "REST",
    "exam": [
      "RETORT",
      "COMPARE",
      "PANTHER",
      "SURFEIT",
      "SUBPOENA"
    ],
    "kind": "combo",
    "arg": "midCons"
  },
  {
    "id": "has-sub-un",
    "clubName": "The Sable Alley",
    "title": "Contains \"UN\" Together",
    "explanation": "The exact letter sequence \"UN\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "UNPOPULAR",
    "starterOut": "SHOE",
    "exam": [
      "RUNWAY",
      "UNREFINED",
      "VIVISECT",
      "POLIO",
      "SANDY"
    ],
    "kind": "hasSub",
    "arg": "un"
  },
  {
    "id": "combo-even-no-e",
    "clubName": "The Bourbon Hideaway",
    "title": "Even Length & No \"E\"",
    "explanation": "Must have an even number of letters AND contain no E.",
    "hint": "Check both word length and a banned vowel.",
    "difficulty": "Diabolical",
    "starterIn": "DUSK",
    "starterOut": "QUIET",
    "exam": [
      "OPPUGN",
      "VENOM",
      "UNDERSIDE",
      "LUST",
      "LUXURY"
    ],
    "kind": "combo",
    "arg": "evenNoE"
  },
  {
    "id": "req-l-no-a",
    "clubName": "The Opal Terrace",
    "title": "Has \"L\" Without \"A\"",
    "explanation": "The word must contain the letter L, and must NOT contain the letter A.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "CLOG",
    "starterOut": "COMPARE",
    "exam": [
      "WIGWAM",
      "PALSY",
      "MULTIPLY",
      "TECHNIQUE",
      "STENCIL"
    ],
    "kind": "reqNoBan",
    "arg": "la"
  },
  {
    "id": "combo-cons-odd",
    "clubName": "The Scarlet Curtain",
    "title": "Ends With Vowel & Odd Length",
    "explanation": "Must end with a vowel (A, E, I, O, U) AND have an odd number of letters.",
    "hint": "Check the last letter and whether the length is odd or even.",
    "difficulty": "Tricky",
    "starterIn": "SUPPURATE",
    "starterOut": "SORDID",
    "exam": [
      "CENTURY",
      "PROMOTE",
      "KARATE",
      "NARCISSUS",
      "TIBIA"
    ],
    "kind": "combo",
    "arg": "endVowelOdd"
  },
  {
    "id": "vowel-bookends",
    "clubName": "The Emerald Alley",
    "title": "Vowel Bookends",
    "explanation": "The word must both start AND end with a vowel (A, E, I, O, U).",
    "hint": "Check both the first and last letters.",
    "difficulty": "Mild",
    "starterIn": "EXCAVATE",
    "starterOut": "TRUMP",
    "exam": [
      "PIEBALD",
      "IMPINGE",
      "ENRAGE",
      "MASCULINE",
      "SERIES"
    ],
    "kind": "vowelBookends",
    "arg": null
  },
  {
    "id": "combo-no-s-6",
    "clubName": "The Bordeaux Attic",
    "title": "6+ Letters & No \"S\"",
    "explanation": "Must be at least 6 letters long AND contain no letter S.",
    "hint": "Check word length and a banned consonant.",
    "difficulty": "Tricky",
    "starterIn": "UNFAILING",
    "starterOut": "FROTH",
    "exam": [
      "TROWEL",
      "PORTFOLIO",
      "WELL",
      "GRIM",
      "PHOENIX"
    ],
    "kind": "combo",
    "arg": "noS6"
  },
  {
    "id": "req-e-no-i",
    "clubName": "The Mahogany Speakeasy",
    "title": "Has \"E\" Without \"I\"",
    "explanation": "The word must contain the letter E, and must NOT contain the letter I.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "REVUE",
    "starterOut": "UNLIKE",
    "exam": [
      "JUNK",
      "PROP",
      "DISGRACE",
      "OOZE",
      "DEVOTE"
    ],
    "kind": "reqNoBan",
    "arg": "ei"
  },
  {
    "id": "both-letters-au",
    "clubName": "The Copper Basement",
    "title": "Both \"A\" and \"U\" Required",
    "explanation": "The word must contain BOTH the letter A and the letter U (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "PULLMAN",
    "starterOut": "DREARY",
    "exam": [
      "QUAHOG",
      "WRECK",
      "STATUETTE",
      "TRICHINA",
      "URIC"
    ],
    "kind": "bothLetters",
    "arg": "au"
  },
  {
    "id": "ends-with-r",
    "clubName": "The Cinder Annex",
    "title": "Ends With \"R\"",
    "explanation": "The word must end with the letter R.",
    "hint": "Check the very last letter.",
    "difficulty": "Mild",
    "starterIn": "SENSOR",
    "starterOut": "ZEITGEIST",
    "exam": [
      "INNER",
      "PULPIT",
      "INROAD",
      "FELT",
      "LECHER"
    ],
    "kind": "endsWith",
    "arg": "r"
  },
  {
    "id": "has-sub-et",
    "clubName": "The Onyx Annex",
    "title": "Contains \"ET\" Together",
    "explanation": "The exact letter sequence \"ET\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "SOCIETY",
    "starterOut": "SQUID",
    "exam": [
      "LITTER",
      "PRAETOR",
      "SIMPLETON",
      "PAMPHLET",
      "SEVER"
    ],
    "kind": "hasSub",
    "arg": "et"
  },
  {
    "id": "req-i-no-o",
    "clubName": "The Scarlet Hideaway",
    "title": "Has \"I\" Without \"O\"",
    "explanation": "The word must contain the letter I, and must NOT contain the letter O.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "UNDERBID",
    "starterOut": "ZEBU",
    "exam": [
      "STROLL",
      "POLLINATE",
      "WITCH",
      "SLEUTH",
      "INDEMNIFY"
    ],
    "kind": "reqNoBan",
    "arg": "io"
  },
  {
    "id": "has-sub-te",
    "clubName": "The Secret Terrace",
    "title": "Contains \"TE\" Together",
    "explanation": "The exact letter sequence \"TE\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "LITER",
    "starterOut": "JEER",
    "exam": [
      "DEMOTE",
      "DISMAL",
      "UNDONE",
      "RUNAGATE",
      "NONENTITY"
    ],
    "kind": "hasSub",
    "arg": "te"
  },
  {
    "id": "right-hand",
    "clubName": "The Sable Booth",
    "title": "Right-Hand Keyboard Only",
    "explanation": "Every letter is on the right half of a QWERTY keyboard (Y U I O P H J K L N M).",
    "hint": "Look at which hand types every letter on your keyboard.",
    "difficulty": "Diabolical",
    "starterIn": "PUPIL",
    "starterOut": "SURE",
    "exam": [
      "ROULETTE",
      "RILE",
      "UNPIN",
      "LUMP",
      "LUMPY"
    ],
    "kind": "rightHand",
    "arg": null
  },
  {
    "id": "straight-caps",
    "clubName": "The Bourbon Gallery",
    "title": "Straight-Line Capitals Only",
    "explanation": "In ALL CAPS, every letter must be made strictly of straight lines (A E F H I K L M N T V W X Y Z).",
    "hint": "Write the word in ALL CAPS and look at the shapes of the letters.",
    "difficulty": "Diabolical",
    "starterIn": "KNIFE",
    "starterOut": "SPOON",
    "exam": [
      "VELVET",
      "METAL",
      "CLOUD",
      "FORK",
      "TAXI"
    ],
    "kind": "straightCaps",
    "arg": null
  },
  {
    "id": "has-sub-on",
    "clubName": "The Bordeaux Chamber",
    "title": "Contains \"ON\" Together",
    "explanation": "The exact letter sequence \"ON\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "WHEREUPON",
    "starterOut": "DITCH",
    "exam": [
      "IMPRISON",
      "SUCTION",
      "RESPIRE",
      "MEDIATE",
      "MAMMON"
    ],
    "kind": "hasSub",
    "arg": "on"
  },
  {
    "id": "req-l-no-i",
    "clubName": "The Gilded Annex",
    "title": "Has \"L\" Without \"I\"",
    "explanation": "The word must contain the letter L, and must NOT contain the letter I.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "CUTLERY",
    "starterOut": "MARINER",
    "exam": [
      "PINNACE",
      "MOLTEN",
      "KRAAL",
      "LYING",
      "NATIVITY"
    ],
    "kind": "reqNoBan",
    "arg": "li"
  },
  {
    "id": "has-sub-sp",
    "clubName": "The Misty Corner",
    "title": "Contains \"SP\" Together",
    "explanation": "The exact letter sequence \"SP\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "SPRITE",
    "starterOut": "CREATE",
    "exam": [
      "UNSMILING",
      "WINE",
      "SPATIAL",
      "OUTSPREAD",
      "MASH"
    ],
    "kind": "hasSub",
    "arg": "sp"
  },
  {
    "id": "starts-with-t",
    "clubName": "The Gilded Curtain",
    "title": "Starts With \"T\"",
    "explanation": "The word must start with the letter T.",
    "hint": "Check the very first letter.",
    "difficulty": "Mild",
    "starterIn": "THIRTY",
    "starterOut": "LEAGUE",
    "exam": [
      "NAKED",
      "ENLARGE",
      "THOUGH",
      "GOSLING",
      "TASSEL"
    ],
    "kind": "startsWith",
    "arg": "t"
  },
  {
    "id": "combo-double-no-e",
    "clubName": "The Onyx Chamber",
    "title": "Double Letter & No \"E\"",
    "explanation": "Must contain consecutive double letters AND no letter E.",
    "hint": "Look for twins — but E is banned.",
    "difficulty": "Diabolical",
    "starterIn": "PASS",
    "starterOut": "REVERENT",
    "exam": [
      "MUTT",
      "DISLODGE",
      "SUMMARY",
      "MANOR",
      "FOSSIL"
    ],
    "kind": "combo",
    "arg": "doubleNoE"
  },
  {
    "id": "has-sub-an",
    "clubName": "The Obsidian Alley",
    "title": "Contains \"AN\" Together",
    "explanation": "The exact letter sequence \"AN\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "TYRANNIZE",
    "starterOut": "WINDY",
    "exam": [
      "SEAMAN",
      "SPEED",
      "SYCOPHANT",
      "MANKIND",
      "ALARM"
    ],
    "kind": "hasSub",
    "arg": "an"
  },
  {
    "id": "has-letter-m",
    "clubName": "The Gilded Lounge",
    "title": "Must Contain \"M\"",
    "explanation": "The word must include the letter M somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "IMPOLITE",
    "starterOut": "SCENE",
    "exam": [
      "MAGNESIA",
      "ENCROACH",
      "TIMOROUS",
      "ZUCCHINI",
      "MUSTY"
    ],
    "kind": "hasLetter",
    "arg": "m"
  },
  {
    "id": "req-m-no-a",
    "clubName": "The Golden Attic",
    "title": "Has \"M\" Without \"A\"",
    "explanation": "The word must contain the letter M, and must NOT contain the letter A.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "MOIL",
    "starterOut": "WATTLE",
    "exam": [
      "PLUMB",
      "WORST",
      "LANGUAGE",
      "PRISM",
      "GRAPHIC"
    ],
    "kind": "reqNoBan",
    "arg": "ma"
  },
  {
    "id": "has-sub-le",
    "clubName": "The Mahogany Bar",
    "title": "Contains \"LE\" Together",
    "explanation": "The exact letter sequence \"LE\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "HALE",
    "starterOut": "WIGHT",
    "exam": [
      "PREORDAIN",
      "ORIGINAL",
      "GABLE",
      "LEVIATHAN",
      "LECHER"
    ],
    "kind": "hasSub",
    "arg": "le"
  },
  {
    "id": "req-g-no-e",
    "clubName": "The Mahogany Gallery",
    "title": "Has \"G\" Without \"E\"",
    "explanation": "The word must contain the letter G, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "SMUG",
    "starterOut": "FILE",
    "exam": [
      "SQUANDER",
      "SWAG",
      "GLUTTON",
      "WELTER",
      "STRING"
    ],
    "kind": "reqNoBan",
    "arg": "ge"
  },
  {
    "id": "second-letter-l",
    "clubName": "The Velvet Attic",
    "title": "2nd Letter Is \"L\"",
    "explanation": "The second letter of the word must be L.",
    "hint": "Look strictly at the 2nd slot in each word.",
    "difficulty": "Tricky",
    "starterIn": "PLASTIC",
    "starterOut": "THICKET",
    "exam": [
      "SLAPDASH",
      "SLENDER",
      "CLAY",
      "GROUP",
      "CHANNEL"
    ],
    "kind": "secondLetter",
    "arg": "l"
  },
  {
    "id": "adj-alpha",
    "clubName": "The Chalk Parlor",
    "title": "Alphabet Neighbors Side by Side",
    "explanation": "The word must contain two adjacent letters that are also neighbors in the alphabet (like ST, NO, HI, or BA).",
    "hint": "Look for two letters sitting next to each other that are neighbors in the alphabet.",
    "difficulty": "Diabolical",
    "starterIn": "NIGHT",
    "starterOut": "DARK",
    "exam": [
      "FIRST",
      "STONE",
      "LAMP",
      "CABIN",
      "MUSIC"
    ],
    "kind": "adjAlpha",
    "arg": null
  },
  {
    "id": "req-v-no-e",
    "clubName": "The Satin Corner",
    "title": "Has \"V\" Without \"E\"",
    "explanation": "The word must contain the letter V, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "VACUUM",
    "starterOut": "EDIBLE",
    "exam": [
      "FLUENT",
      "POLEMIC",
      "VISIONARY",
      "RAVIOLI",
      "PANNIER"
    ],
    "kind": "reqNoBan",
    "arg": "ve"
  },
  {
    "id": "neither-st",
    "clubName": "The Whisper Bar",
    "title": "Neither \"S\" Nor \"T\"",
    "explanation": "The word cannot contain S OR T anywhere.",
    "hint": "Two specific letters are completely barred from entry.",
    "difficulty": "Tricky",
    "starterIn": "HAPPY",
    "starterOut": "UNSULLIED",
    "exam": [
      "DENOTE",
      "RAPIER",
      "STICKLE",
      "CAVERN",
      "WAGON"
    ],
    "kind": "neitherLetter",
    "arg": "st"
  },
  {
    "id": "second-letter-a",
    "clubName": "The Whisper Salon",
    "title": "2nd Letter Is \"A\"",
    "explanation": "The second letter of the word must be A.",
    "hint": "Look strictly at the 2nd slot in each word.",
    "difficulty": "Tricky",
    "starterIn": "NATTER",
    "starterOut": "SHAMROCK",
    "exam": [
      "MACE",
      "SLUICE",
      "HARASS",
      "SWARTHY",
      "LAIR"
    ],
    "kind": "secondLetter",
    "arg": "a"
  },
  {
    "id": "has-sub-ta",
    "clubName": "The Crimson Booth",
    "title": "Contains \"TA\" Together",
    "explanation": "The exact letter sequence \"TA\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "STARBOARD",
    "starterOut": "PLIABLE",
    "exam": [
      "VANGUARD",
      "SMART",
      "DELTA",
      "PUTTY",
      "LEVITATE"
    ],
    "kind": "hasSub",
    "arg": "ta"
  },
  {
    "id": "both-letters-th",
    "clubName": "The Sepia House",
    "title": "Both \"T\" and \"H\" Required",
    "explanation": "The word must contain BOTH the letter T and the letter H (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "THANK",
    "starterOut": "KERCHIEF",
    "exam": [
      "COYOTE",
      "EQUITY",
      "SHARD",
      "MAKESHIFT",
      "KETCHUP"
    ],
    "kind": "bothLetters",
    "arg": "th"
  },
  {
    "id": "hidden-animal",
    "clubName": "The Shadow Study",
    "title": "Hides an Animal Inside",
    "explanation": "The spelling must contain a common animal name inside it (like CAT in CATCH or OWL in BOWL).",
    "hint": "There is a tiny creature camouflaged inside the letters.",
    "difficulty": "Diabolical",
    "starterIn": "CATCH",
    "starterOut": "THROW",
    "exam": [
      "PLANT",
      "BOWL",
      "STONE",
      "DOGMA",
      "CHAIR"
    ],
    "kind": "hiddenAnimal",
    "arg": null
  },
  {
    "id": "cons-eq-2",
    "clubName": "The Topaz Bar",
    "title": "Exactly 2 Consonants",
    "explanation": "The word must contain exactly 2 consonants (letters other than A, E, I, O, U).",
    "hint": "Ignore the vowels and count only the consonants.",
    "difficulty": "Tricky",
    "starterIn": "LIME",
    "starterOut": "FISCAL",
    "exam": [
      "PLAIT",
      "REED",
      "UNWORKED",
      "FREE",
      "NOON"
    ],
    "kind": "consEq",
    "arg": 2
  },
  {
    "id": "has-sub-cr",
    "clubName": "The Satin Conservatory",
    "title": "Contains \"CR\" Together",
    "explanation": "The exact letter sequence \"CR\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "THEOCRACY",
    "starterOut": "TERRIFIC",
    "exam": [
      "UTOPIA",
      "IMMINENT",
      "SECRET",
      "CRUMBLE",
      "OVERLORD"
    ],
    "kind": "hasSub",
    "arg": "cr"
  },
  {
    "id": "ends-with-a",
    "clubName": "The Obsidian Corner",
    "title": "Ends With \"A\"",
    "explanation": "The word must end with the letter A.",
    "hint": "Check the very last letter.",
    "difficulty": "Mild",
    "starterIn": "COBRA",
    "starterOut": "TWIST",
    "exam": [
      "POISON",
      "PANACEA",
      "RIGID",
      "DIALECT",
      "SPATULA"
    ],
    "kind": "endsWith",
    "arg": "a"
  },
  {
    "id": "scrabble-min-12",
    "clubName": "The Marble Attic",
    "title": "Scrabble Score 12+",
    "explanation": "The word must be worth at least 12 points in Scrabble.",
    "hint": "Rare letters or longer words score higher in Scrabble.",
    "difficulty": "Tricky",
    "starterIn": "PORCUPINE",
    "starterOut": "PLURAL",
    "exam": [
      "PECUNIARY",
      "STEREO",
      "UNPAID",
      "COMPOUND",
      "HANDSOME"
    ],
    "kind": "scrabbleMin",
    "arg": 12
  },
  {
    "id": "starts-with-f",
    "clubName": "The Cinder Lounge",
    "title": "Starts With \"F\"",
    "explanation": "The word must start with the letter F.",
    "hint": "Check the very first letter.",
    "difficulty": "Mild",
    "starterIn": "FOAL",
    "starterOut": "COMPOSE",
    "exam": [
      "PITHY",
      "FATE",
      "FORD",
      "UNDERLING",
      "FAUNA"
    ],
    "kind": "startsWith",
    "arg": "f"
  },
  {
    "id": "cons-eq-4",
    "clubName": "The Bordeaux Stairwell",
    "title": "Exactly 4 Consonants",
    "explanation": "The word must contain exactly 4 consonants (letters other than A, E, I, O, U).",
    "hint": "Ignore the vowels and count only the consonants.",
    "difficulty": "Tricky",
    "starterIn": "FLORAL",
    "starterOut": "INTERNAL",
    "exam": [
      "SERVANT",
      "SPRAIN",
      "TARIFF",
      "TAUNT",
      "VENOM"
    ],
    "kind": "consEq",
    "arg": 4
  },
  {
    "id": "starts-with-p",
    "clubName": "The Smoky House",
    "title": "Starts With \"P\"",
    "explanation": "The word must start with the letter P.",
    "hint": "Check the very first letter.",
    "difficulty": "Mild",
    "starterIn": "POTENT",
    "starterOut": "MOIST",
    "exam": [
      "TANGERINE",
      "FEEBLE",
      "PSYCHIC",
      "SPAY",
      "PLAT"
    ],
    "kind": "startsWith",
    "arg": "p"
  },
  {
    "id": "req-h-no-w",
    "clubName": "The Smoky Curtain",
    "title": "Has \"H\" Without \"W\"",
    "explanation": "The word must contain the letter H, and must NOT contain the letter W.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "HOARD",
    "starterOut": "LOUT",
    "exam": [
      "HAZY",
      "CHECK",
      "MARTINI",
      "HUMANE",
      "NARWHAL"
    ],
    "kind": "reqNoBan",
    "arg": "hw"
  },
  {
    "id": "has-sub-at",
    "clubName": "The Misty Keyhole",
    "title": "Contains \"AT\" Together",
    "explanation": "The exact letter sequence \"AT\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "OBLIGATE",
    "starterOut": "UNICORN",
    "exam": [
      "ORNATE",
      "VINDICATE",
      "JAPAN",
      "KETTLE",
      "TROLLOP"
    ],
    "kind": "hasSub",
    "arg": "at"
  },
  {
    "id": "has-letter-t",
    "clubName": "The Afterhours Cabinet",
    "title": "Must Contain \"T\"",
    "explanation": "The word must include the letter T somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "TRACE",
    "starterOut": "PLUMP",
    "exam": [
      "GLITTER",
      "FOIL",
      "EVIDENT",
      "GOSPEL",
      "TURNCOAT"
    ],
    "kind": "hasLetter",
    "arg": "t"
  },
  {
    "id": "two-of-n",
    "clubName": "The Shadow Terrace",
    "title": "At Least Two \"N\"s",
    "explanation": "The letter N must appear at least twice anywhere in the word.",
    "hint": "One specific letter has to show up at least twice.",
    "difficulty": "Tricky",
    "starterIn": "REUNION",
    "starterOut": "SHRANK",
    "exam": [
      "BANANA",
      "CIDER",
      "BADGER",
      "INTENSE",
      "WEARY"
    ],
    "kind": "letterMin2",
    "arg": "n"
  },
  {
    "id": "has-sub-me",
    "clubName": "The Tarnished Tavern",
    "title": "Contains \"ME\" Together",
    "explanation": "The exact letter sequence \"ME\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "MERCIFUL",
    "starterOut": "PIGEON",
    "exam": [
      "HALCYON",
      "IBIS",
      "WITCH",
      "SOME",
      "MEAL"
    ],
    "kind": "hasSub",
    "arg": "me"
  },
  {
    "id": "prime-len",
    "clubName": "The Indigo Corner",
    "title": "Prime Letter Count",
    "explanation": "The number of letters must be a prime number (2, 3, 5, 7, 11, or 13).",
    "hint": "Count the letters and think of prime numbers.",
    "difficulty": "Diabolical",
    "starterIn": "ELATE",
    "starterOut": "SYBARITE",
    "exam": [
      "POLECAT",
      "MEAL",
      "TRAIL",
      "SEDAN",
      "HARP"
    ],
    "kind": "primeLen",
    "arg": null
  },
  {
    "id": "both-letters-on",
    "clubName": "The Sable Basement",
    "title": "Both \"O\" and \"N\" Required",
    "explanation": "The word must contain BOTH the letter O and the letter N (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "IMPOTENT",
    "starterOut": "PIFFLE",
    "exam": [
      "CATER",
      "OVERRUN",
      "DAMAGE",
      "VISCERA",
      "SUCTION"
    ],
    "kind": "bothLetters",
    "arg": "on"
  },
  {
    "id": "starts-with-b",
    "clubName": "The Ruby Bar",
    "title": "Starts With \"B\"",
    "explanation": "The word must start with the letter B.",
    "hint": "Check the very first letter.",
    "difficulty": "Mild",
    "starterIn": "BRUSH",
    "starterOut": "RECLUSE",
    "exam": [
      "COIL",
      "BEETLE",
      "BANJO",
      "BUNNY",
      "OVERACT"
    ],
    "kind": "startsWith",
    "arg": "b"
  },
  {
    "id": "both-letters-sp",
    "clubName": "The Mahogany Keyhole",
    "title": "Both \"S\" and \"P\" Required",
    "explanation": "The word must contain BOTH the letter S and the letter P (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "SLAPDASH",
    "starterOut": "COUNTER",
    "exam": [
      "NEEDLE",
      "SPANGLE",
      "SHEEP",
      "EMPHASIS",
      "LITURGY"
    ],
    "kind": "bothLetters",
    "arg": "sp"
  },
  {
    "id": "ends-with-e",
    "clubName": "The Hidden Attic",
    "title": "Ends With \"E\"",
    "explanation": "The word must end with the letter E.",
    "hint": "Check the very last letter.",
    "difficulty": "Mild",
    "starterIn": "PICKLE",
    "starterOut": "JESTER",
    "exam": [
      "SWOOP",
      "PREMISE",
      "UNLIMITED",
      "POISE",
      "SCORE"
    ],
    "kind": "endsWith",
    "arg": "e"
  },
  {
    "id": "combo-double-6",
    "clubName": "The Twilight Door",
    "title": "Double Letter & 6+ Letters",
    "explanation": "Must have a consecutive double letter AND be at least 6 letters long.",
    "hint": "Look for side-by-side twins in longer words.",
    "difficulty": "Tricky",
    "starterIn": "TWITTER",
    "starterOut": "RETAKE",
    "exam": [
      "PERENNIAL",
      "SCREEN",
      "SHEAF",
      "TOADSTOOL",
      "TREFOIL"
    ],
    "kind": "combo",
    "arg": "double6"
  },
  {
    "id": "req-r-no-o",
    "clubName": "The Cinder Chamber",
    "title": "Has \"R\" Without \"O\"",
    "explanation": "The word must contain the letter R, and must NOT contain the letter O.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "RECANT",
    "starterOut": "OMIT",
    "exam": [
      "SWINDLE",
      "UNSURE",
      "SOUGH",
      "HERMIT",
      "NARWHAL"
    ],
    "kind": "reqNoBan",
    "arg": "ro"
  },
  {
    "id": "has-letter-r",
    "clubName": "The Silver Speakeasy",
    "title": "Must Contain \"R\"",
    "explanation": "The word must include the letter R somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "RETENTION",
    "starterOut": "MANACLE",
    "exam": [
      "VOTE",
      "THRESHOLD",
      "TENTACLE",
      "TWIST",
      "PANCREAS"
    ],
    "kind": "hasLetter",
    "arg": "r"
  },
  {
    "id": "req-t-no-o",
    "clubName": "The Silver Terrace",
    "title": "Has \"T\" Without \"O\"",
    "explanation": "The word must contain the letter T, and must NOT contain the letter O.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "WAPITI",
    "starterOut": "MOOD",
    "exam": [
      "TRUANT",
      "MINIATURE",
      "NOXIOUS",
      "INCREMENT",
      "DIOCESE"
    ],
    "kind": "reqNoBan",
    "arg": "to"
  },
  {
    "id": "even-scrabble",
    "clubName": "The Mahogany Curtain",
    "title": "Even Scrabble Value",
    "explanation": "The word’s total Scrabble letter score must be an even number.",
    "hint": "Think about Scrabble tile points.",
    "difficulty": "Diabolical",
    "starterIn": "RESTRICT",
    "starterOut": "POSH",
    "exam": [
      "SALVATION",
      "HUMP",
      "WHISKER",
      "TRAP",
      "WANGLE"
    ],
    "kind": "evenScrabble",
    "arg": null
  },
  {
    "id": "start-range-n-s",
    "clubName": "The Secret Conservatory",
    "title": "Starts With N–S",
    "explanation": "The first letter of the word must fall between N and S.",
    "hint": "Check where the first letter sits in the alphabet.",
    "difficulty": "Mild",
    "starterIn": "OPTICIAN",
    "starterOut": "CHARM",
    "exam": [
      "SIFT",
      "MARSH",
      "INGRATE",
      "SAFARI",
      "DEMOTE"
    ],
    "kind": "startRange",
    "arg": "ns"
  },
  {
    "id": "neither-ae",
    "clubName": "The Emerald Cabinet",
    "title": "Neither \"A\" Nor \"E\"",
    "explanation": "The word cannot contain A OR E anywhere.",
    "hint": "Two specific letters are completely barred from entry.",
    "difficulty": "Tricky",
    "starterIn": "MISINFORM",
    "starterOut": "SMACK",
    "exam": [
      "HILT",
      "LOOM",
      "TIFFIN",
      "TRAWL",
      "WILDFIRE"
    ],
    "kind": "neitherLetter",
    "arg": "ae"
  },
  {
    "id": "has-sub-ra",
    "clubName": "The Emerald Conservatory",
    "title": "Contains \"RA\" Together",
    "explanation": "The exact letter sequence \"RA\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "IRASCIBLE",
    "starterOut": "THERMAL",
    "exam": [
      "VENERATE",
      "AGENT",
      "MAXIM",
      "MARL",
      "NATURAL"
    ],
    "kind": "hasSub",
    "arg": "ra"
  },
  {
    "id": "third-letter-e",
    "clubName": "The Pewter Bar",
    "title": "3rd Letter Is \"E\"",
    "explanation": "The third letter of the word must be E.",
    "hint": "Count to the 3rd letter in every word.",
    "difficulty": "Tricky",
    "starterIn": "ENERGY",
    "starterOut": "SIGNAL",
    "exam": [
      "TURQUOISE",
      "SNEEZE",
      "WENCH",
      "WHET",
      "PREORDAIN"
    ],
    "kind": "thirdLetter",
    "arg": "e"
  },
  {
    "id": "contains-xyz",
    "clubName": "The Chalk Alley",
    "title": "End of the Alphabet (X, Y, or Z)",
    "explanation": "The word must contain at least one of X, Y, or Z.",
    "hint": "Only the very tail end of the alphabet gets respect tonight.",
    "difficulty": "Mild",
    "starterIn": "PARTY",
    "starterOut": "DISCO",
    "exam": [
      "JAZZ",
      "REMIX",
      "DANCE",
      "STYLE",
      "GROOVE"
    ],
    "kind": "hasRegex",
    "arg": "[xyz]"
  },
  {
    "id": "no-letter-c",
    "clubName": "The Amber Alley",
    "title": "No \"C\" Allowed",
    "explanation": "The letter C is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "FLUSH",
    "starterOut": "CONNECT",
    "exam": [
      "RIOT",
      "CALL",
      "PHYSICAL",
      "GLASS",
      "FRUMP"
    ],
    "kind": "noLetter",
    "arg": "c"
  },
  {
    "id": "req-y-no-e",
    "clubName": "The Hollow Salon",
    "title": "Has \"Y\" Without \"E\"",
    "explanation": "The word must contain the letter Y, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "COMPANY",
    "starterOut": "TENFOLD",
    "exam": [
      "PULSATE",
      "FLEECE",
      "SKINNY",
      "MISTY",
      "UKULELE"
    ],
    "kind": "reqNoBan",
    "arg": "ye"
  },
  {
    "id": "no-letter-r",
    "clubName": "The Golden Curtain",
    "title": "No \"R\" Allowed",
    "explanation": "The letter R is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "FOOL",
    "starterOut": "SCOUR",
    "exam": [
      "OVERBEAR",
      "FORTH",
      "MONTAGE",
      "LOFTY",
      "CAPE"
    ],
    "kind": "noLetter",
    "arg": "r"
  },
  {
    "id": "two-of-l",
    "clubName": "The Dim Salon",
    "title": "At Least Two \"L\"s",
    "explanation": "The letter L must appear at least twice anywhere in the word.",
    "hint": "One specific letter has to show up at least twice.",
    "difficulty": "Tricky",
    "starterIn": "NACELLE",
    "starterOut": "PINNACE",
    "exam": [
      "LABIAL",
      "LINTEL",
      "PRESAGE",
      "NORTH",
      "QUILL"
    ],
    "kind": "letterMin2",
    "arg": "l"
  },
  {
    "id": "cons-eq-3",
    "clubName": "The Cedar Study",
    "title": "Exactly 3 Consonants",
    "explanation": "The word must contain exactly 3 consonants (letters other than A, E, I, O, U).",
    "hint": "Ignore the vowels and count only the consonants.",
    "difficulty": "Tricky",
    "starterIn": "LUNG",
    "starterOut": "FANCY",
    "exam": [
      "SLIMY",
      "TREBLE",
      "MULTIPLE",
      "CATER",
      "GRAM"
    ],
    "kind": "consEq",
    "arg": 3
  },
  {
    "id": "neither-cd",
    "clubName": "The Whisper Alley",
    "title": "Neither \"C\" Nor \"D\"",
    "explanation": "The word cannot contain C OR D anywhere.",
    "hint": "Two specific letters are completely barred from entry.",
    "difficulty": "Tricky",
    "starterIn": "MANY",
    "starterOut": "DALE",
    "exam": [
      "FLUME",
      "ACTRESS",
      "SISAL",
      "HYPHEN",
      "REPLACE"
    ],
    "kind": "neitherLetter",
    "arg": "cd"
  },
  {
    "id": "ends-vowel",
    "clubName": "The Midnight Vault",
    "title": "Ends With a Vowel",
    "explanation": "The word must finish with A, E, I, O, or U.",
    "hint": "Check the very last letter of each word.",
    "difficulty": "Mild",
    "starterIn": "PIZZA",
    "starterOut": "BURGER",
    "exam": [
      "SUSHI",
      "TACO",
      "PASTA",
      "STEAK",
      "SALAD"
    ],
    "kind": "endsVowel",
    "arg": null
  },
  {
    "id": "end-range-n-z",
    "clubName": "The Bordeaux Bar",
    "title": "Ends With N–Z",
    "explanation": "The last letter of the word must fall between N and Z.",
    "hint": "Look strictly at where the final letter sits in the alphabet.",
    "difficulty": "Tricky",
    "starterIn": "DEFER",
    "starterOut": "IMMERSE",
    "exam": [
      "TREMULOUS",
      "SLICE",
      "SETTER",
      "DECK",
      "PUDDING"
    ],
    "kind": "endRange",
    "arg": "nz"
  },
  {
    "id": "no-letter-g",
    "clubName": "The Cedar Door",
    "title": "No \"G\" Allowed",
    "explanation": "The letter G is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "PARVENU",
    "starterOut": "TWILIGHT",
    "exam": [
      "TOGA",
      "TRAGEDY",
      "SHADY",
      "SURLY",
      "PROPHESY"
    ],
    "kind": "noLetter",
    "arg": "g"
  },
  {
    "id": "has-sub-la",
    "clubName": "The Claret Cellar",
    "title": "Contains \"LA\" Together",
    "explanation": "The exact letter sequence \"LA\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "MUCILAGE",
    "starterOut": "LOON",
    "exam": [
      "PASSOVER",
      "SELTZER",
      "LILAC",
      "QUICK",
      "SLAKE"
    ],
    "kind": "hasSub",
    "arg": "la"
  },
  {
    "id": "req-n-no-e",
    "clubName": "The Garnet Vault",
    "title": "Has \"N\" Without \"E\"",
    "explanation": "The word must contain the letter N, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "OPPUGN",
    "starterOut": "SLAT",
    "exam": [
      "UNTIL",
      "PRESERVE",
      "UNSUNG",
      "PLEAD",
      "PATHWAY"
    ],
    "kind": "reqNoBan",
    "arg": "ne"
  },
  {
    "id": "second-cons",
    "clubName": "The Cobalt Salon",
    "title": "Second Letter Is a Consonant",
    "explanation": "The 2nd letter of the word must be a consonant.",
    "hint": "Look strictly at position #2.",
    "difficulty": "Tricky",
    "starterIn": "WHIST",
    "starterOut": "LIMBO",
    "exam": [
      "UPBRAID",
      "DRIP",
      "JETTISON",
      "FLUID",
      "JACKDAW"
    ],
    "kind": "secondCons",
    "arg": null
  },
  {
    "id": "has-sub-il",
    "clubName": "The Bordeaux Terrace",
    "title": "Contains \"IL\" Together",
    "explanation": "The exact letter sequence \"IL\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "DOILY",
    "starterOut": "UNCHECKED",
    "exam": [
      "MARATHON",
      "SUNK",
      "MOBILIZE",
      "SCALY",
      "STILE"
    ],
    "kind": "hasSub",
    "arg": "il"
  },
  {
    "id": "combo-3v-unique",
    "clubName": "The Golden Den",
    "title": "3+ Vowels & No Repeated Letters",
    "explanation": "Must have at least 3 vowels AND every letter in the word must be unique.",
    "hint": "Plenty of vowels, zero repeats.",
    "difficulty": "Diabolical",
    "starterIn": "INTERPLAY",
    "starterOut": "OVER",
    "exam": [
      "UNWISE",
      "MICA",
      "WIDTH",
      "DOUBLE",
      "EPILOGUE"
    ],
    "kind": "combo",
    "arg": "threeVUnique"
  },
  {
    "id": "has-sub-st",
    "clubName": "The Gilded Attic",
    "title": "Contains \"ST\" Together",
    "explanation": "The exact letter sequence \"ST\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "PISTOL",
    "starterOut": "PRESERVE",
    "exam": [
      "STATEROOM",
      "THERAPY",
      "GALE",
      "PRESTO",
      "STREW"
    ],
    "kind": "hasSub",
    "arg": "st"
  },
  {
    "id": "end-range-a-e",
    "clubName": "The Claret Room",
    "title": "Ends With A–E",
    "explanation": "The last letter of the word must fall between A and E.",
    "hint": "Look strictly at where the final letter sits in the alphabet.",
    "difficulty": "Tricky",
    "starterIn": "STRIKE",
    "starterOut": "NOUN",
    "exam": [
      "DOGMA",
      "LIAR",
      "GOOD",
      "TAMBOUR",
      "IMPROVISE"
    ],
    "kind": "endRange",
    "arg": "ae"
  },
  {
    "id": "starts-with-l",
    "clubName": "The Crimson Salon",
    "title": "Starts With \"L\"",
    "explanation": "The word must start with the letter L.",
    "hint": "Check the very first letter.",
    "difficulty": "Mild",
    "starterIn": "LOAD",
    "starterOut": "SOMETHING",
    "exam": [
      "LINT",
      "SALE",
      "FRIEZE",
      "MONOGRAPH",
      "LAPEL"
    ],
    "kind": "startsWith",
    "arg": "l"
  },
  {
    "id": "vowels-min-4",
    "clubName": "The Smoky Gallery",
    "title": "4 or More Vowels",
    "explanation": "The word must contain at least 4 vowels (A, E, I, O, U).",
    "hint": "Vowel-heavy words only tonight.",
    "difficulty": "Tricky",
    "starterIn": "OUTLIVE",
    "starterOut": "POLL",
    "exam": [
      "LIGHTNING",
      "QUICKLIME",
      "GRIDDLE",
      "SUFFOCATE",
      "IMAGINE"
    ],
    "kind": "vowelsMin",
    "arg": 4
  },
  {
    "id": "ends-with-h",
    "clubName": "The Chalk Cabinet",
    "title": "Ends With \"H\"",
    "explanation": "The word must end with the letter H.",
    "hint": "Check the very last letter.",
    "difficulty": "Mild",
    "starterIn": "PAUNCH",
    "starterOut": "TITTLE",
    "exam": [
      "COULD",
      "VARNISH",
      "STOMACH",
      "DROVE",
      "POTSHERD"
    ],
    "kind": "endsWith",
    "arg": "h"
  },
  {
    "id": "both-letters-ou",
    "clubName": "The Quiet Bar",
    "title": "Both \"O\" and \"U\" Required",
    "explanation": "The word must contain BOTH the letter O and the letter U (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "NONPLUS",
    "starterOut": "SOLECISM",
    "exam": [
      "CUPBOARD",
      "SNOW",
      "REAL",
      "FLOUNCE",
      "WROUGHT"
    ],
    "kind": "bothLetters",
    "arg": "ou"
  },
  {
    "id": "has-sub-pr",
    "clubName": "The Whisper Lounge",
    "title": "Contains \"PR\" Together",
    "explanation": "The exact letter sequence \"PR\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "PRETEND",
    "starterOut": "TURKEY",
    "exam": [
      "REPREHEND",
      "PREFACE",
      "PRAGMATIC",
      "OFTEN",
      "POMADE"
    ],
    "kind": "hasSub",
    "arg": "pr"
  },
  {
    "id": "req-n-no-i",
    "clubName": "The Twilight Speakeasy",
    "title": "Has \"N\" Without \"I\"",
    "explanation": "The word must contain the letter N, and must NOT contain the letter I.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "LEND",
    "starterOut": "FATHER",
    "exam": [
      "CHANGE",
      "CYNIC",
      "MONORAIL",
      "SCENT",
      "WONT"
    ],
    "kind": "reqNoBan",
    "arg": "ni"
  },
  {
    "id": "ends-with-m",
    "clubName": "The Midnight Speakeasy",
    "title": "Ends With \"M\"",
    "explanation": "The word must end with the letter M.",
    "hint": "Check the very last letter.",
    "difficulty": "Mild",
    "starterIn": "CHASM",
    "starterOut": "BEAT",
    "exam": [
      "VENOM",
      "NICKNAME",
      "FUDGE",
      "TEDIUM",
      "WHICH"
    ],
    "kind": "endsWith",
    "arg": "m"
  },
  {
    "id": "req-m-no-i",
    "clubName": "The Gilded Den",
    "title": "Has \"M\" Without \"I\"",
    "explanation": "The word must contain the letter M, and must NOT contain the letter I.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "MERE",
    "starterOut": "VIPER",
    "exam": [
      "DROP",
      "COSMOS",
      "GAUDY",
      "MOPE",
      "RHINO"
    ],
    "kind": "reqNoBan",
    "arg": "mi"
  },
  {
    "id": "start-range-h-l",
    "clubName": "The Shadow Lounge",
    "title": "Starts With H–L",
    "explanation": "The first letter of the word must fall between H and L.",
    "hint": "Check where the first letter sits in the alphabet.",
    "difficulty": "Mild",
    "starterIn": "IMPACT",
    "starterOut": "REALM",
    "exam": [
      "INCOME",
      "KITE",
      "SCUPPER",
      "DISCREET",
      "INTERCEPT"
    ],
    "kind": "startRange",
    "arg": "hl"
  },
  {
    "id": "contains-kvww",
    "clubName": "The Saffron Door",
    "title": "Sharp Angles (K, V, or W)",
    "explanation": "The word must contain at least one of K, V, or W.",
    "hint": "Look for a K, V, or W inside the word.",
    "difficulty": "Mild",
    "starterIn": "UNVARYING",
    "starterOut": "RETORT",
    "exam": [
      "CRAM",
      "SHAD",
      "POCK",
      "CHECK",
      "YAWL"
    ],
    "kind": "hasRegex",
    "arg": "[kvw]"
  },
  {
    "id": "second-letter-o",
    "clubName": "The Smoked Attic",
    "title": "2nd Letter Is \"O\"",
    "explanation": "The second letter of the word must be O.",
    "hint": "Look strictly at the 2nd slot in each word.",
    "difficulty": "Tricky",
    "starterIn": "LODE",
    "starterOut": "KARMA",
    "exam": [
      "ROGATION",
      "MONOGRAPH",
      "NONPLUS",
      "ACTRESS",
      "MUSS"
    ],
    "kind": "secondLetter",
    "arg": "o"
  },
  {
    "id": "combo-odd-no-a",
    "clubName": "The Scarlet Room",
    "title": "Odd Length & No \"A\"",
    "explanation": "Must have an odd number of letters AND contain no A.",
    "hint": "Check both length parity and a banned vowel.",
    "difficulty": "Diabolical",
    "starterIn": "VISIT",
    "starterOut": "HEFT",
    "exam": [
      "PATTER",
      "POUCH",
      "TRAVEL",
      "INFER",
      "RECOUNT"
    ],
    "kind": "combo",
    "arg": "oddNoA"
  },
  {
    "id": "ends-with-s",
    "clubName": "The Ruby Attic",
    "title": "Ends With \"S\"",
    "explanation": "The word must end with the letter S.",
    "hint": "Check the very last letter.",
    "difficulty": "Mild",
    "starterIn": "PANTS",
    "starterOut": "BULGE",
    "exam": [
      "SERPENT",
      "GOSSIP",
      "YOURS",
      "THIS",
      "NONPLUS"
    ],
    "kind": "endsWith",
    "arg": "s"
  },
  {
    "id": "req-p-no-t",
    "clubName": "The Pewter Booth",
    "title": "Has \"P\" Without \"T\"",
    "explanation": "The word must contain the letter P, and must NOT contain the letter T.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "POLYANDRY",
    "starterOut": "GALE",
    "exam": [
      "COUPLE",
      "EXPOUND",
      "PYROMANIA",
      "UNSHADED",
      "STAG"
    ],
    "kind": "reqNoBan",
    "arg": "pt"
  },
  {
    "id": "two-of-o",
    "clubName": "The Lantern Bar",
    "title": "At Least Two \"O\"s",
    "explanation": "The letter O must appear at least twice anywhere in the word.",
    "hint": "One specific letter has to show up at least twice.",
    "difficulty": "Tricky",
    "starterIn": "SOLILOQUY",
    "starterOut": "VILLA",
    "exam": [
      "CORONET",
      "LICHEN",
      "READY",
      "ROOST",
      "PROLONG"
    ],
    "kind": "letterMin2",
    "arg": "o"
  },
  {
    "id": "has-sub-ed",
    "clubName": "The Topaz Salon",
    "title": "Contains \"ED\" Together",
    "explanation": "The exact letter sequence \"ED\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "KNOWLEDGE",
    "starterOut": "PATRON",
    "exam": [
      "STEED",
      "UNHAND",
      "LEDGER",
      "UNCOUPLE",
      "POSTPONE"
    ],
    "kind": "hasSub",
    "arg": "ed"
  },
  {
    "id": "neither-tr",
    "clubName": "The Chalk Hideaway",
    "title": "Neither \"T\" Nor \"R\"",
    "explanation": "The word cannot contain T OR R anywhere.",
    "hint": "Two specific letters are completely barred from entry.",
    "difficulty": "Tricky",
    "starterIn": "MANGLE",
    "starterOut": "DIET",
    "exam": [
      "INTERCEDE",
      "UNGUARDED",
      "CACHE",
      "GOOD",
      "FESTIVE"
    ],
    "kind": "neitherLetter",
    "arg": "tr"
  },
  {
    "id": "hidden-pronoun",
    "clubName": "The Topaz Cabinet",
    "title": "Hides a Short Pronoun or \"THE\"",
    "explanation": "The word must contain SHE, HER, HIM, HIS, OUR, YOU, WHO, or THE hidden inside its letters.",
    "hint": "Look for a tiny everyday word like THE, HER, OUR, or YOU tucked inside.",
    "difficulty": "Tricky",
    "starterIn": "WHISKY",
    "starterOut": "MAKESHIFT",
    "exam": [
      "CONQUER",
      "WHOLESOME",
      "PANTHER",
      "SULFUR",
      "WHISTLE"
    ],
    "kind": "hiddenPronoun",
    "arg": null
  },
  {
    "id": "combo-vowel-even",
    "clubName": "The Secret Room",
    "title": "Starts With Vowel & Even Length",
    "explanation": "Must begin with a vowel (A, E, I, O, U) AND have an even letter count.",
    "hint": "Check the first letter and count the total length.",
    "difficulty": "Tricky",
    "starterIn": "OUTREACH",
    "starterOut": "STATUTE",
    "exam": [
      "UNSOLDER",
      "DETAIL",
      "SLINK",
      "UPROOT",
      "UNWEEDED"
    ],
    "kind": "combo",
    "arg": "vowelEven"
  },
  {
    "id": "has-letter-w",
    "clubName": "The Velvet Annex",
    "title": "Must Contain \"W\"",
    "explanation": "The word must include the letter W somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "SWIFT",
    "starterOut": "PADDOCK",
    "exam": [
      "LAWYER",
      "WARDER",
      "WALK",
      "CORRECT",
      "SURGERY"
    ],
    "kind": "hasLetter",
    "arg": "w"
  },
  {
    "id": "alternating-cv",
    "clubName": "The Twilight Keyhole",
    "title": "Alternating Consonant & Vowel",
    "explanation": "Consonants and vowels (A, E, I, O, U) must strictly alternate with no two vowels or consonants touching.",
    "hint": "Listen to the beat of consonants and vowels: C-V-C-V or V-C-V-C.",
    "difficulty": "Tricky",
    "starterIn": "TIGER",
    "starterOut": "LION",
    "exam": [
      "ROBOT",
      "LASER",
      "PARTY",
      "BANANA",
      "CLOUD"
    ],
    "kind": "altCV",
    "arg": null
  },
  {
    "id": "len-min-8",
    "clubName": "The Afterhours Door",
    "title": "8 or More Letters",
    "explanation": "The word must be at least 8 letters long.",
    "hint": "Short words get turned away tonight.",
    "difficulty": "Mild",
    "starterIn": "IMPLICATE",
    "starterOut": "BURN",
    "exam": [
      "SIDEWAYS",
      "PLAINTIVE",
      "INSTANCE",
      "TRIAL",
      "TITTLE"
    ],
    "kind": "lenMin",
    "arg": 8
  },
  {
    "id": "palindrome",
    "clubName": "The Lantern Salon",
    "title": "Palindromes Only",
    "explanation": "The word must read the exact same forwards and backwards.",
    "hint": "Try reading the word in a mirror.",
    "difficulty": "Mild",
    "starterIn": "RADAR",
    "starterOut": "SONAR",
    "exam": [
      "LEVEL",
      "KAYAK",
      "RIVER",
      "CIVIC",
      "MIRROR"
    ],
    "kind": "palindrome",
    "arg": null
  },
  {
    "id": "req-d-no-t",
    "clubName": "The Ruby Parlor",
    "title": "Has \"D\" Without \"T\"",
    "explanation": "The word must contain the letter D, and must NOT contain the letter T.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "MIDDLE",
    "starterOut": "TAINT",
    "exam": [
      "PALING",
      "VIDEO",
      "PIGMENT",
      "QUADRILLE",
      "UNOPENED"
    ],
    "kind": "reqNoBan",
    "arg": "dt"
  },
  {
    "id": "has-sub-it",
    "clubName": "The Golden Library",
    "title": "Contains \"IT\" Together",
    "explanation": "The exact letter sequence \"IT\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "SEDITION",
    "starterOut": "IRRADIATE",
    "exam": [
      "CUTICLE",
      "FACILITY",
      "SPINNEY",
      "WRIT",
      "STRIPE"
    ],
    "kind": "hasSub",
    "arg": "it"
  },
  {
    "id": "req-f-no-e",
    "clubName": "The Sepia Door",
    "title": "Has \"F\" Without \"E\"",
    "explanation": "The word must contain the letter F, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "FLACCID",
    "starterOut": "NOBILITY",
    "exam": [
      "SECTION",
      "RUFOUS",
      "LOBE",
      "MAGNIFY",
      "FAMILY"
    ],
    "kind": "reqNoBan",
    "arg": "fe"
  },
  {
    "id": "both-letters-eo",
    "clubName": "The Cinder Salon",
    "title": "Both \"E\" and \"O\" Required",
    "explanation": "The word must contain BOTH the letter E and the letter O (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "OVERHAUL",
    "starterOut": "PASSABLE",
    "exam": [
      "BEACON",
      "COPPER",
      "SHANTY",
      "MEEK",
      "SPHINX"
    ],
    "kind": "bothLetters",
    "arg": "eo"
  },
  {
    "id": "req-i-no-e",
    "clubName": "The Marble Vault",
    "title": "Has \"I\" Without \"E\"",
    "explanation": "The word must contain the letter I, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "MACARONI",
    "starterOut": "DUST",
    "exam": [
      "WITHHOLD",
      "HIGH",
      "PIGTAIL",
      "SEAPORT",
      "UNMOUNTED"
    ],
    "kind": "reqNoBan",
    "arg": "ie"
  },
  {
    "id": "neither-mp",
    "clubName": "The Sepia Study",
    "title": "Neither \"M\" Nor \"P\"",
    "explanation": "The word cannot contain M OR P anywhere.",
    "hint": "Two specific letters are completely barred from entry.",
    "difficulty": "Tricky",
    "starterIn": "WEEN",
    "starterOut": "PARQUET",
    "exam": [
      "UNCUT",
      "PROSECUTE",
      "PLAID",
      "GURGLE",
      "MONEY"
    ],
    "kind": "neitherLetter",
    "arg": "mp"
  },
  {
    "id": "req-p-no-i",
    "clubName": "The Amber Conservatory",
    "title": "Has \"P\" Without \"I\"",
    "explanation": "The word must contain the letter P, and must NOT contain the letter I.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "POOR",
    "starterOut": "SEXTET",
    "exam": [
      "SPANGLE",
      "POEM",
      "MODULE",
      "INTEGRITY",
      "NEWLYWED"
    ],
    "kind": "reqNoBan",
    "arg": "pi"
  },
  {
    "id": "even-len",
    "clubName": "The Hidden Vault",
    "title": "Even Number of Letters",
    "explanation": "The word must have an even number of letters (2, 4, 6, 8...).",
    "hint": "Count the letters in each word.",
    "difficulty": "Mild",
    "starterIn": "JACKET",
    "starterOut": "SHIRT",
    "exam": [
      "TUXEDO",
      "SNEAKER",
      "BOOT",
      "SCARF",
      "DIAMOND"
    ],
    "kind": "evenLen",
    "arg": null
  },
  {
    "id": "req-c-no-s",
    "clubName": "The Obsidian Library",
    "title": "Has \"C\" Without \"S\"",
    "explanation": "The word must contain the letter C, and must NOT contain the letter S.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "COVERT",
    "starterOut": "POMMEL",
    "exam": [
      "DOCUMENT",
      "ORACLE",
      "LADY",
      "CAMEO",
      "SANCTIFY"
    ],
    "kind": "reqNoBan",
    "arg": "cs"
  },
  {
    "id": "start-range-a-c",
    "clubName": "The Sable Door",
    "title": "Starts With A–C",
    "explanation": "The first letter of the word must fall between A and C.",
    "hint": "Check where the first letter sits in the alphabet.",
    "difficulty": "Mild",
    "starterIn": "BRIM",
    "starterOut": "SERIAL",
    "exam": [
      "CLASSIC",
      "CHAIR",
      "REMAND",
      "CONCERN",
      "SOCKET"
    ],
    "kind": "startRange",
    "arg": "ac"
  },
  {
    "id": "req-g-no-a",
    "clubName": "The Dim Gallery",
    "title": "Has \"G\" Without \"A\"",
    "explanation": "The word must contain the letter G, and must NOT contain the letter A.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "VIROLOGY",
    "starterOut": "SHADOW",
    "exam": [
      "STUNG",
      "VICEROY",
      "GRIEVE",
      "SHEET",
      "GAPE"
    ],
    "kind": "reqNoBan",
    "arg": "ga"
  },
  {
    "id": "second-letter-r",
    "clubName": "The Saffron Den",
    "title": "2nd Letter Is \"R\"",
    "explanation": "The second letter of the word must be R.",
    "hint": "Look strictly at the 2nd slot in each word.",
    "difficulty": "Tricky",
    "starterIn": "BRANCH",
    "starterOut": "LASSITUDE",
    "exam": [
      "UNDUE",
      "PROSTATE",
      "GRAMMAR",
      "PYTHON",
      "DRILL"
    ],
    "kind": "secondLetter",
    "arg": "r"
  },
  {
    "id": "both-letters-io",
    "clubName": "The Indigo Lounge",
    "title": "Both \"I\" and \"O\" Required",
    "explanation": "The word must contain BOTH the letter I and the letter O (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "MORIBUND",
    "starterOut": "SAINT",
    "exam": [
      "FILE",
      "PODIATRY",
      "ENCORE",
      "PROSPER",
      "DOMICILE"
    ],
    "kind": "bothLetters",
    "arg": "io"
  },
  {
    "id": "combo-2v-odd",
    "clubName": "The Amber House",
    "title": "Exactly 2 Vowels & Odd Length",
    "explanation": "Must have exactly 2 vowels AND an odd number of letters.",
    "hint": "Count the vowels and check if the length is odd.",
    "difficulty": "Diabolical",
    "starterIn": "CRANE",
    "starterOut": "POTPOURRI",
    "exam": [
      "BOAT",
      "SALSIFY",
      "JUDGE",
      "SENSE",
      "VIVACIOUS"
    ],
    "kind": "combo",
    "arg": "twoVOdd"
  },
  {
    "id": "start-range-q-t",
    "clubName": "The Dim Speakeasy",
    "title": "Starts With Q–T",
    "explanation": "The first letter of the word must fall between Q and T.",
    "hint": "Check where the first letter sits in the alphabet.",
    "difficulty": "Mild",
    "starterIn": "TROPHY",
    "starterOut": "MIDGET",
    "exam": [
      "UNDAUNTED",
      "WEARY",
      "REPEAL",
      "ENCAMP",
      "SVELTE"
    ],
    "kind": "startRange",
    "arg": "qt"
  },
  {
    "id": "req-w-no-e",
    "clubName": "The Smoky Vault",
    "title": "Has \"W\" Without \"E\"",
    "explanation": "The word must contain the letter W, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "SWARD",
    "starterOut": "ESPY",
    "exam": [
      "PRECIOUS",
      "YAWN",
      "SOLE",
      "HAWK",
      "FLASK"
    ],
    "kind": "reqNoBan",
    "arg": "we"
  },
  {
    "id": "end-range-q-z",
    "clubName": "The Golden Booth",
    "title": "Ends With Q–Z",
    "explanation": "The last letter of the word must fall between Q and Z.",
    "hint": "Look strictly at where the final letter sits in the alphabet.",
    "difficulty": "Tricky",
    "starterIn": "SUBTRACT",
    "starterOut": "DISAGREE",
    "exam": [
      "MERIT",
      "COMEDY",
      "PITIFUL",
      "SPLINT",
      "WRETCH"
    ],
    "kind": "endRange",
    "arg": "qz"
  },
  {
    "id": "req-c-no-a",
    "clubName": "The Pewter Room",
    "title": "Has \"C\" Without \"A\"",
    "explanation": "The word must contain the letter C, and must NOT contain the letter A.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "FUNCTION",
    "starterOut": "HARNESS",
    "exam": [
      "SAMOVAR",
      "LUNCHEON",
      "NOTCH",
      "INGRESS",
      "CONFRONT"
    ],
    "kind": "reqNoBan",
    "arg": "ca"
  },
  {
    "id": "has-sub-ot",
    "clubName": "The Noir Speakeasy",
    "title": "Contains \"OT\" Together",
    "explanation": "The exact letter sequence \"OT\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "POTASSIUM",
    "starterOut": "ROSARY",
    "exam": [
      "ZEALOT",
      "DISTILL",
      "OTHER",
      "UNDERHAND",
      "HARP"
    ],
    "kind": "hasSub",
    "arg": "ot"
  },
  {
    "id": "req-d-no-a",
    "clubName": "The Midnight Room",
    "title": "Has \"D\" Without \"A\"",
    "explanation": "The word must contain the letter D, and must NOT contain the letter A.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "PERDITION",
    "starterOut": "LABYRINTH",
    "exam": [
      "UNMINDFUL",
      "RING",
      "MODE",
      "MARITAL",
      "REDUCE"
    ],
    "kind": "reqNoBan",
    "arg": "da"
  },
  {
    "id": "both-letters-el",
    "clubName": "The Cobalt Chamber",
    "title": "Both \"E\" and \"L\" Required",
    "explanation": "The word must contain BOTH the letter E and the letter L (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "UNLEARN",
    "starterOut": "FAUNA",
    "exam": [
      "MISRULE",
      "REVEL",
      "CRIME",
      "BRING",
      "MIRROR"
    ],
    "kind": "bothLetters",
    "arg": "el"
  },
  {
    "id": "req-n-no-a",
    "clubName": "The Quiet Cellar",
    "title": "Has \"N\" Without \"A\"",
    "explanation": "The word must contain the letter N, and must NOT contain the letter A.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "OZONE",
    "starterOut": "PERSPIRE",
    "exam": [
      "MATTING",
      "POEM",
      "UNSTRUNG",
      "MEDIATE",
      "NECESSITY"
    ],
    "kind": "reqNoBan",
    "arg": "na"
  },
  {
    "id": "no-letter-t",
    "clubName": "The Afterhours Room",
    "title": "No \"T\" Allowed",
    "explanation": "The letter T is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "NUANCE",
    "starterOut": "MENDICANT",
    "exam": [
      "OBSESS",
      "EAST",
      "HEXAGON",
      "MAJESTIC",
      "DISTRICT"
    ],
    "kind": "noLetter",
    "arg": "t"
  },
  {
    "id": "req-b-no-i",
    "clubName": "The Brass Tavern",
    "title": "Has \"B\" Without \"I\"",
    "explanation": "The word must contain the letter B, and must NOT contain the letter I.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "TOBOGGAN",
    "starterOut": "NERVOUS",
    "exam": [
      "DEBATE",
      "HAIL",
      "STAB",
      "PALSY",
      "UNEATABLE"
    ],
    "kind": "reqNoBan",
    "arg": "bi"
  },
  {
    "id": "scrabble-min-8",
    "clubName": "The Bourbon Keyhole",
    "title": "Scrabble Score 8+",
    "explanation": "The word must be worth at least 8 points in Scrabble.",
    "hint": "Rare letters or longer words score higher in Scrabble.",
    "difficulty": "Tricky",
    "starterIn": "HOMILY",
    "starterOut": "NIECE",
    "exam": [
      "SMELT",
      "ROISTER",
      "HUMDRUM",
      "REPUTABLE",
      "LEECH"
    ],
    "kind": "scrabbleMin",
    "arg": 8
  },
  {
    "id": "has-letter-d",
    "clubName": "The Claret Basement",
    "title": "Must Contain \"D\"",
    "explanation": "The word must include the letter D somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "UNDID",
    "starterOut": "WRAITH",
    "exam": [
      "HILL",
      "TWIDDLE",
      "ROSEMARY",
      "MINSTREL",
      "RENDITION"
    ],
    "kind": "hasLetter",
    "arg": "d"
  },
  {
    "id": "neither-fh",
    "clubName": "The Misty Speakeasy",
    "title": "Neither \"F\" Nor \"H\"",
    "explanation": "The word cannot contain F OR H anywhere.",
    "hint": "Two specific letters are completely barred from entry.",
    "difficulty": "Tricky",
    "starterIn": "OUTPACE",
    "starterOut": "FRINGE",
    "exam": [
      "ZENITH",
      "HAZEL",
      "TORRID",
      "INVECTIVE",
      "MUSCLE"
    ],
    "kind": "neitherLetter",
    "arg": "fh"
  },
  {
    "id": "has-letter-s",
    "clubName": "The Hidden Speakeasy",
    "title": "Must Contain \"S\"",
    "explanation": "The word must include the letter S somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "UNSEAL",
    "starterOut": "VENTURE",
    "exam": [
      "SNIFFLE",
      "MIND",
      "SCUFF",
      "LUSCIOUS",
      "GENRE"
    ],
    "kind": "hasLetter",
    "arg": "s"
  },
  {
    "id": "two-of-s",
    "clubName": "The Saffron Attic",
    "title": "At Least Two \"S\"s",
    "explanation": "The letter S must appear at least twice anywhere in the word.",
    "hint": "One specific letter has to show up at least twice.",
    "difficulty": "Tricky",
    "starterIn": "HISS",
    "starterOut": "GUILT",
    "exam": [
      "TRENCH",
      "RANCID",
      "SURPRISE",
      "SENSUOUS",
      "NEMESIS"
    ],
    "kind": "letterMin2",
    "arg": "s"
  },
  {
    "id": "combo-2-doubles-or-repeat",
    "clubName": "The Secret Attic",
    "title": "At Least 2 Different Repeated Letters",
    "explanation": "At least TWO different letters must appear more than once (like BANANA has A and N, or PEPPER has P and E).",
    "hint": "Look for two separate letters that each repeat.",
    "difficulty": "Diabolical",
    "starterIn": "LENIENT",
    "starterOut": "SAUNTER",
    "exam": [
      "TRELLIS",
      "ILLEGAL",
      "INVEIGLE",
      "TUMULT",
      "ROSARY"
    ],
    "kind": "combo",
    "arg": "twoRepeats"
  },
  {
    "id": "has-letter-i",
    "clubName": "The Cinder Speakeasy",
    "title": "Must Contain \"I\"",
    "explanation": "The word must include the letter I somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "YOGI",
    "starterOut": "OPERATE",
    "exam": [
      "THROB",
      "SYMPATHY",
      "UNTRAINED",
      "RADISH",
      "PARADOX"
    ],
    "kind": "hasLetter",
    "arg": "i"
  },
  {
    "id": "combo-end-t-5",
    "clubName": "The Smoky Den",
    "title": "Ends in \"T\" & 5+ Letters",
    "explanation": "Must end with the letter T AND be at least 5 letters long.",
    "hint": "Check the final letter and length.",
    "difficulty": "Mild",
    "starterIn": "RECUMBENT",
    "starterOut": "STARRY",
    "exam": [
      "WEATHER",
      "ENSEMBLE",
      "FRIGHT",
      "SKYLIGHT",
      "MAGNET"
    ],
    "kind": "combo",
    "arg": "endT5"
  },
  {
    "id": "second-letter-h",
    "clubName": "The Midnight Bar",
    "title": "2nd Letter Is \"H\"",
    "explanation": "The second letter of the word must be H.",
    "hint": "Look strictly at the 2nd slot in each word.",
    "difficulty": "Tricky",
    "starterIn": "WHIRL",
    "starterOut": "FENNEL",
    "exam": [
      "PHILATELY",
      "CHIN",
      "SWAGGER",
      "OVOID",
      "DISTRUST"
    ],
    "kind": "secondLetter",
    "arg": "h"
  },
  {
    "id": "hidden-number",
    "clubName": "The Pewter Alley",
    "title": "Hides a Number Word",
    "explanation": "The word must contain a spelled-out number (ONE through TEN or ZERO) inside it.",
    "hint": "Look for a spelled-out number camouflaged inside the letters.",
    "difficulty": "Diabolical",
    "starterIn": "STONE",
    "starterOut": "BRICK",
    "exam": [
      "OFTEN",
      "WEIGHT",
      "PHONE",
      "SILVER",
      "DIAMOND"
    ],
    "kind": "hiddenNumber",
    "arg": null
  },
  {
    "id": "has-sub-ne",
    "clubName": "The Emerald Terrace",
    "title": "Contains \"NE\" Together",
    "explanation": "The exact letter sequence \"NE\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "GENE",
    "starterOut": "TURTLE",
    "exam": [
      "EMERGE",
      "NEGATE",
      "LIST",
      "PINE",
      "WORN"
    ],
    "kind": "hasSub",
    "arg": "ne"
  },
  {
    "id": "both-letters-ao",
    "clubName": "The Crimson Keyhole",
    "title": "Both \"A\" and \"O\" Required",
    "explanation": "The word must contain BOTH the letter A and the letter O (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "ORDINARY",
    "starterOut": "PREPAY",
    "exam": [
      "PATOIS",
      "SCHERZO",
      "RANDOM",
      "PALMETTO",
      "NEEDLE"
    ],
    "kind": "bothLetters",
    "arg": "ao"
  },
  {
    "id": "home-row-3",
    "clubName": "The Amber Keyhole",
    "title": "3+ Home-Row Letters",
    "explanation": "The word must contain at least 3 letters from the middle QWERTY home row (A S D F G H J K L).",
    "hint": "Check how many letters sit on the middle row of your keyboard.",
    "difficulty": "Diabolical",
    "starterIn": "HACKNEY",
    "starterOut": "NEUTER",
    "exam": [
      "SEVER",
      "UNBORN",
      "PALL",
      "SUITABLE",
      "UNFASTEN"
    ],
    "kind": "homeRowMin",
    "arg": 3
  },
  {
    "id": "hidden-body",
    "clubName": "The Brass Vault",
    "title": "Hides a Body Part",
    "explanation": "The word must contain a body part spelled out inside it (like ARM in CHARM, EAR in PEARL, LEG in LEGEND).",
    "hint": "Look for a piece of anatomy hidden inside the spelling.",
    "difficulty": "Diabolical",
    "starterIn": "SMEAR",
    "starterOut": "WAIL",
    "exam": [
      "EARN",
      "GUARANTEE",
      "NAPALM",
      "MANHANDLE",
      "PANEGYRIC"
    ],
    "kind": "hiddenBody",
    "arg": null
  },
  {
    "id": "both-letters-ar",
    "clubName": "The Cinder Library",
    "title": "Both \"A\" and \"R\" Required",
    "explanation": "The word must contain BOTH the letter A and the letter R (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "QUARTERLY",
    "starterOut": "GOAL",
    "exam": [
      "SNORE",
      "RIFFRAFF",
      "TRAVESTY",
      "DEFER",
      "SOAR"
    ],
    "kind": "bothLetters",
    "arg": "ar"
  },
  {
    "id": "len-eq-5",
    "clubName": "The Onyx Vault",
    "title": "Strictly 5 Letters",
    "explanation": "The word must be exactly 5 letters long.",
    "hint": "Count the exact number of letters.",
    "difficulty": "Mild",
    "starterIn": "PRINT",
    "starterOut": "SHEATHE",
    "exam": [
      "LOATH",
      "LIQUEUR",
      "TOPPLE",
      "DOILY",
      "IMPRESS"
    ],
    "kind": "lenEq",
    "arg": 5
  },
  {
    "id": "req-s-no-o",
    "clubName": "The Alabaster Library",
    "title": "Has \"S\" Without \"O\"",
    "explanation": "The word must contain the letter S, and must NOT contain the letter O.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "SHRAPNEL",
    "starterOut": "WORSHIP",
    "exam": [
      "LAYOUT",
      "WATT",
      "ESTUARY",
      "SMEAR",
      "TROPHY"
    ],
    "kind": "reqNoBan",
    "arg": "so"
  },
  {
    "id": "combo-end-y-5",
    "clubName": "The Bitter Den",
    "title": "Ends in \"Y\" & 5+ Letters",
    "explanation": "Must end with the letter Y AND be at least 5 letters long.",
    "hint": "Check the final letter and length.",
    "difficulty": "Mild",
    "starterIn": "PADDY",
    "starterOut": "WANGLE",
    "exam": [
      "TRUNCHEON",
      "RUNAWAY",
      "WALLABY",
      "POLYGAMY",
      "WHAT"
    ],
    "kind": "combo",
    "arg": "endY5"
  },
  {
    "id": "req-r-no-a",
    "clubName": "The Sepia Basement",
    "title": "Has \"R\" Without \"A\"",
    "explanation": "The word must contain the letter R, and must NOT contain the letter A.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "LECHER",
    "starterOut": "TOUCAN",
    "exam": [
      "URINAL",
      "SUBPOENA",
      "ONLOOKER",
      "IMPEND",
      "INDUSTRY"
    ],
    "kind": "reqNoBan",
    "arg": "ra"
  },
  {
    "id": "third-letter-r",
    "clubName": "The Bitter Vault",
    "title": "3rd Letter Is \"R\"",
    "explanation": "The third letter of the word must be R.",
    "hint": "Count to the 3rd letter in every word.",
    "difficulty": "Tricky",
    "starterIn": "STRING",
    "starterOut": "YOKE",
    "exam": [
      "MARSUPIAL",
      "SITTING",
      "SCRIMP",
      "DIRGE",
      "SPOOF"
    ],
    "kind": "thirdLetter",
    "arg": "r"
  },
  {
    "id": "req-d-no-o",
    "clubName": "The Afterhours Tavern",
    "title": "Has \"D\" Without \"O\"",
    "explanation": "The word must contain the letter D, and must NOT contain the letter O.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "DEBIT",
    "starterOut": "ROUT",
    "exam": [
      "EPISODE",
      "GOUT",
      "DECLARE",
      "DANGER",
      "JASPER"
    ],
    "kind": "reqNoBan",
    "arg": "do"
  },
  {
    "id": "no-letter-e",
    "clubName": "The Bourbon Bar",
    "title": "No \"E\" Allowed",
    "explanation": "The letter E is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "IRRUPTION",
    "starterOut": "VAMPIRE",
    "exam": [
      "TACK",
      "VERB",
      "WELSH",
      "INFIDEL",
      "PUBLISH"
    ],
    "kind": "noLetter",
    "arg": "e"
  },
  {
    "id": "req-r-no-e",
    "clubName": "The Quiet Gallery",
    "title": "Has \"R\" Without \"E\"",
    "explanation": "The word must contain the letter R, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "RANCID",
    "starterOut": "OYSTER",
    "exam": [
      "BRAIN",
      "STAGNATE",
      "LOWER",
      "RUNIC",
      "PRODIGY"
    ],
    "kind": "reqNoBan",
    "arg": "re"
  },
  {
    "id": "no-letter-l",
    "clubName": "The Copper Tavern",
    "title": "No \"L\" Allowed",
    "explanation": "The letter L is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "SABBATH",
    "starterOut": "SEMINAL",
    "exam": [
      "PERSUADE",
      "OCTAVE",
      "UMIAK",
      "GLIDE",
      "VOLITION"
    ],
    "kind": "noLetter",
    "arg": "l"
  },
  {
    "id": "contains-jqxz",
    "clubName": "The Scarlet Basement",
    "title": "High-Roller Letters (J, Q, X, Z)",
    "explanation": "The word must contain at least one rare letter: J, Q, X, or Z.",
    "hint": "Only the rarest Scrabble tiles get past the rope.",
    "difficulty": "Mild",
    "starterIn": "ZEALOUS",
    "starterOut": "POLL",
    "exam": [
      "DISMAL",
      "FROZEN",
      "SEIZE",
      "COZY",
      "INVEIGLE"
    ],
    "kind": "hasRegex",
    "arg": "[jqxz]"
  },
  {
    "id": "starts-with-a",
    "clubName": "The Velvet Cellar",
    "title": "Starts With \"A\"",
    "explanation": "The word must start with the letter A.",
    "hint": "Check the very first letter.",
    "difficulty": "Mild",
    "starterIn": "ARMOR",
    "starterOut": "IDEA",
    "exam": [
      "ACTOR",
      "ANGEL",
      "PLATEAU",
      "ALPACA",
      "RECENT"
    ],
    "kind": "startsWith",
    "arg": "a"
  },
  {
    "id": "has-letter-g",
    "clubName": "The Golden Speakeasy",
    "title": "Must Contain \"G\"",
    "explanation": "The word must include the letter G somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "GRIPE",
    "starterOut": "PROLIX",
    "exam": [
      "RADIUS",
      "GROWN",
      "PYROMANIA",
      "GLAZE",
      "COURAGE"
    ],
    "kind": "hasLetter",
    "arg": "g"
  },
  {
    "id": "no-letter-s",
    "clubName": "The Crimson Basement",
    "title": "No \"S\" Allowed",
    "explanation": "The letter S is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "HIGH",
    "starterOut": "STRAIN",
    "exam": [
      "UNDIVIDED",
      "POLIO",
      "SLIDE",
      "SHRINK",
      "JEALOUS"
    ],
    "kind": "noLetter",
    "arg": "s"
  },
  {
    "id": "equal-vc",
    "clubName": "The Satin Lounge",
    "title": "50/50 Vowels & Consonants",
    "explanation": "The word must have the exact same number of vowels (A, E, I, O, U) as consonants.",
    "hint": "Count the vowels. Now count the consonants.",
    "difficulty": "Tricky",
    "starterIn": "CAKE",
    "starterOut": "BREAD",
    "exam": [
      "FIRE",
      "WATER",
      "LION",
      "PEAR",
      "TIGER"
    ],
    "kind": "equalVC",
    "arg": null
  },
  {
    "id": "no-adj-alpha",
    "clubName": "The Whisper Study",
    "title": "No Alphabet Neighbors Touching",
    "explanation": "No two side-by-side letters may be neighbors in the alphabet (no AB, BA, ST, NO, etc.).",
    "hint": "Neighbors in the alphabet are not allowed to sit next to each other.",
    "difficulty": "Diabolical",
    "starterIn": "ENUMERATE",
    "starterOut": "OUTSPOKEN",
    "exam": [
      "SCHERZO",
      "STAIN",
      "TOGGERY",
      "LABOR",
      "CORSET"
    ],
    "kind": "noAdjAlpha",
    "arg": null
  },
  {
    "id": "has-letter-y",
    "clubName": "The Indigo Den",
    "title": "Must Contain \"Y\"",
    "explanation": "The word must include the letter Y somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "JOCKEY",
    "starterOut": "DELVE",
    "exam": [
      "FRANTIC",
      "GRAVEL",
      "SANITARY",
      "INVENTORY",
      "PIECE"
    ],
    "kind": "hasLetter",
    "arg": "y"
  },
  {
    "id": "neither-bg",
    "clubName": "The Bordeaux Den",
    "title": "Neither \"B\" Nor \"G\"",
    "explanation": "The word cannot contain B OR G anywhere.",
    "hint": "Two specific letters are completely barred from entry.",
    "difficulty": "Tricky",
    "starterIn": "INSOLENT",
    "starterOut": "PLAUSIBLE",
    "exam": [
      "RIGID",
      "SHEEP",
      "SLANG",
      "TRACTION",
      "MENTOR"
    ],
    "kind": "neitherLetter",
    "arg": "bg"
  },
  {
    "id": "req-s-no-a",
    "clubName": "The Satin Attic",
    "title": "Has \"S\" Without \"A\"",
    "explanation": "The word must contain the letter S, and must NOT contain the letter A.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "INSIDIOUS",
    "starterOut": "MULCH",
    "exam": [
      "FAITH",
      "ESPOUSE",
      "STUD",
      "EMPIRE",
      "MONOGRAPH"
    ],
    "kind": "reqNoBan",
    "arg": "sa"
  },
  {
    "id": "two-of-e",
    "clubName": "The Secret Speakeasy",
    "title": "At Least Two \"E\"s",
    "explanation": "The letter E must appear at least twice anywhere in the word.",
    "hint": "One specific letter has to show up at least twice.",
    "difficulty": "Tricky",
    "starterIn": "OVERHEAR",
    "starterOut": "POROUS",
    "exam": [
      "VARIEGATE",
      "PEEP",
      "MERGE",
      "TONSURE",
      "POOR"
    ],
    "kind": "letterMin2",
    "arg": "e"
  },
  {
    "id": "req-h-no-a",
    "clubName": "The Claret Conservatory",
    "title": "Has \"H\" Without \"A\"",
    "explanation": "The word must contain the letter H, and must NOT contain the letter A.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "HICKORY",
    "starterOut": "TICKLE",
    "exam": [
      "INTEREST",
      "PATTY",
      "WHISKER",
      "MILL",
      "SHEIK"
    ],
    "kind": "reqNoBan",
    "arg": "ha"
  },
  {
    "id": "len-eq-6",
    "clubName": "The Brass Keyhole",
    "title": "Strictly 6 Letters",
    "explanation": "The word must be exactly 6 letters long.",
    "hint": "Count the exact number of letters.",
    "difficulty": "Mild",
    "starterIn": "MIKADO",
    "starterOut": "GUST",
    "exam": [
      "SERPENT",
      "JUNKET",
      "SKILL",
      "WEEVIL",
      "LIMBER"
    ],
    "kind": "lenEq",
    "arg": 6
  },
  {
    "id": "start-range-g-m",
    "clubName": "The Ivory Basement",
    "title": "Starts With G–M",
    "explanation": "The first letter of the word must fall between G and M.",
    "hint": "Check where the first letter sits in the alphabet.",
    "difficulty": "Mild",
    "starterIn": "LORN",
    "starterOut": "OUTBURST",
    "exam": [
      "INTERPLAY",
      "SHOW",
      "WARE",
      "DIAGONAL",
      "IGUANA"
    ],
    "kind": "startRange",
    "arg": "gm"
  },
  {
    "id": "len-eq-4",
    "clubName": "The Mahogany Stairwell",
    "title": "Strictly 4 Letters",
    "explanation": "The word must be exactly 4 letters long.",
    "hint": "Count the exact number of letters.",
    "difficulty": "Mild",
    "starterIn": "GAPE",
    "starterOut": "MEANING",
    "exam": [
      "QUILL",
      "MISINFORM",
      "DRIP",
      "SHOW",
      "VINTAGE"
    ],
    "kind": "lenEq",
    "arg": 4
  },
  {
    "id": "req-t-no-a",
    "clubName": "The Marble Stairwell",
    "title": "Has \"T\" Without \"A\"",
    "explanation": "The word must contain the letter T, and must NOT contain the letter A.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "SPOT",
    "starterOut": "ROEBUCK",
    "exam": [
      "VELVET",
      "ROUNDEL",
      "VOGUE",
      "VOLITION",
      "IMPERFECT"
    ],
    "kind": "reqNoBan",
    "arg": "ta"
  },
  {
    "id": "no-letter-i",
    "clubName": "The Smoked Stairwell",
    "title": "No \"I\" Allowed",
    "explanation": "The letter I is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "STUBBORN",
    "starterOut": "SCRIMP",
    "exam": [
      "TROTH",
      "PRODIGY",
      "SPECIFIC",
      "FERTILE",
      "STEADY"
    ],
    "kind": "noLetter",
    "arg": "i"
  },
  {
    "id": "second-letter-e",
    "clubName": "The Sepia Tavern",
    "title": "2nd Letter Is \"E\"",
    "explanation": "The second letter of the word must be E.",
    "hint": "Look strictly at the 2nd slot in each word.",
    "difficulty": "Tricky",
    "starterIn": "SECANT",
    "starterOut": "PACIFIC",
    "exam": [
      "LEGION",
      "INORGANIC",
      "VENOM",
      "UNSOLD",
      "WICK"
    ],
    "kind": "secondLetter",
    "arg": "e"
  },
  {
    "id": "combo-unique-6",
    "clubName": "The Saffron Curtain",
    "title": "6+ Unique Letters",
    "explanation": "Must be at least 6 letters long with NO repeated letters.",
    "hint": "Longer words only — and no letter can appear twice.",
    "difficulty": "Diabolical",
    "starterIn": "INTERPLAY",
    "starterOut": "TULLE",
    "exam": [
      "WRESTLE",
      "SHAG",
      "MISERY",
      "WAINSCOT",
      "UNEATABLE"
    ],
    "kind": "combo",
    "arg": "unique6"
  },
  {
    "id": "has-letter-f",
    "clubName": "The Emerald Stairwell",
    "title": "Must Contain \"F\"",
    "explanation": "The word must include the letter F somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "RUFF",
    "starterOut": "ROOSTER",
    "exam": [
      "FODDER",
      "FLUFF",
      "TARIFF",
      "TOPAZ",
      "PLUS"
    ],
    "kind": "hasLetter",
    "arg": "f"
  },
  {
    "id": "same-start-end",
    "clubName": "The Emerald Vault",
    "title": "Full Circle",
    "explanation": "The word must start and end with the exact same letter.",
    "hint": "Check the front door and the back door of each word.",
    "difficulty": "Mild",
    "starterIn": "WINDOW",
    "starterOut": "DOOR",
    "exam": [
      "EAGLE",
      "OCEAN",
      "RIVER",
      "COMIC",
      "GLASS"
    ],
    "kind": "sameStartEnd",
    "arg": null
  },
  {
    "id": "no-letter-h",
    "clubName": "The Copper Room",
    "title": "No \"H\" Allowed",
    "explanation": "The letter H is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "SPAY",
    "starterOut": "HOOK",
    "exam": [
      "SHOVEL",
      "HYPNOSIS",
      "HEFT",
      "WEEKLY",
      "RAPT"
    ],
    "kind": "noLetter",
    "arg": "h"
  },
  {
    "id": "has-repeat",
    "clubName": "The Brass Alley",
    "title": "At Least One Repeated Letter",
    "explanation": "At least one letter must appear two or more times anywhere in the word (not necessarily side by side).",
    "hint": "Look for a letter that shows up more than once.",
    "difficulty": "Mild",
    "starterIn": "SEEM",
    "starterOut": "SPANK",
    "exam": [
      "VISCOUS",
      "RURAL",
      "WENCH",
      "THRUSH",
      "WIRY"
    ],
    "kind": "hasRepeat",
    "arg": null
  },
  {
    "id": "combo-end-n-5",
    "clubName": "The Midnight Conservatory",
    "title": "Ends in \"N\" & 5+ Letters",
    "explanation": "Must end with the letter N AND be at least 5 letters long.",
    "hint": "Check the final letter and length.",
    "difficulty": "Mild",
    "starterIn": "SLOVEN",
    "starterOut": "REVERIE",
    "exam": [
      "PATRICIAN",
      "HILT",
      "LANOLIN",
      "PREEN",
      "JUBILEE"
    ],
    "kind": "combo",
    "arg": "endN5"
  },
  {
    "id": "two-of-m",
    "clubName": "The Crimson Den",
    "title": "At Least Two \"M\"s",
    "explanation": "The letter M must appear at least twice anywhere in the word.",
    "hint": "One specific letter has to show up at least twice.",
    "difficulty": "Tricky",
    "starterIn": "SUMMARY",
    "starterOut": "MORTAR",
    "exam": [
      "IMMUNE",
      "HAIR",
      "SINCE",
      "MOMENT",
      "RECOMMEND"
    ],
    "kind": "letterMin2",
    "arg": "m"
  },
  {
    "id": "req-p-no-e",
    "clubName": "The Obsidian Terrace",
    "title": "Has \"P\" Without \"E\"",
    "explanation": "The word must contain the letter P, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "SHIP",
    "starterOut": "LAUREATE",
    "exam": [
      "PARASOL",
      "NOISOME",
      "EXTRA",
      "HEAVY",
      "PULLMAN"
    ],
    "kind": "reqNoBan",
    "arg": "pe"
  },
  {
    "id": "two-of-d",
    "clubName": "The Twilight Annex",
    "title": "At Least Two \"D\"s",
    "explanation": "The letter D must appear at least twice anywhere in the word.",
    "hint": "One specific letter has to show up at least twice.",
    "difficulty": "Tricky",
    "starterIn": "UNHEEDED",
    "starterOut": "CONCEDE",
    "exam": [
      "GNAT",
      "DISPLAY",
      "KITTEN",
      "MIDDLE",
      "MADDEN"
    ],
    "kind": "letterMin2",
    "arg": "d"
  },
  {
    "id": "both-letters-ch",
    "clubName": "The Velvet Club",
    "title": "Both \"C\" and \"H\" Required",
    "explanation": "The word must contain BOTH the letter C and the letter H (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "CHASM",
    "starterOut": "ROSY",
    "exam": [
      "SPLOTCH",
      "SURRENDER",
      "HURDLE",
      "CHARM",
      "GELATIN"
    ],
    "kind": "bothLetters",
    "arg": "ch"
  },
  {
    "id": "req-o-no-a",
    "clubName": "The Hollow Annex",
    "title": "Has \"O\" Without \"A\"",
    "explanation": "The word must contain the letter O, and must NOT contain the letter A.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "SECTOR",
    "starterOut": "UPWARD",
    "exam": [
      "SIRLOIN",
      "MATTER",
      "STROBE",
      "DILEMMA",
      "TORY"
    ],
    "kind": "reqNoBan",
    "arg": "oa"
  },
  {
    "id": "len-min-7",
    "clubName": "The Mahogany Room",
    "title": "7 or More Letters",
    "explanation": "The word must be at least 7 letters long.",
    "hint": "Short words get turned away tonight.",
    "difficulty": "Mild",
    "starterIn": "SERGEANT",
    "starterOut": "GAUNT",
    "exam": [
      "HERS",
      "WOODCUT",
      "TIDINGS",
      "VIROLOGY",
      "SENILE"
    ],
    "kind": "lenMin",
    "arg": 7
  },
  {
    "id": "req-d-no-i",
    "clubName": "The Satin Booth",
    "title": "Has \"D\" Without \"I\"",
    "explanation": "The word must contain the letter D, and must NOT contain the letter I.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "DEMAND",
    "starterOut": "UNDERSIDE",
    "exam": [
      "PROCEED",
      "DREDGE",
      "QUARTER",
      "LOCALE",
      "SCRAG"
    ],
    "kind": "reqNoBan",
    "arg": "di"
  },
  {
    "id": "has-sub-ar",
    "clubName": "The Amber Booth",
    "title": "Contains \"AR\" Together",
    "explanation": "The exact letter sequence \"AR\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "OBITUARY",
    "starterOut": "UNOPENED",
    "exam": [
      "STARLING",
      "HARK",
      "FILE",
      "SCARIFY",
      "PATCH"
    ],
    "kind": "hasSub",
    "arg": "ar"
  },
  {
    "id": "req-o-no-e",
    "clubName": "The Brass Room",
    "title": "Has \"O\" Without \"E\"",
    "explanation": "The word must contain the letter O, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "MARATHON",
    "starterOut": "DIVERGE",
    "exam": [
      "MAYOR",
      "SUMMER",
      "TOUCHY",
      "UNHORSE",
      "TOIL"
    ],
    "kind": "reqNoBan",
    "arg": "oe"
  },
  {
    "id": "has-sub-in",
    "clubName": "The Silver Basement",
    "title": "Contains \"IN\" Together",
    "explanation": "The exact letter sequence \"IN\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "INTERLACE",
    "starterOut": "PREPAY",
    "exam": [
      "LABYRINTH",
      "PLUNGE",
      "INORGANIC",
      "MYSTIC",
      "SHINY"
    ],
    "kind": "hasSub",
    "arg": "in"
  },
  {
    "id": "req-g-no-k",
    "clubName": "The Crimson Club",
    "title": "Has \"G\" Without \"K\"",
    "explanation": "The word must contain the letter G, and must NOT contain the letter K.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "DISCHARGE",
    "starterOut": "SNICK",
    "exam": [
      "KNOLL",
      "GANG",
      "LENGTH",
      "TASK",
      "UNSWEPT"
    ],
    "kind": "reqNoBan",
    "arg": "gk"
  },
  {
    "id": "two-of-p",
    "clubName": "The Satin Speakeasy",
    "title": "At Least Two \"P\"s",
    "explanation": "The letter P must appear at least twice anywhere in the word.",
    "hint": "One specific letter has to show up at least twice.",
    "difficulty": "Tricky",
    "starterIn": "PULP",
    "starterOut": "COACH",
    "exam": [
      "PAPACY",
      "PROSPECT",
      "CRUMB",
      "UPPER",
      "FULFILL"
    ],
    "kind": "letterMin2",
    "arg": "p"
  },
  {
    "id": "starts-with-d",
    "clubName": "The Silver Booth",
    "title": "Starts With \"D\"",
    "explanation": "The word must start with the letter D.",
    "hint": "Check the very first letter.",
    "difficulty": "Mild",
    "starterIn": "DISTASTE",
    "starterOut": "SUBORN",
    "exam": [
      "DREARY",
      "INSTALL",
      "DUCAL",
      "COACH",
      "DINT"
    ],
    "kind": "startsWith",
    "arg": "d"
  },
  {
    "id": "third-letter-s",
    "clubName": "The Gilded Booth",
    "title": "3rd Letter Is \"S\"",
    "explanation": "The third letter of the word must be S.",
    "hint": "Count to the 3rd letter in every word.",
    "difficulty": "Tricky",
    "starterIn": "MASON",
    "starterOut": "TOWN",
    "exam": [
      "SCROOGE",
      "PACT",
      "DISPUTE",
      "HUSH",
      "PERJURY"
    ],
    "kind": "thirdLetter",
    "arg": "s"
  },
  {
    "id": "has-sub-tr",
    "clubName": "The Cinder Bar",
    "title": "Contains \"TR\" Together",
    "explanation": "The exact letter sequence \"TR\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "TRUNK",
    "starterOut": "QUAKE",
    "exam": [
      "SPIRE",
      "MALICE",
      "TRITE",
      "QUATRAIN",
      "TRAVAIL"
    ],
    "kind": "hasSub",
    "arg": "tr"
  },
  {
    "id": "req-s-no-e",
    "clubName": "The Pewter Tavern",
    "title": "Has \"S\" Without \"E\"",
    "explanation": "The word must contain the letter S, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "MODUS",
    "starterOut": "SOCIABLE",
    "exam": [
      "SMOLDER",
      "WASH",
      "SUNDOWN",
      "FLESH",
      "TANGIBLE"
    ],
    "kind": "reqNoBan",
    "arg": "se"
  },
  {
    "id": "no-letter-b",
    "clubName": "The Silver Hideaway",
    "title": "No \"B\" Allowed",
    "explanation": "The letter B is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "ESPOUSE",
    "starterOut": "MACABRE",
    "exam": [
      "PORRIDGE",
      "DRIBBLE",
      "SHRUB",
      "OVERSIGHT",
      "BARON"
    ],
    "kind": "noLetter",
    "arg": "b"
  },
  {
    "id": "has-sub-sh",
    "clubName": "The Bourbon Chamber",
    "title": "Contains \"SH\" Together",
    "explanation": "The exact letter sequence \"SH\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "SHAG",
    "starterOut": "REGULAR",
    "exam": [
      "WHALE",
      "PIOUS",
      "SHRILL",
      "RAVISH",
      "FILCH"
    ],
    "kind": "hasSub",
    "arg": "sh"
  },
  {
    "id": "combo-scrabble-odd-10",
    "clubName": "The Copper Study",
    "title": "Odd Scrabble Score & 10+ Points",
    "explanation": "Scrabble value must be an odd number AND at least 10 points.",
    "hint": "Think about Scrabble tile totals.",
    "difficulty": "Diabolical",
    "starterIn": "POSTILION",
    "starterOut": "DILL",
    "exam": [
      "PROXY",
      "PRIMP",
      "VENTURE",
      "TIDINGS",
      "VIZIER"
    ],
    "kind": "combo",
    "arg": "scrabOdd10"
  },
  {
    "id": "req-b-no-e",
    "clubName": "The Tarnished Parlor",
    "title": "Has \"B\" Without \"E\"",
    "explanation": "The word must contain the letter B, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "ORBIT",
    "starterOut": "CONTACT",
    "exam": [
      "INBORN",
      "PEEVISH",
      "PROHIBIT",
      "CRUMB",
      "MATE"
    ],
    "kind": "reqNoBan",
    "arg": "be"
  },
  {
    "id": "has-sub-dr",
    "clubName": "The Bourbon Basement",
    "title": "Contains \"DR\" Together",
    "explanation": "The exact letter sequence \"DR\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "MIDRIFF",
    "starterOut": "SERGE",
    "exam": [
      "HYDRAULIC",
      "QUIRK",
      "PUNITIVE",
      "SEPARABLE",
      "DROOL"
    ],
    "kind": "hasSub",
    "arg": "dr"
  },
  {
    "id": "has-letter-n",
    "clubName": "The Quiet Hideaway",
    "title": "Must Contain \"N\"",
    "explanation": "The word must include the letter N somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "DARLING",
    "starterOut": "YOKEL",
    "exam": [
      "HAVOC",
      "DRAWER",
      "RAMPANT",
      "MUTATE",
      "STERNUM"
    ],
    "kind": "hasLetter",
    "arg": "n"
  },
  {
    "id": "both-letters-ei",
    "clubName": "The Cedar Vault",
    "title": "Both \"E\" and \"I\" Required",
    "explanation": "The word must contain BOTH the letter E and the letter I (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "ORDINANCE",
    "starterOut": "GIFT",
    "exam": [
      "UNVEIL",
      "UNPAID",
      "UNTRAINED",
      "THIEVE",
      "SKEW"
    ],
    "kind": "bothLetters",
    "arg": "ei"
  },
  {
    "id": "combo-start-nz-odd",
    "clubName": "The Amber Vault",
    "title": "Starts N–Z & Odd Length",
    "explanation": "Must start with a letter from N to Z AND have an odd number of letters.",
    "hint": "Check the first letter and the length.",
    "difficulty": "Tricky",
    "starterIn": "SYNOD",
    "starterOut": "SHOW",
    "exam": [
      "YEOMAN",
      "RELATION",
      "ROPE",
      "PORTAGE",
      "UNBRIDLED"
    ],
    "kind": "combo",
    "arg": "nzOdd"
  },
  {
    "id": "second-half-alpha",
    "clubName": "The Shadow Conservatory",
    "title": "N-to-Z Exclusive",
    "explanation": "Every letter in the word must fall in the second half of the alphabet (N through Z).",
    "hint": "Letters A through M are banned tonight.",
    "difficulty": "Diabolical",
    "starterIn": "PROVOST",
    "starterOut": "MODULATE",
    "exam": [
      "REVUE",
      "STONY",
      "SWOOP",
      "SHOT",
      "PROSY"
    ],
    "kind": "secondHalf",
    "arg": null
  },
  {
    "id": "req-c-no-o",
    "clubName": "The Copper Speakeasy",
    "title": "Has \"C\" Without \"O\"",
    "explanation": "The word must contain the letter C, and must NOT contain the letter O.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "YUCCA",
    "starterOut": "GARRISON",
    "exam": [
      "PAPRIKA",
      "MORNING",
      "CANAL",
      "EDICT",
      "SCAPEGOAT"
    ],
    "kind": "reqNoBan",
    "arg": "co"
  },
  {
    "id": "mult-3-len",
    "clubName": "The Obsidian Annex",
    "title": "Length Divisible by 3",
    "explanation": "The letter count must be a multiple of 3 (3, 6, 9, or 12 letters).",
    "hint": "Count the letters — groups of three only.",
    "difficulty": "Tricky",
    "starterIn": "UPLAND",
    "starterOut": "TIGER",
    "exam": [
      "GRUDGE",
      "GARNER",
      "PURSE",
      "LOCALE",
      "TEMPORAL"
    ],
    "kind": "mult3Len",
    "arg": null
  },
  {
    "id": "start-range-u-z",
    "clubName": "The Onyx Hideaway",
    "title": "Starts With U–Z",
    "explanation": "The first letter of the word must fall between U and Z.",
    "hint": "Check where the first letter sits in the alphabet.",
    "difficulty": "Mild",
    "starterIn": "WAIVE",
    "starterOut": "STILT",
    "exam": [
      "SEVERE",
      "VELDT",
      "UNMUFFLE",
      "OUTHOUSE",
      "UNSURE"
    ],
    "kind": "startRange",
    "arg": "uz"
  },
  {
    "id": "has-letter-c",
    "clubName": "The Marble Salon",
    "title": "Must Contain \"C\"",
    "explanation": "The word must include the letter C somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "SILICON",
    "starterOut": "FINGER",
    "exam": [
      "SECOND",
      "MNEMONIC",
      "FABLE",
      "TRUNK",
      "COUCH"
    ],
    "kind": "hasLetter",
    "arg": "c"
  },
  {
    "id": "len-eq-8",
    "clubName": "The Indigo Speakeasy",
    "title": "Strictly 8 Letters",
    "explanation": "The word must be exactly 8 letters long.",
    "hint": "Count the exact number of letters.",
    "difficulty": "Mild",
    "starterIn": "SQUADRON",
    "starterOut": "STUB",
    "exam": [
      "RAILROAD",
      "PARLANCE",
      "PARADISE",
      "INCIPIENT",
      "PENDANT"
    ],
    "kind": "lenEq",
    "arg": 8
  },
  {
    "id": "both-letters-st",
    "clubName": "The Dim House",
    "title": "Both \"S\" and \"T\" Required",
    "explanation": "The word must contain BOTH the letter S and the letter T (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "UNSHEATHE",
    "starterOut": "NEOLITHIC",
    "exam": [
      "SIMULATE",
      "STITCH",
      "FLURRY",
      "DISCIPLE",
      "SERGEANT"
    ],
    "kind": "bothLetters",
    "arg": "st"
  },
  {
    "id": "ends-with-o",
    "clubName": "The Emerald Booth",
    "title": "Ends With \"O\"",
    "explanation": "The word must end with the letter O.",
    "hint": "Check the very last letter.",
    "difficulty": "Mild",
    "starterIn": "UNTO",
    "starterOut": "SOLD",
    "exam": [
      "MERCIFUL",
      "EMPIRE",
      "DEMO",
      "PINTO",
      "TACO"
    ],
    "kind": "endsWith",
    "arg": "o"
  },
  {
    "id": "vowels-eq-3",
    "clubName": "The Hidden Parlor",
    "title": "Exactly 3 Vowels",
    "explanation": "The word must contain exactly 3 vowels (A, E, I, O, U).",
    "hint": "Count the vowels (A, E, I, O, U) inside each word.",
    "difficulty": "Tricky",
    "starterIn": "FILAMENT",
    "starterOut": "TUSSLE",
    "exam": [
      "STIMULUS",
      "EXPLICIT",
      "SEASON",
      "DECK",
      "SENSATION"
    ],
    "kind": "vowelsEq",
    "arg": 3
  },
  {
    "id": "no-loops",
    "clubName": "The Pewter Gallery",
    "title": "Zero Closed-Loop Capitals",
    "explanation": "In ALL CAPS, no letter may contain a closed loop (no A, B, D, O, P, Q, or R).",
    "hint": "Look at the capital letters — none of them can trap a pocket of air.",
    "difficulty": "Diabolical",
    "starterIn": "HECKLE",
    "starterOut": "GROUT",
    "exam": [
      "MYSELF",
      "STULTIFY",
      "SEPOY",
      "PRIORITY",
      "WHEEL"
    ],
    "kind": "noLoops",
    "arg": null
  },
  {
    "id": "vowels-eq-2",
    "clubName": "The Shadow Basement",
    "title": "Exactly 2 Vowels",
    "explanation": "The word must contain exactly 2 vowels (A, E, I, O, U).",
    "hint": "Count the vowels (A, E, I, O, U) inside each word.",
    "difficulty": "Tricky",
    "starterIn": "GRANARY",
    "starterOut": "NEURALGIA",
    "exam": [
      "HORRIFY",
      "VENTRAL",
      "GNARL",
      "JUNGLE",
      "PASSENGER"
    ],
    "kind": "vowelsEq",
    "arg": 2
  },
  {
    "id": "first-after-last",
    "clubName": "The Saffron Tavern",
    "title": "First Letter Later Than Last",
    "explanation": "The first letter must come strictly later in the alphabet than the last letter (e.g., T...A, S...E).",
    "hint": "Compare the first letter against the last letter in the alphabet.",
    "difficulty": "Tricky",
    "starterIn": "TOWER",
    "starterOut": "CURTAIN",
    "exam": [
      "EMPEROR",
      "PLEASE",
      "WHISKY",
      "WHIRLPOOL",
      "RHAPSODY"
    ],
    "kind": "firstAfterLast",
    "arg": null
  },
  {
    "id": "second-letter-t",
    "clubName": "The Noir Den",
    "title": "2nd Letter Is \"T\"",
    "explanation": "The second letter of the word must be T.",
    "hint": "Look strictly at the 2nd slot in each word.",
    "difficulty": "Tricky",
    "starterIn": "STEEP",
    "starterOut": "TRIREME",
    "exam": [
      "STURGEON",
      "STAIN",
      "STAGGER",
      "PEASANT",
      "PEPPER"
    ],
    "kind": "secondLetter",
    "arg": "t"
  },
  {
    "id": "has-letter-p",
    "clubName": "The Opal Library",
    "title": "Must Contain \"P\"",
    "explanation": "The word must include the letter P somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "SPINNEY",
    "starterOut": "XANTHIC",
    "exam": [
      "REVIVE",
      "IMPUDENT",
      "PASSION",
      "MULCH",
      "PERIOD"
    ],
    "kind": "hasLetter",
    "arg": "p"
  },
  {
    "id": "req-a-no-e",
    "clubName": "The Brass Terrace",
    "title": "Has \"A\" Without \"E\"",
    "explanation": "The word must contain the letter A, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "WASH",
    "starterOut": "PLANE",
    "exam": [
      "SCALY",
      "IRRITABLE",
      "UNWRITTEN",
      "PLANTAIN",
      "DUCAL"
    ],
    "kind": "reqNoBan",
    "arg": "ae"
  },
  {
    "id": "end-range-s-z",
    "clubName": "The Emerald Attic",
    "title": "Ends With S–Z",
    "explanation": "The last letter of the word must fall between S and Z.",
    "hint": "Look strictly at where the final letter sits in the alphabet.",
    "difficulty": "Tricky",
    "starterIn": "RHESUS",
    "starterOut": "UNRIP",
    "exam": [
      "SINE",
      "BUSH",
      "POLYANDRY",
      "RESIDENT",
      "DISSECT"
    ],
    "kind": "endRange",
    "arg": "sz"
  },
  {
    "id": "start-range-a-f",
    "clubName": "The Smoked Keyhole",
    "title": "Starts With A–F",
    "explanation": "The first letter of the word must fall between A and F.",
    "hint": "Check where the first letter sits in the alphabet.",
    "difficulty": "Mild",
    "starterIn": "DOMESTIC",
    "starterOut": "ROUTINE",
    "exam": [
      "PEAT",
      "EMIT",
      "MARK",
      "VIZIER",
      "FLECK"
    ],
    "kind": "startRange",
    "arg": "af"
  },
  {
    "id": "only-one-vowel-kind",
    "clubName": "The Marble Study",
    "title": "One Kind of Vowel Only",
    "explanation": "The word can repeat a vowel, but may only use ONE distinct vowel letter (like BANANA or CHEESE).",
    "hint": "Count how many different kinds of vowels appear.",
    "difficulty": "Tricky",
    "starterIn": "BANANA",
    "starterOut": "MANGO",
    "exam": [
      "CHEESE",
      "PIZZA",
      "RADAR",
      "TOMATO",
      "SECRET"
    ],
    "kind": "distinctVowels",
    "arg": 1
  },
  {
    "id": "second-letter-i",
    "clubName": "The Noir Cabinet",
    "title": "2nd Letter Is \"I\"",
    "explanation": "The second letter of the word must be I.",
    "hint": "Look strictly at the 2nd slot in each word.",
    "difficulty": "Tricky",
    "starterIn": "WICKER",
    "starterOut": "CROUCH",
    "exam": [
      "CISTERN",
      "RHEUM",
      "PIERROT",
      "INTERVAL",
      "LIFE"
    ],
    "kind": "secondLetter",
    "arg": "i"
  },
  {
    "id": "both-letters-pl",
    "clubName": "The Satin Library",
    "title": "Both \"P\" and \"L\" Required",
    "explanation": "The word must contain BOTH the letter P and the letter L (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "UPHOLSTER",
    "starterOut": "SANCTIFY",
    "exam": [
      "HIVE",
      "UNCLOG",
      "REPULSIVE",
      "PIFFLE",
      "SPLINT"
    ],
    "kind": "bothLetters",
    "arg": "pl"
  },
  {
    "id": "combo-end-r-5",
    "clubName": "The Bourbon Attic",
    "title": "Ends in \"R\" & 5+ Letters",
    "explanation": "Must end with the letter R AND be at least 5 letters long.",
    "hint": "Check the final letter and length.",
    "difficulty": "Mild",
    "starterIn": "GEEZER",
    "starterOut": "TORNADO",
    "exam": [
      "WHENEVER",
      "LOTTERY",
      "TULIP",
      "THROW",
      "MISTER"
    ],
    "kind": "combo",
    "arg": "endR5"
  },
  {
    "id": "has-sub-ur",
    "clubName": "The Pewter Stairwell",
    "title": "Contains \"UR\" Together",
    "explanation": "The exact letter sequence \"UR\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "SPURIOUS",
    "starterOut": "PROTOCOL",
    "exam": [
      "THAW",
      "UNLEARN",
      "URBANE",
      "SURFACE",
      "OVERTURN"
    ],
    "kind": "hasSub",
    "arg": "ur"
  },
  {
    "id": "has-letter-k",
    "clubName": "The Cinder Booth",
    "title": "Must Contain \"K\"",
    "explanation": "The word must include the letter K somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "SHUCK",
    "starterOut": "GINGER",
    "exam": [
      "SICK",
      "HONK",
      "STRIDE",
      "WIRY",
      "SACK"
    ],
    "kind": "hasLetter",
    "arg": "k"
  },
  {
    "id": "start-range-m-p",
    "clubName": "The Indigo Vault",
    "title": "Starts With M–P",
    "explanation": "The first letter of the word must fall between M and P.",
    "hint": "Check where the first letter sits in the alphabet.",
    "difficulty": "Mild",
    "starterIn": "PEON",
    "starterOut": "VANISH",
    "exam": [
      "WAVE",
      "SERENE",
      "MANUAL",
      "PRINT",
      "OVERSIGHT"
    ],
    "kind": "startRange",
    "arg": "mp"
  },
  {
    "id": "sym-v",
    "clubName": "The Copper Gallery",
    "title": "Vertical-Mirror Capitals",
    "explanation": "Every capital letter must be vertically symmetric (A H I M O T U V W X Y).",
    "hint": "Picture each capital letter split down the middle — left half must match right half.",
    "difficulty": "Diabolical",
    "starterIn": "MOTH",
    "starterOut": "WASP",
    "exam": [
      "MATH",
      "AUTO",
      "BOAT",
      "YOUTH",
      "TIME"
    ],
    "kind": "symV",
    "arg": null
  },
  {
    "id": "has-sub-est",
    "clubName": "The Shadow Club",
    "title": "Contains \"EST\" Together",
    "explanation": "The exact letter sequence \"EST\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "FESTIVE",
    "starterOut": "CHAIN",
    "exam": [
      "MASSAGE",
      "SPRINGE",
      "RESTRICT",
      "LESSEN",
      "PRESTIGE"
    ],
    "kind": "hasSub",
    "arg": "est"
  },
  {
    "id": "both-letters-sh",
    "clubName": "The Alabaster Chamber",
    "title": "Both \"S\" and \"H\" Required",
    "explanation": "The word must contain BOTH the letter S and the letter H (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "SHORTAGE",
    "starterOut": "REMEMBER",
    "exam": [
      "SHIVER",
      "SHOWY",
      "SPUNK",
      "POTSHERD",
      "RANGER"
    ],
    "kind": "bothLetters",
    "arg": "sh"
  },
  {
    "id": "has-sub-re",
    "clubName": "The Midnight Door",
    "title": "Contains \"RE\" Together",
    "explanation": "The exact letter sequence \"RE\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "RETRACT",
    "starterOut": "WEEN",
    "exam": [
      "PERENNIAL",
      "TINCTURE",
      "SEDENTARY",
      "NITWIT",
      "RESIDENT"
    ],
    "kind": "hasSub",
    "arg": "re"
  },
  {
    "id": "left-hand",
    "clubName": "The Bitter Lounge",
    "title": "Left-Hand Keyboard Only",
    "explanation": "The entire word can be typed using only the left hand on a QWERTY keyboard (Q W E R T A S D F G Z X C V B).",
    "hint": "Try typing the word with just one hand.",
    "difficulty": "Diabolical",
    "starterIn": "WATER",
    "starterOut": "JUICE",
    "exam": [
      "STEWARD",
      "CAFE",
      "DRINK",
      "BREAD",
      "PARTY"
    ],
    "kind": "leftHand",
    "arg": null
  },
  {
    "id": "req-b-no-p",
    "clubName": "The Satin Terrace",
    "title": "Has \"B\" Without \"P\"",
    "explanation": "The word must contain the letter B, and must NOT contain the letter P.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "RUTABAGA",
    "starterOut": "OFFICIOUS",
    "exam": [
      "POKER",
      "MAWKISH",
      "FLORIST",
      "INVISIBLE",
      "BROWN"
    ],
    "kind": "reqNoBan",
    "arg": "bp"
  },
  {
    "id": "starts-with-r",
    "clubName": "The Brass Den",
    "title": "Starts With \"R\"",
    "explanation": "The word must start with the letter R.",
    "hint": "Check the very first letter.",
    "difficulty": "Mild",
    "starterIn": "RESIST",
    "starterOut": "ENSURE",
    "exam": [
      "UMPIRE",
      "TESTY",
      "STORY",
      "RUMINANT",
      "ROPE"
    ],
    "kind": "startsWith",
    "arg": "r"
  },
  {
    "id": "req-c-no-i",
    "clubName": "The Afterhours Study",
    "title": "Has \"C\" Without \"I\"",
    "explanation": "The word must contain the letter C, and must NOT contain the letter I.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "OBSCURE",
    "starterOut": "CITIZEN",
    "exam": [
      "MERCHANT",
      "LUMINARY",
      "DISSENT",
      "INVEIGLE",
      "OUTCOME"
    ],
    "kind": "reqNoBan",
    "arg": "ci"
  },
  {
    "id": "has-sub-cl",
    "clubName": "The Amber Attic",
    "title": "Contains \"CL\" Together",
    "explanation": "The exact letter sequence \"CL\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "INCLUDE",
    "starterOut": "UNWASTED",
    "exam": [
      "ETIQUETTE",
      "UNDERSEA",
      "TRICYCLE",
      "PELLICLE",
      "CLOAK"
    ],
    "kind": "hasSub",
    "arg": "cl"
  },
  {
    "id": "alpha-order",
    "clubName": "The Bourbon Salon",
    "title": "Alphabetical Order",
    "explanation": "All letters must appear in alphabetical order from left to right (repeats allowed, like CHILL or ALMOST).",
    "hint": "Recite A-B-C as you read the word left to right.",
    "difficulty": "Diabolical",
    "starterIn": "GHOST",
    "starterOut": "SPIRIT",
    "exam": [
      "ALMOST",
      "CHILL",
      "DRINK",
      "FORTY",
      "NIGHT"
    ],
    "kind": "alphaOrder",
    "arg": null
  },
  {
    "id": "req-k-no-e",
    "clubName": "The Pewter House",
    "title": "Has \"K\" Without \"E\"",
    "explanation": "The word must contain the letter K, and must NOT contain the letter E.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "SHRANK",
    "starterOut": "SHANGHAI",
    "exam": [
      "HACK",
      "MOIL",
      "MILE",
      "JACKAL",
      "RICKSHAW"
    ],
    "kind": "reqNoBan",
    "arg": "ke"
  },
  {
    "id": "has-letter-a",
    "clubName": "The Silver Tavern",
    "title": "Must Contain \"A\"",
    "explanation": "The word must include the letter A somewhere in its spelling.",
    "hint": "Every admitted word shares one specific letter.",
    "difficulty": "Mild",
    "starterIn": "PEMMICAN",
    "starterOut": "FLOUNDER",
    "exam": [
      "RETURN",
      "IMPART",
      "SAVANT",
      "LOSE",
      "FORMAL"
    ],
    "kind": "hasLetter",
    "arg": "a"
  },
  {
    "id": "start-range-a-h",
    "clubName": "The Indigo Cellar",
    "title": "Starts With A–H",
    "explanation": "The first letter of the word must fall between A and H.",
    "hint": "Check where the first letter sits in the alphabet.",
    "difficulty": "Mild",
    "starterIn": "COLOR",
    "starterOut": "NARROW",
    "exam": [
      "SLACKEN",
      "ENTIRE",
      "ELICIT",
      "GARDEN",
      "WHERETO"
    ],
    "kind": "startRange",
    "arg": "ah"
  },
  {
    "id": "starts-with-c",
    "clubName": "The Midnight Corner",
    "title": "Starts With \"C\"",
    "explanation": "The word must start with the letter C.",
    "hint": "Check the very first letter.",
    "difficulty": "Mild",
    "starterIn": "CHORUS",
    "starterOut": "PREPARE",
    "exam": [
      "DOWEL",
      "GRAPE",
      "CONVEY",
      "CANDY",
      "INVENT"
    ],
    "kind": "startsWith",
    "arg": "c"
  },
  {
    "id": "neither-ln",
    "clubName": "The Scarlet Lounge",
    "title": "Neither \"L\" Nor \"N\"",
    "explanation": "The word cannot contain L OR N anywhere.",
    "hint": "Two specific letters are completely barred from entry.",
    "difficulty": "Tricky",
    "starterIn": "RETRACT",
    "starterOut": "RELATIVE",
    "exam": [
      "KOPECK",
      "SLOSH",
      "FORTUNE",
      "IMAGE",
      "YARROW"
    ],
    "kind": "neitherLetter",
    "arg": "ln"
  },
  {
    "id": "ends-with-n",
    "clubName": "The Whisper Conservatory",
    "title": "Ends With \"N\"",
    "explanation": "The word must end with the letter N.",
    "hint": "Check the very last letter.",
    "difficulty": "Mild",
    "starterIn": "GROAN",
    "starterOut": "VULTURE",
    "exam": [
      "TERN",
      "TABOR",
      "CURTAIN",
      "TWELVE",
      "FOUNTAIN"
    ],
    "kind": "endsWith",
    "arg": "n"
  },
  {
    "id": "len-eq-7",
    "clubName": "The Afterhours Booth",
    "title": "Strictly 7 Letters",
    "explanation": "The word must be exactly 7 letters long.",
    "hint": "Count the exact number of letters.",
    "difficulty": "Mild",
    "starterIn": "TANGENT",
    "starterOut": "EXACT",
    "exam": [
      "LIBERTY",
      "PENDULUM",
      "FINAL",
      "UTENSIL",
      "TARIFF"
    ],
    "kind": "lenEq",
    "arg": 7
  },
  {
    "id": "third-letter-i",
    "clubName": "The Sepia Booth",
    "title": "3rd Letter Is \"I\"",
    "explanation": "The third letter of the word must be I.",
    "hint": "Count to the 3rd letter in every word.",
    "difficulty": "Tricky",
    "starterIn": "UNIFY",
    "starterOut": "SUNDOWN",
    "exam": [
      "PHILIPPIC",
      "PUTRID",
      "CHIN",
      "MULL",
      "PRIMACY"
    ],
    "kind": "thirdLetter",
    "arg": "i"
  },
  {
    "id": "more-vowels",
    "clubName": "The Misty Room",
    "title": "Vowel Majority",
    "explanation": "The word must have strictly MORE vowels (A, E, I, O, U) than consonants.",
    "hint": "Compare the vowel count against the consonant count.",
    "difficulty": "Tricky",
    "starterIn": "AUDIO",
    "starterOut": "SOUND",
    "exam": [
      "OASIS",
      "VIOLIN",
      "IDEA",
      "MUSIC",
      "RADIO"
    ],
    "kind": "moreVowels",
    "arg": null
  },
  {
    "id": "has-sub-fl",
    "clubName": "The Hidden Cellar",
    "title": "Contains \"FL\" Together",
    "explanation": "The exact letter sequence \"FL\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "FLING",
    "starterOut": "BORDER",
    "exam": [
      "INFLUENCE",
      "FLANK",
      "CONFLICT",
      "PROCESS",
      "UNFAILING"
    ],
    "kind": "hasSub",
    "arg": "fl"
  },
  {
    "id": "req-m-no-o",
    "clubName": "The Cedar Keyhole",
    "title": "Has \"M\" Without \"O\"",
    "explanation": "The word must contain the letter M, and must NOT contain the letter O.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "SEMINAL",
    "starterOut": "PONE",
    "exam": [
      "MALLEABLE",
      "VESTMENT",
      "MASH",
      "SLAVISH",
      "SQUALOR"
    ],
    "kind": "reqNoBan",
    "arg": "mo"
  },
  {
    "id": "has-sub-th",
    "clubName": "The Quiet Den",
    "title": "Contains \"TH\" Together",
    "explanation": "The exact letter sequence \"TH\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "ENTHUSE",
    "starterOut": "STILTED",
    "exam": [
      "UNRAVEL",
      "INCOGNITO",
      "EAVES",
      "THIRTEEN",
      "FEATHER"
    ],
    "kind": "hasSub",
    "arg": "th"
  },
  {
    "id": "end-range-f-l",
    "clubName": "The Brass Library",
    "title": "Ends With F–L",
    "explanation": "The last letter of the word must fall between F and L.",
    "hint": "Look strictly at where the final letter sits in the alphabet.",
    "difficulty": "Tricky",
    "starterIn": "SANDAL",
    "starterOut": "MOISTEN",
    "exam": [
      "SEGMENT",
      "MATERNAL",
      "WAGER",
      "REFORM",
      "TOADSTOOL"
    ],
    "kind": "endRange",
    "arg": "fl"
  },
  {
    "id": "no-letter-m",
    "clubName": "The Bourbon Stairwell",
    "title": "No \"M\" Allowed",
    "explanation": "The letter M is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "PETAL",
    "starterOut": "UNCLAIMED",
    "exam": [
      "MEDIEVAL",
      "MYOPIA",
      "STACK",
      "POMPON",
      "INSIST"
    ],
    "kind": "noLetter",
    "arg": "m"
  },
  {
    "id": "neither-io",
    "clubName": "The Cobalt Stairwell",
    "title": "Neither \"I\" Nor \"O\"",
    "explanation": "The word cannot contain I OR O anywhere.",
    "hint": "Two specific letters are completely barred from entry.",
    "difficulty": "Tricky",
    "starterIn": "TASTE",
    "starterOut": "TADPOLE",
    "exam": [
      "ANCHOR",
      "REVERSAL",
      "OBTUSE",
      "RANK",
      "GULP"
    ],
    "kind": "neitherLetter",
    "arg": "io"
  },
  {
    "id": "has-sub-gr",
    "clubName": "The Chalk Stairwell",
    "title": "Contains \"GR\" Together",
    "explanation": "The exact letter sequence \"GR\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "GRIT",
    "starterOut": "WAIN",
    "exam": [
      "GROUT",
      "INGRESS",
      "SALVE",
      "UNCHAIN",
      "HAMPER"
    ],
    "kind": "hasSub",
    "arg": "gr"
  },
  {
    "id": "no-letter-p",
    "clubName": "The Dim Corner",
    "title": "No \"P\" Allowed",
    "explanation": "The letter P is banned — it cannot appear anywhere in the word.",
    "hint": "One specific letter is permanently banned from tonight’s guest list.",
    "difficulty": "Mild",
    "starterIn": "INVEIGH",
    "starterOut": "PAVILION",
    "exam": [
      "PITTANCE",
      "ORANGE",
      "SUCKLE",
      "EARL",
      "SPITE"
    ],
    "kind": "noLetter",
    "arg": "p"
  },
  {
    "id": "end-range-a-m",
    "clubName": "The Satin Cellar",
    "title": "Ends With A–M",
    "explanation": "The last letter of the word must fall between A and M.",
    "hint": "Look strictly at where the final letter sits in the alphabet.",
    "difficulty": "Tricky",
    "starterIn": "LEAD",
    "starterOut": "SHORT",
    "exam": [
      "FOUNTAIN",
      "WOODMAN",
      "MISPLACE",
      "INNING",
      "TEETER"
    ],
    "kind": "endRange",
    "arg": "am"
  },
  {
    "id": "both-letters-br",
    "clubName": "The Onyx Cabinet",
    "title": "Both \"B\" and \"R\" Required",
    "explanation": "The word must contain BOTH the letter B and the letter R (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "DISEMBARK",
    "starterOut": "PATRIARCH",
    "exam": [
      "RHOMBOID",
      "SUIT",
      "UNBURDEN",
      "CRAB",
      "INTRICATE"
    ],
    "kind": "bothLetters",
    "arg": "br"
  },
  {
    "id": "third-letter-t",
    "clubName": "The Topaz Vault",
    "title": "3rd Letter Is \"T\"",
    "explanation": "The third letter of the word must be T.",
    "hint": "Count to the 3rd letter in every word.",
    "difficulty": "Tricky",
    "starterIn": "OUTDOOR",
    "starterOut": "DAZZLE",
    "exam": [
      "EITHER",
      "OUTFLANK",
      "HOLIDAY",
      "PUDDLE",
      "MOTIVE"
    ],
    "kind": "thirdLetter",
    "arg": "t"
  },
  {
    "id": "scrabble-min-15",
    "clubName": "The Amber Terrace",
    "title": "Scrabble Score 15+",
    "explanation": "The word must be worth at least 15 points in Scrabble.",
    "hint": "Rare letters or longer words score higher in Scrabble.",
    "difficulty": "Tricky",
    "starterIn": "SCARIFY",
    "starterOut": "GRATIFY",
    "exam": [
      "ERECT",
      "HALVE",
      "MIDRIFF",
      "LINCHPIN",
      "PRIVATE"
    ],
    "kind": "scrabbleMin",
    "arg": 15
  },
  {
    "id": "req-l-no-r",
    "clubName": "The Cedar Lounge",
    "title": "Has \"L\" Without \"R\"",
    "explanation": "The word must contain the letter L, and must NOT contain the letter R.",
    "hint": "One letter is required for entry, and another is strictly banned.",
    "difficulty": "Tricky",
    "starterIn": "SELFISH",
    "starterOut": "NARROW",
    "exam": [
      "BULL",
      "GIRDER",
      "DOFF",
      "WOBBLE",
      "DOVE"
    ],
    "kind": "reqNoBan",
    "arg": "lr"
  },
  {
    "id": "combo-no-e-6",
    "clubName": "The Chalk Lounge",
    "title": "6+ Letters & No \"E\"",
    "explanation": "Must be at least 6 letters long AND contain no letter E.",
    "hint": "Longer words only — and the most common letter is banned.",
    "difficulty": "Tricky",
    "starterIn": "UPHOLD",
    "starterOut": "TACTILE",
    "exam": [
      "REVEL",
      "FESTIVE",
      "CONSULT",
      "SANCTIFY",
      "SACRISTAN"
    ],
    "kind": "combo",
    "arg": "noE6"
  },
  {
    "id": "both-letters-tr",
    "clubName": "The Smoky Room",
    "title": "Both \"T\" and \"R\" Required",
    "explanation": "The word must contain BOTH the letter T and the letter R (in any order).",
    "hint": "Two specific letters must both show up somewhere in the word.",
    "difficulty": "Tricky",
    "starterIn": "PRIVATE",
    "starterOut": "PROLIX",
    "exam": [
      "PORRIDGE",
      "DISTURB",
      "LAPSE",
      "IMPRUDENT",
      "TOUR"
    ],
    "kind": "bothLetters",
    "arg": "tr"
  },
  {
    "id": "scrabble-min-10",
    "clubName": "The Shadow Booth",
    "title": "Scrabble Score 10+",
    "explanation": "The word must be worth at least 10 points in Scrabble.",
    "hint": "Rare letters or longer words score higher in Scrabble.",
    "difficulty": "Tricky",
    "starterIn": "SHRINK",
    "starterOut": "SUCTION",
    "exam": [
      "PHILANDER",
      "STEWARD",
      "PITH",
      "SCARE",
      "PERSON"
    ],
    "kind": "scrabbleMin",
    "arg": 10
  },
  {
    "id": "ends-with-l",
    "clubName": "The Satin Vault",
    "title": "Ends With \"L\"",
    "explanation": "The word must end with the letter L.",
    "hint": "Check the very last letter.",
    "difficulty": "Mild",
    "starterIn": "CURL",
    "starterOut": "VENGEANCE",
    "exam": [
      "SIDEREAL",
      "TAMP",
      "DOOR",
      "WRAITH",
      "DROOL"
    ],
    "kind": "endsWith",
    "arg": "l"
  },
  {
    "id": "neither-ou",
    "clubName": "The Whisper Den",
    "title": "Neither \"O\" Nor \"U\"",
    "explanation": "The word cannot contain O OR U anywhere.",
    "hint": "Two specific letters are completely barred from entry.",
    "difficulty": "Tricky",
    "starterIn": "TRANSFER",
    "starterOut": "RUSK",
    "exam": [
      "GARMENT",
      "GUANO",
      "GAME",
      "PHRASE",
      "COWARD"
    ],
    "kind": "neitherLetter",
    "arg": "ou"
  },
  {
    "id": "has-sub-es",
    "clubName": "The Noir Club",
    "title": "Contains \"ES\" Together",
    "explanation": "The exact letter sequence \"ES\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "WRESTLE",
    "starterOut": "RECOLLECT",
    "exam": [
      "THERMAL",
      "OVERPOWER",
      "VESSEL",
      "PRESS",
      "GUIDE"
    ],
    "kind": "hasSub",
    "arg": "es"
  },
  {
    "id": "two-loops",
    "clubName": "The Whisper Cellar",
    "title": "3+ Closed-Loop Capitals",
    "explanation": "In ALL CAPS, at least 3 letters must have a closed loop (A, B, D, O, P, Q, or R).",
    "hint": "Count the capital letters that contain an enclosed hole or loop.",
    "difficulty": "Diabolical",
    "starterIn": "OBSTACLE",
    "starterOut": "SPECIFIC",
    "exam": [
      "RADIAN",
      "ORANGUTAN",
      "VALIDATE",
      "VIVACIOUS",
      "MAJESTY"
    ],
    "kind": "loopsMin",
    "arg": 3
  },
  {
    "id": "has-sub-ing",
    "clubName": "The Scarlet Vault",
    "title": "Contains \"ING\" Together",
    "explanation": "The exact letter sequence \"ING\" must appear side by side inside the word.",
    "hint": "Look for a short chunk of letters glued together in every allowed word.",
    "difficulty": "Tricky",
    "starterIn": "INCOMING",
    "starterOut": "SOCKET",
    "exam": [
      "ELSE",
      "UNWILLING",
      "PERSON",
      "INVITE",
      "ONGOING"
    ],
    "kind": "hasSub",
    "arg": "ing"
  },
  {
    "id": "start-range-d-g",
    "clubName": "The Emerald Hideaway",
    "title": "Starts With D–G",
    "explanation": "The first letter of the word must fall between D and G.",
    "hint": "Check where the first letter sits in the alphabet.",
    "difficulty": "Mild",
    "starterIn": "GIDDY",
    "starterOut": "SECRETIVE",
    "exam": [
      "IMMODEST",
      "ELIGIBLE",
      "DIVINE",
      "QUAIL",
      "WANTON"
    ],
    "kind": "startRange",
    "arg": "dg"
  },
  {
    "id": "len-max-4",
    "clubName": "The Smoky Basement",
    "title": "Short & Sweet (4 Letters Max)",
    "explanation": "The word must be 4 letters long or shorter.",
    "hint": "Keep it brief — long words are bounced.",
    "difficulty": "Mild",
    "starterIn": "THIS",
    "starterOut": "RESTRAIN",
    "exam": [
      "STOW",
      "GOSH",
      "NEGLIGENT",
      "IMPROVE",
      "WHIR"
    ],
    "kind": "lenMax",
    "arg": 4
  },
  {
    "id": "combo-start-am-even",
    "clubName": "The Cinder Parlor",
    "title": "Starts A–M & Even Length",
    "explanation": "Must start with a letter from A to M AND have an even number of letters.",
    "hint": "Check the first letter and the length.",
    "difficulty": "Tricky",
    "starterIn": "IGNORE",
    "starterOut": "COCOA",
    "exam": [
      "SURGERY",
      "UNTANNED",
      "PASS",
      "MIZZEN",
      "CHANCE"
    ],
    "kind": "combo",
    "arg": "amEven"
  },
  {
    "id": "triple-consonant",
    "clubName": "The Garnet Basement",
    "title": "3 Consonants in a Row",
    "explanation": "The word must contain at least 3 consonants sitting side by side (like STR, NCH, GHT).",
    "hint": "Look for a heavy cluster of three consonants in a row.",
    "difficulty": "Tricky",
    "starterIn": "PUMPKIN",
    "starterOut": "LOCKER",
    "exam": [
      "STARLIGHT",
      "PUSSY",
      "THEREOF",
      "PARTY",
      "MACHINE"
    ],
    "kind": "tripleCons",
    "arg": null
  }
];

  const RULES = RAW_RULES.map((r) => ({
    ...r,
    test: buildTester(r.kind, r.arg)
  }));

  // Launch date: Dec 3, 2026 (Night #1)
  const LAUNCH_DATE_UTC = Date.UTC(2026, 11, 3);

  function getLocalDayNumber(dateObj) {
    const d = dateObj || new Date();
    const localMidnightUtc = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    const diffDays = Math.floor((localMidnightUtc - LAUNCH_DATE_UTC) / 86400000);
    return diffDays + 1;
  }

  function getDailyRule(dateObj) {
    const nightNumber = getLocalDayNumber(dateObj);
    const idx = ((nightNumber - 1) % RULES.length + RULES.length) % RULES.length;
    return {
      nightNumber: Math.max(1, nightNumber),
      ruleIndex: idx,
      rule: RULES[idx]
    };
  }

  function getDateKey(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  global.BOUNCER_RULES = {
    RULES,
    clean,
    getDailyRule,
    getDateKey,
    getLocalDayNumber
  };
})(typeof window !== 'undefined' ? window : globalThis);
