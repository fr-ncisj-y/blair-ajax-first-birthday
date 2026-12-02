export interface MilestoneStation {
  stationNumber: number;
  id: string;
  monthLabel: string;
  title: string;
  ageBadge: string;
  biome: string;
  caption: string;
  /**
   * Drop your real milestone photo in `public/assets/milestones/` (e.g. `/assets/milestones/01.jpg`)
   * and set `photoSrc` here to replace the illustrated placeholder card automatically.
   */
  photoSrc: string;
  partnerName: string;
  partnerSrc: string;
  partnerWidth: number;
  partnerHeight: number;
  partnerQuote: string;
  /** Station stone medallion coordinates (x,y); partner stands nearby */
  x: number;
  y: number;
  partnerOffsetX: number;
  partnerOffsetY: number;
  /** Visual styling for the illustrated storybook placeholder card */
  themeBg: string;
  themeAccent: string;
  keepsakeIcon: string;
  activityHint: string;
}

export const MILESTONE_STATIONS: MilestoneStation[] = [
  {
    stationNumber: 1,
    id: "m0-born",
    monthLabel: "Day One",
    title: "The Day Blair Ajax Was Born",
    ageBadge: "Day 1",
    biome: "Base Camp",
    caption:
      "The biggest adventure began the moment we met you—tiny fingers, sleepy yawns, and endless love.",
    photoSrc: "",
    partnerName: "Baby Bear",
    partnerSrc: "/assets/animals/bear.webp",
    partnerWidth: 94,
    partnerHeight: 108,
    partnerQuote:
      "Bear hugs! Cross the Croc River Bridge east to start Blair's First-Year Safari!",
    x: 450,
    y: 2050,
    partnerOffsetX: -76,
    partnerOffsetY: 14,
    themeBg: "#f6ebd4",
    themeAccent: "#c88d4f",
    keepsakeIcon: "🐻",
    activityHint: "Cross the Croc River Bridge and head north to Mud Bog Planks (#2)!",
  },
  {
    stationNumber: 2,
    id: "m1-month",
    monthLabel: "1st Month",
    title: "One Month of Sweet Cuddles",
    ageBadge: "1 Mo",
    biome: "Mud Bog & Rope Net",
    caption:
      "First wide-eyed gazes, milk-drunk smiles, and discovering the sound of mom and dad's voices.",
    photoSrc: "",
    partnerName: "Baby Lion",
    partnerSrc: "/assets/lion.webp",
    partnerWidth: 94,
    partnerHeight: 120,
    partnerQuote:
      "Roar! Watch your step across the Mud Bog Planks, little explorer!",
    x: 1110,
    y: 1680,
    partnerOffsetX: 78,
    partnerOffsetY: 6,
    themeBg: "#f9edd2",
    themeAccent: "#c9953c",
    keepsakeIcon: "🦁",
    activityHint: "Head northwest past the Rope Net toward the Treehouse & Ruins (#3)!",
  },
  {
    stationNumber: 3,
    id: "m2-month",
    monthLabel: "2nd Month",
    title: "First Real Giggles & Coos",
    ageBadge: "2 Mos",
    biome: "Ruins & Treehouse",
    caption:
      "Bright morning coos, kicking little feet, and those unforgettable dimpled smiles.",
    photoSrc: "",
    partnerName: "Baby Elephant",
    partnerSrc: "/assets/elephant.webp",
    partnerWidth: 116,
    partnerHeight: 92,
    partnerQuote:
      "Trumpet! Look at that ancient temple ruin and treehouse lookout!",
    x: 680,
    y: 1480,
    partnerOffsetX: -82,
    partnerOffsetY: 12,
    themeBg: "#e4efe9",
    themeAccent: "#6b9987",
    keepsakeIcon: "🐘",
    activityHint: "Follow the footprint trail north to the Upper Waterfall (#4)!",
  },
  {
    stationNumber: 4,
    id: "m3-month",
    monthLabel: "3rd Month",
    title: "Tummy Time Champion",
    ageBadge: "3 Mos",
    biome: "Waterfall Pool",
    caption:
      "Pushing up strong during tummy time, grabbing favorite rattles, and watching the world in wonder.",
    photoSrc: "",
    partnerName: "Baby Monkey",
    partnerSrc: "/assets/animals/monkey.webp",
    partnerWidth: 94,
    partnerHeight: 106,
    partnerQuote:
      "Ooh-ooh! Feel the cool waterfall mist before crossing the upper rope bridge!",
    x: 560,
    y: 940,
    partnerOffsetX: -76,
    partnerOffsetY: 10,
    themeBg: "#f4e6d6",
    themeAccent: "#a86d42",
    keepsakeIcon: "🐒",
    activityHint: "Cross the Upper Rope Bridge north to Vine Swing Canopy (#5)!",
  },
  {
    stationNumber: 5,
    id: "m4-month",
    monthLabel: "4th Month",
    title: "Big Belly Laughs",
    ageBadge: "4 Mos",
    biome: "Vine Swing Canopy",
    caption:
      "Rolling over for the very first time and filling the whole house with contagious baby laughter.",
    photoSrc: "",
    partnerName: "Baby Panda",
    partnerSrc: "/assets/animals/panda.webp",
    partnerWidth: 92,
    partnerHeight: 106,
    partnerQuote:
      "Peek-a-boo! Ready to swing beneath the hanging jungle vines?",
    x: 1030,
    y: 470,
    partnerOffsetX: 78,
    partnerOffsetY: 8,
    themeBg: "#ebefe6",
    themeAccent: "#566b52",
    keepsakeIcon: "🐼",
    activityHint: "Loop south along the trail to the Center Hollow Log Tunnel (#6)!",
  },
  {
    stationNumber: 6,
    id: "m5-month",
    monthLabel: "5th Month",
    title: "Curious Little Hands",
    ageBadge: "5 Mos",
    biome: "Hollow Log Crossing",
    caption:
      "Reaching for everything in sight, splashing in bath time, and discovering tiny toes.",
    photoSrc: "",
    partnerName: "Baby Chick",
    partnerSrc: "/assets/animals/chicken.webp",
    partnerWidth: 80,
    partnerHeight: 94,
    partnerQuote:
      "Cheep-cheep! Walk straight through the giant mossy Hollow Log Tunnel!",
    x: 1170,
    y: 860,
    partnerOffsetX: -72,
    partnerOffsetY: 12,
    themeBg: "#fbf2d4",
    themeAccent: "#d4a23e",
    keepsakeIcon: "🐥",
    activityHint: "Head south past the Rope Net to the central crossroads (#7)!",
  },
  {
    stationNumber: 7,
    id: "m6-month",
    monthLabel: "6th Month",
    title: "Halfway to One & First Bites",
    ageBadge: "6 Mos",
    biome: "Savanna Crossroads",
    caption:
      "Sitting up tall in the high chair, messy first tastes of mashed avocado, and a very happy half-birthday!",
    photoSrc: "",
    partnerName: "Baby Giraffe",
    partnerSrc: "/assets/giraffe.webp",
    partnerWidth: 94,
    partnerHeight: 138,
    partnerQuote:
      "Six months already! From up here I can spot the Southern Hollow Log Tunnel!",
    x: 1470,
    y: 1850,
    partnerOffsetX: -78,
    partnerOffsetY: 12,
    themeBg: "#f9ebd2",
    themeAccent: "#c88a3c",
    keepsakeIcon: "🦒",
    activityHint: "Follow the southeast trail into the Southern Hollow Log (#8)!",
  },
  {
    stationNumber: 8,
    id: "m7-month",
    monthLabel: "7th Month",
    title: "On the Move — Crawling Explorer",
    ageBadge: "7 Mos",
    biome: "Southern Hollow Log",
    caption:
      "Zooming across the living room rug on hands and knees—nothing could slow down this explorer!",
    photoSrc: "",
    partnerName: "Baby Tiger",
    partnerSrc: "/assets/animals/tiger.webp",
    partnerWidth: 94,
    partnerHeight: 108,
    partnerQuote:
      "Rawr! Crawling through hollow logs is our favorite safari workout!",
    x: 2020,
    y: 1960,
    partnerOffsetX: 80,
    partnerOffsetY: 10,
    themeBg: "#fae5d3",
    themeAccent: "#cf763c",
    keepsakeIcon: "🐯",
    activityHint: "Hop east across the Waterfall Stepping Stones to (#9)!",
  },
  {
    stationNumber: 9,
    id: "m8-month",
    monthLabel: "8th Month",
    title: "First Tooth & Clapping Hands",
    ageBadge: "8 Mos",
    biome: "Waterfall Stepping Stones",
    caption:
      "A tiny pearly tooth, clapping along to favorite songs, and waving hello to everyone at the park.",
    photoSrc: "",
    partnerName: "Baby Leopard",
    partnerSrc: "/assets/animals/leopard.webp",
    partnerWidth: 94,
    partnerHeight: 110,
    partnerQuote:
      "Splish-splash! You hopped right across the waterfall rapids to the East Ruins!",
    x: 2560,
    y: 1580,
    partnerOffsetX: 78,
    partnerOffsetY: 10,
    themeBg: "#f6ebd5",
    themeAccent: "#b5853b",
    keepsakeIcon: "🐆",
    activityHint: "Climb northwest toward the Boulder Scramble (#10)!",
  },
  {
    stationNumber: 10,
    id: "m9-month",
    monthLabel: "9th Month",
    title: "Cruising Along the Couch",
    ageBadge: "9 Mos",
    biome: "Boulder Scramble",
    caption:
      "Pulling up to stand with the proudest grin, babbling stories, and chasing rolling balls.",
    photoSrc: "",
    partnerName: "Baby Wolf",
    partnerSrc: "/assets/animals/wolf.webp",
    partnerWidth: 94,
    partnerHeight: 110,
    partnerQuote:
      "Awooo! Climb around the Boulder Scramble into the Bamboo Forest!",
    x: 1960,
    y: 1080,
    partnerOffsetX: -78,
    partnerOffsetY: 10,
    themeBg: "#e8ecef",
    themeAccent: "#677785",
    keepsakeIcon: "🐺",
    activityHint: "Head north into the Tall Bamboo Grove for Month 10 (#11)!",
  },
  {
    stationNumber: 11,
    id: "m10-month",
    monthLabel: "10th Month",
    title: "Playful Explorer & Peek-a-Boo",
    ageBadge: "10 Mos",
    biome: "Bamboo Grove",
    caption:
      "Mastering peek-a-boo around every corner, stacking blocks tall, and dancing whenever music plays.",
    photoSrc: "",
    partnerName: "Baby Fox",
    partnerSrc: "/assets/animals/fox.webp",
    partnerWidth: 94,
    partnerHeight: 110,
    partnerQuote:
      "Clever explorer! Follow the bamboo trail east to the Ravine Cliff!",
    x: 1750,
    y: 620,
    partnerOffsetX: -76,
    partnerOffsetY: 12,
    themeBg: "#fbe7da",
    themeAccent: "#c9683f",
    keepsakeIcon: "🦊",
    activityHint: "Meet Adventurer Blair beside the Rope Ravine Swing (#12)!",
  },
  {
    stationNumber: 12,
    id: "m11-month",
    monthLabel: "11th Month",
    title: "Wobbly First Steps!",
    ageBadge: "11 Mos",
    biome: "Rope Ravine Cliff",
    caption:
      "Taking brave first steps with arms stretched wide—almost ready for his grand Wild One adventure!",
    photoSrc: "",
    partnerName: "Adventurer Blair",
    partnerSrc: "/assets/animals/adventurer.webp",
    partnerWidth: 90,
    partnerHeight: 118,
    partnerQuote:
      "Yay! Once all 12 stations are explored, cross the Rope Ravine Bridge to the Golden Temple!",
    x: 2150,
    y: 540,
    partnerOffsetX: -74,
    partnerOffsetY: 12,
    themeBg: "#f9eed4",
    themeAccent: "#b38a30",
    keepsakeIcon: "🧭",
    activityHint: "Explore all 12 stations to unlock the Rope Ravine Bridge to the Golden Temple (#13)!",
  },
  {
    stationNumber: 13,
    id: "m12-birthday",
    monthLabel: "1st Birthday",
    title: "Happy 1st Birthday — Wild One!",
    ageBadge: "1 Year!",
    biome: "Golden Temple Summit",
    caption:
      "Twelve wonderful months of love, growth, and adventure—now let's celebrate Blair Ajax turning ONE!",
    photoSrc: "",
    partnerName: "Birthday Safari Squad",
    partnerSrc: "/assets/zebra.webp",
    partnerWidth: 94,
    partnerHeight: 126,
    partnerQuote:
      "Hip hip hooray! Welcome to the Golden Temple for Blair Ajax's 1st Birthday!",
    x: 2640,
    y: 500,
    partnerOffsetX: -82,
    partnerOffsetY: 14,
    themeBg: "#fbf2d9",
    themeAccent: "#b38a30",
    keepsakeIcon: "🎂",
    activityHint: "Celebration unlocked! Open your Scrapbook Album anytime to revisit every milestone.",
  },
];
