// Sample members and memories, added by reset.js. The pictures are in
// data/photos, drawn for this project. Days are how long ago each one was
// posted, so the site always looks recent.

export const users = [
  { name: "Ananya Iyer", email: "ananya@example.com" },
  { name: "Rohan Kapoor", email: "rohan@example.com" },
  { name: "Leela Fernandes", email: "leela@example.com" },
  { name: "Arjun Bose", email: "arjun@example.com" },
];

// author, likes and comment authors are positions in users
export const posts = [
  {
    author: 0,
    photo: "munnar-tea.webp",
    title: "Morning mist over the tea gardens",
    place: "Munnar, Kerala",
    takenOn: "2026-09-14",
    tags: ["india", "kerala", "mountains"],
    message:
      "We woke at five to catch the mist rolling off the hills. By seven the pickers were already out between the rows, and the whole valley smelled of wet leaves and tea. The best cup I have ever had came from a tiny stall at the bend in the road.",
    likes: [1, 2, 3],
    comments: [
      [2, "That light! Which estate was this?", 12],
      [0, "Just past Top Station. Go before the buses arrive!", 11],
    ],
    days: 12,
  },
  {
    author: 1,
    photo: "jaisalmer-dunes.webp",
    title: "Sunset on the Thar dunes",
    place: "Jaisalmer, Rajasthan",
    takenOn: "2026-01-20",
    tags: ["india", "rajasthan", "desert"],
    message:
      "Our camel was called Raju and he had opinions about everything. We rode out an hour before sunset, and the sand changed colour every few minutes, from gold to orange to deep red. Dinner was dal baati under more stars than I knew existed.",
    likes: [0, 3],
    comments: [[3, "Raju sounds like the real star of this trip.", 30]],
    days: 34,
  },
  {
    author: 2,
    photo: "varkala-cliffs.webp",
    title: "Cliff top cafés at golden hour",
    place: "Varkala, Kerala",
    takenOn: "2026-02-03",
    tags: ["india", "kerala", "beach"],
    message:
      "The red cliffs drop straight into the Arabian Sea, and the path along the top is lined with little cafés. We claimed a table at four and didn't move until the sun had gone. Bring cash and patience, the coffee takes a while and is worth it.",
    likes: [0, 1],
    comments: [],
    days: 40,
  },
  {
    author: 3,
    photo: "pangong-lake.webp",
    title: "Five shades of blue at Pangong",
    place: "Pangong Tso, Ladakh",
    takenOn: "2025-07-02",
    tags: ["india", "ladakh", "lakes", "mountains"],
    message:
      "The drive over Chang La left us breathless, in both senses. Then the lake appeared, and it really does change colour as the clouds move. We stayed in a camp on the shore, and the wind at night was colder than anything I had packed for.",
    likes: [0, 1, 2],
    comments: [
      [1, "On my list for next summer. Did you get altitude sickness?", 50],
      [3, "A little headache on day one. Rest in Leh for two days first.", 49],
    ],
    days: 55,
  },
  {
    author: 0,
    photo: "marine-drive.webp",
    title: "The Queen's Necklace at night",
    place: "Marine Drive, Mumbai",
    takenOn: "2026-11-08",
    tags: ["india", "mumbai", "city"],
    message:
      "Every visit to Mumbai ends here for me. Sit on the sea wall after dark, buy a cutting chai, and watch the street lights curve around the bay like a string of pearls. The sea breeze makes the traffic noise feel far away.",
    likes: [1, 2, 3],
    comments: [[2, "Nothing beats this view with a vada pav.", 4]],
    days: 6,
  },
  {
    author: 2,
    photo: "alleppey-backwaters.webp",
    title: "A slow day on a houseboat",
    place: "Alappuzha, Kerala",
    takenOn: "2026-08-22",
    tags: ["india", "kerala", "backwaters"],
    message:
      "No phone signal, no plans, just a houseboat drifting past paddy fields and villages. The cook made fish curry with fish bought from a canoe that pulled up beside us. I have never been so relaxed or eaten so much rice.",
    likes: [0, 3],
    comments: [],
    days: 20,
  },
  {
    author: 3,
    photo: "hampi-sunrise.webp",
    title: "Sunrise from the boulders",
    place: "Hampi, Karnataka",
    takenOn: "2025-12-11",
    tags: ["india", "karnataka", "history"],
    message:
      "We climbed Matanga Hill in the dark with torches and waited. As the sun came up, the temples and the giant boulders around them turned pink and then gold. Later we hired bicycles and spent the whole day riding between ruins.",
    likes: [0, 1, 2],
    comments: [[0, "Climbing in the dark sounds scary but worth it.", 70]],
    days: 72,
  },
  {
    author: 1,
    photo: "kyoto-autumn.webp",
    title: "Maple season in Kyoto",
    place: "Kyoto, Japan",
    takenOn: "2025-11-21",
    tags: ["japan", "autumn", "temples"],
    message:
      "We timed the trip for the autumn leaves and got lucky with a week of clear skies. Every temple garden was red and orange, and the pagodas looked painted onto the hills. Tip: start at seven, before the tour groups arrive.",
    likes: [0, 2, 3],
    comments: [
      [2, "Adding this to the dream list right now.", 90],
      [3, "Which temple was your favourite?", 89],
      [1, "Eikando, lit up at night. Magical.", 88],
    ],
    days: 92,
  },
  {
    author: 0,
    photo: "santorini-blue.webp",
    title: "Blue domes and white walls",
    place: "Oia, Santorini",
    takenOn: "2025-06-10",
    tags: ["greece", "islands", "sea"],
    message:
      "The village spills down the cliff in white steps, with blue domes popping up between the houses. We got lost on purpose in the lanes every afternoon, then found a spot on a wall to watch the sun set into the sea.",
    likes: [1, 2],
    comments: [],
    days: 110,
  },
  {
    author: 3,
    photo: "alps-village.webp",
    title: "A cabin below the snow peaks",
    place: "Lauterbrunnen, Switzerland",
    takenOn: "2025-08-04",
    tags: ["switzerland", "mountains", "hiking"],
    message:
      "Our cabin had a view of three glaciers and a field of very loud cows. We hiked every morning and came back every afternoon for bread, cheese and a nap. The trains run so exactly on time that we started setting our watches by them.",
    likes: [0, 1],
    comments: [[1, "The cows are the real alarm clocks there.", 130]],
    days: 132,
  },
  {
    author: 2,
    photo: "iceland-aurora.webp",
    title: "Chasing the northern lights",
    place: "Jökulsárlón, Iceland",
    takenOn: "2025-02-26",
    tags: ["iceland", "aurora", "winter"],
    message:
      "Three cold nights of waiting, and on the fourth the sky lit up green and purple over the lagoon. It moved like a curtain in the wind. My fingers were numb, my photos were blurry, and I was the happiest I had been all year.",
    likes: [0, 1, 3],
    comments: [[0, "Blurry photos and happy memories is the best trade.", 150]],
    days: 152,
  },
  {
    author: 1,
    photo: "rishikesh-river.webp",
    title: "Crossing the Ganga at Rishikesh",
    place: "Rishikesh, Uttarakhand",
    takenOn: "2025-10-12",
    tags: ["india", "uttarakhand", "rivers"],
    message:
      "The suspension bridge sways as you walk, which the cows crossing with us did not seem to mind. We rafted the rapids in the morning and joined the evening aarti by the river, with hundreds of little lamps floating downstream.",
    likes: [0, 2, 3],
    comments: [[3, "Rafting there is on my list. Was it rough?", 170]],
    days: 172,
  },
];
