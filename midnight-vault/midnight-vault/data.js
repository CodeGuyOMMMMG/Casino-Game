/* ============================================================
   MIDNIGHT VAULT · data
   Config for machines, boutique, achievements and daily wheel.
   No DOM here so the rules can be simulated/tested in isolation.
   ============================================================ */

const SLOT_MACHINES = [
  {
    id: 'neon',
    name: 'Neon Fruits',
    kicker: 'Low stakes · fast hits',
    tagline: 'The warm-up. Bright fruit, soft volatility, plenty of little hits.',
    accent: '#ff5d8f',
    accent2: '#ff9d5c',
    emoji: '🍒',
    minBet: 10,
    maxBet: 50000,
    step: 10,
    jackpot: false,
    freeSpins: false,
    paylines: [[0,0,0],[1,1,1],[2,2,2],[0,1,2],[2,1,0]],
    symbols: [
      { id:'cherry',  name:'Cherry',  emoji:'🍒', weight:32, pay:2.2 },
      { id:'lemon',   name:'Lemon',   emoji:'🍋', weight:28, pay:2.6 },
      { id:'grape',   name:'Grape',   emoji:'🍇', weight:24, pay:4.2 },
      { id:'bell',    name:'Bell',    emoji:'🔔', weight:16, pay:8.5 },
      { id:'seven',   name:'Seven',   emoji:'7️⃣', weight:9,  pay:21 },
      { id:'diamond', name:'Diamond', emoji:'💎', weight:5,  pay:52 },
      { id:'crown',   name:'Crown',   emoji:'👑', weight:2,  wild:true }
    ],
    scatter: { id:'star', name:'Star', emoji:'⭐', weight:4, pay:1 }
  },
  {
    id: 'dragon',
    name: "Dragon's Hoard",
    kicker: 'Premium · 15 lines · 49% hit rate',
    tagline: 'Nearly half of all spins pay. Every win is a profit, and the crown can pay the max: 200,000×.',
    accent: '#ffb43d',
    accent2: '#e0482f',
    emoji: '🐉',
    minBet: 100,
    maxBet: 100000,
    step: 100,
    jackpot: false,
    freeSpins: true,
    freeSpinAward: 10,
    freeSpinMultiplier: 2,
    floorWin: 1.05,
    maxWinMultiplier: 200000,
    paylines: [
      [0,0,0],[1,1,1],[2,2,2],
      [0,1,2],[2,1,0],
      [0,1,0],[2,1,2],
      [1,0,1],[1,2,1],
      [0,0,1],[1,0,0],
      [2,2,1],[1,2,2],
      [0,2,0],[2,0,2]
    ],
    symbols: [
      { id:'coin',    name:'Coin',    emoji:'🪙', weight:28, pay:0.5 },
      { id:'lantern', name:'Lantern', emoji:'🏮', weight:22, pay:0.68 },
      { id:'fan',     name:'Fan',     emoji:'🪭', weight:18, pay:0.95 },
      { id:'tiger',   name:'Tiger',   emoji:'🐯', weight:12, pay:1.62 },
      { id:'dragon',  name:'Dragon',  emoji:'🐉', weight:7,  pay:3.6 },
      { id:'ingot',   name:'Ingot',   emoji:'💰', weight:4,  pay:8.1 },
      { id:'crown',   name:'Crown',   emoji:'👑', weight:3,  wild:true }
    ],
    scatter: { id:'charm', name:'Charm', emoji:'🎐', weight:5, pay:2 }
  },
  {
    id: 'cosmic',
    name: 'Cosmic Gems',
    kicker: 'Jackpot hunter · wild-heavy',
    tagline: 'A crown-heavy reel set built for the progressive. Bring nerve.',
    accent: '#a47bff',
    accent2: '#4fd6ff',
    emoji: '🔮',
    minBet: 50,
    maxBet: 250000,
    step: 50,
    jackpot: true,
    freeSpins: false,
    paylines: [[0,0,0],[1,1,1],[2,2,2],[0,1,2],[2,1,0]],
    symbols: [
      { id:'moon',    name:'Moon',    emoji:'🌙', weight:30, pay:1.6 },
      { id:'planet',  name:'Planet',  emoji:'🪐', weight:24, pay:2.2 },
      { id:'crystal', name:'Crystal', emoji:'🔮', weight:18, pay:3 },
      { id:'comet',   name:'Comet',   emoji:'☄️', weight:12, pay:5.5 },
      { id:'gem',     name:'Gem',     emoji:'💎', weight:8,  pay:14 },
      { id:'crown',   name:'Crown',   emoji:'👑', weight:4,  wild:true }
    ],
    scatter: { id:'spark', name:'Spark', emoji:'✨', weight:5, pay:2 }
  },
  {
    id: 'vault',
    name: 'The Vault',
    kicker: 'High limit · best odds',
    tagline: 'The private cabinet. Bigger swings, a kinder paytable and the same jackpot.',
    accent: '#f4c95d',
    accent2: '#8d6bff',
    emoji: '🔐',
    minBet: 100,
    maxBet: 500000,
    step: 100,
    jackpot: true,
    freeSpins: false,
    lockedBy: 'vault-slot',
    paylines: [[0,0,0],[1,1,1],[2,2,2],[0,1,2],[2,1,0]],
    symbols: [
      { id:'key',     name:'Key',     emoji:'🗝️', weight:30, pay:1.7 },
      { id:'lock',    name:'Lock',    emoji:'🔒', weight:24, pay:2.5 },
      { id:'bank',    name:'Bank',    emoji:'🏦', weight:18, pay:3.7 },
      { id:'money',   name:'Money',   emoji:'💰', weight:12, pay:7 },
      { id:'diamond', name:'Diamond', emoji:'💎', weight:8,  pay:16 },
      { id:'crown',   name:'Crown',   emoji:'👑', weight:3,  wild:true }
    ],
    scatter: { id:'spark', name:'Spark', emoji:'✨', weight:5, pay:2 }
  }
];

const SHOP_ITEMS = [
  {
    id: 'title-lucky', name: 'Lucky', cat: 'Style', price: 150, icon: '🍀', rarity: 'Common',
    desc: 'A little green charm for your nameplate. Everyone starts somewhere.',
    tag: 'Title', equip: 'title', value: 'Lucky'
  },
  {
    id: 'title-nightowl', name: 'Night Owl', cat: 'Style', price: 300, icon: '🦉', rarity: 'Common',
    desc: 'For people who do their best work after midnight.',
    tag: 'Title', equip: 'title', value: 'Night Owl'
  },
  {
    id: 'cardback-filigree', name: 'Midnight Filigree', cat: 'Style', price: 400, icon: '🃏', rarity: 'Common',
    desc: 'Fine gold linework on a deep navy card back.',
    tag: 'Card back', equip: 'cardback', value: 'filigree'
  },
  {
    id: 'companion-moth', name: 'Moon Moth', cat: 'Style', price: 700, icon: '🦋', rarity: 'Uncommon',
    desc: 'A quiet little companion that hovers near the felt.',
    tag: 'Companion', equip: 'companion'
  },
  {
    id: 'aura', name: 'Golden Aura', cat: 'Effects', price: 900, icon: '✨', rarity: 'Uncommon',
    desc: 'A soft halo of light follows your pointer. Subtle, expensive-looking.',
    tag: 'Cursor aura', equip: 'aura'
  },
  {
    id: 'gilded-cards', name: 'Gilded Card Backs', cat: 'Style', price: 900, icon: '🃏', rarity: 'Uncommon',
    desc: 'Midnight-gold card backs on every table. The small details matter.',
    tag: 'Card back', equip: 'cardback', value: 'gilded'
  },
  {
    id: 'free-spins', name: '5 Dragon Free Spins', cat: 'Upgrades', price: 900, icon: '🐉', rarity: 'Consumable',
    desc: 'Five free spins on Dragon’s Hoard at the 100-chip bet. Stacks with any you already have.',
    repeatable: true
  },
  {
    id: 'music-box', name: 'Vinyl Lounge', cat: 'Effects', price: 1400, icon: '🎵', rarity: 'Uncommon',
    desc: 'Unlocks a mellow generative lounge soundtrack in settings.'
  },
  {
    id: 'confetti', name: 'Confetti Cannon', cat: 'Effects', price: 1500, icon: '🎉', rarity: 'Uncommon',
    desc: 'Every meaningful win fires confetti across the screen. Loud in the best way.'
  },
  {
    id: 'vault-bird', name: 'Vault Bird Cabinet', cat: 'Arcade', price: 1800, icon: '🐤', rarity: 'Uncommon',
    desc: 'Unlocks the Vault Bird cabinet. Flap for chips, daily cap applies.'
  },
  {
    id: 'trail', name: 'Comet Trail', cat: 'Effects', price: 2200, icon: '☄️', rarity: 'Rare',
    desc: 'A trail of gold embers follows your cursor across the whole floor.',
    tag: 'Cursor trail', equip: 'trail'
  },
  {
    id: 'fireworks', name: 'Firework Finale', cat: 'Effects', price: 3200, icon: '🎆', rarity: 'Rare',
    desc: 'Jackpots and monster wins get a full firework show. Go on, show off.'
  },
  {
    id: 'cardback-royal', name: 'Royal Deck', cat: 'Style', price: 3500, icon: '👑', rarity: 'Rare',
    desc: 'Purple velvet, gold foil and a crown on every card back.',
    tag: 'Card back', equip: 'cardback', value: 'royal'
  },
  {
    id: 'plinko', name: 'Plinko Parlor', cat: 'Arcade', price: 4000, icon: '🔻', rarity: 'Rare',
    desc: 'Unlocks the Plinko board in the arcade. Nine buckets, one 8× on each edge.'
  },
  {
    id: 'coach', name: 'Blackjack Coach', cat: 'Upgrades', price: 4500, icon: '🧠', rarity: 'Rare',
    desc: 'A quiet strategy hint appears at the blackjack table. Learn while you win.'
  },
  {
    id: 'aura-rose', name: 'Rose Aura', cat: 'Effects', price: 4500, icon: '🌹', rarity: 'Rare',
    desc: 'A warm rose glow that follows your pointer. For the romantics.',
    tag: 'Cursor aura', equip: 'aura'
  },
  {
    id: 'lucky-cat', name: 'Lucky Cat', cat: 'Upgrades', price: 5000, icon: '🐈', rarity: 'Rare',
    desc: 'A small companion in the corner. Daily wheel prizes pay 15% more.'
  },
  {
    id: 'companion-owl', name: 'Night Owl Companion', cat: 'Style', price: 5000, icon: '🦉', rarity: 'Rare',
    desc: 'A watchful owl that perches in the corner and judges your bets.',
    tag: 'Companion', equip: 'companion'
  },
  {
    id: 'theme-crimson', name: 'Crimson Velvet Suite', cat: 'Themes', price: 6000, icon: '🌹', rarity: 'Rare',
    desc: 'Recolor the entire vault in warm crimson and copper.',
    equip: 'theme', value: 'crimson'
  },
  {
    id: 'theme-jade', name: 'Jade Garden Suite', cat: 'Themes', price: 6000, icon: '🍃', rarity: 'Rare',
    desc: 'A calm emerald-and-ivory makeover for long sessions.',
    equip: 'theme', value: 'jade'
  },
  {
    id: 'trail-prism', name: 'Prism Trail', cat: 'Effects', price: 7500, icon: '🌈', rarity: 'Rare',
    desc: 'Your cursor leaves a shifting rainbow of light. Unapologetically extra.',
    tag: 'Cursor trail', equip: 'trail'
  },
  {
    id: 'theme-cyber', name: 'Neon Cyber Floor', cat: 'Themes', price: 9000, icon: '⚡', rarity: 'Epic',
    desc: 'Cyan, violet and chrome. The vault after midnight.',
    equip: 'theme', value: 'cyber'
  },
  {
    id: 'theme-noir', name: 'Film Noir Suite', cat: 'Themes', price: 12000, icon: '🎞️', rarity: 'Epic',
    desc: 'Smoke, silver and a single spotlight. Everything looks like a memory.',
    equip: 'theme', value: 'noir'
  },
  {
    id: 'title-whale', name: 'Whale', cat: 'Style', price: 25000, icon: '🐋', rarity: 'Epic',
    desc: 'The title that makes the pit boss stand up straighter.',
    tag: 'Title', equip: 'title', value: 'Whale'
  },
  {
    id: 'theme-diamond', name: 'Diamond District', cat: 'Themes', price: 30000, icon: '💎', rarity: 'Epic',
    desc: 'Icy blue light, chrome edges and a lot of zeroes.',
    equip: 'theme', value: 'diamond'
  },
  {
    id: 'companion-dragon', name: 'Pocket Dragon', cat: 'Style', price: 40000, icon: '🐲', rarity: 'Epic',
    desc: 'A tiny dragon that hovers in the corner and eyes your chips.',
    tag: 'Companion', equip: 'companion'
  },
  {
    id: 'vault-slot', name: 'The Vault Machine', cat: 'Arcade', price: 45000, icon: '🔐', rarity: 'Legendary',
    desc: 'Unlocks a private high-limit slot cabinet with the best odds in the house.'
  },
  {
    id: 'vip-card', name: 'Vault VIP Card', cat: 'Upgrades', price: 60000, icon: '💳', rarity: 'Legendary',
    desc: 'Daily wheel pays double, boutique prices drop 10%, and your nameplate turns gold.'
  },
  {
    id: 'aura-crown', name: 'Crown Halo', cat: 'Effects', price: 80000, icon: '👑', rarity: 'Legendary',
    desc: 'A crown of light around your cursor. Absolutely no chill.',
    tag: 'Cursor aura', equip: 'aura'
  },
  {
    id: 'theme-owners', name: 'Owner’s Suite', cat: 'Prestige', price: 250000, icon: '🏛️', rarity: 'Mythic',
    desc: 'The private room above the floor. Black marble, gold leaf, and your name on the door.',
    equip: 'theme', value: 'owners'
  },
  {
    id: 'vault-crown', name: 'The Vault Crown', cat: 'Prestige', price: 1000000, icon: '👑', rarity: 'Mythic',
    desc: 'The final flex. A Vault Legend title, a crown on your nameplate, and the knowledge that you own the night.',
    tag: 'Mythic unlock', equip: 'title', value: 'Vault Legend', special: 'crown'
  },
  {
    id: 'plush-bear', name: 'Lucky Bear', cat: 'Collection', price: 1200, icon: '🧸', rarity: 'Uncommon',
    desc: 'A soft bear for the collection box. Toss him around; he does not mind.',
    collectible: { radius: 30, color: '#c98b5e' }
  },
  {
    id: 'gold-die', name: 'Solid Gold Die', cat: 'Collection', price: 4500, icon: '🎲', rarity: 'Rare',
    desc: 'A heavy little die that clacks against the box walls. Pure flex.',
    collectible: { radius: 26, color: '#f4c95d' }
  },
  {
    id: 'gem-heart', name: 'Crystal Heart', cat: 'Collection', price: 12000, icon: '💎', rarity: 'Rare',
    desc: 'A faceted heart that catches every light in the room.',
    collectible: { radius: 24, color: '#4fd6ff' }
  },
  {
    id: 'rocket-toy', name: 'Rocket Toy', cat: 'Collection', price: 35000, icon: '🚀', rarity: 'Epic',
    desc: 'A tiny rocket with a big paint job. It will absolutely bounce off the walls.',
    collectible: { radius: 32, color: '#ff5d8f' }
  },
  {
    id: 'dragon-egg', name: 'Dragon Egg', cat: 'Collection', price: 90000, icon: '🥚', rarity: 'Epic',
    desc: 'Warm to the touch. Something inside is definitely moving.',
    collectible: { radius: 34, color: '#41d195' }
  },
  {
    id: 'planet-orb', name: 'Pocket Planet', cat: 'Collection', price: 250000, icon: '🪐', rarity: 'Legendary',
    desc: 'A small ringed world for your box. Please do not shake it too hard.',
    collectible: { radius: 38, color: '#a47bff' }
  },
  {
    id: 'whale-plush', name: 'Midnight Whale', cat: 'Collection', price: 750000, icon: '🐋', rarity: 'Mythic',
    desc: 'A giant plush whale. The final resident of the collection box.',
    collectible: { radius: 44, color: '#4fd6ff' }
  },
  {
    id: 'titan-die', name: 'Titan Die', cat: 'Collection', price: 2500000, icon: '🎲', rarity: 'Legendary',
    desc: 'A die the size of a fist. Do not roll it on the glass table.',
    collectible: { radius: 46, color: '#f4c95d' }
  },
  {
    id: 'golden-vault', name: 'Golden Vault Door', cat: 'Collection', price: 15000000, icon: '🔐', rarity: 'Legendary',
    desc: 'A miniature vault door, solid gold, entirely decorative. The best kind of security.',
    collectible: { radius: 52, color: '#ffd77a' }
  },
  {
    id: 'meteor-shard', name: 'Midnight Meteor', cat: 'Collection', price: 75000000, icon: '☄️', rarity: 'Mythic',
    desc: 'A warm shard of something that fell through the roof one very good night.',
    collectible: { radius: 58, color: '#ff8ad8' }
  },
  {
    id: 'crown-jewel', name: 'Crown Jewel', cat: 'Collection', price: 250000000, icon: '👑', rarity: 'Mythic',
    desc: 'The centerpiece of the collection. It hums when the jackpot is close.',
    collectible: { radius: 64, color: '#ffe9a8' }
  },
  {
    id: 'vault-moon', name: 'Vault Moon', cat: 'Collection', price: 500000000, icon: '🌕', rarity: 'Mythic',
    desc: 'A private moon. It has no practical purpose and that is the point.',
    collectible: { radius: 72, color: '#bfe9ff' }
  },
  {
    id: 'cosmic-whale', name: 'Cosmic Whale', cat: 'Collection', price: 1000000000, icon: '🐳', rarity: 'Mythic',
    desc: 'A whale made of night sky. The final resident of the box, and the reason it has a lid.',
    collectible: { radius: 82, color: '#8affc1' }
  },
  {
    id: 'aura-supernova', name: 'Supernova Aura', cat: 'Effects', price: 100000000, icon: '💥', rarity: 'Mythic',
    desc: 'A collapsing star follows your cursor. Subtle it is not.',
    tag: 'Cursor aura', equip: 'aura'
  },
  {
    id: 'trail-supernova', name: 'Supernova Trail', cat: 'Effects', price: 250000000, icon: '🌟', rarity: 'Mythic',
    desc: 'A trail of stellar debris in five colors. You will be seen.',
    tag: 'Cursor trail', equip: 'trail'
  },
  {
    id: 'theme-celestial', name: 'Celestial Court', cat: 'Themes', price: 500000000, icon: '🌌', rarity: 'Mythic',
    desc: 'Violet starlight and cold silver. The vault, but upstairs.',
    equip: 'theme', value: 'celestial'
  },
  {
    id: 'theme-bloodmoon', name: 'Blood Moon', cat: 'Themes', price: 2000000000, icon: '🌑', rarity: 'Mythic',
    desc: 'Deep red light and long shadows. Everything looks more dangerous.',
    equip: 'theme', value: 'bloodmoon'
  },
  {
    id: 'galaxy-marble', name: 'Galaxy Marble', cat: 'Collection', price: 5000000000, icon: '🌌', rarity: 'Mythic',
    desc: 'A whole spiral galaxy, small enough to toss across the room. Handle with respect.',
    collectible: { radius: 100, color: '#a47bff' }
  },
  {
    id: 'vault-singularity', name: 'Vault Singularity', cat: 'Collection', price: 10000000000, icon: '🌀', rarity: 'Mythic',
    desc: 'The last thing you will ever need to put in the box. It may put the box in itself.',
    collectible: { radius: 110, color: '#ff8ad8' }
  }
];

const ACHIEVEMENTS = [
  { id:'first-spin', name:'First Pull', icon:'🎰', desc:'Spin any slot machine.', reward:100,
    check: s => s.stats.spins >= 1 },
  { id:'big-win', name:'Big Winner', icon:'💥', desc:'Win 1,000 chips in a single payout.', reward:250,
    check: s => s.stats.biggestWin >= 1000 },
  { id:'high-roller', name:'High Roller', icon:'♠️', desc:'Wager 10,000 chips across the floor.', reward:500,
    check: s => s.stats.wagered >= 10000 },
  { id:'natural', name:'Natural', icon:'🂡', desc:'Hit a blackjack.', reward:250,
    check: s => s.stats.blackjacks >= 1 },
  { id:'lucky-number', name:'Lucky Number', icon:'🎯', desc:'Win a straight-up roulette bet.', reward:250,
    check: s => s.stats.rouletteStraight >= 1 },
  { id:'to-the-moon', name:'To the Moon', icon:'🚀', desc:'Cash out Crash at 5× or higher.', reward:400,
    check: s => s.stats.bestCrash >= 5 },
  { id:'wingman', name:'Wingman', icon:'🐤', desc:'Score 10 in Vault Bird.', reward:300,
    check: s => s.stats.birdHigh >= 10 },
  { id:'collector', name:'Collector', icon:'🛍️', desc:'Own five boutique items.', reward:500,
    check: s => s.owned.length >= 5 },
  { id:'jackpot', name:'Vault Breaker', icon:'👑', desc:'Win the progressive jackpot.', reward:1000,
    check: s => s.stats.jackpots >= 1 },
  { id:'regular', name:'Regular', icon:'🌟', desc:'Reach vault level 10.', reward:1000,
    check: s => s.level >= 10 },
  { id:'plinko-edge', name:'Edge Lord', icon:'🔻', desc:'Land a Plinko ball in an 8× edge bucket.', reward:500,
    check: s => s.stats.plinkoBest >= 8 },
  { id:'wheel-four', name:'Big Wheel Energy', icon:'🎡', desc:'Hit the 4× slice on the Lucky Wheel.', reward:300,
    check: s => s.stats.wheelBest >= 4 },
  { id:'banco', name:'Banco', icon:'🏦', desc:'Win a Banker bet in baccarat.', reward:250,
    check: s => s.stats.baccaratBankerWins >= 1 },
  { id:'deep-mine', name:'Deep Mine', icon:'💎', desc:'Cash out at 5× or higher in Mines.', reward:400,
    check: s => s.stats.minesBest >= 5 },
  { id:'triple-threat', name:'Triple Threat', icon:'🎲', desc:'Roll a triple in Dice.', reward:300,
    check: s => s.stats.diceTriples >= 1 },
  { id:'vault-opened', name:'Vault Opened', icon:'🗝️', desc:'Crack all three locks in Vault Cracker.', reward:500,
    check: s => s.stats.safeBest >= 3 },
  { id:'ladder-top', name:'Top of the Ladder', icon:'🪜', desc:'Reach the final rung of Lucky Ladder.', reward:500,
    check: s => s.stats.ladderBest >= 8 },
  { id:'brick-by-brick', name:'Brick by Brick', icon:'🧱', desc:'Score 200 in Vault Breaker.', reward:300,
    check: s => s.stats.breakerHigh >= 200 },
  { id:'snake-charmer', name:'Snake Charmer', icon:'🐍', desc:'Score 200 in Neon Serpent.', reward:300,
    check: s => s.stats.snakeHigh >= 200 },
  { id:'hilo-high', name:'On a Heater', icon:'🔥', desc:'Cash out at 12× or higher in Hi-Lo.', reward:400,
    check: s => s.stats.hiloBest >= 12 },
  { id:'combo-fast', name:'Mastermind', icon:'🧩', desc:'Crack a Vault Combo in 3 guesses or fewer.', reward:500,
    check: s => s.stats.comboFastest > 0 && s.stats.comboFastest <= 3 },
  { id:'point-made', name:'Made the Point', icon:'🎯', desc:'Win a pass-line bet by making the point in Craps.', reward:300,
    check: s => s.stats.crapsPointWins >= 1 },
  { id:'keno-fever', name:'Keno Fever', icon:'🔢', desc:'Hit 7 or more numbers in one Keno draw.', reward:500,
    check: s => s.stats.kenoBest >= 30 },
  { id:'hidden-gem', name:'Hidden Gem', icon:'🎁', desc:'Open a Hidden Deal.', reward:500,
    check: s => s.stats.secretDeals >= 1 }
];

const DAILY_SEGMENTS = [
  { label:'1×',   mult:1,  color:'#263a63' },
  { label:'2×',   mult:2,  color:'#3d2a6b' },
  { label:'5×',   mult:5,  color:'#6b2d52' },
  { label:'Free spins', type:'freespins', value:5, color:'#1d5c49' },
  { label:'3×',   mult:3,  color:'#6a3b22' },
  { label:'10×',  mult:10, color:'#7a4a12' },
  { label:'2×',   mult:2,  color:'#23506b' },
  { label:'25×',  mult:25, color:'#6e2632' }
];

const VP_PAYTABLE = [
  { id:'royal',        name:'Royal Flush',     mult:250, maxMult:800 },
  { id:'straightFlush', name:'Straight Flush', mult:50 },
  { id:'four',         name:'Four of a Kind',  mult:25 },
  { id:'fullHouse',    name:'Full House',      mult:9 },
  { id:'flush',        name:'Flush',           mult:6 },
  { id:'straight',     name:'Straight',        mult:4 },
  { id:'three',        name:'Three of a Kind', mult:3 },
  { id:'twoPair',      name:'Two Pair',        mult:2 },
  { id:'jacks',        name:'Jacks or Better', mult:1 }
];

const ROULETTE_ORDER = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];

const RED_NUMBERS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);



const RANKS = [
  { min: 1,  name: 'Newcomer',     color: '#8e98ae', blurb: 'The doorman nods. The floor is yours.' },
  { min: 5,  name: 'Regular',      color: '#41d195', blurb: 'The bartender knows your order.' },
  { min: 10, name: 'High Roller',  color: '#f4c95d', blurb: 'The pit boss starts watching.' },
  { min: 20, name: 'Vault Insider', color: '#a47bff', blurb: 'Doors open before you knock.' },
  { min: 35, name: 'Whale',        color: '#4fd6ff', blurb: 'They clear the table when you walk in.' },
  { min: 50, name: 'Vault Legend', color: '#ff5d8f', blurb: 'They tell stories about you.' }
];

const LUCKY_WHEEL_SEGMENTS = [
  { label: '4×',   mult: 4,   color: '#5c2430' },
  { label: '0.5×', mult: 0.5, color: '#223354' },
  { label: '0×',   mult: 0,   color: '#1b2740' },
  { label: '1×',   mult: 1,   color: '#38285c' },
  { label: '0.2×', mult: 0.2, color: '#143b33' },
  { label: '1.5×', mult: 1.5, color: '#53361d' },
  { label: '0.2×', mult: 0.2, color: '#1d3549' },
  { label: '1×',   mult: 1,   color: '#43263b' },
  { label: '0.1×', mult: 0.1, color: '#3b2a1a' },
  { label: '0.5×', mult: 0.5, color: '#23506b' }
];

const PLINKO_MULTIPLIERS = [8, 3, 1.4, 0.7, 0.25, 0.7, 1.4, 3, 8];

const LADDER_STEPS = [
  { mult: 1.15, risk: 0.15 },
  { mult: 1.4,  risk: 0.18 },
  { mult: 1.75, risk: 0.20 },
  { mult: 2.2,  risk: 0.23 },
  { mult: 2.8,  risk: 0.26 },
  { mult: 3.6,  risk: 0.30 },
  { mult: 5,    risk: 0.35 },
  { mult: 8,    risk: 0.40 }
];
