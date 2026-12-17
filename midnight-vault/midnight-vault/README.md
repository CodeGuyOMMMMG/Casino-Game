# Midnight Vault

A polished, play-money casino you can run in any modern browser. No build step, no dependencies, no real gambling. You start with 10,000 chips.

## Run it

**Easiest:** open `index.html` in Chrome, Edge, Firefox or Safari.

**If your browser blocks local storage on `file://`**, serve the folder instead:

```bash
cd midnight-vault
npx serve .
# or
python -m http.server 8080
```

Then open the address it prints (`http://localhost:8080`). Progress saves automatically to `localStorage`; if the browser blocks it the game still runs, it just won't persist.

## What's inside

- **Slots** — four cabinets: Neon Fruits (low volatility), Dragon's Hoard (premium high-limit: 15 paylines, a 49% hit rate, every win at least 1.05× and a 200,000× max win), Cosmic Gems (jackpot hunting) and The Vault (high limit, unlocked in the boutique). Wild crowns, scatters, free spins and a progressive jackpot that grows with every spin.
- **Blackjack** — six-deck shoe, hit / stand / double, 3:2 naturals, dealer stands soft 17, optional coach hints.
- **Baccarat** — eight-deck punto banco with full drawing rules, Player 1:1, Banker 0.95:1 and Tie 8:1.
- **Roulette** — European single-zero wheel with a full betting cloth: straight numbers, red/black, odd/even, highs/lows, dozens and columns.
- **Dice** — three dice, one call: Small 4–10, Big 11–17, or the 30:1 triple.
- **Craps** — pass line or don't pass, come-out roll, point puck, and the seven-out you know is coming.
- **Video Poker** — Jacks or Better on a 9/6 paytable, hold-and-draw, 800× royal at max bet.
- **Mines** — a 5×5 field with 3–10 mines. Flip gems, build the multiplier, cash out before you hit one.
- **Vault Cracker** — an original timing game: stop the spinning dial inside the gold arc, three times, while the arc shrinks and the dial speeds up. Cash out after any lock; three locks pays 3×.
- **Lucky Ladder** — an original press-your-luck climb: eight rungs, each with a visible risk and a bigger multiplier. Cash out or keep climbing.
- **Hi-Lo** — a chain card game. Call the next card higher or lower and the step pays true odds minus 3%, compounded. Ties push.
- **Vault Combo** — a Wordle-style word lock. Guess the five-letter word in six tries; green is the right letter in the right spot, yellow is the right letter in the wrong spot. Fewer guesses pays more.
- **Keno** — pick 10 of 80, watch 20 come out, and chase the 20,000× top prize through a genuinely brutal house edge.
- **Crash** — the multiplier climbs until it doesn't. Cash out or bust, with optional auto-cash-out.
- **Win celebrations** — tiered win splashes with coin rain, rotating light rays, screen shake and optional fireworks/confetti.
- **Arcade** — six cabinets under one roof: Coin Flip (50/50, pays 1.9×), Lucky Wheel (up to 4×), Plinko (real-time peg physics, multiple balls at once, nine buckets), Vault Bird (flappy, pays chips per pipe), Vault Breaker (Breakout) and Neon Serpent (Snake). The two classic cabinets pay into a shared daily ticket cap.
- **Daily Wheel** — one free spin every 24 hours, scaled by level.
- **Hidden Deals** — a rare shimmering card can appear at the side of the screen. Open it for a free three-reel mini slot where every reel pays: chips, Dragon free spins, or a mystery collectible.
- **Boutique** — 50 unlocks from 150 to 10,000,000,000 chips: cursor trails and auras, nine themes, three card backs, companions, titles, a lounge soundtrack, a blackjack coach, a lucky cat, VIP perks, Dragon free spins, arcade cabinets, collectibles and the private Vault slot machine. Everything cosmetic is equippable from the loadout strip.
- **Collection Box** — a 2D physics toy box. Every collectible you buy appears as a physical object you can drag, stack and toss around the box, alongside your starter Lucky Chip. The box grows and the objects shrink as your collection fills up.
- **Progression** — XP levels and six Vault ranks (Newcomer → Vault Legend), each rank-up paying a bonus plus Dragon free spins. Twenty-four achievements with chip rewards, lifetime stats, and a full reset in Stats.

## Controls

- Mouse / touch for everything.
- Blackjack: Deal, Hit, Stand, Double.
- Video Poker: click cards to hold them, then Draw.
- Hi-Lo: choose Higher or Lower, then cash out whenever you like.
- Vault Combo: type a five-letter guess (keyboard or on-screen keys); green is exact, yellow is in the word, gray is not.
- Craps: choose Pass or Don't Pass, then Roll (and keep rolling your point).
- Keno: pick 10 numbers (or Quick pick), then Draw.
- Collection: drag objects with the mouse or a finger and toss them; Shake and Tidy are in the side panel.
- Crash: Launch, then Cash out before the bust.
- Vault Bird: Space, click or tap to flap.
- Vault Breaker: mouse, touch or arrow keys.
- Neon Serpent: arrow keys, WASD or the on-screen pad.
- `Esc` closes any modal.

Every game has a collapsible **How it works** panel underneath it with the rules, odds and controls.

## Files

```
index.html   markup and view structure
styles.css   the whole look: dark-luxe theme, animations, responsive layout
data.js      machines, paytables, boutique items, achievements, wheel segments
engine.js    pure rules: slot evaluation, poker ranking, blackjack values, roulette odds, crash points
game.js      state, persistence, UI, games, effects and sound
```

## Odds

Play-money only, but the math is casino-shaped: slots run roughly 92–96% including features, roulette is the standard 97.3% European wheel, blackjack and video poker use normal 3:2 and 9/6 paytables, baccarat and craps use their real house edges, Crash is 97%, Coin Flip 95%, Plinko about 95%, Dice about 99% on Small/Big, Mines 97%, Hi-Lo pays true odds minus 3%, Lucky Wheel averages 90%, and Keno is the classic ~69% grind. The house edge exists; the chips do not.

Chips have no cash value. Nothing here is real-money gambling.
