/* ============================================================
   MIDNIGHT VAULT · game
   ============================================================ */

/* ---------------- Utilities ---------------- */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const rand = (min = 0, max = 1) => min + Math.random() * (max - min);
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const fmt = n => Math.round(n).toLocaleString('en-US');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const compact = n => n >= 1000000 ? (n / 1000000).toFixed(1) + 'm' : n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'k' : String(n);

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/* ---------------- Sound ---------------- */
const Sound = {
  ctx: null,
  master: null,
  musicTimer: null,
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.4;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  get on() { return state.settings.sound; },
  tone(freq, dur = 0.12, type = 'sine', gain = 0.05, delay = 0, slideTo = null) {
    if (!this.on) return;
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp);
    amp.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  },
  click() { this.tone(330, 0.05, 'triangle', 0.028, 0, 280); },
  chip() { this.tone(1200, 0.06, 'triangle', 0.02, 0, 760); },
  card() { this.tone(520, 0.08, 'sawtooth', 0.013, 0, 180); },
  spin() {
    [0, 0.09, 0.18].forEach((delay, i) => this.tone(180 + i * 40, 0.1, 'square', 0.012, delay, 120));
  },
  tick() { this.tone(900, 0.035, 'square', 0.012, 0, 600); },
  win(amount = 100) {
    const notes = amount >= 1000 ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => this.tone(freq, 0.22, 'triangle', 0.045, i * 0.075));
  },
  bigWin() {
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => this.tone(freq, 0.35, 'triangle', 0.05, i * 0.09));
    this.tone(130.8, 0.7, 'sine', 0.04, 0.1);
  },
  jackpot() {
    [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => this.tone(freq, 0.5, 'triangle', 0.055, i * 0.11));
    this.tone(65.4, 1.4, 'sine', 0.05);
  },
  lose() { this.tone(220, 0.28, 'sine', 0.03, 0, 110); },
  error() { this.tone(150, 0.14, 'square', 0.022, 0, 110); },
  push() { this.tone(330, 0.16, 'triangle', 0.03); this.tone(330, 0.16, 'triangle', 0.03, 0.16); },
  levelUp() { [523.25, 659.25, 880].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.05, i * 0.1)); },
  achievement() { [659.25, 880, 1174.66].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.045, i * 0.08)); },
  purchase() { [440, 554.37, 659.25, 880].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.04, i * 0.06)); },
  wheelTick() { this.tone(1150, 0.03, 'square', 0.008, 0, 800); },
  launch() { this.tone(120, 0.5, 'sawtooth', 0.025, 0, 460); },
  cashout() { [523.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.05, i * 0.07)); },
  bust() { this.tone(140, 0.5, 'sawtooth', 0.04, 0, 50); this.tone(90, 0.55, 'square', 0.02, 0.03, 40); },
  flap() { this.tone(520, 0.07, 'triangle', 0.02, 0, 760); },
  point() { this.tone(880, 0.08, 'triangle', 0.025); },
  gameOver() { [330, 262, 196].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.035, i * 0.12)); },
  startMusic() {
    if (this.musicTimer || !this.on || !state.settings.music) return;
    this.init();
    const scale = [196, 220, 261.63, 293.66, 329.63, 392, 440];
    const tick = () => {
      if (!state.settings.music) { this.stopMusic(); return; }
      const note = pick(scale);
      this.tone(note, 2.6, 'sine', 0.012);
      this.tone(note * 2, 1.8, 'sine', 0.005, 0.5);
      if (Math.random() > 0.55) this.tone(note * 0.5, 3.2, 'sine', 0.008, 1.1);
    };
    tick();
    this.musicTimer = setInterval(tick, 1900);
  },
  stopMusic() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    this.musicTimer = null;
  }
};

const TRAIL_COLORS = {
  trail: ['#f4c95d', '#ffe9a8', '#c99733'],
  'trail-prism': ['#ff5d8f', '#4fd6ff', '#a47bff', '#41d195', '#f4c95d'],
  'trail-supernova': ['#ffffff', '#ff5d8f', '#4fd6ff', '#f4c95d', '#a47bff']
};

/* ---------------- Particles ---------------- */
const FX = {
  canvas: null,
  ctx: null,
  dpr: 1,
  particles: [],
  running: false,
  reduced: false,
  trailAt: 0,
  init() {
    this.canvas = $('#fxCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  },
  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(window.innerWidth * this.dpr);
    this.canvas.height = Math.floor(window.innerHeight * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  },
  add(particle) {
    if (this.reduced) return;
    if (this.particles.length > 800) this.particles.shift();
    this.particles.push(particle);
    if (!this.running) this.start();
  },
  burst(x, y, opts = {}) {
    const {
      count = 26,
      colors = ['#f4c95d', '#ff5d8f', '#4fd6ff', '#41d195', '#a47bff'],
      power = 7,
      gravity = 0.16,
      size = 4,
      shape = 'circle',
      spread = Math.PI * 2,
      angle = 0,
      life = 70
    } = opts;
    for (let i = 0; i < count; i++) {
      const a = angle + rand(-spread / 2, spread / 2);
      const speed = rand(power * 0.35, power);
      this.add({
        x, y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        g: gravity,
        life: life * rand(0.7, 1.2),
        maxLife: life,
        size: size * rand(0.6, 1.3),
        color: pick(colors),
        shape,
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.25, 0.25),
        drag: 0.985
      });
    }
  },
  confetti(count = 90) {
    const colors = ['#f4c95d', '#ff5d8f', '#4fd6ff', '#41d195', '#a47bff', '#ff9d5c'];
    for (let i = 0; i < count; i++) {
      this.add({
        x: rand(0, window.innerWidth),
        y: rand(-120, -10),
        vx: rand(-1.4, 1.4),
        vy: rand(1.4, 3.6),
        g: 0.045,
        life: rand(120, 210),
        maxLife: 200,
        size: rand(3, 7),
        color: pick(colors),
        shape: 'rect',
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.18, 0.18),
        drag: 0.995
      });
    }
  },
  fireworks(x, y) {
    const colors = ['#f4c95d', '#ff5d8f', '#4fd6ff', '#a47bff', '#41d195'];
    this.burst(x, y, { count: 42, colors, power: 8, gravity: 0.12, size: 3.4, life: 90 });
    setTimeout(() => this.burst(x + rand(-90, 90), y + rand(-70, 40), { count: 30, colors, power: 6.5, gravity: 0.12, size: 3, life: 80 }), 240);
    setTimeout(() => this.burst(x + rand(-120, 120), y + rand(-40, 80), { count: 26, colors, power: 5.5, gravity: 0.12, size: 3, life: 70 }), 480);
  },
  coinRain(count = 60) {
    for (let i = 0; i < count; i++) {
      this.add({
        x: rand(0, window.innerWidth),
        y: rand(-220, -10),
        vx: rand(-1.2, 1.2),
        vy: rand(1.6, 4.2),
        g: 0.06,
        life: rand(110, 180),
        maxLife: 180,
        size: rand(3, 7),
        color: pick(['#f4c95d', '#ffe9a8', '#c99733']),
        shape: 'circle',
        rot: 0, vr: 0, drag: 0.998
      });
    }
  },
  trail(x, y) {
    const colors = TRAIL_COLORS[state.equipped.trail] || TRAIL_COLORS.trail;
    this.add({
      x, y,
      vx: rand(-0.4, 0.4),
      vy: rand(-0.2, 0.7),
      g: 0.01,
      life: rand(16, 30),
      maxLife: 30,
      size: rand(1.4, 3.2),
      color: pick(colors),
      shape: 'circle',
      rot: 0, vr: 0, drag: 0.98
    });
  },
  start() {
    if (this.running) return;
    this.running = true;
    requestAnimationFrame(t => this.loop(t));
  },
  loop() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life--;
      if (p.life <= 0) { this.particles.splice(i, 1); continue; }
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.55);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.2, p.size * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (this.particles.length) requestAnimationFrame(() => this.loop());
    else this.running = false;
  }
};

/* ---------------- State ---------------- */
const SAVE_KEY = 'midnight-vault-save-v1';

const DEFAULT_STATE = {
  version: 1,
  chips: 10000,
  xp: 0,
  level: 1,
  owned: [],
  equipped: { trail: null, aura: null, theme: 'midnight', cardback: null, companion: null, title: null },
  freeSpins: { neon: 0, dragon: 0, cosmic: 0, vault: 0 },
  freeSpinBet: { neon: 0, dragon: 0, cosmic: 0, vault: 0 },
  jackpot: 5000,
  stats: {
    wagered: 0, totalWon: 0, biggestWin: 0,
    spins: 0, blackjackHands: 0, blackjackWins: 0, blackjacks: 0,
    rouletteSpins: 0, rouletteStraight: 0, pokerHands: 0,
    crashes: 0, bestCrash: 0, birdHigh: 0, jackpots: 0,
    coinFlips: 0, wheelSpins: 0, wheelBest: 0, plinkoDrops: 0, plinkoBest: 0,
    baccaratHands: 0, baccaratWins: 0, baccaratBankerWins: 0,
    minesRounds: 0, minesBest: 0,
    diceRolls: 0, diceTriples: 0,
    safeRounds: 0, safeBest: 0,
    ladderRounds: 0, ladderBest: 0,
    breakerHigh: 0, snakeHigh: 0,
    hiloRounds: 0, hiloBest: 0,
    comboRounds: 0, comboBest: 0, comboFastest: 0,
    crapsRolls: 0, crapsWins: 0, crapsPointWins: 0,
    kenoGames: 0, kenoBest: 0,
    secretDeals: 0
  },
  achievements: [],
  dailyLast: 0,
  birdDaily: { date: '', earned: 0 },
  classicDaily: { date: '', earned: 0 },
  lastDealAt: 0,
  dealPity: 0,
  settings: { sound: true, music: false },
  createdAt: Date.now()
};

function cloneDefaults() {
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function deepMerge(base, extra) {
  for (const key of Object.keys(extra)) {
    const value = extra[key];
    if (value && typeof value === 'object' && !Array.isArray(value) && base[key] && typeof base[key] === 'object' && !Array.isArray(base[key])) {
      deepMerge(base[key], value);
    } else {
      base[key] = value;
    }
  }
  return base;
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return cloneDefaults();
    return deepMerge(cloneDefaults(), JSON.parse(raw));
  } catch (err) {
    return cloneDefaults();
  }
}

let state = loadState();
let saveQueued = false;

function saveState() {
  if (saveQueued) return;
  saveQueued = true;
  queueMicrotask(() => {
    saveQueued = false;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (err) { /* storage can be full or blocked */ }
  });
}

const owns = id => state.owned.includes(id);

/* ---------------- Chrome ---------------- */
let shownBalance = state.chips;
let balanceRaf = null;

function animateBalance() {
  const target = state.chips;
  if (target === shownBalance) {
    $('#balanceValue').textContent = fmt(target);
    return;
  }
  const from = shownBalance;
  if (balanceRaf) cancelAnimationFrame(balanceRaf);
  const start = performance.now();
  const duration = 420;
  const step = now => {
    const progress = clamp((now - start) / duration, 0, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    shownBalance = Math.round(from + (target - from) * eased);
    $('#balanceValue').textContent = fmt(shownBalance);
    if (progress < 1) balanceRaf = requestAnimationFrame(step);
    else { shownBalance = target; $('#balanceValue').textContent = fmt(target); }
  };
  balanceRaf = requestAnimationFrame(step);
  const pill = $('#balancePill');
  pill.classList.remove('bump');
  void pill.offsetWidth;
  pill.classList.add('bump');
}

function updateChipsUI() {
  animateBalance();
  $('#qsBalance').textContent = fmt(state.chips);
  $('#shopBalance').textContent = fmt(state.chips);
}

function xpForLevel(level) {
  return 350 + level * 200;
}

function addXp(amount) {
  if (amount <= 0) return;
  const previousRank = currentRank();
  state.xp += amount;
  let leveled = false;
  while (state.xp >= xpForLevel(state.level)) {
    state.xp -= xpForLevel(state.level);
    state.level++;
    leveled = true;
    const bonus = state.level * 100;
    state.chips += bonus;
    toast(`Vault level ${state.level} reached · +${fmt(bonus)} chips`, 'gold', '✦');
    Sound.levelUp();
    if (owns('confetti')) FX.confetti(50);
  }
  const nextRank = currentRank();
  if (nextRank !== previousRank) {
    const bonus = RANKS.indexOf(nextRank) * state.level * 50;
    const spins = 5;
    const hadFreeSpins = (state.freeSpins.dragon || 0) > 0;
    state.chips += bonus;
    state.freeSpins.dragon = (state.freeSpins.dragon || 0) + spins;
    if (!hadFreeSpins) state.freeSpinBet.dragon = 100;
    showRankUp(nextRank, bonus, spins);
    Slots.updateFreeSpins();
    Slots.updateSpinCost();
    renderRankTrack();
  }
  if (leveled) {
    updateChipsUI();
    checkAchievements();
  }
  updateLevelUI();
  saveState();
}

function showRankUp(rank, bonus, spins) {
  $$('.rank-flash').forEach(el => el.remove());
  const flash = document.createElement('div');
  flash.className = 'rank-flash';
  flash.style.setProperty('--rank-color', rank.color);
  flash.innerHTML = `
    <div class="rank-flash-inner">
      <span class="rf-kicker">Rank up</span>
      <span class="rf-rank">${rank.name}</span>
      <span class="rf-blurb">${rank.blurb}</span>
      <span class="rf-reward">+${fmt(bonus)} chips · ${spins} Dragon free spins in Slots</span>
    </div>`;
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 3000);
  FX.burst(window.innerWidth / 2, window.innerHeight / 2, {
    count: 70, colors: [rank.color, '#f4c95d', '#ffffff'], power: 10, size: 4, life: 100
  });
  if (owns('confetti')) FX.confetti(90);
  if (owns('fireworks')) FX.fireworks(window.innerWidth * 0.5, window.innerHeight * 0.38);
  Sound.bigWin();
}

function updateLevelUI() {
  $('#levelValue').textContent = state.level;
  $('#qsLevel').textContent = state.level;
  $('#xpFill').style.width = clamp((state.xp / xpForLevel(state.level)) * 100, 0, 100) + '%';
  const chip = $('#statsLevelChip');
  if (chip) chip.textContent = `Level ${state.level} · ${fmt(state.xp)} / ${fmt(xpForLevel(state.level))} XP`;
  updateRankUI();
}

function dailyAvailable() {
  return Date.now() - (state.dailyLast || 0) >= 86400000;
}

function countdownText() {
  const remaining = Math.max(0, 86400000 - (Date.now() - (state.dailyLast || 0)));
  const totalMinutes = Math.ceil(remaining / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function updateDailyUI() {
  const available = dailyAvailable();
  $('#dailyPing').classList.toggle('hidden', !available);
  const cd = $('#dailyCountdown');
  if (cd) cd.textContent = available ? 'Ready now' : `Next spin in ${countdownText()}`;
}

function updateChrome() {
  updateChipsUI();
  updateLevelUI();
  updateDailyUI();
  $('#qsBiggest').textContent = fmt(state.stats.biggestWin);
  $('#qsItems').textContent = state.owned.length;
  $('#lobbyJackpot').textContent = fmt(state.jackpot);
  $('#slotsJackpot').textContent = fmt(state.jackpot);
  const arcadeBalance = $('#arcadeBalance');
  if (arcadeBalance) arcadeBalance.textContent = fmt(state.chips);
  updateClassicLabels();
  saveState();
}

function currentRank() {
  let rank = RANKS[0];
  for (const entry of RANKS) if (state.level >= entry.min) rank = entry;
  return rank;
}

function rankIndex() {
  return RANKS.indexOf(currentRank());
}

function currentTitle() {
  const item = SHOP_ITEMS.find(entry => entry.id === state.equipped.title);
  return item ? item.value : currentRank().name;
}

function updateRankUI() {
  const rank = currentRank();
  const pill = $('#rankPill');
  if (pill) {
    pill.style.setProperty('--rank-color', rank.color);
    pill.classList.toggle('title-equipped', !!state.equipped.title);
  }
  const title = $('#rankTitle');
  if (title) title.textContent = currentTitle();
}

function applyEquipped() {
  const eq = state.equipped;
  document.body.dataset.theme = eq.theme || 'midnight';
  document.body.dataset.cardback = eq.cardback || '';
  document.body.classList.toggle('vip', owns('vip-card'));
  document.body.classList.toggle('crown-owner', owns('vault-crown'));
  const aura = $('#cursorAura');
  if (aura) {
    aura.dataset.aura = eq.aura || '';
    if (!eq.aura) aura.classList.remove('active');
  }
  const companionItem = eq.companion
    ? SHOP_ITEMS.find(item => item.id === eq.companion)
    : (owns('lucky-cat') ? SHOP_ITEMS.find(item => item.id === 'lucky-cat') : null);
  const companion = $('#companion');
  if (companion) {
    companion.textContent = companionItem ? companionItem.icon : '';
    companion.classList.toggle('hidden', !companionItem);
  }
  updateRankUI();
}

/* ---------------- Toasts ---------------- */
function toast(message, type = 'info', icon = '•') {
  const wrap = $('#toasts');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span class="toast-icon">${icon}</span><div>${message}</div>`;
  wrap.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => {
    el.classList.remove('in');
    setTimeout(() => el.remove(), 320);
  }, 3800);
}

/* ---------------- Modals ---------------- */
function openModal(html, { className = '', onMount = null } = {}) {
  const root = $('#modalRoot');
  root.innerHTML = `<div class="modal-backdrop"><div class="modal ${className}" role="dialog" aria-modal="true">${html}</div></div>`;
  document.body.classList.add('modal-open');
  const backdrop = root.firstElementChild;
  backdrop.addEventListener('click', event => { if (event.target === backdrop) closeModal(); });
  $$('.modal-close, [data-close]', root).forEach(btn => btn.addEventListener('click', closeModal));
  if (onMount) onMount($('.modal', root));
  return $('.modal', root);
}

function closeModal() {
  $('#modalRoot').innerHTML = '';
  document.body.classList.remove('modal-open');
}

/* ---------------- Achievements ---------------- */
function checkAchievements() {
  let earned = false;
  for (const ach of ACHIEVEMENTS) {
    if (state.achievements.includes(ach.id)) continue;
    let done = false;
    try { done = ach.check(state); } catch (err) { done = false; }
    if (!done) continue;
    state.achievements.push(ach.id);
    state.chips += ach.reward;
    earned = true;
    toast(`Achievement · ${ach.name} · +${fmt(ach.reward)} chips`, 'gold', ach.icon);
    Sound.achievement();
    if (owns('confetti')) FX.confetti(35);
  }
  if (earned) {
    updateChipsUI();
    renderAchievements();
    saveState();
  }
}

/* ---------------- Navigation ---------------- */
const VIEWS = ['lobby', 'slots', 'blackjack', 'baccarat', 'roulette', 'dice', 'craps', 'poker', 'mines', 'safe', 'ladder', 'hilo', 'combo', 'keno', 'crash', 'arcade', 'collection', 'shop', 'achievements', 'stats'];

function go(name, updateHash = true) {
  if (!VIEWS.includes(name)) name = 'lobby';
  $$('.view').forEach(view => view.classList.toggle('active', view.id === `view-${name}`));
  $$('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.go === name));
  if (updateHash) history.replaceState(null, '', `#${name}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (name !== 'arcade') {
    Arcade.stop();
    Breaker.stop();
    SnakeGame.stop();
  }
  if (name === 'crash') setTimeout(() => Crash.resize(), 40);
  if (name === 'arcade') {
    Arcade.updateHubLocks();
    if (Arcade.selected === 'plinko') setTimeout(() => Plinko.resize(), 40);
  }
  if (name === 'collection') Collection.start();
  else Collection.stop();
  if (name === 'shop') Shop.render();
  if (name === 'achievements') renderAchievements();
  if (name === 'stats') renderStats();
  if (name === 'slots') Slots.refreshTabs();
}

/* ---------------- Bet control ---------------- */
function mountBetControl(mount, { min = 10, max = 1000, step = 10, value = min, onChange = () => {} } = {}) {
  let val = clamp(Math.round(value / step) * step, min, max);
  mount.innerHTML = `
    <button class="bet-step" data-step="-1" aria-label="Decrease bet">−</button>
    <div class="bet-value"><small>BET</small><b>${fmt(val)}</b></div>
    <button class="bet-step" data-step="1" aria-label="Increase bet">+</button>
    <button class="bet-max" data-max aria-label="Max bet">MAX</button>`;
  const label = $('.bet-value b', mount);
  const set = (next, silent = false) => {
    next = clamp(Math.round(next / step) * step, min, max);
    if (next === val && !silent) return;
    val = next;
    label.textContent = fmt(val);
    onChange(val);
  };
  $('[data-step="-1"]', mount).addEventListener('click', () => { set(val - step); Sound.chip(); });
  $('[data-step="1"]', mount).addEventListener('click', () => { set(val + step); Sound.chip(); });
  $('[data-max]', mount).addEventListener('click', () => { set(Math.min(max, Math.max(min, state.chips))); Sound.chip(); });
  onChange(val);
  return {
    get value() { return val; },
    set(next) { set(next, true); },
    setMax() { set(Math.min(max, Math.max(min, state.chips))); }
  };
}

function setBetControlDisabled(mount, disabled) {
  if (!mount) return;
  $$('button', mount).forEach(btn => { btn.disabled = disabled; });
  mount.classList.toggle('disabled', disabled);
}

/* ---------------- Wagering ---------------- */
function wager(amount) {
  amount = Math.round(amount);
  if (!Number.isFinite(amount) || amount <= 0) return false;
  if (state.chips < amount) {
    if (state.chips < 10) {
      state.chips += 100;
      toast('The vault spots you 100 chips. Play it back wisely.', 'gold', '◆');
      updateChipsUI();
      saveState();
    }
    if (state.chips < amount) {
      toast('Not enough chips for that bet.', 'bad', '!');
      Sound.error();
      return false;
    }
  }
  state.chips -= amount;
  state.stats.wagered += amount;
  addXp(Math.max(1, Math.round(amount / 10)));
  SecretDeal.maybeSpawn();
  updateChipsUI();
  saveState();
  return true;
}

function awardChips(amount) {
  amount = Math.round(amount);
  if (!(amount > 0)) return;
  state.chips += amount;
  state.stats.totalWon += amount;
  if (amount > state.stats.biggestWin) state.stats.biggestWin = amount;
  updateChipsUI();
  const companion = $('#companion');
  if (companion && !companion.classList.contains('hidden')) {
    companion.classList.remove('happy');
    void companion.offsetWidth;
    companion.classList.add('happy');
  }
  saveState();
}

const CLASSIC_DAILY_CAP = 300;

function classicEarned() {
  return state.classicDaily && state.classicDaily.date === todayKey() ? state.classicDaily.earned : 0;
}

function awardClassic(amount) {
  const day = todayKey();
  if (!state.classicDaily || state.classicDaily.date !== day) state.classicDaily = { date: day, earned: 0 };
  const earned = Math.min(Math.max(0, amount), Math.max(0, CLASSIC_DAILY_CAP - state.classicDaily.earned));
  if (earned > 0) {
    state.classicDaily.earned += earned;
    state.chips += earned;
    state.stats.totalWon += earned;
    updateChipsUI();
    saveState();
  }
  updateClassicLabels();
  return earned;
}

function updateClassicLabels() {
  const earned = classicEarned();
  ['#breakerEarned', '#snakeEarned'].forEach(selector => {
    const el = $(selector);
    if (el) el.textContent = `${fmt(earned)} / ${CLASSIC_DAILY_CAP}`;
  });
  const breakerHigh = $('#breakerHigh');
  if (breakerHigh) breakerHigh.textContent = fmt(state.stats.breakerHigh);
  const snakeHigh = $('#snakeHigh');
  if (snakeHigh) snakeHigh.textContent = fmt(state.stats.snakeHigh);
}

/* ---------------- Big win ---------------- */
function showWinSplash(amount, { jackpot = false, bet = 0, label = '' } = {}) {
  $$('.win-splash').forEach(el => el.remove());
  const ratio = bet > 0 ? amount / bet : 0;
  let tier = 'WIN';
  if (jackpot) tier = 'JACKPOT';
  else if (ratio >= 100) tier = 'LEGENDARY WIN';
  else if (ratio >= 30) tier = 'MEGA WIN';
  else if (ratio >= 10) tier = 'BIG WIN';
  else if (ratio >= 3) tier = 'NICE WIN';

  const el = document.createElement('div');
  el.className = 'win-splash' + (jackpot ? ' jackpot' : '') + (tier === 'LEGENDARY WIN' || tier === 'MEGA WIN' ? ' mega' : '');
  el.innerHTML = `
    <div class="ws-flash"></div>
    <div class="ws-rays"></div>
    <div class="ws-content" role="status" aria-live="polite">
      <span class="ws-kicker">${label || 'Midnight Vault'}</span>
      <span class="ws-tier">${tier}</span>
      <span class="ws-amount">+${fmt(amount)}</span>
      <span class="ws-sub">${bet > 0 ? (amount / bet).toFixed(2) + '× your bet' : 'paid out'}</span>
      <button class="btn btn-primary ws-collect">Collect</button>
    </div>`;
  document.body.appendChild(el);
  el.querySelector('.ws-collect').addEventListener('click', () => el.remove());

  document.body.classList.remove('screen-shake');
  void document.body.offsetWidth;
  document.body.classList.add('screen-shake');
  setTimeout(() => document.body.classList.remove('screen-shake'), 700);

  FX.coinRain(jackpot ? 110 : 70);
  if (owns('confetti') || jackpot) FX.confetti(jackpot ? 160 : 90);
  if (owns('fireworks') || jackpot) {
    FX.fireworks(window.innerWidth * 0.28, window.innerHeight * 0.36);
    FX.fireworks(window.innerWidth * 0.72, window.innerHeight * 0.3);
  }
  if (jackpot) Sound.jackpot();
  else Sound.bigWin();

  setTimeout(() => el.classList.add('out'), 4300);
  setTimeout(() => el.remove(), 4900);
}

function showBigWin(amount, { jackpot = false, bet = 0, label = '' } = {}) {
  showWinSplash(amount, { jackpot, bet, label });
}

/* ============================================================
   SLOTS
   ============================================================ */
const Slots = {
  machineId: 'neon',
  bets: {},
  spinning: false,
  recent: [],
  betControl: null,
  lastGrid: null,

  init() {
    SLOT_MACHINES.forEach(m => { this.bets[m.id] = m.minBet; });
    $('#slotSpinBtn').addEventListener('click', () => this.spin());
    $('#slotPaytableToggle').addEventListener('click', () => {
      $('#slotPaytablePanel').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    $('#machineTabs').addEventListener('click', event => {
      const tab = event.target.closest('[data-machine]');
      if (!tab) return;
      this.select(tab.dataset.machine);
    });
    $('#freeSpinBank').addEventListener('click', event => {
      const pill = event.target.closest('[data-free-machine]');
      if (!pill) return;
      this.select(pill.dataset.freeMachine);
      $('#slotSpinBtn').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    this.select('neon', true);
  },

  machine() { return SLOT_MACHINES.find(m => m.id === this.machineId); },
  unlocked(m) { return !m.lockedBy || owns(m.lockedBy); },

  refreshTabs() { this.renderTabs(); },

  renderTabs() {
    $('#machineTabs').innerHTML = SLOT_MACHINES.map(m => {
      const locked = !this.unlocked(m);
      const free = state.freeSpins[m.id] || 0;
      return `<button class="machine-tab ${m.id === this.machineId ? 'active' : ''} ${locked ? 'locked' : ''}" data-machine="${m.id}">
        <span class="mt-emoji">${m.emoji}</span>${m.name}
        ${free ? `<span class="mt-free">✦ ${free}</span>` : ''}
        ${locked ? '<svg class="icon lock-mini"><use href="#i-lock"/></svg>' : ''}
      </button>`;
    }).join('');
  },

  select(id, silent = false) {
    const machine = SLOT_MACHINES.find(m => m.id === id);
    if (!machine) return;
    if (!this.unlocked(machine) && !silent) {
      toast('That cabinet is locked. The Vault machine is in the boutique.', 'gold', '🔒');
      Sound.error();
      return;
    }
    if (this.spinning) return;
    this.machineId = id;
    this.renderTabs();
    this.renderMachine();
    if (!silent) Sound.click();
  },

  renderMachine() {
    const m = this.machine();
    $('#slotName').textContent = m.name;
    $('#slotKicker').textContent = m.kicker;
    $('#slotLineInfo').textContent = `${m.paylines.length} paylines · min ${fmt(m.minBet)}`;
    $('#slotPaytableMachine').textContent = m.name;
    $('#slotCabinet').style.borderColor = m.accent + '55';
    const maxWinBadge = $('#slotMaxWin');
    if (maxWinBadge) {
      maxWinBadge.classList.toggle('hidden', !m.maxWinMultiplier);
      if (m.maxWinMultiplier) maxWinBadge.textContent = `MAX WIN ${fmt(m.maxWinMultiplier)}×`;
    }
    this.betControl = mountBetControl($('#slotBetControl'), {
      min: m.minBet, max: m.maxBet, step: m.step, value: clamp(this.bets[m.id], m.minBet, m.maxBet),
      onChange: value => { this.bets[m.id] = value; this.updateSpinCost(); }
    });
    this.lastGrid = spinSlotGrid(m);
    this.renderReels(this.lastGrid);
    this.renderPaytable();
    this.updateFreeSpins();
    this.updateSpinCost();
    $('#slotWinBanner').classList.remove('show');
  },

  renderReels(grid) {
    $('#reels').innerHTML = grid.map(column =>
      `<div class="reel">${column.map(symbol => `<div class="cell">${symbol.emoji}</div>`).join('')}</div>`
    ).join('') + '<svg class="payline-overlay" aria-hidden="true"></svg>';
  },

  renderPaytable() {
    const m = this.machine();
    const rows = [...m.symbols]
      .filter(s => !s.wild)
      .sort((a, b) => b.pay - a.pay)
      .map(s => `<div class="pay-row"><span class="pr-sym">${s.emoji}</span><span class="pr-name">${s.name}</span><span class="pr-pay">${s.pay}×</span></div>`);
    rows.push(`<div class="pay-row"><span class="pr-sym">${m.scatter.emoji}</span><span class="pr-name">${m.scatter.name} ×3 anywhere</span><span class="pr-pay">${m.scatter.pay}×</span></div>`);
    rows.push(`<div class="pay-row"><span class="pr-sym">👑</span><span class="pr-name">3 crowns on a line</span><span class="pr-pay">JACKPOT</span></div>`);
    if (m.floorWin) rows.push(`<div class="pay-row"><span class="pr-sym">✦</span><span class="pr-name">Minimum win</span><span class="pr-pay">${m.floorWin}×</span></div>`);
    if (m.maxWinMultiplier) rows.push(`<div class="pay-row"><span class="pr-sym">🏆</span><span class="pr-name">Max win cap</span><span class="pr-pay">${fmt(m.maxWinMultiplier)}×</span></div>`);
    $('#slotPaytable').innerHTML = rows.join('');
  },

  updateFreeSpins() {
    const count = state.freeSpins[this.machineId] || 0;
    const bet = state.freeSpinBet?.[this.machineId] || this.machine().minBet;
    $('#freeSpinBadge').classList.toggle('hidden', count <= 0);
    $('#freeSpinCount').textContent = count;
    $('#freeSpinBet').textContent = count > 0 ? `@ ${fmt(bet)}` : '';
    this.renderTabs();
    this.renderFreeSpinBank();
  },

  renderFreeSpinBank() {
    const bank = $('#freeSpinBank');
    if (!bank) return;
    const entries = SLOT_MACHINES.filter(m => (state.freeSpins[m.id] || 0) > 0);
    bank.classList.toggle('hidden', !entries.length);
    bank.innerHTML = entries.map(m => `<button class="free-spin-pill" data-free-machine="${m.id}">
      <span class="fsp-emoji">${m.emoji}</span>${m.name} <b>${state.freeSpins[m.id]}</b> free <small>@ ${fmt(state.freeSpinBet[m.id] || m.minBet)}</small>
    </button>`).join('');
  },

  updateSpinCost() {
    const free = (state.freeSpins[this.machineId] || 0) > 0;
    const lockedBet = state.freeSpinBet?.[this.machineId] || this.machine().minBet;
    $('#slotSpinCost').textContent = free ? `FREE @ ${fmt(lockedBet)}` : fmt(this.bets[this.machineId]);
    $('#slotSpinBtn span').textContent = free ? 'Free spin' : 'Spin';
  },

  clearHighlights() {
    $$('#reels .cell.win').forEach(cell => cell.classList.remove('win'));
    const overlay = $('#reels .payline-overlay');
    if (overlay) overlay.innerHTML = '';
  },

  highlight(result) {
    const cells = new Set();
    result.lines.forEach(line => line.rows.forEach((row, reel) => cells.add(`${reel}:${row}`)));
    cells.forEach(key => {
      const [reel, row] = key.split(':').map(Number);
      const el = $$('#reels .reel')[reel]?.children[row];
      if (el) el.classList.add('win');
    });
    if (result.lines.length) this.drawPaylines(result);
  },

  drawPaylines(result) {
    const svg = $('#reels .payline-overlay');
    if (!svg) return;
    const base = $('#reels').getBoundingClientRect();
    if (base.width < 10 || base.height < 10) return;
    const reelEls = $$('#reels .reel');
    const colors = ['#f4c95d', '#ff5d8f', '#4fd6ff', '#41d195', '#a47bff'];
    const ns = 'http://www.w3.org/2000/svg';
    [...result.lines].sort((a, b) => b.pay - a.pay).slice(0, 5).forEach((line, index) => {
      const color = colors[index % colors.length];
      const points = line.rows.map((row, reel) => {
        const cell = reelEls[reel]?.children[row];
        if (!cell) return null;
        const rect = cell.getBoundingClientRect();
        return [rect.left - base.left + rect.width / 2, rect.top - base.top + rect.height / 2];
      }).filter(Boolean);
      if (points.length < 3) return;
      const poly = document.createElementNS(ns, 'polyline');
      poly.setAttribute('points', points.map(point => point.join(',')).join(' '));
      poly.setAttribute('stroke', color);
      poly.style.color = color;
      poly.style.animationDelay = (index * 90) + 'ms';
      svg.appendChild(poly);
      points.forEach(([x, y]) => {
        const dot = document.createElementNS(ns, 'circle');
        dot.setAttribute('cx', x);
        dot.setAttribute('cy', y);
        dot.setAttribute('r', 4);
        dot.setAttribute('fill', color);
        dot.style.color = color;
        svg.appendChild(dot);
      });
    });
  },

  showWin(result, total, jackpot) {
    const banner = $('#slotWinBanner');
    banner.innerHTML = `
      <span class="swb-label">${jackpot ? 'Jackpot' : result.lines.length > 1 ? result.lines.length + ' lines' : 'Line win'}</span>
      <span class="swb-amount">+${fmt(total)}</span>
      ${result.scatterCount >= 3 ? '<span class="swb-lines">✦ scatter bonus</span>' : ''}`;
    banner.classList.add('show');
    setTimeout(() => banner.classList.remove('show'), 2800);
  },

  addRecent(amount) {
    this.recent.unshift({ machine: this.machine().name, amount });
    this.recent = this.recent.slice(0, 8);
    $('#recentWins').innerHTML = this.recent.length
      ? this.recent.map(w => `<div class="recent-win"><span class="rw-machine">${w.machine}</span><b>+${fmt(w.amount)}</b></div>`).join('')
      : '<p class="empty-note">No wins yet. The reels are warm.</p>';
  },

  async spin() {
    if (this.spinning) return;
    const m = this.machine();
    if (!this.unlocked(m)) return;
    const free = (state.freeSpins[m.id] || 0) > 0;
    const bet = free ? (state.freeSpinBet?.[m.id] || m.minBet) : this.bets[m.id];
    if (!free && !wager(bet)) return;
    if (free) {
      state.freeSpins[m.id]--;
      if (state.freeSpins[m.id] <= 0) {
        state.freeSpins[m.id] = 0;
        state.freeSpinBet[m.id] = 0;
      }
      saveState();
    }

    this.spinning = true;
    this.clearHighlights();
    $('#slotWinBanner').classList.remove('show');
    $('#slotSpinBtn').disabled = true;
    $('#slotSpinBtn').classList.add('spinning');
    setBetControlDisabled($('#slotBetControl'), true);
    this.updateFreeSpins();
    this.updateSpinCost();
    Sound.spin();

    const grid = spinSlotGrid(m);
    const reelEls = $$('#reels .reel');
    const intervals = reelEls.map(reel => setInterval(() => {
      $$('.cell', reel).forEach(cell => {
        cell.textContent = weightedPick([...m.symbols, m.scatter]).emoji;
      });
    }, 55));
    reelEls.forEach(reel => reel.classList.add('spinning'));

    for (let i = 0; i < 3; i++) {
      await sleep(i === 0 ? 650 : 220);
      clearInterval(intervals[i]);
      const cells = $$('.cell', reelEls[i]);
      grid[i].forEach((symbol, row) => { cells[row].textContent = symbol.emoji; });
      reelEls[i].classList.remove('spinning');
      Sound.tick();
    }

    this.lastGrid = grid;
    const result = evaluateSlotGrid(m, grid, bet);
    const multiplier = free && m.freeSpinMultiplier ? m.freeSpinMultiplier : 1;
    let total = Math.round(result.win * multiplier);
    if (m.floorWin && total > 0) total = Math.max(total, Math.round(bet * m.floorWin));
    const maxWin = m.maxWinMultiplier ? Math.round(bet * m.maxWinMultiplier) : Infinity;
    let jackpot = false;

    if (result.jackpotWon) {
      jackpot = true;
      const jackpotAmount = state.jackpot;
      const room = Math.max(0, maxWin - total);
      const jackpotPaid = Math.min(jackpotAmount, room);
      total += jackpotPaid;
      state.stats.jackpots++;
      state.jackpot = 5000 + Math.max(0, jackpotAmount - jackpotPaid);
      toast(`VAULT JACKPOT · ${fmt(jackpotPaid)} chips`, 'gold', '👑');
    } else {
      state.jackpot += Math.max(1, Math.round(bet * 0.02));
    }
    if (total > maxWin) total = maxWin;

    if (m.freeSpins && result.scatterCount >= 3) {
      state.freeSpins[m.id] = (state.freeSpins[m.id] || 0) + m.freeSpinAward;
      state.freeSpinBet[m.id] = Math.max(state.freeSpinBet[m.id] || 0, bet);
      toast(`${m.freeSpinAward} free spins on ${m.name}!`, 'gold', '✦');
      Sound.bigWin();
    }

    state.stats.spins++;
    this.highlight(result);
    if (total > 0) {
      awardChips(total);
      this.showWin(result, total, jackpot);
      this.addRecent(total);
      Sound.win(total);
      if (jackpot) setTimeout(() => showBigWin(total, { jackpot: true, bet, label: m.name }), 500);
      else if (total >= bet * 10) setTimeout(() => showBigWin(total, { bet, label: m.name }), 550);
      else if (owns('confetti') && total >= bet * 5) FX.confetti(40);
    } else {
      Sound.lose();
    }

    checkAchievements();
    updateChrome();
    this.updateFreeSpins();
    this.updateSpinCost();
    this.spinning = false;
    $('#slotSpinBtn').disabled = false;
    $('#slotSpinBtn').classList.remove('spinning');
    setBetControlDisabled($('#slotBetControl'), false);
  }
};

/* ============================================================
   BLACKJACK
   ============================================================ */
const SUITS = [
  { suit: '♠', color: 'black' },
  { suit: '♥', color: 'red' },
  { suit: '♦', color: 'red' },
  { suit: '♣', color: 'black' }
];
const CARD_RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

function playingCardHTML(card, { hidden = false } = {}) {
  if (hidden) return '<div class="playing-card back" role="img" aria-label="Face-down card"><span class="back-mark">◆</span></div>';
  const suitNames = { '♠': 'spades', '♥': 'hearts', '♦': 'diamonds', '♣': 'clubs' };
  return `<div class="playing-card ${card.color}" role="img" aria-label="${card.rank} of ${suitNames[card.suit] || card.suit}">
    <span class="corner top" aria-hidden="true">${card.rank}<i>${card.suit}</i></span>
    <span class="pip" aria-hidden="true">${card.suit}</span>
    <span class="corner bottom" aria-hidden="true">${card.rank}<i>${card.suit}</i></span>
  </div>`;
}

const Blackjack = {
  shoe: [],
  player: [],
  dealer: [],
  bet: 50,
  wagered: 0,
  phase: 'bet',
  busy: false,
  betControl: null,

  init() {
    this.shoe = this.newShoe();
    this.betControl = mountBetControl($('#bjBetControl'), {
      min: 10, max: 500000, step: 10, value: this.bet,
      onChange: value => { this.bet = value; $('#bjBetValue').textContent = fmt(value); }
    });
    $('#bjDealBtn').addEventListener('click', () => this.deal());
    $('#bjHitBtn').addEventListener('click', () => this.hit());
    $('#bjStandBtn').addEventListener('click', () => this.stand());
    $('#bjDoubleBtn').addEventListener('click', () => this.double());
    this.render();
  },

  newShoe() {
    const shoe = [];
    for (let deck = 0; deck < 6; deck++) {
      for (const entry of SUITS) {
        for (const rank of CARD_RANKS) shoe.push({ rank, suit: entry.suit, color: entry.color });
      }
    }
    return shuffle(shoe);
  },

  draw() {
    if (this.shoe.length < 20) {
      this.shoe = this.newShoe();
      toast('Fresh six-deck shoe.', 'info', '♠');
    }
    return this.shoe.pop();
  },

  render() {
    const hideHole = this.phase === 'player';
    $('#dealerCards').innerHTML = this.dealer.map((card, index) => playingCardHTML(card, { hidden: hideHole && index === 1 })).join('');
    $('#playerCards').innerHTML = this.player.map(card => playingCardHTML(card)).join('');
    $('#playerScore').textContent = this.player.length ? handValue(this.player).total : '–';
    if (!this.dealer.length) $('#dealerScore').textContent = '–';
    else if (hideHole) $('#dealerScore').textContent = `${cardRankValue(this.dealer[0].rank)} + ?`;
    else $('#dealerScore').textContent = handValue(this.dealer).total;
    $('#shoeLeft').textContent = this.shoe.length;
    const canAct = this.phase === 'player' && !this.busy;
    $('#bjDealBtn').disabled = this.phase === 'player' || this.busy;
    $('#bjHitBtn').disabled = !canAct;
    $('#bjStandBtn').disabled = !canAct;
    $('#bjDoubleBtn').disabled = !(canAct && this.player.length === 2 && state.chips >= this.bet);
    $('#bjBetDisplay').classList.toggle('hidden', !this.player.length && this.phase === 'bet');
    $('#bjBetValue').textContent = fmt(this.wagered || this.bet);
    setBetControlDisabled($('#bjBetControl'), this.phase !== 'bet' || this.busy);
  },

  deal() {
    if (this.phase === 'player' || this.busy) return;
    if (!wager(this.bet)) return;
    this.player = [this.draw(), this.draw()];
    this.dealer = [this.draw(), this.draw()];
    this.wagered = this.bet;
    this.phase = 'player';
    this.busy = true;
    $('#bjMessage').className = 'bj-message';
    $('#bjMessage').textContent = 'Your move.';
    $('#coachHint').classList.add('hidden');
    this.render();
    Sound.card();
    setTimeout(() => Sound.card(), 150);
    setTimeout(() => {
      this.busy = false;
      const playerTotal = handValue(this.player).total;
      const dealerTotal = handValue(this.dealer).total;
      if (playerTotal === 21 || dealerTotal === 21) this.finish(true);
      else { this.render(); this.updateCoach(); }
    }, 420);
  },

  hit() {
    if (this.phase !== 'player' || this.busy) return;
    this.player.push(this.draw());
    Sound.card();
    this.render();
    const total = handValue(this.player).total;
    if (total > 21) this.finish();
    else if (total === 21) this.stand();
    else this.updateCoach();
  },

  stand() {
    if (this.phase !== 'player' || this.busy) return;
    this.phase = 'dealer';
    this.busy = true;
    this.render();
    $('#coachHint').classList.add('hidden');
    this.dealerPlay();
  },

  async dealerPlay() {
    while (handValue(this.dealer).total < 17) {
      await sleep(320);
      this.dealer.push(this.draw());
      Sound.card();
      this.render();
    }
    await sleep(260);
    this.finish();
  },

  double() {
    if (this.phase !== 'player' || this.busy || this.player.length !== 2) return;
    if (!wager(this.bet)) return;
    this.wagered += this.bet;
    this.player.push(this.draw());
    Sound.card();
    this.render();
    this.phase = 'dealer';
    this.busy = true;
    this.dealerPlay();
  },

  finish(natural = false) {
    this.phase = 'done';
    this.busy = true;
    const playerTotal = handValue(this.player).total;
    const dealerTotal = handValue(this.dealer).total;
    let payout = 0;
    let message = '';
    let cls = '';

    if (playerTotal > 21) {
      message = 'Bust. The house takes it.';
      cls = 'lose';
    } else if (natural && playerTotal === 21 && this.player.length === 2 && dealerTotal !== 21) {
      payout = Math.round(this.wagered * 2.5);
      message = 'Blackjack. Paid 3:2.';
      cls = 'win';
      state.stats.blackjacks++;
    } else if (dealerTotal > 21 || playerTotal > dealerTotal) {
      payout = this.wagered * 2;
      message = `You win ${fmt(this.wagered)}.`;
      cls = 'win';
      state.stats.blackjackWins++;
    } else if (playerTotal === dealerTotal) {
      payout = this.wagered;
      message = 'Push. Your bet comes back.';
    } else {
      message = 'Dealer takes it.';
      cls = 'lose';
    }

    state.stats.blackjackHands++;
    if (payout) awardChips(payout);
    $('#bjMessage').textContent = message;
    $('#bjMessage').className = `bj-message ${cls}`;
    this.render();
    if (cls === 'win') {
      Sound.win(payout);
      if (owns('confetti')) FX.confetti(45);
    } else if (cls === 'lose') Sound.lose();
    else Sound.push();
    checkAchievements();
    updateChrome();
    setTimeout(() => this.reset(), 1700);
  },

  reset() {
    this.player = [];
    this.dealer = [];
    this.phase = 'bet';
    this.busy = false;
    this.wagered = 0;
    $('#coachHint').classList.add('hidden');
    $('#bjMessage').className = 'bj-message';
    $('#bjMessage').textContent = 'Place your bet and deal.';
    $('#bjBetDisplay').classList.add('hidden');
    this.render();
  },

  updateCoach() {
    const el = $('#coachHint');
    if (!owns('coach') || this.phase !== 'player' || this.busy) {
      el.classList.add('hidden');
      return;
    }
    el.classList.remove('hidden');
    el.textContent = this.advice();
  },

  advice() {
    const player = handValue(this.player);
    const dealer = this.dealer[0] ? cardRankValue(this.dealer[0].rank) : 10;
    const total = player.total;
    const canDouble = this.player.length === 2 && state.chips >= this.bet;
    if (player.soft) {
      if (total >= 19) return 'Stand';
      if (total === 18) return dealer >= 9 ? 'Hit' : 'Stand';
      if (total === 17) return dealer >= 3 && dealer <= 6 ? (canDouble ? 'Double' : 'Hit') : 'Hit';
      if (total >= 15) return dealer >= 4 && dealer <= 6 ? (canDouble ? 'Double' : 'Hit') : 'Hit';
      return dealer >= 5 && dealer <= 6 ? (canDouble ? 'Double' : 'Hit') : 'Hit';
    }
    if (total >= 17) return 'Stand';
    if (total >= 13) return dealer <= 6 ? 'Stand' : 'Hit';
    if (total === 12) return dealer >= 4 && dealer <= 6 ? 'Stand' : 'Hit';
    if (total === 11) return canDouble ? 'Double' : 'Hit';
    if (total === 10) return canDouble && dealer <= 9 ? 'Double' : 'Hit';
    if (total === 9) return canDouble && dealer >= 3 && dealer <= 6 ? 'Double' : 'Hit';
    return 'Hit';
  }
};

/* ============================================================
   ROULETTE
   ============================================================ */
const Roulette = {
  bets: {},
  undoStack: [],
  chip: 25,
  spinning: false,
  rotation: 0,
  ballAngle: 0,
  history: [],
  lastTotal: 0,

  init() {
    this.buildWheel();
    this.buildTable();
    this.renderChips();
    $('#chipRow').addEventListener('click', event => {
      const btn = event.target.closest('[data-chip]');
      if (!btn) return;
      this.chip = Number(btn.dataset.chip);
      this.renderChips();
      Sound.chip();
    });
    $('#rouletteTable').addEventListener('click', event => {
      const cell = event.target.closest('[data-bet]');
      if (!cell || this.spinning) return;
      this.place(cell.dataset.bet);
    });
    $('#rouletteUndo').addEventListener('click', () => this.undo());
    $('#rouletteClear').addEventListener('click', () => this.clear());
    $('#rouletteSpinBtn').addEventListener('click', () => this.spin());
  },

  buildWheel() {
    const wheel = $('#rouletteWheel');
    const segment = 360 / ROULETTE_ORDER.length;
    const stops = ROULETTE_ORDER.map((number, index) => {
      const color = number === 0 ? '#196b4d' : RED_NUMBERS.has(number) ? '#a8252e' : '#161b26';
      return `${color} ${index * segment}deg ${(index + 1) * segment}deg`;
    });
    wheel.style.background = `conic-gradient(${stops.join(',')})`;
    wheel.innerHTML = ROULETTE_ORDER.map((number, index) => {
      const angle = (index + 0.5) * segment;
      const rad = (angle - 90) * Math.PI / 180;
      const x = 50 + 43 * Math.cos(rad);
      const y = 50 + 43 * Math.sin(rad);
      return `<span class="wheel-number" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;transform:translate(-50%,-50%) rotate(${angle}deg)">${number}</span>`;
    }).join('');
  },

  buildTable() {
    let numbers = '';
    for (let row = 0; row < 12; row++) {
      for (let col = 0; col < 3; col++) {
        const number = row * 3 + col + 1;
        numbers += `<div class="bet-cell number ${RED_NUMBERS.has(number) ? 'red' : 'black'}" data-bet="s:${number}">${number}</div>`;
      }
    }
    $('#rouletteTable').innerHTML = `
      <div class="roulette-numbers">
        <div class="bet-cell zero" data-bet="s:0">0</div>
        <div class="number-grid">${numbers}</div>
      </div>
      <div class="outside-grid">
        <div class="bet-cell outside span2" data-bet="dozen1">1st 12</div>
        <div class="bet-cell outside span2" data-bet="dozen2">2nd 12</div>
        <div class="bet-cell outside span2" data-bet="dozen3">3rd 12</div>
        <div class="bet-cell outside" data-bet="low">1–18</div>
        <div class="bet-cell outside" data-bet="even">Even</div>
        <div class="bet-cell outside" data-bet="red">Red</div>
        <div class="bet-cell outside" data-bet="black">Black</div>
        <div class="bet-cell outside" data-bet="odd">Odd</div>
        <div class="bet-cell outside" data-bet="high">19–36</div>
        <div class="bet-cell outside span2" data-bet="col1">Column 1</div>
        <div class="bet-cell outside span2" data-bet="col2">Column 2</div>
        <div class="bet-cell outside span2" data-bet="col3">Column 3</div>
      </div>`;
  },

  renderChips() {
    $('#chipRow').innerHTML = [5, 25, 100, 500].map(value =>
      `<button class="chip-btn ${value === this.chip ? 'selected' : ''}" data-chip="${value}">${value >= 1000 ? value / 1000 + 'K' : value}</button>`
    ).join('');
  },

  total() {
    return Object.values(this.bets).reduce((sum, amount) => sum + amount, 0);
  },

  updateTotal() {
    $('#rouletteTotal').textContent = fmt(this.total());
  },

  findCell(key) {
    return $$('#rouletteTable [data-bet]').find(el => el.dataset.bet === key);
  },

  paintChip(key) {
    const cell = this.findCell(key);
    if (!cell) return;
    let marker = cell.querySelector('.bet-marker');
    const amount = this.bets[key] || 0;
    if (!amount) {
      marker?.remove();
      return;
    }
    if (!marker) {
      marker = document.createElement('span');
      marker.className = 'bet-marker';
      cell.appendChild(marker);
    }
    marker.textContent = compact(amount);
  },

  place(key) {
    if (state.chips < 5 && this.total() === 0) {
      state.chips += 100;
      toast('The vault spots you 100 chips. Play it back wisely.', 'gold', '◆');
      updateChipsUI();
      saveState();
    }
    if (this.total() + this.chip > state.chips) {
      toast('Not enough chips for that many bets.', 'bad', '!');
      Sound.error();
      return;
    }
    this.bets[key] = (this.bets[key] || 0) + this.chip;
    this.undoStack.push({ key, amount: this.chip });
    this.paintChip(key);
    this.updateTotal();
    Sound.chip();
  },

  undo() {
    if (this.spinning) return;
    const last = this.undoStack.pop();
    if (!last) return;
    this.bets[last.key] = (this.bets[last.key] || 0) - last.amount;
    if (this.bets[last.key] <= 0) delete this.bets[last.key];
    this.paintChip(last.key);
    this.updateTotal();
    Sound.click();
  },

  clear() {
    $$('#rouletteTable .bet-marker').forEach(marker => marker.remove());
    this.bets = {};
    this.undoStack = [];
    this.updateTotal();
  },

  renderHistory() {
    $('#rouletteHistory').innerHTML = this.history.map(number =>
      `<span class="history-pill ${rouletteColor(number)}">${number}</span>`
    ).join('');
  },

  spin() {
    if (this.spinning) return;
    const total = this.total();
    if (total <= 0) {
      toast('Place at least one chip first.', 'bad', '!');
      Sound.error();
      return;
    }
    if (!wager(total)) return;
    this.lastTotal = total;
    this.spinning = true;
    $('#rouletteSpinBtn').disabled = true;
    $('#rouletteResult').textContent = 'No more bets…';
    $('#rouletteResult').className = 'roulette-result';
    Sound.spin();

    const number = randInt(0, 36);
    const index = ROULETTE_ORDER.indexOf(number);
    const segment = 360 / ROULETTE_ORDER.length;
    const desired = (360 - (index * segment + segment / 2)) % 360;
    const current = ((this.rotation % 360) + 360) % 360;
    const delta = (desired - current + 360) % 360;
    this.rotation += 360 * 6 + delta;
    $('#rouletteWheel').style.transform = `rotate(${this.rotation}deg)`;

    const orbit = $('#rouletteBall');
    if (orbit) {
      orbit.style.transition = 'none';
      orbit.style.transform = `rotate(${this.ballAngle}deg)`;
      void orbit.offsetWidth;
      orbit.style.transition = '';
      this.ballAngle -= 1080;
      orbit.style.transform = `rotate(${this.ballAngle}deg)`;
    }

    let ticks = 0;
    const ticker = setInterval(() => {
      ticks++;
      Sound.tick();
      if (ticks > 26) clearInterval(ticker);
    }, 155);

    setTimeout(() => {
      clearInterval(ticker);
      this.resolve(number);
    }, 4450);
  },

  resolve(number) {
    let payout = 0;
    let straightHit = false;
    for (const [key, amount] of Object.entries(this.bets)) {
      if (rouletteBetWins(key, number)) {
        payout += amount * rouletteBetMultiplier(key);
        if (key.startsWith('s:')) straightHit = true;
      }
    }
    state.stats.rouletteSpins++;
    if (straightHit) state.stats.rouletteStraight++;
    if (payout) awardChips(payout);
    const color = rouletteColor(number);
    $('#rouletteResult').textContent = `${number} ${color} · ${payout ? 'you win ' + fmt(payout) : 'no luck'}`;
    $('#rouletteResult').className = `roulette-result ${payout ? 'win' : 'lose'}`;
    const cell = this.findCell(`s:${number}`);
    if (cell) {
      cell.classList.add('win-cell');
      setTimeout(() => cell.classList.remove('win-cell'), 1000);
    }
    this.history.unshift(number);
    this.history = this.history.slice(0, 14);
    this.renderHistory();
    if (payout) {
      Sound.win(payout);
      if (payout >= this.lastTotal * 8) { if (owns('confetti')) FX.confetti(60); }
    } else {
      Sound.lose();
    }
    this.clear();
    this.spinning = false;
    $('#rouletteSpinBtn').disabled = false;
    checkAchievements();
    updateChrome();
  }
};

/* ============================================================
   VIDEO POKER
   ============================================================ */
const Poker = {
  deck: [],
  hand: [],
  holds: [false, false, false, false, false],
  bet: 20,
  handBet: 20,
  phase: 'bet',
  betControl: null,

  init() {
    this.betControl = mountBetControl($('#vpBetControl'), {
      min: 10, max: 25000, step: 10, value: this.bet,
      onChange: value => { this.bet = value; }
    });
    $('#vpDealBtn').addEventListener('click', () => this.action());
    $('#vpCards').addEventListener('click', event => {
      const card = event.target.closest('.vp-card');
      if (!card || this.phase !== 'draw') return;
      const index = Number(card.dataset.index);
      this.holds[index] = !this.holds[index];
      this.render();
      Sound.click();
    });
    this.renderPaytable();
    this.render();
  },

  newDeck() {
    const deck = [];
    for (const entry of SUITS) for (const rank of CARD_RANKS) deck.push({ rank, suit: entry.suit, color: entry.color });
    return shuffle(deck);
  },

  action() {
    if (this.phase === 'bet') this.deal();
    else if (this.phase === 'draw') this.drawCards();
  },

  deal() {
    if (!wager(this.bet)) return;
    this.handBet = this.bet;
    this.deck = this.newDeck();
    this.hand = Array.from({ length: 5 }, () => this.deck.pop());
    this.holds = [false, false, false, false, false];
    this.phase = 'draw';
    $('#vpDealBtn').textContent = 'Draw';
    $('#vpMessage').textContent = 'Hold what you like, then draw.';
    this.render();
    this.renderPaytable();
    setBetControlDisabled($('#vpBetControl'), true);
    Sound.card();
  },

  drawCards() {
    for (let i = 0; i < 5; i++) if (!this.holds[i]) this.hand[i] = this.deck.pop();
    const rank = pokerRank(this.hand);
    const entry = VP_PAYTABLE.find(item => item.id === rank);
    let multiplier = entry ? entry.mult : 0;
    if (rank === 'royal' && this.handBet >= 25000) multiplier = entry.maxMult;
    const payout = Math.round(multiplier * this.handBet);
    if (payout) awardChips(payout);
    state.stats.pokerHands++;
    this.phase = 'bet';
    this.holds = [false, false, false, false, false];
    $('#vpDealBtn').textContent = 'Deal';
    $('#vpMessage').textContent = payout
      ? `${entry.name} · +${fmt(payout)} chips`
      : 'No pair. Deal again.';
    this.render();
    this.renderPaytable(rank);
    setBetControlDisabled($('#vpBetControl'), false);
    if (payout) {
      Sound.win(payout);
      if (payout >= this.handBet * 10) setTimeout(() => showBigWin(payout, { bet: this.handBet, label: 'Video Poker' }), 450);
      else if (owns('confetti') && payout >= this.bet * 4) FX.confetti(40);
    } else {
      Sound.lose();
    }
    checkAchievements();
    updateChrome();
  },

  render() {
    if (!this.hand.length) {
      $('#vpCards').innerHTML = Array.from({ length: 5 }, () => '<div class="vp-card"><div class="playing-card back"><span class="back-mark">◆</span></div></div>').join('');
      return;
    }
    $('#vpCards').innerHTML = this.hand.map((card, index) => `
      <div class="vp-card ${this.holds[index] ? 'held' : ''}" data-index="${index}">
        ${this.holds[index] ? '<span class="hold-tag">HELD</span>' : ''}
        ${playingCardHTML(card)}
      </div>`).join('');
  },

  renderPaytable(hitId = null) {
    $('#vpPaytable').innerHTML = VP_PAYTABLE.map(entry => {
      const extra = entry.maxMult ? `<span class="tiny"> (${entry.maxMult}× max)</span>` : '';
      return `<div class="vp-pay-row ${hitId === entry.id ? 'hit' : ''}"><span>${entry.name}${extra}</span><b>${entry.mult}×</b></div>`;
    }).join('');
  }
};

/* ============================================================
   CRASH
   ============================================================ */
const Crash = {
  canvas: null,
  ctx: null,
  w: 600,
  h: 440,
  bet: 50,
  auto: 0,
  phase: 'idle',
  crashAt: 0,
  startTime: 0,
  mult: 1,
  elapsed: 0,
  flightBet: 0,
  raf: null,
  history: [],
  betControl: null,

  init() {
    this.canvas = $('#crashCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.betControl = mountBetControl($('#crashBetControl'), {
      min: 10, max: 500000, step: 10, value: this.bet,
      onChange: value => { this.bet = value; this.updatePreview(); }
    });
    $('#crashActionBtn').addEventListener('click', () => this.phase === 'running' ? this.cashOut() : this.launch());
    $('#crashAutoInput').addEventListener('input', event => {
      this.auto = parseFloat(event.target.value) || 0;
    });
    window.addEventListener('resize', () => this.resize());
    this.resize();
  },

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(1, rect.width);
    this.h = Math.max(1, rect.height);
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  },

  launch() {
    if (this.phase === 'running') return;
    this.flightBet = this.bet;
    if (!wager(this.flightBet)) return;
    this.phase = 'running';
    this.mult = 1;
    this.elapsed = 0;
    this.crashAt = crashPoint();
    this.startTime = performance.now();
    this.lastTick = this.startTime;
    $('#crashActionBtn').textContent = 'Cash out';
    $('#crashActionBtn').classList.add('cashout');
    $('#crashMultiplier').className = 'crash-mult';
    $('#crashMultiplier').textContent = '1.00×';
    $('#crashStatus').textContent = 'In flight · cash out any time';
    setBetControlDisabled($('#crashBetControl'), true);
    this.updatePreview();
    Sound.launch();
    this.raf = requestAnimationFrame(t => this.tick(t));
  },

  tick(now) {
    if (this.phase !== 'running') return;
    const delta = Math.min((now - this.lastTick) / 1000, 0.1);
    this.lastTick = now;
    this.elapsed += delta;
    const mult = Math.exp(0.17 * this.elapsed);
    if (mult >= this.crashAt) { this.bust(); return; }
    this.mult = mult;
    $('#crashMultiplier').textContent = mult.toFixed(2) + '×';
    $('#crashActionBtn').textContent = `Cash out ${mult.toFixed(2)}×`;
    this.updatePreview();
    this.draw();
    if (this.auto > 1 && mult >= this.auto) { this.cashOut(); return; }
    this.raf = requestAnimationFrame(t => this.tick(t));
  },

  updatePreview() {
    const value = this.phase === 'running' ? Math.round(this.flightBet * this.mult) : this.bet;
    $('#crashPreview').innerHTML = `Cash out value: <b>${fmt(value)}</b>`;
  },

  cashOut() {
    if (this.phase !== 'running') return;
    cancelAnimationFrame(this.raf);
    const mult = this.mult;
    const payout = Math.round(this.flightBet * mult);
    awardChips(payout);
    this.phase = 'idle';
    this.history.unshift(mult);
    this.history = this.history.slice(0, 10);
    state.stats.crashes++;
    state.stats.bestCrash = Math.max(state.stats.bestCrash, mult);
    $('#crashMultiplier').className = 'crash-mult cashed';
    $('#crashMultiplier').textContent = mult.toFixed(2) + '×';
    $('#crashStatus').textContent = `Cashed out · +${fmt(payout)} chips`;
    $('#crashActionBtn').textContent = 'Launch';
    $('#crashActionBtn').classList.remove('cashout');
    setBetControlDisabled($('#crashBetControl'), false);
    Sound.cashout();
    if (mult >= 2 && owns('confetti')) FX.confetti(50);
    if (mult >= 10) setTimeout(() => showBigWin(payout, { bet: this.flightBet, label: 'Crash' }), 250);
    this.renderHistory();
    this.draw(false);
    this.updatePreview();
    checkAchievements();
    updateChrome();
  },

  bust() {
    cancelAnimationFrame(this.raf);
    this.phase = 'idle';
    this.mult = this.crashAt;
    this.history.unshift(this.crashAt);
    this.history = this.history.slice(0, 10);
    state.stats.crashes++;
    $('#crashMultiplier').className = 'crash-mult busted';
    $('#crashMultiplier').textContent = this.crashAt.toFixed(2) + '×';
    $('#crashStatus').textContent = 'Busted. The floor is gone.';
    $('#crashActionBtn').textContent = 'Launch';
    $('#crashActionBtn').classList.remove('cashout');
    setBetControlDisabled($('#crashBetControl'), false);
    Sound.bust();
    this.renderHistory();
    this.draw(true);
    this.updatePreview();
    updateChrome();
  },

  renderHistory() {
    $('#crashHistory').innerHTML = this.history.length
      ? this.history.map(value => `<span class="crash-pill ${value >= 10 ? 'huge' : value >= 5 ? 'high' : ''}">${value.toFixed(2)}×</span>`).join('')
      : '<span class="empty-note">No flights yet.</span>';
  },

  draw(busted = false) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    ctx.clearRect(0, 0, w, h);
    if (w < 20 || h < 20) return;

    const shownMult = Math.max(1, this.mult);
    const yMax = Math.max(2, shownMult * 1.3);
    const elapsed = Math.max(this.elapsed, this.phase === 'running' ? 0.001 : 0.001);
    const xMax = Math.max(4, elapsed);
    const padL = 48;
    const padR = 24;
    const padT = 26;
    const padB = 36;

    ctx.strokeStyle = 'rgba(255,255,255,.06)';
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    ctx.font = '11px "Segoe UI", sans-serif';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (h - padT - padB) * (i / 4);
      const value = yMax * (1 - i / 4);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(value.toFixed(1) + '×', 10, y + 4);
    }
    ctx.fillText('time', w - 44, h - 12);

    const points = [];
    const steps = 90;
    const current = this.phase === 'running' ? elapsed : elapsed;
    for (let i = 0; i <= steps; i++) {
      const t = current * (i / steps);
      const m = Math.exp(0.17 * t);
      const x = padL + (t / xMax) * (w - padL - padR);
      const y = h - padB - (m / yMax) * (h - padT - padB);
      points.push([x, y]);
    }

    if (points.length > 1) {
      const grad = ctx.createLinearGradient(padL, h, w, padT);
      if (busted) {
        grad.addColorStop(0, '#ff5a5f');
        grad.addColorStop(1, '#ff9d5c');
      } else {
        grad.addColorStop(0, '#4fd6ff');
        grad.addColorStop(0.55, '#f4c95d');
        grad.addColorStop(1, '#ff5d8f');
      }
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.shadowColor = busted ? 'rgba(255,90,95,.5)' : 'rgba(244,201,93,.45)';
      ctx.shadowBlur = 16;
      ctx.stroke();
      ctx.shadowBlur = 0;

      const [lx, ly] = points[points.length - 1];
      ctx.beginPath();
      ctx.arc(lx, ly, 5, 0, Math.PI * 2);
      ctx.fillStyle = busted ? '#ff5a5f' : '#f4c95d';
      ctx.shadowColor = busted ? '#ff5a5f' : '#f4c95d';
      ctx.shadowBlur = 20;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(lx, ly, 11, 0, Math.PI * 2);
      ctx.strokeStyle = busted ? 'rgba(255,90,95,.35)' : 'rgba(244,201,93,.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
};

/* ============================================================
   BACCARAT
   ============================================================ */
const Baccarat = {
  shoe: [],
  player: [],
  banker: [],
  bet: 50,
  handBet: 50,
  side: 'player',
  phase: 'bet',
  betControl: null,

  init() {
    this.shoe = this.newShoe();
    this.betControl = mountBetControl($('#baccaratBetControl'), {
      min: 10, max: 500000, step: 10, value: this.bet,
      onChange: value => { this.bet = value; }
    });
    $('#baccaratChoices').addEventListener('click', event => {
      const btn = event.target.closest('[data-baccarat]');
      if (!btn || this.phase !== 'bet') return;
      this.side = btn.dataset.baccarat;
      $$('#baccaratChoices .choice').forEach(choice => choice.classList.toggle('active', choice === btn));
      Sound.click();
    });
    $('#baccaratDealBtn').addEventListener('click', () => this.deal());
    this.render();
  },

  newShoe() {
    const shoe = [];
    for (let deck = 0; deck < 8; deck++) {
      for (const entry of SUITS) {
        for (const rank of CARD_RANKS) shoe.push({ rank, suit: entry.suit, color: entry.color });
      }
    }
    return shuffle(shoe);
  },

  draw() {
    if (this.shoe.length < 30) this.shoe = this.newShoe();
    return this.shoe.pop();
  },

  value(card) {
    const value = cardRankValue(card.rank);
    return value === 14 ? 1 : value >= 10 ? 0 : value;
  },

  total(hand) {
    return hand.reduce((sum, card) => sum + this.value(card), 0) % 10;
  },

  render() {
    $('#baccaratPlayerCards').innerHTML = this.player.map(card => playingCardHTML(card)).join('');
    $('#baccaratBankerCards').innerHTML = this.banker.map(card => playingCardHTML(card)).join('');
    $('#baccaratPlayerScore').textContent = this.player.length ? this.total(this.player) : '–';
    $('#baccaratBankerScore').textContent = this.banker.length ? this.total(this.banker) : '–';
    $('#baccaratShoeLeft').textContent = this.shoe.length;
    $('#baccaratDealBtn').disabled = this.phase !== 'bet';
    $('#baccaratBetDisplay').classList.toggle('hidden', this.phase === 'bet' && !this.player.length);
    $('#baccaratBetValue').textContent = fmt(this.handBet || this.bet);
    $('#baccaratChoices').classList.toggle('disabled', this.phase !== 'bet');
    setBetControlDisabled($('#baccaratBetControl'), this.phase !== 'bet');
  },

  async deal() {
    if (this.phase !== 'bet') return;
    if (!wager(this.bet)) return;
    this.phase = 'deal';
    this.handBet = this.bet;
    this.player = [];
    this.banker = [];
    $('#baccaratMessage').className = 'bj-message';
    $('#baccaratMessage').textContent = 'Dealing…';
    this.render();

    for (const who of ['player', 'banker', 'player', 'banker']) {
      this[who].push(this.draw());
      Sound.card();
      this.render();
      await sleep(230);
    }

    const playerTotal = this.total(this.player);
    const bankerTotal = this.total(this.banker);
    if (playerTotal >= 8 || bankerTotal >= 8) { this.finish(); return; }

    let playerThird = null;
    if (playerTotal <= 5) {
      await sleep(280);
      playerThird = this.draw();
      this.player.push(playerThird);
      Sound.card();
      $('#baccaratMessage').textContent = 'Player draws.';
      this.render();
      await sleep(260);
    }

    const bankerNow = this.total(this.banker);
    let bankerDraws = false;
    if (!playerThird) {
      bankerDraws = bankerNow <= 5;
    } else {
      const third = this.value(playerThird);
      if (bankerNow <= 2) bankerDraws = true;
      else if (bankerNow === 3) bankerDraws = third !== 8;
      else if (bankerNow === 4) bankerDraws = third >= 2 && third <= 7;
      else if (bankerNow === 5) bankerDraws = third >= 4 && third <= 7;
      else if (bankerNow === 6) bankerDraws = third === 6 || third === 7;
    }
    if (bankerDraws) {
      await sleep(280);
      this.banker.push(this.draw());
      Sound.card();
      $('#baccaratMessage').textContent = 'Banker draws.';
      this.render();
      await sleep(260);
    }
    this.finish();
  },

  finish() {
    this.phase = 'done';
    const playerTotal = this.total(this.player);
    const bankerTotal = this.total(this.banker);
    const winner = playerTotal > bankerTotal ? 'player' : bankerTotal > playerTotal ? 'banker' : 'tie';
    let payout = 0;
    let message = '';
    if (winner === 'tie') {
      if (this.side === 'tie') {
        payout = this.handBet * 9;
        message = `Tie · you win ${fmt(this.handBet * 8)}`;
      } else {
        payout = this.handBet;
        message = 'Tie · bet returned.';
      }
    } else if (this.side === winner) {
      if (winner === 'player') {
        payout = this.handBet * 2;
        message = `Player wins · +${fmt(this.handBet)}`;
      } else {
        payout = Math.round(this.handBet * 1.95);
        message = `Banker wins · +${fmt(payout - this.handBet)}`;
      }
      state.stats.baccaratWins++;
      if (winner === 'banker') state.stats.baccaratBankerWins++;
    } else {
      message = `${winner === 'player' ? 'Player' : 'Banker'} wins.`;
    }

    state.stats.baccaratHands++;
    if (payout) awardChips(payout);
    const msg = $('#baccaratMessage');
    msg.textContent = message;
    msg.className = 'bj-message ' + (payout > this.handBet ? 'win' : payout ? '' : 'lose');
    this.render();
    if (payout > this.handBet) Sound.win(payout);
    else if (payout) Sound.push();
    else Sound.lose();
    checkAchievements();
    updateChrome();
    setTimeout(() => this.reset(), 1900);
  },

  reset() {
    this.phase = 'bet';
    this.player = [];
    this.banker = [];
    $('#baccaratMessage').className = 'bj-message';
    $('#baccaratMessage').textContent = 'Place your bet.';
    $('#baccaratBetDisplay').classList.add('hidden');
    this.render();
  }
};

/* ============================================================
   MINES
   ============================================================ */
const Mines = {
  bet: 50,
  mineCount: 3,
  active: false,
  roundOver: false,
  lost: false,
  minePositions: new Set(),
  revealed: new Set(),
  picks: 0,
  multiplier: 1,
  roundBet: 0,
  betControl: null,

  init() {
    this.betControl = mountBetControl($('#minesBetControl'), {
      min: 10, max: 100000, step: 10, value: this.bet,
      onChange: value => { this.bet = value; }
    });
    $('#minesBoard').addEventListener('click', event => {
      const tile = event.target.closest('[data-tile]');
      if (tile) this.reveal(Number(tile.dataset.tile));
    });
    $('#minesStartBtn').addEventListener('click', () => this.start());
    $('#minesCashBtn').addEventListener('click', () => this.cashOut());
    $('#mineCountRow').addEventListener('click', event => {
      const btn = event.target.closest('[data-mines]');
      if (!btn || this.active) return;
      this.mineCount = Number(btn.dataset.mines);
      $$('#mineCountRow .choice').forEach(choice => choice.classList.toggle('active', choice === btn));
      Sound.click();
    });
    this.renderBoard();
  },

  multiplierFor(picks) {
    if (picks === 0) return 1;
    let probability = 1;
    for (let i = 0; i < picks; i++) {
      probability *= (25 - this.mineCount - i) / (25 - i);
    }
    return Math.min(500, 0.97 / probability);
  },

  start() {
    if (this.active) return;
    if (!wager(this.bet)) return;
    this.active = true;
    this.roundOver = false;
    this.lost = false;
    this.roundBet = this.bet;
    this.picks = 0;
    this.multiplier = 1;
    this.revealed = new Set();
    this.minePositions = new Set();
    while (this.minePositions.size < this.mineCount) this.minePositions.add(randInt(0, 24));
    setBetControlDisabled($('#minesBetControl'), true);
    $('#minesStartBtn').disabled = true;
    $('#mineCountRow').classList.add('disabled');
    $('#minesMessage').textContent = 'Pick a tile. Gems raise the multiplier.';
    this.updatePanel();
    this.renderBoard();
    Sound.click();
  },

  reveal(index) {
    if (!this.active || this.revealed.has(index)) return;
    this.revealed.add(index);
    if (this.minePositions.has(index)) {
      this.bust();
      return;
    }
    this.picks++;
    this.multiplier = this.multiplierFor(this.picks);
    this.updatePanel();
    this.renderBoard();
    Sound.point();
    if (this.picks === 25 - this.mineCount || this.multiplier >= 500) this.cashOut(true);
  },

  cashOut(auto = false) {
    if (!this.active || this.picks === 0) return;
    const payout = Math.round(this.roundBet * this.multiplier);
    this.active = false;
    this.roundOver = true;
    this.lost = false;
    awardChips(payout);
    state.stats.minesRounds++;
    state.stats.minesBest = Math.max(state.stats.minesBest, this.multiplier);
    $('#minesMessage').textContent = `${auto ? 'Maxed out' : 'Cashed out'} ${this.multiplier.toFixed(2)}× · +${fmt(payout - this.roundBet)} chips`;
    this.renderBoard();
    this.finishRound();
    Sound.win(payout);
    if (this.multiplier >= 3 && owns('confetti')) FX.confetti(50);
    if (this.multiplier >= 10) setTimeout(() => showBigWin(payout, { bet: this.roundBet, label: 'Mines' }), 250);
    checkAchievements();
    updateChrome();
  },

  bust() {
    this.active = false;
    this.roundOver = true;
    this.lost = true;
    state.stats.minesRounds++;
    $('#minesMessage').textContent = 'Boom. The board takes it.';
    this.renderBoard();
    this.finishRound();
    Sound.bust();
    updateChrome();
  },

  finishRound() {
    setBetControlDisabled($('#minesBetControl'), false);
    $('#minesStartBtn').disabled = false;
    $('#mineCountRow').classList.remove('disabled');
    this.updatePanel();
  },

  updatePanel() {
    $('#minesMultiplier').textContent = this.multiplier.toFixed(2) + '×';
    $('#minesCashValue').textContent = this.active && this.picks > 0
      ? fmt(Math.round(this.roundBet * this.multiplier))
      : '–';
    $('#minesCashBtn').disabled = !(this.active && this.picks > 0);
  },

  renderBoard() {
    const showMines = this.roundOver;
    $('#minesBoard').innerHTML = Array.from({ length: 25 }, (_, index) => {
      const picked = this.revealed.has(index);
      const mine = this.minePositions.has(index);
      let cls = 'mine-tile';
      let content = '<span class="tile-mark">◆</span>';
      if (picked && mine) { cls += ' hit'; content = '💣'; }
      else if (picked) { cls += ' gem'; content = '💎'; }
      else if (showMines && mine) { cls += ' shown-mine'; content = '💣'; }
      return `<button class="${cls}" data-tile="${index}" ${(!this.active || picked) ? 'disabled' : ''} aria-label="Tile ${index + 1}">${content}</button>`;
    }).join('');
  }
};

/* ============================================================
   DICE
   ============================================================ */
function diePipPositions(value) {
  return {
    1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8]
  }[value];
}

function dieFaceHTML(value) {
  const pips = diePipPositions(value);
  return `<div class="die-face">${Array.from({ length: 9 }, (_, index) =>
    `<span class="pip-slot">${pips.includes(index) ? '<i></i>' : ''}</span>`).join('')}</div>`;
}

const Dice = {
  bet: 50,
  side: 'low',
  rolling: false,
  history: [],
  betControl: null,

  init() {
    this.betControl = mountBetControl($('#diceBetControl'), {
      min: 10, max: 100000, step: 10, value: this.bet,
      onChange: value => { this.bet = value; }
    });
    $('#diceChoices').addEventListener('click', event => {
      const btn = event.target.closest('[data-dice]');
      if (!btn || this.rolling) return;
      this.side = btn.dataset.dice;
      $$('#diceChoices .choice').forEach(choice => choice.classList.toggle('active', choice === btn));
      Sound.click();
    });
    $('#diceRollBtn').addEventListener('click', () => this.roll());
    this.renderDice([1, 2, 3]);
  },

  pipPositions(value) {
    return diePipPositions(value);
  },

  dieHTML(value) {
    return dieFaceHTML(value);
  },

  renderDice(values) {
    $('#diceRow').innerHTML = values.map(value =>
      `<div class="die" data-value="${value}">${dieFaceHTML(value)}</div>`).join('');
  },

  async roll() {
    if (this.rolling) return;
    const bet = this.bet;
    if (!wager(bet)) return;
    this.rolling = true;
    setBetControlDisabled($('#diceBetControl'), true);
    $('#diceRollBtn').disabled = true;

    const spin = setInterval(() => {
      this.renderDice([randInt(1, 6), randInt(1, 6), randInt(1, 6)]);
      Sound.tick();
    }, 85);
    await sleep(720);
    clearInterval(spin);

    const values = [randInt(1, 6), randInt(1, 6), randInt(1, 6)];
    this.renderDice(values);
    const sum = values.reduce((a, b) => a + b, 0);
    const triple = values[0] === values[1] && values[1] === values[2];
    let won = false;
    let payout = 0;
    if (this.side === 'triple') {
      won = triple;
      if (won) payout = bet * 31;
    } else if (!triple) {
      won = this.side === 'low' ? (sum >= 4 && sum <= 10) : (sum >= 11 && sum <= 17);
      if (won) payout = bet * 2;
    }
    if (payout) awardChips(payout);
    state.stats.diceRolls++;
    if (triple) state.stats.diceTriples++;

    const res = $('#diceResult');
    res.textContent = `${sum}${triple ? ' · triple' : ''} · ${won ? 'you win ' + fmt(payout) : 'no luck'}`;
    res.className = 'arcade-result ' + (won ? 'win' : 'lose');
    $('#diceTotal').innerHTML = `Total <b>${sum}</b>`;
    this.history.unshift({ sum, triple, won });
    this.history = this.history.slice(0, 10);
    $('#diceHistory').innerHTML = this.history.map(h =>
      `<span class="history-mini ${h.won ? 'win' : ''} ${h.triple ? 'big' : ''}">${h.sum}${h.triple ? '✦' : ''}</span>`).join('');

    this.rolling = false;
    setBetControlDisabled($('#diceBetControl'), false);
    $('#diceRollBtn').disabled = false;
    if (won) { Sound.win(payout); if (owns('confetti')) FX.confetti(35); }
    else Sound.lose();
    checkAchievements();
    updateChrome();
  }
};

/* ============================================================
   VAULT CRACKER · original timing game
   ============================================================ */
function angleDistance(a, b) {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}

const SafeCracker = {
  bet: 50,
  phase: 'idle',
  angle: 0,
  speed: 190,
  locks: 0,
  targetCenter: 0,
  targetWidth: 50,
  multipliers: [0, 1.25, 1.6, 3],
  raf: null,
  lastTime: 0,
  roundBet: 0,
  inTarget: false,
  history: [],
  betControl: null,

  init() {
    this.betControl = mountBetControl($('#safeBetControl'), {
      min: 10, max: 100000, step: 10, value: this.bet,
      onChange: value => { this.bet = value; }
    });
    $('#safeStartBtn').addEventListener('click', () => {
      if (this.phase === 'spinning') this.lock();
      else if (this.phase === 'choice') this.nextStage();
      else if (this.phase === 'idle') this.start();
    });
    $('#safeCashBtn').addEventListener('click', () => this.cashOut());
    this.renderHistory();
    this.updateUI();
  },

  start() {
    if (this.phase !== 'idle') return;
    if (!wager(this.bet)) return;
    this.roundBet = this.bet;
    this.locks = 0;
    this.nextStage();
  },

  nextStage() {
    this.targetWidth = [50, 34, 22][this.locks] || 22;
    this.speed = [220, 320, 440][this.locks] || 440;
    this.targetCenter = rand(0, 360);
    this.phase = 'spinning';
    this.inTarget = false;
    this.applyTarget();
    this.updateUI();
    $('#safeResult').textContent = 'Lock it inside the gold arc.';
    setBetControlDisabled($('#safeBetControl'), true);
    this.lastTime = performance.now();
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(t => this.tick(t));
    Sound.click();
  },

  tick(now) {
    if (this.phase !== 'spinning') return;
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.angle = (this.angle + this.speed * dt) % 360;
    $('#safeNeedle').style.transform = `rotate(${this.angle}deg)`;
    const inside = angleDistance(this.angle, this.targetCenter) <= this.targetWidth / 2;
    if (inside && !this.inTarget) Sound.tick();
    this.inTarget = inside;
    this.raf = requestAnimationFrame(t => this.tick(t));
  },

  applyTarget() {
    const start = this.targetCenter - this.targetWidth / 2;
    $('#safeTarget').style.background = `conic-gradient(from ${start}deg, rgba(244,201,93,.62) 0 ${this.targetWidth}deg, transparent ${this.targetWidth}deg 360deg)`;
  },

  lock() {
    if (this.phase !== 'spinning') return;
    cancelAnimationFrame(this.raf);
    if (angleDistance(this.angle, this.targetCenter) <= this.targetWidth / 2) {
      this.locks++;
      if (this.locks >= 3) { this.finishWin(true); return; }
      this.phase = 'choice';
      this.updateUI();
      $('#safeResult').textContent = `Lock ${this.locks} open. ${this.multipliers[this.locks]}× is yours if you stop now.`;
      Sound.win(this.multipliers[this.locks] * 100);
    } else {
      this.phase = 'done';
      this.history.unshift('miss');
      this.renderHistory();
      state.stats.safeRounds++;
      $('#safeResult').textContent = 'Missed the arc. The vault stays shut.';
      this.updateUI();
      this.finishRound();
      Sound.bust();
      updateChrome();
    }
  },

  cashOut() {
    if (this.phase !== 'choice' || this.locks === 0) return;
    this.finishWin(false);
  },

  finishWin(cracked) {
    const mult = this.multipliers[this.locks] || 5;
    const payout = Math.round(this.roundBet * mult);
    awardChips(payout);
    state.stats.safeRounds++;
    state.stats.safeBest = Math.max(state.stats.safeBest, mult);
    this.history.unshift(mult + '×');
    this.renderHistory();
    this.phase = 'done';
    this.updateUI();
    $('#safeResult').textContent = `${cracked ? 'Vault cracked' : 'Cashed out'} · +${fmt(payout - this.roundBet)} chips at ${mult}×`;
    this.finishRound();
    Sound.win(payout);
    if (mult >= 2 && owns('confetti')) FX.confetti(50);
    checkAchievements();
    updateChrome();
  },

  finishRound() {
    setBetControlDisabled($('#safeBetControl'), false);
    setTimeout(() => {
      if (this.phase !== 'done') return;
      this.phase = 'idle';
      this.locks = 0;
      this.updateUI();
    }, 1500);
  },

  updateUI() {
    const cashMult = this.multipliers[this.locks] || 0;
    const nextMult = this.multipliers[Math.min(3, this.locks + 1)] || cashMult;
    const shown = this.phase === 'spinning' ? nextMult : cashMult;
    $('#safeValue').textContent = this.locks > 0 || this.phase === 'spinning' ? fmt(Math.round((this.roundBet || this.bet) * shown)) : '–';
    const label = $('#safeValueLabel');
    if (label) label.textContent = this.phase === 'spinning' ? 'Next lock pays' : 'Cash out value';
    $$('#safeLocks span').forEach((el, index) => el.classList.toggle('locked', index < this.locks));
    const start = $('#safeStartBtn');
    const cash = $('#safeCashBtn');
    start.disabled = this.phase === 'done';
    if (this.phase === 'spinning') {
      start.textContent = 'Lock it';
      start.classList.remove('hidden');
      cash.classList.add('hidden');
    } else if (this.phase === 'choice') {
      start.textContent = 'Next lock';
      start.classList.remove('hidden');
      cash.textContent = `Cash out ${fmt(Math.round(this.roundBet * cashMult))}`;
      cash.classList.remove('hidden');
    } else {
      start.textContent = this.phase === 'done' ? 'Round over' : 'Start the dial';
      start.classList.remove('hidden');
      cash.classList.add('hidden');
    }
  },

  renderHistory() {
    $('#safeHistory').innerHTML = this.history.length
      ? this.history.map(entry => `<span class="history-mini ${entry === 'miss' ? '' : 'win'}">${entry}</span>`).join('')
      : '<span class="empty-note">No rounds yet.</span>';
  }
};

/* ============================================================
   LUCKY LADDER · original press-your-luck
   ============================================================ */
const Ladder = {
  bet: 50,
  active: false,
  locked: false,
  finished: false,
  step: 0,
  roundBet: 0,
  betControl: null,

  init() {
    this.betControl = mountBetControl($('#ladderBetControl'), {
      min: 10, max: 100000, step: 10, value: this.bet,
      onChange: value => { this.bet = value; }
    });
    $('#ladderStartBtn').addEventListener('click', () => this.start());
    $('#ladderClimbBtn').addEventListener('click', () => this.climb());
    $('#ladderCashBtn').addEventListener('click', () => this.cashOut());
    this.renderTrack();
    this.updatePanel();
  },

  multiplier(step = this.step) {
    return step === 0 ? 1 : LADDER_STEPS[step - 1].mult;
  },

  start() {
    if (this.active || this.locked) return;
    if (!wager(this.bet)) return;
    this.active = true;
    this.finished = false;
    this.roundBet = this.bet;
    this.step = 0;
    setBetControlDisabled($('#ladderBetControl'), true);
    $('#ladderStartBtn').classList.add('hidden');
    $('#ladderClimbBtn').classList.remove('hidden');
    $('#ladderCashBtn').classList.remove('hidden');
    $('#ladderResult').textContent = 'Start rung · 1×. Climb when ready.';
    this.renderTrack();
    this.updatePanel();
    Sound.click();
  },

  climb() {
    if (!this.active || this.step >= LADDER_STEPS.length) return;
    const risk = LADDER_STEPS[this.step].risk;
    if (Math.random() < risk) { this.bust(); return; }
    this.step++;
    Sound.point();
    this.renderTrack();
    this.updatePanel();
    const nextRisk = this.step < LADDER_STEPS.length
      ? `${Math.round(LADDER_STEPS[this.step].risk * 100)}% risk to the next rung.`
      : 'Top rung.';
    $('#ladderResult').textContent = `Rung ${this.step} · ${this.multiplier()}×. ${nextRisk}`;
    if (this.step >= LADDER_STEPS.length) this.cashOut(true);
  },

  cashOut(auto = false) {
    if (!this.active || this.step === 0) return;
    const mult = this.multiplier();
    const payout = Math.round(this.roundBet * mult);
    this.active = false;
    this.finished = true;
    awardChips(payout);
    state.stats.ladderRounds++;
    state.stats.ladderBest = Math.max(state.stats.ladderBest, mult);
    $('#ladderResult').textContent = `${auto ? 'Top rung' : 'Cashed out'} · ${mult}× · +${fmt(payout - this.roundBet)} chips`;
    this.renderTrack();
    this.finishRound();
    Sound.win(payout);
    if (mult >= 3 && owns('confetti')) FX.confetti(40);
    checkAchievements();
    updateChrome();
  },

  bust() {
    this.active = false;
    this.finished = true;
    state.stats.ladderRounds++;
    $('#ladderResult').textContent = `Fell at rung ${this.step + 1}. The ladder takes it.`;
    this.renderTrack(true);
    this.finishRound();
    Sound.bust();
    updateChrome();
  },

  finishRound() {
    this.locked = true;
    setBetControlDisabled($('#ladderBetControl'), false);
    $('#ladderClimbBtn').classList.add('hidden');
    $('#ladderCashBtn').classList.add('hidden');
    $('#ladderStartBtn').classList.remove('hidden');
    $('#ladderStartBtn').disabled = true;
    this.updatePanel();
    setTimeout(() => {
      this.locked = false;
      this.step = 0;
      this.finished = false;
      this.renderTrack();
      $('#ladderStartBtn').disabled = false;
      this.updatePanel();
    }, 1600);
  },

  updatePanel() {
    $('#ladderValue').textContent = this.step > 0 ? fmt(Math.round(this.roundBet * this.multiplier())) : '–';
    $('#ladderClimbBtn').textContent = this.active && this.step < LADDER_STEPS.length
      ? `Climb · ${Math.round(LADDER_STEPS[this.step].risk * 100)}% risk`
      : 'Climb';
    $('#ladderCashBtn').textContent = this.step > 0 ? `Cash out ${this.multiplier()}×` : 'Cash out';
    $('#ladderCashBtn').disabled = !this.active || this.step === 0;
    $('#ladderClimbBtn').disabled = !this.active || this.step >= LADDER_STEPS.length;
  },

  renderTrack(busted = false) {
    const cards = [{ mult: 1, risk: null, start: true }, ...LADDER_STEPS.map(entry => ({ mult: entry.mult, risk: entry.risk }))];
    $('#ladderTrack').innerHTML = cards.map((card, index) => {
      const reached = index <= this.step && (this.active || this.step > 0 || index === 0);
      const current = index === this.step && (this.active || this.finished);
      const isBust = busted && index === this.step + 1;
      return `<div class="ladder-step ${reached ? 'reached' : ''} ${current ? 'current' : ''} ${isBust ? 'bust' : ''}" style="--i:${index}">
        <span class="ls-token">◆</span>
        <span class="ls-mult">${card.start ? 'Start' : card.mult + '×'}</span>
        <span class="ls-risk">${card.risk == null ? '1×' : Math.round(card.risk * 100) + '% risk'}</span>
      </div>`;
    }).join('');
  }
};

/* ============================================================
   HI-LO · chain card game
   ============================================================ */
const HILO_CAP = 500;

const HiLo = {
  bet: 50,
  deck: [],
  current: null,
  streak: 0,
  multiplier: 1,
  active: false,
  roundBet: 0,
  betControl: null,

  init() {
    this.betControl = mountBetControl($('#hiloBetControl'), {
      min: 10, max: 100000, step: 10, value: this.bet,
      onChange: value => { this.bet = value; }
    });
    $('#hiloDealBtn').addEventListener('click', () => this.start());
    $('#hiloHigher').addEventListener('click', () => this.guess('higher'));
    $('#hiloLower').addEventListener('click', () => this.guess('lower'));
    $('#hiloCashBtn').addEventListener('click', () => this.cashOut());
    this.renderCard();
    this.update();
  },

  newDeck() {
    const deck = [];
    for (const entry of SUITS) for (const rank of CARD_RANKS) deck.push({ rank, suit: entry.suit, color: entry.color });
    return shuffle(deck);
  },

  draw() {
    if (!this.deck.length) this.deck = this.newDeck();
    return this.deck.pop();
  },

  start() {
    if (this.active) return;
    if (!wager(this.bet)) return;
    this.active = true;
    this.roundBet = this.bet;
    this.streak = 0;
    this.multiplier = 1;
    this.deck = this.newDeck();
    this.current = this.draw();
    this.renderCard();
    setBetControlDisabled($('#hiloBetControl'), true);
    $('#hiloResult').textContent = 'Higher or lower?';
    Sound.card();
    this.update();
  },

  counts() {
    if (!this.current) return { higher: 0, lower: 0, tie: 0, total: 0 };
    const value = cardRankValue(this.current.rank);
    let higher = 0, lower = 0, tie = 0;
    for (const card of this.deck) {
      const v = cardRankValue(card.rank);
      if (v > value) higher++;
      else if (v < value) lower++;
      else tie++;
    }
    return { higher, lower, tie, total: this.deck.length };
  },

  stepMult(probability) {
    if (!(probability > 0)) return 0;
    return Math.max(1, Math.min(20, 0.97 / probability));
  },

  guess(side) {
    if (!this.active) return;
    const counts = this.counts();
    const probability = side === 'higher' ? counts.higher / counts.total : counts.lower / counts.total;
    if (!(probability > 0)) return;
    const step = this.stepMult(probability);
    const next = this.draw();
    const oldValue = cardRankValue(this.current.rank);
    const nextValue = cardRankValue(next.rank);
    this.current = next;
    this.renderCard();
    if (nextValue === oldValue) {
      $('#hiloResult').textContent = 'Push. Same rank, no multiplier change.';
      Sound.push();
      this.update();
      return;
    }
    const outcome = nextValue > oldValue ? 'higher' : 'lower';
    if (outcome === side) {
      this.streak++;
      this.multiplier = Math.min(HILO_CAP, this.multiplier * step);
      if (this.multiplier >= HILO_CAP) { this.cashOut(true); return; }
      $('#hiloResult').textContent = `Correct · ${this.multiplier.toFixed(2)}× banked. Keep going or cash out.`;
      Sound.win(this.multiplier * 100);
      this.update();
    } else {
      this.active = false;
      state.stats.hiloRounds++;
      $('#hiloResult').textContent = `Wrong side. The chain breaks at ${this.multiplier.toFixed(2)}×.`;
      this.finishRound();
      Sound.lose();
      updateChrome();
    }
  },

  cashOut(auto = false) {
    if (!this.active || this.streak === 0) return;
    const mult = this.multiplier;
    const payout = Math.round(this.roundBet * mult);
    this.active = false;
    awardChips(payout);
    state.stats.hiloRounds++;
    state.stats.hiloBest = Math.max(state.stats.hiloBest, mult);
    $('#hiloResult').textContent = `${auto ? 'Max chain' : 'Cashed out'} · ${mult.toFixed(2)}× · +${fmt(payout - this.roundBet)} chips`;
    this.finishRound();
    Sound.win(payout);
    if (mult >= 3 && owns('confetti')) FX.confetti(50);
    checkAchievements();
    updateChrome();
  },

  finishRound() {
    setBetControlDisabled($('#hiloBetControl'), false);
    $('#hiloDealBtn').disabled = false;
    this.update();
  },

  renderCard() {
    $('#hiloCard').innerHTML = this.current
      ? playingCardHTML(this.current)
      : '<div class="playing-card back" role="img" aria-label="Face-down card"><span class="back-mark">◆</span></div>';
  },

  update() {
    const counts = this.active ? this.counts() : null;
    const total = counts ? counts.total : 0;
    const higherP = total ? counts.higher / total : 0;
    const lowerP = total ? counts.lower / total : 0;
    $('#hiloHigherPct').textContent = total ? `${Math.round(higherP * 100)}% · ×${this.stepMult(higherP).toFixed(2)}` : '–';
    $('#hiloLowerPct').textContent = total ? `${Math.round(lowerP * 100)}% · ×${this.stepMult(lowerP).toFixed(2)}` : '–';
    $('#hiloHigher').disabled = !this.active || higherP <= 0;
    $('#hiloLower').disabled = !this.active || lowerP <= 0;
    $('#hiloDeck').textContent = this.current ? `${this.deck.length} cards left` : 'Deck –';
    $('#hiloStreak').textContent = `Streak ${this.streak} · ${this.multiplier.toFixed(2)}×`;
    $('#hiloCashValue').textContent = this.active && this.streak ? fmt(Math.round(this.roundBet * this.multiplier)) : '–';
    $('#hiloCashBtn').disabled = !this.active || this.streak === 0;
    $('#hiloDealBtn').disabled = this.active;
  }
};

/* ============================================================
   VAULT COMBO · word deduction
   ============================================================ */
const COMBO_MULTS = [25, 12, 6, 3, 1.5, 0.8];
const COMBO_ROWS = 6;
const COMBO_WORDS = [...new Set(`about above actor acute admit adopt adult after again agent agree ahead alarm album alert alike alive allow alone along alter among anger angle angry apart apple apply arena argue arise armor array arrow aside asset atlas audio audit avoid awake award aware badly baker basic batch beach began begin below bench birds birth black blade blame blank blast blaze bleed blend bless blind block blood bloom board boost booth bound brain brake brand brave bread break breed brick bride brief bring broad broke brown brush build built burst cabin cable candy canon cargo carry catch cause chain chair chalk charm chart chase cheap check chess chest chief child chill china chord chose civil claim clamp clash class clean clear clerk click cliff climb clock close cloth cloud coach coast could count court cover crack craft crane crash crazy cream crisp cross crowd crown crude curve cycle daily dance dated dealt death debut decay delay dense depth derby devil diary dirty ditch dive dozen draft drain drama drank dream dress drill drink drive drop drum drunk dying eager eagle early earth eight elbow elect elite email empty enemy enjoy enter equal error essay event every exact exist extra faded fairy faith false fancy fatal fault favor feast fence fever field fifth fight final finch first flame flash fleet flesh float flock flood floor flour fluid flush focus force forge forth forum found frame fraud fresh front frost fruit fully funny gauge ghost giant given glass gleam globe glory glove going grace grade grain grand grant grape graph grasp grass grave great greed green greet grief grill grind gross group grove grown guard guess guest guide happy harsh haste hatch haunt heart heavy hedge hello hobby honey honor horse hotel house human humor ideal image index inner input irony issue ivory jelly jewel joint judge juice knife knock known label labor large laser later laugh layer learn lease least leave legal lemon level lever light limit linen liner links lives local lodge logic loose lorry lover lower loyal lucky lunar lunch magic major maker maple march marsh match maybe mayor meant medal media mercy merge merit metal meter midst might minor minus mixed model money month moral motor mount mouse mouth movie music naive nasal nasty naval nerve never night noble noise north notch novel nurse nylon ocean offer often onion opera orbit order organ other ought ounce outer owner oxide paint panel paper party pasta patch pause peace pearl pedal penny phase phone photo piano piece pilot pitch place plain plane plant plate plaza plead point polar porch pound power press price pride prime print prior prize probe prone proof proud prove pulse punch pupil purse queen query quest queue quick quiet quilt quote radar radio raise rally ranch range rapid ratio reach ready realm rebel refer reign relax relay renew repay reply reset resin retro rhyme rider ridge rifle right rigid rival river roast robin robot rocky rogue roman rough round route royal rugby ruler rumor rural sadly sauce scale scare scene scent scope score scout scrap screw sense serve seven shade shaft shake shall shape share shark sharp sheep sheet shelf shell shift shine shirt shock shoot shore short shown sight silly since siren sixth skate skill skirt slate sleek sleep slice slide slope small smart smell smile smoke snack snake sneak solar solid solve sonic sorry sound south space spare spark speak speed spend spent spice spike spine split spoke sport spray squad stack staff stage stain stair stake stale stamp stand stare start state steak steam steel steep steer stern stick still stock stone stood store storm story stove strap straw strip stuck study stuff style sugar suite super surge sweet swift swing sword table taken tally tango taste teach teeth tempo tenth thank theft their theme there these thick thief thing think third thorn those three throw thumb tidal tiger tight timer tired title toast today token tooth topic torch total touch tough towel tower toxic trace track trade trail train trait trash treat trend trial tribe trick tried troop truck truly trunk trust truth tulip twice twist ultra uncle under union unite unity until upper upset urban usage usual utter vague valid value vapor vault venue verse video vinyl viral virus visit vital vivid vocal voice voter wagon waist waste watch water weary wedge weigh weird whale wheat wheel where while whisk white whole whose widow width witch woman world worry worse worst worth would wound wrist write wrong yacht yield young yours youth zebra zero zone`.split(' '))].filter(word => /^[a-z]{5}$/.test(word));

function wordFeedback(secret, guess) {
  const result = Array(5).fill('absent');
  const counts = {};
  for (let i = 0; i < 5; i++) {
    if (secret[i] === guess[i]) result[i] = 'correct';
    else counts[secret[i]] = (counts[secret[i]] || 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    if (result[i] === 'correct') continue;
    const letter = guess[i];
    if (counts[letter] > 0) { result[i] = 'present'; counts[letter]--; }
  }
  return result;
}

const Combo = {
  bet: 50,
  active: false,
  secret: '',
  guess: [],
  history: [],
  guesses: 0,
  roundBet: 0,
  betControl: null,

  init() {
    this.betControl = mountBetControl($('#comboBetControl'), {
      min: 10, max: 100000, step: 10, value: this.bet,
      onChange: value => { this.bet = value; }
    });
    $('#comboPalette').addEventListener('click', event => {
      const btn = event.target.closest('[data-letter]');
      if (btn) this.addLetter(btn.dataset.letter);
    });
    $('#comboClearBtn').addEventListener('click', () => this.backspace());
    $('#comboSubmitBtn').addEventListener('click', () => this.submit());
    $('#comboStartBtn').addEventListener('click', () => this.start());
    window.addEventListener('keydown', event => {
      if (!$('#view-combo').classList.contains('active')) return;
      if ($('#modalRoot').children.length) return;
      if (event.key === 'Enter') { event.preventDefault(); this.submit(); }
      else if (event.key === 'Backspace') { event.preventDefault(); this.backspace(); }
      else if (/^[a-zA-Z]$/.test(event.key)) this.addLetter(event.key.toLowerCase());
    });
    this.renderKeyboard();
    this.renderGuess();
    this.renderSecret();
    this.renderPayouts();
    this.renderHistory();
  },

  addLetter(letter) {
    if (!this.active || this.guess.length >= 5) return;
    this.guess.push(letter);
    Sound.click();
    this.renderGuess();
  },

  backspace() {
    if (!this.active || !this.guess.length) return;
    this.guess.pop();
    Sound.click();
    this.renderGuess();
  },

  keyStatuses() {
    const status = {};
    for (const row of this.history) {
      row.word.split('').forEach((letter, index) => {
        const fb = row.feedback[index];
        if (fb === 'correct') status[letter] = 'correct';
        else if (fb === 'present' && status[letter] !== 'correct') status[letter] = 'present';
        else if (!status[letter]) status[letter] = 'absent';
      });
    }
    return status;
  },

  renderKeyboard() {
    const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    const status = this.keyStatuses();
    $('#comboPalette').innerHTML = rows.map(row =>
      `<div class="keyboard-row">${[...row].map(letter =>
        `<button class="combo-key ${status[letter] || ''}" data-letter="${letter}">${letter}</button>`).join('')}</div>`).join('');
    $$('#comboPalette [data-letter]').forEach(btn => {
      btn.disabled = !this.active || this.guess.length >= 5;
    });
  },

  renderGuess() {
    $('#comboGuess').innerHTML = Array.from({ length: 5 }, (_, index) =>
      `<div class="word-tile ${this.guess[index] ? 'filled' : ''}">${this.guess[index] || ''}</div>`).join('');
    $('#comboSubmitBtn').disabled = !this.active || this.guess.length !== 5;
    $('#comboClearBtn').disabled = !this.active || this.guess.length === 0;
    this.renderKeyboard();
  },

  renderSecret(reveal = false) {
    const show = reveal || (!this.active && this.secret);
    $('#comboSecret').innerHTML = Array.from({ length: 5 }, (_, index) =>
      `<div class="secret-slot">${show ? (this.secret[index] || '').toUpperCase() : '?'}</div>`).join('');
  },

  renderPayouts(highlight = 0) {
    $('#comboPayouts').innerHTML = COMBO_MULTS.map((mult, index) =>
      `<div class="combo-pay ${highlight === index + 1 ? 'current' : ''}"><span>${index + 1} guess${index ? 'es' : ''}</span><b>${mult}×</b></div>`).join('');
  },

  renderHistory() {
    if (!this.history.length) {
      $('#comboHistory').innerHTML = '<span class="combo-history-empty">No guesses yet.</span>';
      return;
    }
    $('#comboHistory').innerHTML = this.history.map(row =>
      `<div class="word-history-row">${row.word.split('').map((letter, index) =>
        `<span class="word-tile ${row.feedback[index]}">${letter}</span>`).join('')}</div>`).join('');
  },

  start() {
    if (this.active) return;
    if (!wager(this.bet)) return;
    this.active = true;
    this.roundBet = this.bet;
    this.secret = pick(COMBO_WORDS);
    this.guess = [];
    this.history = [];
    this.guesses = 0;
    setBetControlDisabled($('#comboBetControl'), true);
    $('#comboStartBtn').disabled = true;
    this.renderSecret();
    this.renderGuess();
    this.renderPayouts(1);
    this.renderHistory();
    $('#comboResult').textContent = 'Guess the five-letter word.';
    Sound.click();
  },

  submit() {
    if (!this.active || this.guess.length !== 5) return;
    const word = this.guess.join('');
    const feedback = wordFeedback(this.secret, word);
    this.guesses++;
    this.history.push({ word, feedback });
    this.guess = [];
    this.renderHistory();
    this.renderGuess();
    if (word === this.secret) { this.finish(true); return; }
    if (this.guesses >= COMBO_ROWS) { this.finish(false); return; }
    this.renderPayouts(this.guesses + 1);
    const green = feedback.filter(f => f === 'correct').length;
    const yellow = feedback.filter(f => f === 'present').length;
    $('#comboResult').textContent = `${green} green · ${yellow} yellow. ${COMBO_ROWS - this.guesses} left.`;
    Sound.tick();
  },

  finish(won) {
    this.active = false;
    const mult = won ? COMBO_MULTS[this.guesses - 1] : 0;
    const payout = Math.round(this.roundBet * mult);
    if (payout) awardChips(payout);
    state.stats.comboRounds++;
    if (won) {
      state.stats.comboBest = Math.max(state.stats.comboBest, mult);
      if (!state.stats.comboFastest || this.guesses < state.stats.comboFastest) state.stats.comboFastest = this.guesses;
    }
    const net = payout - this.roundBet;
    $('#comboResult').textContent = won
      ? `Solved in ${this.guesses} · ${mult}× · ${net >= 0 ? '+' : ''}${fmt(net)} chips`
      : `The word was ${this.secret.toUpperCase()}.`;
    this.renderSecret(true);
    this.renderPayouts(won ? this.guesses : 0);
    this.renderGuess();
    setBetControlDisabled($('#comboBetControl'), false);
    $('#comboStartBtn').disabled = false;
    if (won) Sound.win(payout); else Sound.lose();
    checkAchievements();
    updateChrome();
  }
};

/* ============================================================
   CRAPS
   ============================================================ */
const Craps = {
  bet: 50,
  side: 'pass',
  point: 0,
  phase: 'come',
  active: false,
  rolling: false,
  roundBet: 0,
  betControl: null,
  history: [],

  init() {
    this.betControl = mountBetControl($('#crapsBetControl'), {
      min: 10, max: 500000, step: 10, value: this.bet,
      onChange: value => { this.bet = value; }
    });
    $('#crapsChoices').addEventListener('click', event => {
      const btn = event.target.closest('[data-craps]');
      if (!btn || this.active || this.rolling) return;
      this.side = btn.dataset.craps;
      $$('#crapsChoices .choice').forEach(choice => choice.classList.toggle('active', choice === btn));
      Sound.click();
    });
    $('#crapsRollBtn').addEventListener('click', () => this.roll());
    this.renderDice([1, 2]);
    this.update();
  },

  renderDice(values) {
    $('#crapsDice').innerHTML = values.map(value =>
      `<div class="die craps-die" data-value="${value}">${dieFaceHTML(value)}</div>`).join('');
  },

  roll() {
    if (this.rolling) return;
    if (!this.active) {
      if (!wager(this.bet)) return;
      this.active = true;
      this.roundBet = this.bet;
      this.point = 0;
      this.phase = 'come';
    }
    this.rolling = true;
    $('#crapsRollBtn').disabled = true;
    $('#crapsChoices').classList.add('disabled');
    setBetControlDisabled($('#crapsBetControl'), true);
    const spinner = setInterval(() => this.renderDice([randInt(1, 6), randInt(1, 6)]), 80);
    setTimeout(() => {
      clearInterval(spinner);
      const d1 = randInt(1, 6);
      const d2 = randInt(1, 6);
      this.renderDice([d1, d2]);
      this.rolling = false;
      $('#crapsRollBtn').disabled = false;
      state.stats.crapsRolls++;
      this.resolve(d1 + d2);
    }, 620);
  },

  resolve(total) {
    let result = '';
    let text = '';
    if (this.phase === 'come') {
      if (total === 7 || total === 11) { result = this.side === 'pass' ? 'win' : 'lose'; text = `Natural ${total}.`; }
      else if (total === 2 || total === 3) { result = this.side === 'pass' ? 'lose' : 'win'; text = `Craps ${total}.`; }
      else if (total === 12) { result = this.side === 'pass' ? 'lose' : 'push'; text = 'Boxcars 12.'; }
      else {
        this.point = total;
        this.phase = 'point';
        $('#crapsMessage').textContent = `Point is ${total}. Roll it again before a 7.`;
        this.update();
        Sound.point();
        return;
      }
    } else if (total === this.point) {
      result = this.side === 'pass' ? 'win' : 'lose';
      text = `Point ${total} made.`;
    } else if (total === 7) {
      result = this.side === 'pass' ? 'lose' : 'win';
      text = 'Seven out.';
    } else {
      $('#crapsMessage').textContent = `Rolled ${total}. Point ${this.point} stands.`;
      Sound.tick();
      return;
    }
    this.settle(result, total, text);
  },

  settle(result, total, prefix) {
    let payout = 0;
    if (result === 'win') {
      payout = this.roundBet * 2;
      state.stats.crapsWins++;
      if (this.side === 'pass' && this.phase === 'point') state.stats.crapsPointWins++;
    } else if (result === 'push') {
      payout = this.roundBet;
    }
    if (payout) awardChips(payout);
    const msg = $('#crapsMessage');
    msg.textContent = `${prefix} ${result === 'win' ? `You win ${fmt(payout - this.roundBet)}` : result === 'push' ? 'Bet returned.' : 'You lose.'}`;
    msg.className = 'bj-message ' + (result === 'win' ? 'win' : result === 'lose' ? 'lose' : '');
    this.history.unshift({ total, result });
    this.history = this.history.slice(0, 10);
    this.renderHistory();
    this.active = false;
    this.point = 0;
    this.phase = 'come';
    setBetControlDisabled($('#crapsBetControl'), false);
    this.update();
    if (result === 'win') { Sound.win(payout); if (owns('confetti')) FX.confetti(40); }
    else if (result === 'push') Sound.push();
    else Sound.lose();
    checkAchievements();
    updateChrome();
  },

  renderHistory() {
    $('#crapsHistory').innerHTML = this.history.length
      ? this.history.map(row => `<span class="history-mini ${row.result === 'win' ? 'win' : ''}">${row.total}</span>`).join('')
      : '<span class="empty-note">No rolls yet.</span>';
  },

  update() {
    const puck = $('#crapsPoint');
    puck.classList.toggle('on', this.point > 0);
    puck.querySelector('b').textContent = this.point > 0 ? this.point : 'OFF';
    $('#crapsRollBtn').textContent = this.phase === 'point' ? 'Roll the point' : 'Roll';
    $('#crapsChoices').classList.toggle('disabled', this.active || this.rolling);
  }
};

/* ============================================================
   KENO
   ============================================================ */
const KENO_PAYTABLE = { 0: 2, 2: 0.2, 3: 0.5, 4: 1, 5: 2, 6: 6, 7: 30, 8: 200, 9: 2000, 10: 20000 };

const Keno = {
  bet: 50,
  picks: new Set(),
  drawn: [],
  drawing: false,
  betControl: null,

  init() {
    this.betControl = mountBetControl($('#kenoBetControl'), {
      min: 10, max: 100000, step: 10, value: this.bet,
      onChange: value => { this.bet = value; }
    });
    $('#kenoGrid').addEventListener('click', event => {
      const btn = event.target.closest('[data-num]');
      if (!btn || this.drawing) return;
      const number = Number(btn.dataset.num);
      if (this.picks.has(number)) this.picks.delete(number);
      else if (this.picks.size < 10) this.picks.add(number);
      else { toast('Ten picks max. Deselect one first.', 'bad', '·'); return; }
      if (this.drawn.length) {
        this.drawn = [];
        this.renderDrawn();
        this.renderPaytable();
        $('#kenoResult').textContent = 'Pick 10 numbers to start.';
      }
      Sound.click();
      this.renderGrid();
      this.updatePanel();
    });
    $('#kenoDrawBtn').addEventListener('click', () => this.draw());
    $('#kenoQuickBtn').addEventListener('click', () => this.quickPick());
    $('#kenoClearBtn').addEventListener('click', () => this.clear());
    this.renderGrid();
    this.renderDrawn();
    this.renderPaytable();
    this.updatePanel();
  },

  renderGrid() {
    $('#kenoGrid').innerHTML = Array.from({ length: 80 }, (_, index) => index + 1).map(number => {
      const picked = this.picks.has(number);
      const drawn = this.drawn.includes(number);
      const hit = picked && drawn;
      return `<button class="keno-num ${picked ? 'picked' : ''} ${drawn ? 'drawn' : ''} ${hit ? 'hit' : ''}" data-num="${number}" ${this.drawing ? 'disabled' : ''}>${number}</button>`;
    }).join('');
  },

  renderDrawn() {
    $('#kenoDrawn').innerHTML = this.drawn.length
      ? this.drawn.map(number => `<span class="keno-ball ${this.picks.has(number) ? 'hit' : ''}">${number}</span>`).join('')
      : '<span class="empty-note">Draw 20 of 80 numbers.</span>';
  },

  renderPaytable(hits = null) {
    const keys = [10, 9, 8, 7, 6, 5, 4, 3, 2, 0];
    $('#kenoPaytable').innerHTML = keys.map(key =>
      `<div class="keno-pay ${hits === key ? 'current' : ''}"><span>${key} hit${key === 1 ? '' : 's'}</span><b>${KENO_PAYTABLE[key] ? KENO_PAYTABLE[key] + '×' : '–'}</b></div>`).join('');
  },

  updatePanel() {
    $('#kenoPicked').textContent = this.picks.size;
    $('#kenoDrawBtn').disabled = this.drawing || this.picks.size !== 10;
    $('#kenoQuickBtn').disabled = this.drawing;
    $('#kenoClearBtn').disabled = this.drawing;
  },

  quickPick() {
    if (this.drawing) return;
    this.picks = new Set();
    const pool = Array.from({ length: 80 }, (_, index) => index + 1);
    while (this.picks.size < 10) this.picks.add(pick(pool));
    this.drawn = [];
    this.renderGrid();
    this.renderDrawn();
    this.renderPaytable();
    this.updatePanel();
    $('#kenoResult').textContent = 'Quick pick loaded. Draw when ready.';
    Sound.click();
  },

  clear() {
    if (this.drawing) return;
    this.picks = new Set();
    this.drawn = [];
    this.renderGrid();
    this.renderDrawn();
    this.renderPaytable();
    this.updatePanel();
    $('#kenoResult').textContent = 'Pick 10 numbers to start.';
    Sound.click();
  },

  draw() {
    if (this.drawing || this.picks.size !== 10) return;
    const bet = this.bet;
    if (!wager(bet)) return;
    this.drawing = true;
    this.drawn = [];
    setBetControlDisabled($('#kenoBetControl'), true);
    this.updatePanel();
    this.renderGrid();
    this.renderDrawn();
    this.renderPaytable();
    $('#kenoResult').textContent = 'Drawing…';
    const pool = Array.from({ length: 80 }, (_, index) => index + 1);
    const drawn = shuffle(pool).slice(0, 20);
    let index = 0;
    const timer = setInterval(() => {
      this.drawn.push(drawn[index++]);
      this.renderGrid();
      this.renderDrawn();
      Sound.tick();
      if (index >= 20) {
        clearInterval(timer);
        this.resolve(bet);
      }
    }, 55);
  },

  resolve(bet) {
    const hits = this.drawn.filter(number => this.picks.has(number)).length;
    const mult = KENO_PAYTABLE[hits] || 0;
    const payout = Math.round(bet * mult);
    if (payout) awardChips(payout);
    state.stats.kenoGames++;
    state.stats.kenoBest = Math.max(state.stats.kenoBest, mult);
    this.drawing = false;
    setBetControlDisabled($('#kenoBetControl'), false);
    this.renderGrid();
    this.renderPaytable(hits);
    this.updatePanel();
    $('#kenoResult').textContent = `${hits} hit${hits === 1 ? '' : 's'} · ${mult ? mult + '× · +' + fmt(payout) : 'no pay'}`;
    if (payout) { Sound.win(payout); if (mult >= 6 && owns('confetti')) FX.confetti(45); }
    else Sound.lose();
    checkAchievements();
    updateChrome();
  }
};

/* ============================================================
   ARCADE · VAULT BIRD
   ============================================================ */
const Arcade = {
  canvas: null,
  ctx: null,
  raf: null,
  running: false,
  score: 0,
  pipes: [],
  spawnTimer: 0,
  lastTime: 0,
  wing: 0,
  stars: [],
  bird: { x: 120, y: 300, vy: 0, r: 15, rot: 0 },
  gravity: 1400,
  flapV: -430,
  speed: 165,
  gap: 168,
  pipeW: 68,
  selected: 'coin',

  initTabs() {
    $('#arcadeTabs').addEventListener('click', event => {
      const tab = event.target.closest('[data-arcade]');
      if (tab) this.select(tab.dataset.arcade);
    });
    this.updateHubLocks();
  },

  select(id) {
    if (id === 'bird' && !owns('vault-bird')) {
      toast('Vault Bird is locked. Find the cabinet in the boutique.', 'gold', '🔒');
      Sound.error();
      return;
    }
    if (id === 'plinko' && !owns('plinko')) {
      toast('Plinko is locked. The board is in the boutique.', 'gold', '🔒');
      Sound.error();
      return;
    }
    this.selected = id;
    $$('.arcade-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.arcade === id));
    $$('.arcade-panel').forEach(panel => panel.classList.toggle('active', panel.dataset.arcadePanel === id));
    if (id !== 'bird') this.stop();
    if (id !== 'breaker') Breaker.stop();
    if (id !== 'snake') SnakeGame.stop();
    if (id === 'plinko') setTimeout(() => Plinko.resize(), 30);
    Sound.click();
  },

  updateHubLocks() {
    const birdLock = $('[data-lock="bird"]');
    if (birdLock) birdLock.classList.toggle('hidden', owns('vault-bird'));
    const plinkoLock = $('[data-lock="plinko"]');
    if (plinkoLock) plinkoLock.classList.toggle('hidden', owns('plinko'));
  },

  init() {
    this.canvas = $('#birdCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.stars = Array.from({ length: 60 }, () => ({
      x: rand(0, 480), y: rand(0, 500), r: rand(0.6, 2), a: rand(0.2, 0.9), p: rand(0, 6)
    }));
    $('#birdPlayBtn').addEventListener('click', () => this.start());
    $('#birdOverlay').addEventListener('click', event => {
      if (event.target.closest('[data-bird="play"]')) this.start();
    });
    this.canvas.addEventListener('pointerdown', event => { event.preventDefault(); this.flap(); });
    window.addEventListener('keydown', event => {
      if ((event.code === 'Space' || event.code === 'ArrowUp') && $('#view-arcade').classList.contains('active')) {
        event.preventDefault();
        this.flap();
      }
    });
    this.initTabs();
    this.refreshAll();
    this.draw();
  },

  refreshAll() {
    const unlocked = owns('vault-bird');
    $('#birdHigh').textContent = state.stats.birdHigh;
    const daily = state.birdDaily && state.birdDaily.date === todayKey() ? state.birdDaily.earned : 0;
    $('#birdEarned').textContent = `${fmt(daily)} / 300`;
    $('#birdPlayBtn').classList.toggle('hidden', !unlocked);
    $('#birdShopBtn').classList.toggle('hidden', unlocked);
    if (!unlocked) this.showOverlay('locked');
    else if (!this.running) this.showOverlay('idle');
  },

  showOverlay(kind) {
    const overlay = $('#birdOverlay');
    const content = $('#birdOverlayContent');
    overlay.classList.remove('hidden');
    if (kind === 'locked') {
      content.innerHTML = `
        <span class="eyebrow">Cabinet locked</span>
        <h2>Vault Bird</h2>
        <p>Unlock the cabinet in the boutique, then flap for chips.</p>
        <button class="btn btn-primary" data-go="shop">Visit boutique</button>`;
    } else if (kind === 'over') {
      const daily = state.birdDaily && state.birdDaily.date === todayKey() ? state.birdDaily.earned : 0;
      content.innerHTML = `
        <span class="eyebrow">Flight over</span>
        <div class="big-score">${this.score}</div>
        <p>${this.lastEarned ? `+${fmt(this.lastEarned)} chips` : 'No tickets this time.'} · High score ${state.stats.birdHigh} · Today ${fmt(daily)} / 300</p>
        <button class="btn btn-primary" data-bird="play">Fly again</button>`;
    } else {
      content.innerHTML = `
        <span class="eyebrow">Cabinet ready</span>
        <h2>Vault Bird</h2>
        <p>Every pipe is 10 chips, up to 300 a day. Tap, click or press space to flap.</p>
        <button class="btn btn-primary" data-bird="play">Insert coin</button>`;
    }
    this.draw();
  },

  start() {
    if (!owns('vault-bird')) { go('shop'); return; }
    if (this.running) return;
    this.running = true;
    this.score = 0;
    this.lastEarned = 0;
    this.pipes = [];
    this.spawnTimer = 0;
    this.bird.y = 300;
    this.bird.vy = -180;
    this.bird.rot = 0;
    this.wing = 0;
    $('#birdOverlay').classList.add('hidden');
    this.lastTime = performance.now();
    this.raf = requestAnimationFrame(t => this.loop(t));
    Sound.click();
  },

  stop() {
    if (!this.running) return;
    this.running = false;
    cancelAnimationFrame(this.raf);
    if (owns('vault-bird')) this.showOverlay('idle');
  },

  flap() {
    if (!this.running) return;
    this.bird.vy = this.flapV;
    this.wing = 1;
    Sound.flap();
  },

  loop(now) {
    if (!this.running) return;
    const dt = Math.min((now - this.lastTime) / 1000, 0.033);
    this.lastTime = now;
    this.update(dt);
    this.draw();
    if (this.running) this.raf = requestAnimationFrame(t => this.loop(t));
  },

  update(dt) {
    const bird = this.bird;
    bird.vy += this.gravity * dt;
    bird.y += bird.vy * dt;
    bird.rot = clamp(bird.vy / 700, -0.5, 1.1);
    this.wing = Math.max(0, this.wing - dt * 3);

    this.spawnTimer += dt;
    if (this.spawnTimer > 1.55) {
      this.spawnTimer = 0;
      const gapY = rand(110, 640 - this.gap - 100);
      this.pipes.push({ x: 500, gapY, scored: false });
    }
    for (const pipe of this.pipes) pipe.x -= this.speed * dt;
    this.pipes = this.pipes.filter(pipe => pipe.x + this.pipeW > -20);

    if (bird.y > 640 - 40 || bird.y < 0) { this.gameOver(); return; }
    for (const pipe of this.pipes) {
      if (!pipe.scored && pipe.x + this.pipeW < bird.x) {
        pipe.scored = true;
        this.score++;
        Sound.point();
        if (this.score % 5 === 0) FX.burst(240, 120, { count: 14, power: 4, size: 2.5, life: 40 });
      }
      const hitX = bird.x + bird.r > pipe.x && bird.x - bird.r < pipe.x + this.pipeW;
      const hitY = bird.y - bird.r < pipe.gapY || bird.y + bird.r > pipe.gapY + this.gap;
      if (hitX && hitY) { this.gameOver(); return; }
    }
  },

  gameOver() {
    if (!this.running) return;
    this.running = false;
    cancelAnimationFrame(this.raf);
    const day = todayKey();
    if (!state.birdDaily || state.birdDaily.date !== day) state.birdDaily = { date: day, earned: 0 };
    const remaining = Math.max(0, 300 - state.birdDaily.earned);
    const earned = Math.min(this.score * 10, remaining);
    this.lastEarned = earned;
    if (earned > 0) {
      state.birdDaily.earned += earned;
      state.chips += earned;
      state.stats.totalWon += earned;
      updateChipsUI();
    }
    state.stats.birdHigh = Math.max(state.stats.birdHigh, this.score);
    saveState();
    this.refreshAll();
    this.showOverlay('over');
    checkAchievements();
    updateChrome();
    Sound.gameOver();
  },

  draw() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = 480;
    const h = 640;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#07101f');
    sky.addColorStop(0.55, '#0d1830');
    sky.addColorStop(1, '#1c1830');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const time = performance.now();
    for (const star of this.stars) {
      ctx.globalAlpha = star.a * (0.6 + 0.4 * Math.sin(time / 900 + star.p));
      ctx.fillStyle = '#dfe8ff';
      ctx.fillRect(star.x, star.y, star.r, star.r);
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = 'rgba(244,201,93,.1)';
    ctx.beginPath(); ctx.arc(392, 92, 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(244,201,93,.85)';
    ctx.beginPath(); ctx.arc(392, 92, 27, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#070c15';
    const buildings = [[0, 520, 60, 120], [55, 480, 48, 160], [100, 545, 55, 95], [150, 510, 42, 130], [188, 555, 62, 85], [245, 500, 48, 140], [288, 540, 58, 100], [342, 515, 45, 125], [384, 550, 60, 90], [440, 505, 40, 135]];
    for (const [x, y, bw, bh] of buildings) {
      ctx.fillRect(x, y, bw, bh);
      ctx.fillStyle = 'rgba(244,201,93,.16)';
      for (let wy = y + 14; wy < y + bh - 10; wy += 22) {
        for (let wx = x + 8; wx < x + bw - 8; wx += 16) {
          if ((wx + wy) % 3 === 0) ctx.fillRect(wx, wy, 4, 6);
        }
      }
      ctx.fillStyle = '#070c15';
    }

    for (const pipe of this.pipes) {
      const grad = ctx.createLinearGradient(pipe.x, 0, pipe.x + this.pipeW, 0);
      grad.addColorStop(0, '#102418');
      grad.addColorStop(0.45, '#2a6b45');
      grad.addColorStop(1, '#0d1f14');
      ctx.fillStyle = grad;
      this.roundRect(ctx, pipe.x, -20, this.pipeW, pipe.gapY + 20, 8);
      ctx.fill();
      this.roundRect(ctx, pipe.x, pipe.gapY + this.gap, this.pipeW, h - (pipe.gapY + this.gap), 8);
      ctx.fill();
      ctx.fillStyle = 'rgba(244,201,93,.75)';
      ctx.fillRect(pipe.x - 3, pipe.gapY - 9, this.pipeW + 6, 9);
      ctx.fillRect(pipe.x - 3, pipe.gapY + this.gap, this.pipeW + 6, 9);
      ctx.fillStyle = 'rgba(255,255,255,.08)';
      ctx.fillRect(pipe.x + 7, 0, 3, pipe.gapY - 9);
    }

    ctx.fillStyle = '#060a12';
    ctx.fillRect(0, h - 36, w, 36);
    ctx.fillStyle = 'rgba(244,201,93,.22)';
    ctx.fillRect(0, h - 36, w, 1);

    const bird = this.bird;
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate(bird.rot);
    ctx.shadowColor = 'rgba(244,201,93,.5)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#f4c95d';
    ctx.beginPath(); ctx.arc(0, 0, bird.r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffe9a8';
    const wingY = this.wing > 0 ? -5 : 3;
    ctx.beginPath(); ctx.ellipse(-3, wingY, 9, 5.5, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1305';
    ctx.beginPath(); ctx.arc(6, -4, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff9d5c';
    ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(20, 3); ctx.lineTo(13, 6); ctx.closePath(); ctx.fill();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = '800 46px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(this.score, w / 2, 74);
    ctx.font = '600 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,.4)';
    ctx.fillText('VAULT BIRD', w / 2, 96);
  },

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
};

/* ============================================================
   ARCADE · COIN FLIP
   ============================================================ */
const CoinFlip = {
  bet: 50,
  side: 'heads',
  flipping: false,
  history: [],
  betControl: null,

  init() {
    this.betControl = mountBetControl($('#coinBetControl'), {
      min: 10, max: 100000, step: 10, value: this.bet,
      onChange: value => { this.bet = value; }
    });
    $('#coinChoices').addEventListener('click', event => {
      const btn = event.target.closest('[data-side]');
      if (!btn || this.flipping) return;
      this.side = btn.dataset.side;
      $$('#coinChoices [data-side]').forEach(el => el.classList.toggle('active', el === btn));
      Sound.click();
    });
    $('#coinFlipBtn').addEventListener('click', () => this.flip());
  },

  flip() {
    if (this.flipping) return;
    const bet = this.bet;
    if (!wager(bet)) return;
    this.flipping = true;
    setBetControlDisabled($('#coinBetControl'), true);
    $('#coinFlipBtn').disabled = true;
    const result = Math.random() < 0.5 ? 'heads' : 'tails';
    const coin = $('#coinVisual');
    coin.style.transition = 'none';
    coin.style.transform = 'rotateY(0deg)';
    void coin.offsetWidth;
    coin.style.transition = '';
    coin.style.transform = `rotateY(${1800 + (result === 'tails' ? 180 : 0)}deg)`;
    Sound.spin();
    setTimeout(() => {
      const won = result === this.side;
      const payout = won ? Math.round(bet * 1.9) : 0;
      if (payout) awardChips(payout);
      const label = result === 'heads' ? 'Heads' : 'Tails';
      const res = $('#coinResult');
      res.textContent = `${label} · ${won ? 'you win ' + fmt(payout) : 'no luck'}`;
      res.className = 'arcade-result ' + (won ? 'win' : 'lose');
      this.history.unshift({ label, won });
      this.history = this.history.slice(0, 10);
      this.renderHistory();
      state.stats.coinFlips++;
      this.flipping = false;
      setBetControlDisabled($('#coinBetControl'), false);
      $('#coinFlipBtn').disabled = false;
      if (won) { Sound.win(payout); if (owns('confetti')) FX.confetti(30); }
      else Sound.lose();
      checkAchievements();
      updateChrome();
    }, 1200);
  },

  renderHistory() {
    $('#coinHistory').innerHTML = this.history.length
      ? this.history.map(h => `<span class="history-mini ${h.won ? 'win' : ''}">${h.label[0]}</span>`).join('')
      : '<span class="empty-note">No flips yet.</span>';
  }
};

/* ============================================================
   ARCADE · LUCKY WHEEL
   ============================================================ */
const LuckyWheel = {
  bet: 50,
  spinning: false,
  rotation: 0,
  history: [],
  betControl: null,

  init() {
    this.betControl = mountBetControl($('#wheelBetControl'), {
      min: 10, max: 100000, step: 10, value: this.bet,
      onChange: value => { this.bet = value; }
    });
    this.build();
    $('#wheelSpinBtn').addEventListener('click', () => this.spin());
  },

  build() {
    const segment = 360 / LUCKY_WHEEL_SEGMENTS.length;
    const wheel = $('#luckyWheel');
    wheel.style.background = `conic-gradient(${LUCKY_WHEEL_SEGMENTS.map((seg, index) =>
      `${seg.color} ${index * segment}deg ${(index + 1) * segment}deg`).join(',')})`;
    wheel.innerHTML = LUCKY_WHEEL_SEGMENTS.map((seg, index) => {
      const angle = (index + 0.5) * segment;
      const rad = (angle - 90) * Math.PI / 180;
      const x = 50 + 37 * Math.cos(rad);
      const y = 50 + 37 * Math.sin(rad);
      return `<span class="mini-wheel-label" style="left:${x}%;top:${y}%;transform:translate(-50%,-50%) rotate(${angle}deg)">${seg.label}</span>`;
    }).join('');
  },

  spin() {
    if (this.spinning) return;
    const bet = this.bet;
    if (!wager(bet)) return;
    this.spinning = true;
    setBetControlDisabled($('#wheelBetControl'), true);
    $('#wheelSpinBtn').disabled = true;
    const index = randInt(0, LUCKY_WHEEL_SEGMENTS.length - 1);
    const segment = 360 / LUCKY_WHEEL_SEGMENTS.length;
    const desired = (360 - (index * segment + segment / 2)) % 360;
    const current = ((this.rotation % 360) + 360) % 360;
    const delta = (desired - current + 360) % 360;
    this.rotation += 360 * 5 + delta;
    $('#luckyWheel').style.transform = `rotate(${this.rotation}deg)`;
    Sound.spin();
    setTimeout(() => {
      const prize = LUCKY_WHEEL_SEGMENTS[index];
      const payout = Math.round(bet * prize.mult);
      if (payout) awardChips(payout);
      const res = $('#wheelResult');
      res.textContent = `${prize.label} · ${payout ? 'you win ' + fmt(payout) : 'no return'}`;
      res.className = 'arcade-result ' + (payout ? 'win' : 'lose');
      this.history.unshift(prize.label);
      this.history = this.history.slice(0, 10);
      $('#wheelHistory').innerHTML = this.history.map(h =>
        `<span class="history-mini ${parseFloat(h) >= 2 ? 'win' : ''}">${h}</span>`).join('');
      state.stats.wheelSpins++;
      state.stats.wheelBest = Math.max(state.stats.wheelBest, prize.mult);
      this.spinning = false;
      setBetControlDisabled($('#wheelBetControl'), false);
      $('#wheelSpinBtn').disabled = false;
      if (payout) {
        Sound.win(payout);
        if (prize.mult >= 2 && owns('confetti')) FX.confetti(35);
      } else {
        Sound.lose();
      }
      checkAchievements();
      updateChrome();
    }, 3300);
  }
};

/* ============================================================
   ARCADE · PLINKO
   ============================================================ */
const Plinko = {
  canvas: null,
  ctx: null,
  bet: 50,
  w: 0,
  h: 0,
  dpr: 1,
  rows: 8,
  spacing: 0,
  top: 0,
  rowGap: 0,
  bucketY: 0,
  gravity: 1500,
  pegs: [],
  ballR: 6,
  pegR: 4,
  accumulator: 0,
  lastTime: 0,
  balls: [],
  raf: null,
  flash: {},
  flashTimer: null,
  flashTextTimer: null,
  history: [],
  betControl: null,

  init() {
    this.canvas = $('#plinkoCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.betControl = mountBetControl($('#plinkoBetControl'), {
      min: 10, max: 100000, step: 10, value: this.bet,
      onChange: value => { this.bet = value; }
    });
    $('#plinkoDropBtn').addEventListener('click', () => this.drop());
    window.addEventListener('resize', () => this.resize());
  },

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = rect.width;
    this.h = rect.height;
    this.canvas.width = Math.floor(this.w * this.dpr);
    this.canvas.height = Math.floor(this.h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.spacing = this.w / (this.rows + 2);
    this.top = this.h * 0.12;
    this.rowGap = (this.h * 0.66) / this.rows;
    this.bucketY = this.top + this.rows * this.rowGap + 16;
    this.ballR = clamp(this.spacing * 0.13, 4.5, 8);
    this.pegR = Math.max(2.6, this.spacing * 0.075);
    this.pegs = [];
    for (let row = 0; row < this.rows; row++) {
      const count = row + 2;
      const y = this.top + row * this.rowGap;
      const startX = this.centerX() - (count - 1) * this.spacing / 2;
      for (let i = 0; i < count; i++) this.pegs.push({ x: startX + i * this.spacing, y });
    }
    this.balls.forEach(ball => { ball.r = this.ballR; });
    this.draw();
  },

  centerX() { return this.w / 2; },

  drop() {
    if (!owns('plinko')) {
      toast('Plinko is locked. Find the board in the boutique.', 'gold', '🔒');
      return;
    }
    if (this.w < 20) this.resize();
    if (this.w < 20) return;
    if (this.balls.length >= 24) {
      toast('Give the board a second to clear.', 'bad', '·');
      return;
    }
    const bet = this.bet;
    if (!wager(bet)) return;

    this.balls.push({
      x: this.centerX() + rand(-2.5, 2.5),
      y: this.top,
      vx: rand(-45, 45),
      vy: 40,
      r: this.ballR,
      bet,
      trail: [],
      landed: false,
      bucket: 0
    });
    Sound.chip();
    if (!this.raf) {
      this.lastTime = performance.now();
      this.accumulator = 0;
      this.raf = requestAnimationFrame(t => this.animate(t));
    }
  },

  animate(now) {
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.accumulator += dt;
    const step = 1 / 120;
    let iterations = 0;
    while (this.accumulator >= step && iterations < 8) {
      this.physicsStep(step);
      this.accumulator -= step;
      iterations++;
    }
    const landed = this.balls.filter(ball => ball.landed);
    this.balls = this.balls.filter(ball => !ball.landed);
    this.draw();
    landed.forEach(ball => this.finish(ball));
    if (this.balls.length) this.raf = requestAnimationFrame(t => this.animate(t));
    else {
      this.raf = null;
      this.accumulator = 0;
    }
  },

  physicsStep(dt) {
    for (const ball of this.balls) {
      ball.vy += this.gravity * dt;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;

      const left = 6 + ball.r;
      const right = this.w - 6 - ball.r;
      if (ball.x < left) { ball.x = left; ball.vx = Math.abs(ball.vx) * 0.55; }
      if (ball.x > right) { ball.x = right; ball.vx = -Math.abs(ball.vx) * 0.55; }

      for (const peg of this.pegs) {
        const dx = ball.x - peg.x;
        const dy = ball.y - peg.y;
        const minDist = ball.r + this.pegR;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < minDist * minDist && dist2 > 0.0001) {
          const dist = Math.sqrt(dist2);
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;
          ball.x += nx * overlap;
          ball.y += ny * overlap;
          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            const restitution = 0.2;
            ball.vx -= (1 + restitution) * vn * nx;
            ball.vy -= (1 + restitution) * vn * ny;
            ball.vx = ball.vx * 0.7 + rand(-20, 20);
            ball.vy = Math.max(ball.vy * 0.8, 40);
          }
        }
      }

      ball.vx *= 0.982;

      const speed = Math.hypot(ball.vx, ball.vy);
      if (speed > 900) {
        ball.vx *= 900 / speed;
        ball.vy *= 900 / speed;
      }

      ball.trail.push({ x: ball.x, y: ball.y, life: 14 });
      ball.trail.forEach(point => point.life--);
      ball.trail = ball.trail.filter(point => point.life > 0);

      if (ball.y >= this.bucketY) {
        ball.landed = true;
        ball.bucket = clamp(Math.round((ball.x - this.centerX()) / this.spacing + this.rows / 2), 0, this.rows);
      }
    }

    for (let i = 0; i < this.balls.length; i++) {
      for (let j = i + 1; j < this.balls.length; j++) {
        const a = this.balls[i];
        const b = this.balls[j];
        if (a.landed || b.landed) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.r + b.r;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < minDist * minDist && dist2 > 0.0001) {
          const dist = Math.sqrt(dist2);
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) / 2;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;
          const rvn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rvn < 0) {
            const impulse = -(1 + 0.35) * rvn / 2;
            a.vx -= impulse * nx;
            a.vy -= impulse * ny;
            b.vx += impulse * nx;
            b.vy += impulse * ny;
          }
        }
      }
    }
  },

  finish(ball) {
    const mult = PLINKO_MULTIPLIERS[ball.bucket];
    const payout = Math.round(ball.bet * mult);
    if (payout) awardChips(payout);
    state.stats.plinkoDrops++;
    state.stats.plinkoBest = Math.max(state.stats.plinkoBest, mult);
    this.flash[ball.bucket] = performance.now() + 900;
    clearTimeout(this.flashTimer);
    this.flashTimer = setTimeout(() => { this.flash = {}; this.draw(); }, 950);
    const flash = $('#plinkoFlash');
    if (flash) {
      flash.textContent = `${mult}× · +${fmt(payout)}`;
      flash.classList.add('show');
      clearTimeout(this.flashTextTimer);
      this.flashTextTimer = setTimeout(() => flash.classList.remove('show'), 1000);
    }
    this.history.unshift(mult);
    this.history = this.history.slice(0, 10);
    $('#plinkoHistory').innerHTML = this.history.map(m =>
      `<span class="history-mini ${m >= 2 ? 'win' : ''} ${m >= 8 ? 'big' : ''}">${m}×</span>`).join('');
    if (payout) {
      Sound.win(payout);
      if (mult >= 3 && owns('confetti')) FX.confetti(28);
    } else {
      Sound.lose();
    }
    checkAchievements();
    updateChrome();
    this.draw();
  },

  draw() {
    if (!this.ctx || this.w < 20) return;
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    ctx.clearRect(0, 0, w, h);

    const bg = ctx.createRadialGradient(w / 2, h * 0.3, 10, w / 2, h * 0.3, h * 0.75);
    bg.addColorStop(0, 'rgba(244,201,93,.07)');
    bg.addColorStop(1, 'rgba(244,201,93,0)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    for (const peg of this.pegs) {
      ctx.beginPath();
      ctx.arc(peg.x, peg.y, this.pegR * 0.8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(230,236,255,.6)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(peg.x, peg.y, this.pegR * 1.9, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(244,201,93,.07)';
      ctx.fill();
    }

    const buckets = this.rows + 1;
    const bucketWidth = this.spacing * 0.94;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < buckets; i++) {
      const x = this.centerX() + (i - this.rows / 2) * this.spacing;
      const mult = PLINKO_MULTIPLIERS[i];
      const active = (this.flash[i] || 0) > performance.now();
      const grad = ctx.createLinearGradient(0, this.bucketY, 0, this.bucketY + 32);
      const strength = Math.min(1, 0.16 + mult * 0.08);
      grad.addColorStop(0, `rgba(244,201,93,${active ? 0.92 : strength})`);
      grad.addColorStop(1, 'rgba(120,80,20,.22)');
      ctx.fillStyle = grad;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(x - bucketWidth / 2, this.bucketY, bucketWidth, 30, 6);
        ctx.fill();
      } else {
        ctx.fillRect(x - bucketWidth / 2, this.bucketY, bucketWidth, 30);
      }
      ctx.fillStyle = active ? '#171208' : 'rgba(255,255,255,.86)';
      ctx.font = '700 11px "Segoe UI", sans-serif';
      ctx.fillText(mult + '×', x, this.bucketY + 15);
    }

    for (const ball of this.balls) {
      for (const point of ball.trail) {
        ctx.globalAlpha = Math.max(0, point.life / 14) * 0.45;
        ctx.fillStyle = '#f4c95d';
        ctx.beginPath();
        ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fillStyle = '#f4c95d';
      ctx.shadowColor = '#f4c95d';
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(ball.x - 2, ball.y - 2, Math.max(1.6, ball.r * 0.34), 0, Math.PI * 2);
      ctx.fillStyle = '#fff7da';
      ctx.fill();
    }
  }
};

/* ============================================================
   ARCADE · VAULT BREAKER (Breakout)
   ============================================================ */
const Breaker = {
  canvas: null,
  ctx: null,
  raf: null,
  running: false,
  lastTime: 0,
  paddleX: 0,
  paddleW: 110,
  paddleH: 14,
  paddleSpeed: 620,
  left: false,
  right: false,
  pointerX: null,
  ball: { x: 360, y: 400, vx: 230, vy: -380, r: 7 },
  bricks: [],
  lives: 3,
  score: 0,
  bricksBroken: 0,
  cleared: false,

  init() {
    this.canvas = $('#breakerCanvas');
    this.ctx = this.canvas.getContext('2d');
    $$('[data-classic-play="breaker"]').forEach(btn => btn.addEventListener('click', () => this.start()));
    this.canvas.addEventListener('pointermove', event => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointerX = (event.clientX - rect.left) / rect.width * 720;
    });
    this.canvas.addEventListener('pointerdown', event => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointerX = (event.clientX - rect.left) / rect.width * 720;
    });
    window.addEventListener('keydown', event => {
      if (!this.running) return;
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') { this.left = true; event.preventDefault(); }
      if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') { this.right = true; event.preventDefault(); }
    });
    window.addEventListener('keyup', event => {
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') this.left = false;
      if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') this.right = false;
    });
    this.reset();
    this.draw();
  },

  reset() {
    this.paddleX = 360 - this.paddleW / 2;
    this.ball = { x: 360, y: 400, vx: 230 * (Math.random() < 0.5 ? -1 : 1), vy: -380, r: 7 };
    this.bricks = [];
    const cols = 7, rows = 5, bw = 88, bh = 20, gapX = 9, gapY = 10, startX = 48, startY = 62;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        this.bricks.push({ x: startX + c * (bw + gapX), y: startY + r * (bh + gapY), w: bw, h: bh, alive: true, row: r });
      }
    }
    this.lives = 3;
    this.score = 0;
    this.bricksBroken = 0;
    this.cleared = false;
    this.pointerX = null;
    this.left = false;
    this.right = false;
  },

  start() {
    if (this.running) return;
    this.reset();
    this.running = true;
    $('#breakerOverlay').classList.add('hidden');
    this.lastTime = performance.now();
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(t => this.loop(t));
    Sound.click();
  },

  stop() {
    if (!this.running) return;
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.showOverlay('idle');
  },

  loop(now) {
    if (!this.running) return;
    const dt = Math.min((now - this.lastTime) / 1000, 0.033);
    this.lastTime = now;
    this.update(dt);
    this.draw();
    if (this.running) this.raf = requestAnimationFrame(t => this.loop(t));
  },

  update(dt) {
    if (this.left) this.paddleX -= this.paddleSpeed * dt;
    if (this.right) this.paddleX += this.paddleSpeed * dt;
    if (this.pointerX != null) this.paddleX += (this.pointerX - this.paddleW / 2 - this.paddleX) * Math.min(1, dt * 16);
    this.paddleX = clamp(this.paddleX, 10, 720 - 10 - this.paddleW);

    const ball = this.ball;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    if (ball.x - ball.r < 6) { ball.x = 6 + ball.r; ball.vx = Math.abs(ball.vx); }
    if (ball.x + ball.r > 714) { ball.x = 714 - ball.r; ball.vx = -Math.abs(ball.vx); }
    if (ball.y - ball.r < 6) { ball.y = 6 + ball.r; ball.vy = Math.abs(ball.vy); }

    const paddleY = 480 - 46;
    if (ball.vy > 0 && ball.y + ball.r > paddleY && ball.y - ball.r < paddleY + this.paddleH &&
        ball.x > this.paddleX - 4 && ball.x < this.paddleX + this.paddleW + 4) {
      ball.y = paddleY - ball.r;
      ball.vy = -Math.abs(ball.vy);
      const offset = (ball.x - (this.paddleX + this.paddleW / 2)) / (this.paddleW / 2);
      ball.vx = clamp(offset, -1, 1) * 330;
      Sound.tick();
    }

    for (const brick of this.bricks) {
      if (!brick.alive) continue;
      if (ball.x + ball.r > brick.x && ball.x - ball.r < brick.x + brick.w &&
          ball.y + ball.r > brick.y && ball.y - ball.r < brick.y + brick.h) {
        brick.alive = false;
        this.bricksBroken++;
        this.score += 10;
        const overlapX = Math.min(ball.x + ball.r - brick.x, brick.x + brick.w - (ball.x - ball.r));
        const overlapY = Math.min(ball.y + ball.r - brick.y, brick.y + brick.h - (ball.y - ball.r));
        if (overlapX < overlapY) ball.vx *= -1; else ball.vy *= -1;
        Sound.point();
        if (owns('confetti') && this.bricksBroken % 14 === 0) FX.confetti(14);
        break;
      }
    }

    if (!this.bricks.some(brick => brick.alive)) { this.cleared = true; this.end(); return; }

    if (ball.y - ball.r > 480) {
      this.lives--;
      Sound.lose();
      if (this.lives <= 0) { this.end(); return; }
      this.ball = {
        x: this.paddleX + this.paddleW / 2,
        y: paddleY - 40,
        vx: 230 * (Math.random() < 0.5 ? -1 : 1),
        vy: -380,
        r: 7
      };
      this.pointerX = null;
    }
  },

  end() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    if (this.cleared) this.score += 100;
    state.stats.breakerHigh = Math.max(state.stats.breakerHigh, this.score);
    const reward = this.bricksBroken * 3 + (this.cleared ? 30 : 0);
    const earned = awardClassic(reward);
    this.draw();
    this.showOverlay('over', earned);
    if (this.cleared) Sound.bigWin(); else Sound.gameOver();
    checkAchievements();
    updateChrome();
  },

  showOverlay(kind, earned = 0) {
    const overlay = $('#breakerOverlay');
    const content = $('#breakerOverlayContent');
    overlay.classList.remove('hidden');
    if (kind === 'over') {
      content.innerHTML = `
        <span class="eyebrow">Run over</span>
        <h2>${fmt(this.score)} points</h2>
        <p>${earned ? `+${fmt(earned)} chips` : 'Daily classic cap reached.'} · ${this.bricksBroken} bricks broken${this.cleared ? ' · wall cleared!' : ''}</p>
        <button class="btn btn-primary" id="breakerAgain">Play again</button>`;
      $('#breakerAgain').addEventListener('click', () => this.start());
    } else {
      content.innerHTML = `
        <span class="eyebrow">Cabinet</span>
        <h2>Vault Breaker</h2>
        <p>Clear the vault wall with one chip and three lives.</p>
        <button class="btn btn-primary" id="breakerPlay">Play</button>`;
      $('#breakerPlay').addEventListener('click', () => this.start());
    }
    updateClassicLabels();
  },

  draw() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = 720, h = 480;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0a1020');
    bg.addColorStop(1, '#050810');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,.035)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    const colors = ['#f4c95d', '#ff5d8f', '#a47bff', '#4fd6ff', '#41d195'];
    for (const brick of this.bricks) {
      if (!brick.alive) continue;
      const color = colors[brick.row % colors.length];
      const grad = ctx.createLinearGradient(0, brick.y, 0, brick.y + brick.h);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(0,0,0,.35)');
      ctx.fillStyle = grad;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(brick.x, brick.y, brick.w, brick.h, 4);
        ctx.fill();
      } else {
        ctx.fillRect(brick.x, brick.y, brick.w, brick.h);
      }
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255,255,255,.16)';
      ctx.fillRect(brick.x + 5, brick.y + 4, brick.w - 10, 2);
    }

    const paddleGrad = ctx.createLinearGradient(0, 434, 0, 448);
    paddleGrad.addColorStop(0, '#ffe9a8');
    paddleGrad.addColorStop(1, '#a97a1f');
    ctx.fillStyle = paddleGrad;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(this.paddleX, 434, this.paddleW, this.paddleH, 7);
      ctx.fill();
    } else {
      ctx.fillRect(this.paddleX, 434, this.paddleW, this.paddleH);
    }

    ctx.beginPath();
    ctx.arc(this.ball.x, this.ball.y, this.ball.r, 0, Math.PI * 2);
    ctx.fillStyle = '#fff7da';
    ctx.shadowColor = '#f4c95d';
    ctx.shadowBlur = 16;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.font = '700 14px "Segoe UI", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE ' + fmt(this.score), 20, 30);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f4c95d';
    ctx.fillText('◆ '.repeat(Math.max(0, this.lives)).trim(), 700, 30);
  }
};

/* ============================================================
   ARCADE · NEON SERPENT (Snake)
   ============================================================ */
const SnakeGame = {
  canvas: null,
  ctx: null,
  raf: null,
  running: false,
  cell: 25,
  cols: 24,
  rows: 24,
  snake: [],
  dir: { x: 1, y: 0 },
  queued: null,
  food: null,
  score: 0,
  apples: 0,
  stepMs: 130,
  accumulator: 0,
  lastTime: 0,

  init() {
    this.canvas = $('#snakeCanvas');
    this.ctx = this.canvas.getContext('2d');
    $$('[data-classic-play="snake"]').forEach(btn => btn.addEventListener('click', () => this.start()));
    $('#snakeDpad').addEventListener('click', event => {
      const btn = event.target.closest('[data-dir]');
      if (btn) this.turn(btn.dataset.dir);
    });
    window.addEventListener('keydown', event => {
      if (!this.running) return;
      const map = {
        ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
        w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right'
      };
      const dir = map[event.key];
      if (dir) { event.preventDefault(); this.turn(dir); }
    });
    this.reset();
    this.draw();
  },

  turn(dir) {
    const vectors = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
    const next = vectors[dir];
    if (!next) return;
    if (next.x === -this.dir.x && next.y === -this.dir.y) return;
    this.queued = next;
  },

  reset() {
    this.snake = [{ x: 12, y: 12 }, { x: 11, y: 12 }, { x: 10, y: 12 }];
    this.dir = { x: 1, y: 0 };
    this.queued = null;
    this.score = 0;
    this.apples = 0;
    this.stepMs = 130;
    this.accumulator = 0;
    this.placeFood();
  },

  placeFood() {
    const free = [];
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (!this.snake.some(seg => seg.x === x && seg.y === y)) free.push({ x, y });
      }
    }
    this.food = free.length ? pick(free) : null;
  },

  start() {
    if (this.running) return;
    this.reset();
    this.running = true;
    $('#snakeOverlay').classList.add('hidden');
    this.lastTime = performance.now();
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(t => this.loop(t));
    Sound.click();
  },

  stop() {
    if (!this.running) return;
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.showOverlay('idle');
  },

  loop(now) {
    if (!this.running) return;
    const dt = Math.min((now - this.lastTime) / 1000, 0.1);
    this.lastTime = now;
    this.accumulator += dt;
    while (this.accumulator >= this.stepMs / 1000) {
      this.accumulator -= this.stepMs / 1000;
      this.step();
      if (!this.running) break;
    }
    this.draw();
    if (this.running) this.raf = requestAnimationFrame(t => this.loop(t));
  },

  step() {
    if (this.queued) { this.dir = this.queued; this.queued = null; }
    const head = this.snake[0];
    const next = { x: head.x + this.dir.x, y: head.y + this.dir.y };
    const hitWall = next.x < 0 || next.y < 0 || next.x >= this.cols || next.y >= this.rows;
    const hitSelf = this.snake.some((seg, index) => index < this.snake.length - 1 && seg.x === next.x && seg.y === next.y);
    if (hitWall || hitSelf) { this.end(); return; }
    this.snake.unshift(next);
    if (this.food && next.x === this.food.x && next.y === this.food.y) {
      this.score += 10;
      this.apples++;
      this.stepMs = Math.max(78, this.stepMs - 4);
      this.placeFood();
      Sound.point();
    } else {
      this.snake.pop();
    }
  },

  end() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    state.stats.snakeHigh = Math.max(state.stats.snakeHigh, this.score);
    const earned = awardClassic(this.apples * 8);
    this.draw();
    this.showOverlay('over', earned);
    Sound.gameOver();
    checkAchievements();
    updateChrome();
  },

  showOverlay(kind, earned = 0) {
    const overlay = $('#snakeOverlay');
    const content = $('#snakeOverlayContent');
    overlay.classList.remove('hidden');
    if (kind === 'over') {
      content.innerHTML = `
        <span class="eyebrow">Run over</span>
        <h2>${fmt(this.score)} points</h2>
        <p>${earned ? `+${fmt(earned)} chips` : 'Daily classic cap reached.'} · ${this.apples} gems eaten</p>
        <button class="btn btn-primary" id="snakeAgain">Play again</button>`;
      $('#snakeAgain').addEventListener('click', () => this.start());
    } else {
      content.innerHTML = `
        <span class="eyebrow">Cabinet</span>
        <h2>Neon Serpent</h2>
        <p>Eat the gems. Don’t bite yourself.</p>
        <button class="btn btn-primary" id="snakePlay">Play</button>`;
      $('#snakePlay').addEventListener('click', () => this.start());
    }
    updateClassicLabels();
  },

  draw() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const size = 600;
    const bg = ctx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, '#08131a');
    bg.addColorStop(1, '#050a10');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(65,209,149,.055)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= this.cols; i++) {
      ctx.beginPath(); ctx.moveTo(i * this.cell, 0); ctx.lineTo(i * this.cell, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * this.cell); ctx.lineTo(size, i * this.cell); ctx.stroke();
    }

    if (this.food) {
      const cx = this.food.x * this.cell + this.cell / 2;
      const cy = this.food.y * this.cell + this.cell / 2;
      const pulse = 1 + Math.sin(performance.now() / 240) * 0.12;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#ff5d8f';
      ctx.shadowColor = '#ff5d8f';
      ctx.shadowBlur = 18;
      const fs = 9 * pulse;
      ctx.fillRect(-fs / 2, -fs / 2, fs, fs);
      ctx.restore();
      ctx.shadowBlur = 0;
    }

    this.snake.forEach((seg, index) => {
      const ratio = index / Math.max(1, this.snake.length - 1);
      const x = seg.x * this.cell + 2;
      const y = seg.y * this.cell + 2;
      const s = this.cell - 4;
      ctx.fillStyle = index === 0 ? '#f4c95d' : `rgba(${Math.round(65 + ratio * 30)}, ${Math.round(209 - ratio * 90)}, ${Math.round(149 + ratio * 40)}, ${1 - ratio * 0.45})`;
      ctx.shadowColor = index === 0 ? '#f4c95d' : '#41d195';
      ctx.shadowBlur = index === 0 ? 16 : 7;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(x, y, s, s, 6);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, s, s);
      }
      ctx.shadowBlur = 0;
      if (index === 0) {
        const eye = 3;
        ctx.fillStyle = '#171208';
        const ex = this.dir.x === 0 ? 7 : this.dir.x > 0 ? 15 : 7;
        const ey = this.dir.y === 0 ? 8 : this.dir.y > 0 ? 15 : 7;
        ctx.beginPath(); ctx.arc(ex, ey, eye, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(ex + (this.dir.x === 0 ? 8 : 0), ey + (this.dir.y === 0 ? 8 : 0), eye, 0, Math.PI * 2); ctx.fill();
      }
    });

    ctx.font = '800 20px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.fillText('SCORE ' + fmt(this.score), 16, 30);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#41d195';
    ctx.fillText('GEMS ' + this.apples, 584, 30);
  }
};

/* ============================================================
   COLLECTION BOX · 2D physics toy
   ============================================================ */
const Collection = {
  canvas: null,
  ctx: null,
  raf: null,
  running: false,
  w: 0,
  h: 0,
  dpr: 1,
  scale: 1,
  objects: [],
  dragged: null,
  gravity: 1500,
  wall: 10,
  pointer: { x: 0, y: 0, time: 0, down: false },
  dragVX: 0,
  dragVY: 0,
  accumulator: 0,
  lastTime: 0,

  init() {
    this.canvas = $('#collectionCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.addEventListener('pointerdown', event => this.pointerDown(event));
    window.addEventListener('pointermove', event => this.pointerMove(event));
    window.addEventListener('pointerup', () => this.pointerUp());
    $('#collectionShake').addEventListener('click', () => this.shake());
    $('#collectionTidy').addEventListener('click', () => this.tidy());
    window.addEventListener('resize', () => { if (this.running) this.resize(); });
    this.refresh();
  },

  collectibles() {
    return SHOP_ITEMS.filter(item => item.collectible && owns(item.id));
  },

  refresh() {
    const existing = new Map(this.objects.map(object => [object.id, object]));
    const chip = existing.get('__chip') || {
      id: '__chip', emoji: '🪙', baseR: 22, color: '#f4c95d', x: 0, y: 0, vx: 0, vy: 0
    };
    const objects = [chip];
    for (const item of this.collectibles()) {
      let object = existing.get(item.id);
      if (!object) {
        object = {
          id: item.id, emoji: item.icon, baseR: item.collectible.radius, color: item.collectible.color,
          x: 0, y: 0, vx: rand(-80, 80), vy: rand(-40, 20)
        };
      }
      objects.push(object);
    }
    this.objects = objects;
    this.objects.forEach((object, index) => {
      object.r = (object.baseR || 24) * this.scale;
      object.mass = Math.max(1, (object.baseR || 24) * (object.baseR || 24) / 100);
      object.invMass = 1 / object.mass;
      if (!(object.x > 0)) {
        object.x = this.w ? rand(this.wall + object.r, this.w - this.wall - object.r) : 130 + index * 42;
        object.y = this.h ? rand(this.h * 0.2, this.h * 0.5) : 130;
      }
    });
    if (this.w) this.clampObjects();
    this.renderList();
  },

  renderList() {
    const items = this.collectibles();
    const rows = ['<div class="collection-item"><span class="ci-icon">🪙</span><div><b>Lucky Chip</b><small>Starter</small></div></div>'];
    for (const item of items) {
      rows.push(`<div class="collection-item"><span class="ci-icon">${item.icon}</span><div><b>${item.name}</b><small>${item.rarity}</small></div></div>`);
    }
    if (!items.length) rows.push('<p class="empty-note" style="padding:4px 2px">The box is lonely. Buy a collectible in the boutique.</p>');
    $('#collectionList').innerHTML = rows.join('');
    const totalValue = items.reduce((sum, item) => sum + item.price, 0);
    $('#collectionCount').textContent = `${items.length + 1} object${items.length ? 's' : ''} · ◆ ${fmt(totalValue)}`;
  },

  clampObjects() {
    for (const object of this.objects) {
      object.x = clamp(object.x, this.wall + object.r, this.w - this.wall - object.r);
      object.y = clamp(object.y, this.wall + object.r, this.h - this.wall - object.r);
    }
  },

  resize() {
    if (!this.canvas) return;
    this.canvas.style.height = '';
    let rect = this.canvas.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;
    const extra = Math.max(0, this.objects.length - 6) * 14;
    if (extra > 0) {
      this.canvas.style.height = Math.min(rect.width, rect.height + extra) + 'px';
      rect = this.canvas.getBoundingClientRect();
    }
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = rect.width;
    this.h = rect.height;
    this.canvas.width = Math.floor(this.w * this.dpr);
    this.canvas.height = Math.floor(this.h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const baseScale = clamp(this.w / 760, 0.6, 1.15);
    const totalArea = this.objects.reduce((sum, object) => sum + Math.PI * Math.pow(object.baseR || 24, 2), 0);
    const crowd = clamp(Math.sqrt((this.w * this.h * 0.45) / Math.max(1, totalArea)), 0.28, 1);
    const countFactor = clamp(1 / (1 + Math.max(0, this.objects.length - 6) * 0.035), 0.45, 1);
    this.scale = baseScale * crowd * countFactor;
    for (const object of this.objects) {
      object.r = (object.baseR || 24) * this.scale;
      object.mass = Math.max(1, (object.baseR || 24) * (object.baseR || 24) / 100);
      object.invMass = 1 / object.mass;
    }
    this.clampObjects();
  },

  start() {
    this.refresh();
    this.resize();
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.accumulator = 0;
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(t => this.loop(t));
  },

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  },

  loop(now) {
    if (!this.running) return;
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.accumulator += dt;
    const step = 1 / 120;
    let iterations = 0;
    while (this.accumulator >= step && iterations < 8) {
      this.stepPhysics(step);
      this.accumulator -= step;
      iterations++;
    }
    this.draw();
    if (this.running) this.raf = requestAnimationFrame(t => this.loop(t));
  },

  stepPhysics(dt) {
    for (const object of this.objects) {
      if (object === this.dragged) {
        object.x = clamp(this.pointer.x, this.wall + object.r, this.w - this.wall - object.r);
        object.y = clamp(this.pointer.y, this.wall + object.r, this.h - this.wall - object.r);
        object.vx = clamp(this.dragVX, -1600, 1600);
        object.vy = clamp(this.dragVY, -1600, 1600);
        continue;
      }
      object.vy += this.gravity * dt;
      object.x += object.vx * dt;
      object.y += object.vy * dt;
      object.vx *= 0.999;
      if (object.x - object.r < this.wall) { object.x = this.wall + object.r; if (object.vx < 0) object.vx = -object.vx * 0.45; }
      if (object.x + object.r > this.w - this.wall) { object.x = this.w - this.wall - object.r; if (object.vx > 0) object.vx = -object.vx * 0.45; }
      if (object.y - object.r < this.wall) { object.y = this.wall + object.r; if (object.vy < 0) object.vy = -object.vy * 0.3; }
      if (object.y + object.r > this.h - this.wall) {
        object.y = this.h - this.wall - object.r;
        if (object.vy > 0) object.vy = -object.vy * 0.42;
        object.vx *= 0.9;
        if (Math.abs(object.vy) < 45) object.vy = 0;
      }
      const speed = Math.hypot(object.vx, object.vy);
      if (speed > 1800) { object.vx *= 1800 / speed; object.vy *= 1800 / speed; }
    }

    for (let i = 0; i < this.objects.length; i++) {
      for (let j = i + 1; j < this.objects.length; j++) {
        const a = this.objects[i];
        const b = this.objects[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist2 = dx * dx + dy * dy;
        const minDist = a.r + b.r;
        if (dist2 >= minDist * minDist || dist2 < 0.0001) continue;
        const dist = Math.sqrt(dist2);
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = minDist - dist;
        const invA = a === this.dragged ? 0 : 1 / a.mass;
        const invB = b === this.dragged ? 0 : 1 / b.mass;
        const totalInv = invA + invB;
        if (!totalInv) continue;
        a.x -= nx * overlap * (invA / totalInv);
        a.y -= ny * overlap * (invA / totalInv);
        b.x += nx * overlap * (invB / totalInv);
        b.y += ny * overlap * (invB / totalInv);
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rel < 0) {
          const impulse = -(1 + 0.3) * rel / totalInv;
          a.vx -= impulse * nx * invA;
          a.vy -= impulse * ny * invA;
          b.vx += impulse * nx * invB;
          b.vy += impulse * ny * invB;
        }
      }
    }
  },

  draw() {
    if (!this.ctx || this.w < 20) return;
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#121026');
    bg.addColorStop(1, '#070a10');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(246,169,107,.18)';
    ctx.lineWidth = 2;
    ctx.strokeRect(this.wall, this.wall, w - this.wall * 2, h - this.wall * 2);
    const floor = ctx.createLinearGradient(0, h - 90, 0, h);
    floor.addColorStop(0, 'rgba(246,169,107,0)');
    floor.addColorStop(1, 'rgba(246,169,107,.12)');
    ctx.fillStyle = floor;
    ctx.fillRect(this.wall, h - 90, w - this.wall * 2, 80);

    for (const object of this.objects) {
      if (object.y + object.r > h - this.wall - 30) {
        ctx.beginPath();
        ctx.ellipse(object.x, h - this.wall - 3, object.r * 0.9, object.r * 0.22, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.fill();
      }
      const glow = ctx.createRadialGradient(object.x, object.y, object.r * 0.2, object.x, object.y, object.r * 1.1);
      glow.addColorStop(0, object.color + '55');
      glow.addColorStop(0.65, object.color + '18');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.arc(object.x, object.y, object.r * 1.1, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(object.x, object.y, object.r * 0.96, 0, Math.PI * 2);
      ctx.strokeStyle = object.color + '44';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.font = `${Math.round(object.r * 1.85)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = object.color;
      ctx.shadowBlur = 14;
      ctx.fillText(object.emoji, object.x, object.y + object.r * 0.06);
      ctx.shadowBlur = 0;
      if (object === this.dragged) {
        ctx.beginPath();
        ctx.arc(object.x, object.y, object.r + 4, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(244,201,93,.7)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    ctx.font = '700 11px "Segoe UI", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    ctx.textAlign = 'center';
    ctx.fillText('MIDNIGHT VAULT · COLLECTION', w / 2, 28);
  },

  pointerPos(event) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  },

  pointerDown(event) {
    if (!this.running) return;
    const pos = this.pointerPos(event);
    this.pointer = { x: pos.x, y: pos.y, time: performance.now(), down: true };
    this.dragVX = 0;
    this.dragVY = 0;
    let found = null;
    for (const object of this.objects) {
      if (Math.hypot(object.x - pos.x, object.y - pos.y) <= object.r + 6) found = object;
    }
    if (found) {
      this.dragged = found;
      this.objects = this.objects.filter(object => object !== found).concat(found);
      this.canvas.setPointerCapture?.(event.pointerId);
      event.preventDefault();
    }
  },

  pointerMove(event) {
    if (!this.running) return;
    const pos = this.pointerPos(event);
    const now = performance.now();
    const dt = Math.max(0.01, (now - this.pointer.time) / 1000);
    if (this.dragged) {
      this.dragVX = this.dragVX * 0.65 + ((pos.x - this.pointer.x) / dt) * 0.35;
      this.dragVY = this.dragVY * 0.65 + ((pos.y - this.pointer.y) / dt) * 0.35;
    }
    this.pointer.x = pos.x;
    this.pointer.y = pos.y;
    this.pointer.time = now;
  },

  pointerUp() {
    if (this.dragged) {
      this.dragged.vx = clamp(this.dragVX, -1600, 1600);
      this.dragged.vy = clamp(this.dragVY, -1600, 1600);
      this.dragged = null;
    }
    this.pointer.down = false;
  },

  shake() {
    for (const object of this.objects) {
      if (object === this.dragged) continue;
      object.vx += rand(-600, 600);
      object.vy += rand(-850, -250);
    }
    Sound.click();
  },

  tidy() {
    const count = this.objects.length;
    const cols = Math.min(4, Math.max(1, Math.ceil(Math.sqrt(count))));
    this.objects.forEach((object, index) => {
      object.x = this.wall + ((index % cols) + 0.5) * (this.w - this.wall * 2) / cols;
      object.y = this.h - this.wall - object.r - Math.floor(index / cols) * (object.r * 2 + 8);
      object.vx = 0;
      object.vy = 0;
    });
    Sound.click();
  }
};

/* ============================================================
   SECRET DEAL · rare hidden mini-slot
   ============================================================ */
const DEAL_CHANCE = 0.005;
const DEAL_COOLDOWN = 3 * 60 * 1000;

const DEAL_PRIZES = [
  { icon: '🪙', kind: 'chips', mult: 1, weight: 32 },
  { icon: '💰', kind: 'chips', mult: 4, weight: 24 },
  { icon: '💎', kind: 'chips', mult: 12, weight: 12 },
  { icon: '✦', kind: 'spins', value: 5, weight: 10 },
  { icon: '👑', kind: 'chips', mult: 50, weight: 4 },
  { icon: '🎁', kind: 'collectible', weight: 2 },
  { icon: '·', kind: 'blank', weight: 8 }
];

const SecretDeal = {
  active: false,
  spinning: false,
  timer: null,
  expiresAt: 0,
  base: 0,

  maybeSpawn() {
    if (this.active) return;
    if ($('#modalRoot').children.length) return;
    if (Date.now() - (state.lastDealAt || 0) < DEAL_COOLDOWN) return;
    state.dealPity = (state.dealPity || 0) + 1;
    if (Math.random() < DEAL_CHANCE || state.dealPity >= 400) {
      state.dealPity = 0;
      state.lastDealAt = Date.now();
      saveState();
      this.spawn();
    }
  },

  spawn() {
    if (this.active) return;
    this.active = true;
    this.expiresAt = Date.now() + 45000;
    const el = document.createElement('button');
    el.className = 'secret-deal';
    el.id = 'secretDeal';
    el.innerHTML = `
      <span class="sd-spark">✦</span>
      <span class="sd-kicker">Hidden deal</span>
      <span class="sd-title">Golden Reels</span>
      <span class="sd-sub">Tap to open</span>
      <span class="sd-timer"></span>`;
    el.addEventListener('click', () => this.open());
    document.body.appendChild(el);
    this.timer = setTimeout(() => this.dismiss(), 45000);
    Sound.achievement();
  },

  dismiss() {
    this.active = false;
    clearTimeout(this.timer);
    $('#secretDeal')?.remove();
  },

  open() {
    this.dismiss();
    state.stats.secretDeals++;
    saveState();
    this.base = Math.max(1000, state.level * 500);
    this.spinning = false;
    openModal(`
      <button class="modal-close" aria-label="Close"><svg class="icon"><use href="#i-close"/></svg></button>
      <div class="deal-head">
        <span class="eyebrow">Hidden deal</span>
        <h2>Golden Reels</h2>
        <p>Three free reels. Every prize on the board is yours.</p>
      </div>
      <div class="deal-reels" id="dealReels">
        <div class="deal-reel">✦</div><div class="deal-reel">✦</div><div class="deal-reel">✦</div>
      </div>
      <div class="deal-result" id="dealResult">One free spin.</div>
      <div class="modal-actions"><button class="btn btn-primary" id="dealSpinBtn">Spin the reels</button></div>`,
      {
        className: 'deal-modal',
        onMount: () => { $('#dealSpinBtn').addEventListener('click', () => this.spin()); }
      });
  },

  async spin() {
    if (this.spinning) return;
    this.spinning = true;
    const btn = $('#dealSpinBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Spinning…'; }
    const final = [weightedPick(DEAL_PRIZES), weightedPick(DEAL_PRIZES), weightedPick(DEAL_PRIZES)];
    const reels = $$('#dealReels .deal-reel');
    const intervals = reels.map(reel => setInterval(() => {
      reel.textContent = weightedPick(DEAL_PRIZES).icon;
      Sound.tick();
    }, 70));
    for (let i = 0; i < 3; i++) {
      await sleep(i === 0 ? 560 : 260);
      clearInterval(intervals[i]);
      reels[i].textContent = final[i].icon;
    }
    this.grant(final);
    this.spinning = false;
    if (btn) {
      btn.textContent = 'Collect';
      btn.disabled = false;
      btn.onclick = () => closeModal();
    }
  },

  grant(prizes) {
    let chips = 0;
    let spins = 0;
    const collectibles = [];
    const lines = [];
    for (const prize of prizes) {
      if (prize.kind === 'chips') {
        const value = this.base * prize.mult;
        chips += value;
        lines.push(`${prize.icon} ${fmt(value)} chips`);
      } else if (prize.kind === 'spins') {
        spins += prize.value;
        lines.push(`${prize.icon} ${prize.value} Dragon free spins`);
      } else if (prize.kind === 'collectible') {
        const pool = SHOP_ITEMS.filter(item => item.collectible && !owns(item.id) && item.price <= 100000);
        if (pool.length) {
          const item = pick(pool);
          collectibles.push(item);
          lines.push(`${item.icon} ${item.name}`);
        } else {
          const value = this.base * 20;
          chips += value;
          lines.push(`🎁 ${fmt(value)} chips`);
        }
      } else {
        lines.push('· nothing');
      }
    }
    if (chips) awardChips(chips);
    if (spins) {
      const had = (state.freeSpins.dragon || 0) > 0;
      state.freeSpins.dragon = (state.freeSpins.dragon || 0) + spins;
      state.freeSpinBet.dragon = had ? Math.max(state.freeSpinBet.dragon || 0, 100) : 100;
    }
    if (collectibles.length) {
      collectibles.forEach(item => { if (!owns(item.id)) state.owned.push(item.id); });
      Collection.refresh();
      Collection.resize();
      Shop.render();
    }
    Slots.updateFreeSpins();
    Slots.updateSpinCost();
    saveState();
    updateChrome();
    checkAchievements();
    $('#dealResult').innerHTML = lines.map(line => `<span>${line}</span>`).join('');
    Sound.win(chips || 100);
    if (prizes.some(prize => prize.kind === 'chips' && prize.mult >= 50)) Sound.jackpot();
    FX.coinRain(50);
    if (owns('confetti')) FX.confetti(60);
  }
};

/* ============================================================
   DAILY WHEEL
   ============================================================ */
const Daily = {
  rotation: 0,
  spinning: false,

  init() {
    ['#dailyBtn', '#heroDailyBtn', '#dailyCardBtn'].forEach(selector => {
      $(selector)?.addEventListener('click', () => this.open());
    });
  },

  wheelHTML() {
    const segment = 360 / DAILY_SEGMENTS.length;
    const stops = DAILY_SEGMENTS.map((seg, index) => `${seg.color} ${index * segment}deg ${(index + 1) * segment}deg`);
    const labels = DAILY_SEGMENTS.map((seg, index) => {
      const angle = (index + 0.5) * segment;
      const rad = (angle - 90) * Math.PI / 180;
      const x = 50 + 36 * Math.cos(rad);
      const y = 50 + 36 * Math.sin(rad);
      return `<span class="daily-label" style="left:${x}%;top:${y}%;transform:translate(-50%,-50%) rotate(${angle}deg)">${seg.label}</span>`;
    }).join('');
    return `<div class="daily-wheel" id="dailyWheel" style="background:conic-gradient(${stops.join(',')})">${labels}</div>`;
  },

  open() {
    const available = dailyAvailable();
    const base = 100 + state.level * 20;
    openModal(`
      <button class="modal-close" aria-label="Close"><svg class="icon"><use href="#i-close"/></svg></button>
      <span class="eyebrow">Once every 24 hours</span>
      <h2>The Daily Wheel</h2>
      <p>One free spin. Prizes scale with your vault level${owns('vip-card') ? ' and your VIP card doubles them' : ''}${owns('lucky-cat') ? ', with a little luck from the cat' : ''}.</p>
      <div class="daily-wheel-wrap">
        <div class="daily-pointer"></div>
        ${this.wheelHTML()}
      </div>
      <div class="daily-result" id="dailyResult">${available ? 'Ready to spin.' : `Come back in ${countdownText()}.`}</div>
      <button class="btn btn-primary" id="dailySpinBtn" ${available ? '' : 'disabled'}>${available ? 'Spin the wheel' : 'Already claimed'}</button>
      <p class="daily-note">Base prize ${fmt(base)} chips · wheel pays 1×–25× · free spins possible</p>`,
      {
        className: 'wheel-modal',
        onMount: () => {
          $('#dailySpinBtn')?.addEventListener('click', () => this.spin());
        }
      });
  },

  spin() {
    if (this.spinning || !dailyAvailable()) return;
    this.spinning = true;
    const btn = $('#dailySpinBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Spinning…'; }
    const index = randInt(0, DAILY_SEGMENTS.length - 1);
    const segment = 360 / DAILY_SEGMENTS.length;
    const desired = (360 - (index * segment + segment / 2)) % 360;
    const current = ((this.rotation % 360) + 360) % 360;
    const delta = (desired - current + 360) % 360;
    this.rotation += 360 * 5 + delta;
    const wheel = $('#dailyWheel');
    if (wheel) wheel.style.transform = `rotate(${this.rotation}deg)`;
    let ticks = 0;
    const ticker = setInterval(() => {
      ticks++;
      Sound.wheelTick();
      if (ticks > 30) clearInterval(ticker);
    }, 105);
    setTimeout(() => {
      clearInterval(ticker);
      this.resolve(index);
    }, 3750);
  },

  resolve(index) {
    const seg = DAILY_SEGMENTS[index];
    const base = 100 + state.level * 20;
    let text = '';
    if (seg.type === 'freespins') {
      const count = seg.value * (owns('vip-card') ? 2 : 1);
      const existingBet = (state.freeSpins.dragon || 0) > 0 ? (state.freeSpinBet.dragon || 0) : 0;
      state.freeSpins.dragon += count;
      state.freeSpinBet.dragon = Math.max(existingBet, 100);
      text = `${count} Dragon free spins · find them in Slots`;
      Sound.bigWin();
    } else {
      let multiplier = seg.mult;
      if (owns('vip-card')) multiplier *= 2;
      if (owns('lucky-cat')) multiplier *= 1.15;
      const chips = Math.round(base * multiplier);
      state.chips += chips;
      text = `${fmt(chips)} chips`;
      if (seg.mult >= 10) Sound.jackpot();
      else Sound.win(chips);
      FX.burst(window.innerWidth / 2, window.innerHeight / 2, { count: 40, power: 8, size: 4, life: 80 });
    }
    state.dailyLast = Date.now();
    saveState();
    updateChipsUI();
    updateChrome();
    updateDailyUI();
    const result = $('#dailyResult');
    if (result) result.textContent = `You won ${text}!`;
    const btn = $('#dailySpinBtn');
    if (btn) btn.remove();
    toast(`Daily wheel · ${text}`, 'gold', '🎡');
    Slots.updateFreeSpins();
    Slots.updateSpinCost();
    this.spinning = false;
    checkAchievements();
  }
};

/* ============================================================
   BOUTIQUE
   ============================================================ */
const Shop = {
  filter: 'All',

  init() {
    $('#shopFilters').addEventListener('click', event => {
      const btn = event.target.closest('[data-filter]');
      if (!btn) return;
      this.filter = btn.dataset.filter;
      this.renderFilters();
      this.render();
      Sound.click();
    });
    $('#shopGrid').addEventListener('click', event => {
      const buy = event.target.closest('[data-buy]');
      if (buy) { this.confirm(buy.dataset.buy); return; }
      const equip = event.target.closest('[data-equip]');
      if (equip) this.toggleEquip(equip.dataset.equip);
    });
    $('#loadoutStrip').addEventListener('click', event => {
      const btn = event.target.closest('[data-unequip]');
      if (!btn) return;
      const key = btn.dataset.unequip;
      if (key === 'theme') state.equipped.theme = 'midnight';
      else state.equipped[key] = null;
      saveState();
      this.render();
      applyEquipped();
      Sound.click();
    });
    this.renderFilters();
    this.render();
  },

  price(item) {
    let price = item.price;
    if (owns('vip-card') && item.id !== 'vip-card') price = Math.round(price * 0.9);
    return price;
  },

  renderFilters() {
    const filters = ['All', 'Effects', 'Themes', 'Style', 'Collection', 'Arcade', 'Upgrades', 'Prestige'];
    $('#shopFilters').innerHTML = filters.map(filter =>
      `<button class="filter-btn ${filter === this.filter ? 'active' : ''}" data-filter="${filter}">${filter}</button>`
    ).join('');
  },

  isEquipped(item) {
    if (!item.equip) return false;
    if (item.equip === 'theme') return state.equipped.theme === item.value;
    return state.equipped[item.equip] === item.id;
  },

  renderLoadout() {
    const strip = $('#loadoutStrip');
    if (!strip) return;
    const slots = [
      { key: 'theme', label: 'Theme', icon: '🎨', fallback: 'Midnight' },
      { key: 'trail', label: 'Cursor', icon: '☄️', fallback: 'None' },
      { key: 'aura', label: 'Aura', icon: '✨', fallback: 'None' },
      { key: 'cardback', label: 'Card back', icon: '🃏', fallback: 'Classic' },
      { key: 'companion', label: 'Companion', icon: '🐾', fallback: owns('lucky-cat') ? 'Lucky Cat' : 'None' },
      { key: 'title', label: 'Title', icon: '◆', fallback: currentRank().name }
    ];
    strip.innerHTML = slots.map(slot => {
      const item = slot.key === 'theme'
        ? SHOP_ITEMS.find(entry => entry.equip === 'theme' && entry.value === state.equipped.theme)
        : SHOP_ITEMS.find(entry => entry.id === state.equipped[slot.key]);
      const label = item ? item.name : slot.fallback;
      const icon = item ? item.icon : slot.icon;
      return `<div class="loadout-chip">
        <span class="lc-icon">${icon}</span>
        <div><small>${slot.label}</small><b>${label}</b></div>
        ${item ? `<button data-unequip="${slot.key}" aria-label="Unequip ${slot.label}">×</button>` : ''}
      </div>`;
    }).join('');
  },

  render() {
    this.renderLoadout();
    const items = SHOP_ITEMS.filter(item => this.filter === 'All' || item.cat === this.filter).sort((a, b) => a.price - b.price);
    $('#shopGrid').innerHTML = items.map(item => {
      const owned = owns(item.id);
      const equipped = this.isEquipped(item);
      let action = '';
      if (owned && item.equip) {
        action = `<button class="btn ${equipped ? 'btn-primary' : 'btn-ghost'}" data-equip="${item.id}">${equipped ? 'Equipped' : 'Equip'}</button>`;
      } else if (owned) {
        action = `<span class="owned-badge"><svg class="icon"><use href="#i-check"/></svg>${item.id === 'vip-card' ? 'VIP active' : 'Owned'}</span>`;
      } else {
        action = `<button class="btn btn-ghost" data-buy="${item.id}">Buy</button>`;
      }
      return `<article class="shop-item ${owned ? 'owned' : ''} rarity-${item.rarity}">
        <div class="item-art">
          <span class="rarity-tag">${item.rarity}</span>
          <span class="item-icon">${item.icon}</span>
        </div>
        <div class="item-body">
          <span class="item-tag">${item.tag || item.cat}</span>
          <h3>${item.name}</h3>
          <p>${item.desc}</p>
          <div class="item-foot">
            ${owned && !item.repeatable ? '<span class="tiny">In your collection</span>' : `<span class="price">${fmt(this.price(item))}</span>`}
            ${action}
          </div>
        </div>
      </article>`;
    }).join('');
  },

  confirm(id) {
    const item = SHOP_ITEMS.find(entry => entry.id === id);
    if (!item) return;
    const price = this.price(item);
    const canAfford = state.chips >= price;
    openModal(`
      <button class="modal-close" aria-label="Close"><svg class="icon"><use href="#i-close"/></svg></button>
      <span class="eyebrow">Boutique</span>
      <h2>${item.name}</h2>
      <p>${item.desc}</p>
      <div class="purchase-preview">
        <span class="pp-icon">${item.icon}</span>
        <div><div class="pp-name">${item.rarity} · ${item.cat}</div><div class="pp-desc">${item.tag || 'Permanent unlock'}</div></div>
      </div>
      <div class="purchase-line"><span>Price</span><b>${fmt(price)}</b></div>
      ${owns('vip-card') && item.id !== 'vip-card' ? '<div class="purchase-line"><span>VIP discount</span><b>−10%</b></div>' : ''}
      <div class="purchase-line"><span>Balance after</span><b>${fmt(Math.max(0, state.chips - price))}</b></div>
      <div class="purchase-line total"><span>Your chips</span><b>${fmt(state.chips)}</b></div>
      <div class="modal-actions">
        <button class="btn btn-ghost" data-close>Not now</button>
        <button class="btn btn-primary" id="buyConfirm" ${canAfford ? '' : 'disabled'}>${canAfford ? 'Buy for ' + fmt(price) : 'Not enough chips'}</button>
      </div>`,
      {
        onMount: () => {
          $('#buyConfirm')?.addEventListener('click', () => {
            closeModal();
            this.buy(item);
          });
        }
      });
  },

  buy(item) {
    if (owns(item.id) && !item.repeatable) return false;
    if (item.id === 'free-spins' && state.freeSpins.dragon > 0) {
      toast('Play your current Dragon free spins first.', 'bad', '🐉');
      return false;
    }
    const price = this.price(item);
    if (state.chips < price) {
      toast('Not enough chips for that unlock.', 'bad', '!');
      Sound.error();
      return false;
    }
    state.chips -= price;
    if (!item.repeatable) state.owned.push(item.id);
    if (item.id === 'free-spins') {
      state.freeSpins.dragon += 5;
      state.freeSpinBet.dragon = 100;
    }
    if (item.equip) this.equip(item);
    updateChipsUI();
    saveState();
    this.render();
    updateChrome();
    checkAchievements();
    Sound.purchase();
    if (item.id === 'free-spins') toast('5 Dragon free spins added · play them in Slots', 'gold', '🐉');
    else toast(`${item.name} unlocked.`, 'gold', '✦');
    FX.burst(window.innerWidth / 2, window.innerHeight / 2, { count: 36, power: 7, size: 4, life: 70 });
    if (owns('confetti')) FX.confetti(45);
    if (item.id === 'vault-slot') Slots.refreshTabs();
    if (item.id === 'vault-bird') Arcade.refreshAll();
    Arcade.updateHubLocks();
    Slots.updateFreeSpins();
    Slots.updateSpinCost();
    applyEquipped();
    Collection.refresh();
    if (item.rarity === 'Legendary' || item.rarity === 'Mythic') {
      setTimeout(() => this.showUnlock(item), 260);
    }
    return true;
  },

  showUnlock(item) {
    openModal(`
      <button class="modal-close" aria-label="Close"><svg class="icon"><use href="#i-close"/></svg></button>
      <div class="unlock-hero">
        <span class="uh-icon">${item.icon}</span>
        <span class="uh-rarity">${item.rarity} unlock</span>
        <h2>${item.name}</h2>
        <p>${item.desc}</p>
        <span class="unlock-reward">Added to your collection</span>
      </div>
      <div class="modal-actions"><button class="btn btn-primary" data-close>Collect</button></div>`,
      { className: `unlock-modal rarity-${item.rarity}` });
    FX.confetti(120);
    if (owns('fireworks')) FX.fireworks(window.innerWidth * 0.5, window.innerHeight * 0.4);
    Sound.bigWin();
  },

  equip(item) {
    if (item.equip === 'theme') state.equipped.theme = item.value;
    else state.equipped[item.equip] = item.id;
    applyEquipped();
  },

  toggleEquip(id) {
    const item = SHOP_ITEMS.find(entry => entry.id === id);
    if (!item || !item.equip || !owns(id)) return;
    if (item.equip === 'theme') {
      state.equipped.theme = state.equipped.theme === item.value ? 'midnight' : item.value;
    } else {
      state.equipped[item.equip] = state.equipped[item.equip] === item.id ? null : item.id;
    }
    saveState();
    this.render();
    applyEquipped();
    Sound.click();
  }
};

/* ============================================================
   ACHIEVEMENTS · STATS · SETTINGS
   ============================================================ */
function renderAchievements() {
  const grid = $('#achGrid');
  if (!grid) return;
  grid.innerHTML = ACHIEVEMENTS.map(ach => {
    const earned = state.achievements.includes(ach.id);
    return `<article class="ach-card ${earned ? 'earned' : 'locked'}">
      <div class="ach-icon">${ach.icon}</div>
      <div class="ach-info">
        <h3>${ach.name}</h3>
        <p>${ach.desc}</p>
        <span class="ach-reward">+${fmt(ach.reward)} chips</span>
      </div>
      ${earned ? '<span class="ach-state"><svg class="icon"><use href="#i-check"/></svg></span>' : ''}
    </article>`;
  }).join('');
  $('#achCount').textContent = `${state.achievements.length} / ${ACHIEVEMENTS.length} earned`;
}

function renderStats() {
  const grid = $('#statsGrid');
  if (!grid) return;
  const net = state.stats.totalWon - state.stats.wagered;
  const cards = [
    ['Chips in hand', fmt(state.chips), 'gold'],
    ['Total wagered', fmt(state.stats.wagered)],
    ['Total returned', fmt(state.stats.totalWon)],
    ['Net from games', `${net >= 0 ? '+' : ''}${fmt(net)}`, net >= 0 ? 'good' : 'bad'],
    ['Biggest single win', fmt(state.stats.biggestWin)],
    ['Slot spins', fmt(state.stats.spins)],
    ['Blackjack hands', fmt(state.stats.blackjackHands)],
    ['Blackjacks hit', fmt(state.stats.blackjacks)],
    ['Roulette spins', fmt(state.stats.rouletteSpins)],
    ['Baccarat hands', fmt(state.stats.baccaratHands)],
    ['Mines rounds', fmt(state.stats.minesRounds)],
    ['Best Mines multiplier', state.stats.minesBest ? state.stats.minesBest.toFixed(2) + '×' : '–'],
    ['Dice rolls', fmt(state.stats.diceRolls)],
    ['Craps rolls', fmt(state.stats.crapsRolls)],
    ['Keno best', state.stats.kenoBest ? state.stats.kenoBest + '×' : '–'],
    ['Video poker hands', fmt(state.stats.pokerHands)],
    ['Crash flights', fmt(state.stats.crashes)],
    ['Best crash cash-out', state.stats.bestCrash ? state.stats.bestCrash.toFixed(2) + '×' : '–'],
    ['Arcade rounds', fmt(state.stats.coinFlips + state.stats.wheelSpins + state.stats.plinkoDrops)],
    ['Best Plinko bucket', state.stats.plinkoBest ? state.stats.plinkoBest + '×' : '–'],
    ['Vault Cracker best', state.stats.safeBest ? state.stats.safeBest.toFixed(2) + '×' : '–'],
    ['Ladder best', state.stats.ladderBest ? state.stats.ladderBest.toFixed(2) + '×' : '–'],
    ['Hi-Lo best', state.stats.hiloBest ? state.stats.hiloBest.toFixed(2) + '×' : '–'],
    ['Vault Combo best', state.stats.comboBest ? state.stats.comboBest.toFixed(2) + '×' : '–'],
    ['Fastest combo', state.stats.comboFastest ? state.stats.comboFastest + ' guesses' : '–'],
    ['Breaker high', fmt(state.stats.breakerHigh)],
    ['Serpent high', fmt(state.stats.snakeHigh)],
    ['Classic tickets today', `${fmt(classicEarned())} / ${CLASSIC_DAILY_CAP}`],
    ['Vault Bird high', fmt(state.stats.birdHigh)],
    ['Jackpots won', fmt(state.stats.jackpots)],
    ['Boutique unlocks', `${state.owned.length} / ${SHOP_ITEMS.filter(item => !item.repeatable).length}`],
    ['Achievements', `${state.achievements.length} / ${ACHIEVEMENTS.length}`]
  ];
  grid.innerHTML = cards.map(([label, value, cls]) =>
    `<div class="stat-card"><span>${label}</span><b class="${cls || ''}">${value}</b></div>`
  ).join('');
  renderRankTrack();
  updateLevelUI();
}

function renderRankTrack() {
  const track = $('#rankTrack');
  if (!track) return;
  const current = rankIndex();
  const rank = currentRank();
  const label = $('#rankCurrentLabel');
  if (label) label.textContent = `${rank.name} · Level ${state.level}`;
  track.innerHTML = `<div class="rank-track">${RANKS.map((entry, index) => `
    <div class="rank-node ${index <= current ? 'reached' : ''} ${index === current ? 'current' : ''}" style="--rank-color:${entry.color}">
      <span class="rank-node-dot">${index <= current ? '◆' : '◇'}</span>
      <b>${entry.name}</b>
      <small>Level ${entry.min}+</small>
    </div>`).join('')}</div>`;
}

function openSettings() {
  const musicOwned = owns('music-box');
  openModal(`
    <button class="modal-close" aria-label="Close"><svg class="icon"><use href="#i-close"/></svg></button>
    <span class="eyebrow">Preferences</span>
    <h2>Settings</h2>
    <div class="settings-row">
      <div><span>Sound effects</span><small>Coins, cards, reels and payouts.</small></div>
      <button class="switch ${state.settings.sound ? 'on' : ''}" data-setting="sound" aria-label="Toggle sound"></button>
    </div>
    <div class="settings-row">
      <div><span>Lounge music</span><small>${musicOwned ? 'Generative ambient soundtrack.' : 'Unlock the Vinyl Lounge in the boutique.'}</small></div>
      <button class="switch ${state.settings.music ? 'on' : ''}" data-setting="music" ${musicOwned ? '' : 'disabled'} aria-label="Toggle music"></button>
    </div>
    <div class="settings-row">
      <div><span>Visual effects</span><small>Confetti and cursor effects follow your boutique unlocks.</small></div>
      <span class="tiny">${state.equipped.trail || state.equipped.aura ? 'Equipped' : 'None'}</span>
    </div>
    <div class="modal-actions"><button class="btn btn-ghost" data-close>Done</button></div>`,
    {
      onMount: modal => {
        $$('[data-setting]', modal).forEach(btn => {
          btn.addEventListener('click', () => {
            const key = btn.dataset.setting;
            if (key === 'music' && !owns('music-box')) return;
            state.settings[key] = !state.settings[key];
            btn.classList.toggle('on', state.settings[key]);
            if (key === 'sound') {
              updateSoundIcon();
              if (!state.settings.sound) Sound.stopMusic();
              if (state.settings.sound) {
                Sound.click();
                if (state.settings.music && owns('music-box')) Sound.startMusic();
              }
            }
            if (key === 'music') {
              if (state.settings.music) Sound.startMusic();
              else Sound.stopMusic();
            }
            saveState();
          });
        });
      }
    });
}

function updateSoundIcon() {
  $('#soundIconUse').setAttribute('href', state.settings.sound ? '#i-sound' : '#i-mute');
}

/* ============================================================
   HOW IT WORKS
   ============================================================ */
const HOW_TO = {
  slots: 'Pick a cabinet, set your bet, and spin. Five paylines run across the 3×3 grid; three matching symbols on a line pay the paytable multiplier. Crowns are wild, stars are scatters, and three crowns on a line take the progressive jackpot. Dragon’s Hoard can trigger free spins, and free spins always play at the bet that awarded them.',
  blackjack: 'Beat the dealer’s hand without going over 21. Aces count 1 or 11, face cards count 10. Blackjack pays 3:2. Hit takes another card, Stand ends your turn, and Double doubles your bet for exactly one more card. The dealer stands on soft 17.',
  baccarat: 'Bet on Player, Banker or Tie, then watch two hands dealt. The hand closest to 9 wins, with 10s and face cards counting as zero. Banker pays 0.95:1, Player pays 1:1, Tie pays 8:1. A tie pushes Player and Banker bets.',
  roulette: 'European single-zero wheel. Pick a chip value, click the table to place chips, then Spin. Straight numbers pay 35:1; red/black, odd/even and high/low pay 1:1; dozens and columns pay 2:1. Outside bets lose on zero.',
  dice: 'Roll three dice. Small wins on a total of 4–10, Big wins on 11–17, and both lose on any triple. The Triple bet pays 30:1. Small and Big are the standard Sic Bo bets with a 2.78% house edge.',
  craps: 'On the come-out roll, Pass line wins on 7 or 11 and loses on 2, 3 or 12. Any other total becomes the point: roll it again to win, or roll a 7 to seven out. Don’t Pass is the mirror, with 12 pushing on the come-out.',
  poker: 'Jacks or Better video poker. Deal five cards, click any cards you want to hold, then Draw. The paytable shows what each hand returns. A royal flush pays 800× on the maximum bet.',
  mines: 'Pick tiles on a 5×5 board. Every gem raises the multiplier; a mine ends the round. Cash out whenever you like. More mines means bigger multipliers and bigger danger. The return is 97%, capped at 500×.',
  safe: 'Stop the spinning needle inside the gold arc to open a lock. The arc shrinks and the needle speeds up after each lock. You can cash out after any lock, or push for all three locks and 3×.',
  ladder: 'Climb one rung at a time. Every rung shows its risk and its cash-out multiplier. Cash out whenever you like, or keep climbing for more. One failed climb ends the round.',
  hilo: 'Call whether the next card is Higher or Lower. Each call pays true odds minus 3%, and the multiplier compounds. Ties push with no change. Cash out before the chain breaks. The deck is single and cards are removed as they appear.',
  combo: 'Guess the hidden five-letter word in six tries. Green means the right letter in the right spot; yellow means the letter is in the word but in another spot; gray means it is not in the word. Fewer guesses pays a bigger multiplier.',
  keno: 'Pick 10 numbers from 1–80, or Quick pick. Twenty numbers are drawn. The paytable pays on 0, 2, 3, 4, 5, 6, 7, 8, 9 or 10 hits. It is a lottery-style game with a serious house edge and a 20,000× top prize.',
  crash: 'The multiplier climbs from 1×. Cash out before it busts to keep your bet times the multiplier; if it busts first you lose the bet. Set an auto cash-out if you want to leave it to fate.',
  arcade: 'Six cabinets. Coin Flip, Lucky Wheel and Plinko are betting games with their own returns. Vault Bird, Vault Breaker and Neon Serpent are skill games: their chip rewards share a 300-chip daily cap. Plinko runs real peg physics and lets you drop as many balls as you like.',
  collection: 'Drag any object with the mouse or a finger and toss it around the box. Shake the box for chaos, or Tidy up to reset the pile. Every collectible you buy in the boutique appears here as a permanent resident alongside your starter Lucky Chip.'
};

function addHowToSections() {
  for (const [key, text] of Object.entries(HOW_TO)) {
    const view = document.querySelector(`#view-${key}`);
    if (!view) continue;
    const details = document.createElement('details');
    details.className = 'howto';
    details.innerHTML = `
      <summary><span>How it works</span><i>rules · odds · controls</i><span class="howto-plus">+</span></summary>
      <div class="howto-body"><p>${text}</p></div>`;
    view.appendChild(details);
  }
}

/* ============================================================
   BOOT
   ============================================================ */
function init() {
  FX.init();
  applyEquipped();
  updateChrome();
  updateSoundIcon();

  Slots.init();
  Blackjack.init();
  Baccarat.init();
  Roulette.init();
  Dice.init();
  Craps.init();
  Poker.init();
  Mines.init();
  SafeCracker.init();
  Ladder.init();
  HiLo.init();
  Combo.init();
  Keno.init();
  Crash.init();
  Arcade.init();
  CoinFlip.init();
  LuckyWheel.init();
  Plinko.init();
  Breaker.init();
  SnakeGame.init();
  Daily.init();
  Shop.init();
  Collection.init();
  renderAchievements();
  renderStats();

  $('#soundBtn').addEventListener('click', () => {
    state.settings.sound = !state.settings.sound;
    if (!state.settings.sound) Sound.stopMusic();
    updateSoundIcon();
    saveState();
    if (state.settings.sound) {
      Sound.click();
      if (state.settings.music && owns('music-box')) Sound.startMusic();
    }
  });
  $('#settingsBtn').addEventListener('click', openSettings);
  $('#resetBtn').addEventListener('click', () => {
    openModal(`
      <button class="modal-close" aria-label="Close"><svg class="icon"><use href="#i-close"/></svg></button>
      <span class="eyebrow">Danger zone</span>
      <h2>Reset everything?</h2>
      <p>This wipes your chips, unlocks, levels and achievements. There is no undo.</p>
      <div class="modal-actions">
        <button class="btn btn-ghost" data-close>Keep my progress</button>
        <button class="btn btn-danger" id="confirmReset">Reset everything</button>
      </div>`,
      {
        onMount: () => {
          $('#confirmReset')?.addEventListener('click', () => {
            try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* storage can be blocked */ }
            location.reload();
          });
        }
      });
  });

  document.addEventListener('click', event => {
    const target = event.target.closest('[data-go]');
    if (target) {
      Sound.click();
      go(target.dataset.go);
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeModal();
    if ((event.key === 'Enter' || event.key === ' ') && document.activeElement?.matches('[data-go][role="button"]')) {
      event.preventDefault();
      go(document.activeElement.dataset.go);
    }
  });

  let lastTrail = 0;
  document.addEventListener('pointermove', event => {
    if (state.equipped.aura) {
      const aura = $('#cursorAura');
      aura.classList.add('active');
      aura.style.left = event.clientX + 'px';
      aura.style.top = event.clientY + 'px';
    }
    if (state.equipped.trail && performance.now() - lastTrail > 30) {
      lastTrail = performance.now();
      FX.trail(event.clientX, event.clientY);
    }
  });
  document.addEventListener('pointerleave', () => $('#cursorAura').classList.remove('active'));

  document.addEventListener('pointerdown', () => {
    Sound.init();
    if (state.settings.music && owns('music-box')) Sound.startMusic();
  }, { once: true });

  setInterval(updateDailyUI, 30000);
  addHowToSections();

  const hash = location.hash.replace('#', '');
  go(VIEWS.includes(hash) ? hash : 'lobby', false);
}

init();
