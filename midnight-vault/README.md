# Midnight Vault

A polished, play-money casino you can run in any modern browser. No build step, no dependencies, no real gambling.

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

- **Slots** — four cabinets: Neon Fruits (low volatility), Dragon's Hoard (free spins at 2×), Cosmic Gems (jackpot hunting) and The Vault (high limit, unlocked in the boutique). Five paylines, wild crowns, scatters and a progressive jackpot that grows with every spin.
- **Blackjack** — six-deck shoe, hit / stand / double, 3:2 naturals, dealer stands soft 17, optional coach hints.
- **Baccarat** — eight-deck punto banco with full drawing rules, Player 1:1, Banker 0.95:1 and Tie 8:1.
- **Roulette** — European single-zero wheel with a full betting cloth: straight numbers, red/black, odd/even, highs/lows, dozens and columns.
- **Dice** — three dice, one call: Small 4–10, Big 11–17, or the 30:1 triple.
- **Video Poker** — Jacks or Better on a 9/6 paytable, hold-and-draw, 800× royal at max bet.
- **Mines** — a 5×5 field with 3–10 mines. Flip gems, build the multiplier, cash out before you hit one.
- **Vault Cracker** — an original timing game: stop the spinning dial inside the gold arc, three times, while the arc shrinks and the dial speeds up. Cash out after any lock or push for the full 5×.
- **Lucky Ladder** — an original press-your-luck climb: eight rungs, each with a visible risk and a bigger multiplier. Cash out or keep climbing.
- **Hi-Lo** — a chain card game. Call the next card higher or lower, watch the live odds, and bank the multiplier before the chain breaks. Ties push.
- **Vault Combo** — deduction with a payout table. Crack a four-symbol code with exact-spot and right-symbol clues, paying more the fewer guesses you need.
- **Crash** — the multiplier climbs until it doesn't. Cash out or bust, with optional auto-cash-out.
- **Arcade** — six cabinets under one roof: Coin Flip (50/50, pays 1.9×), Lucky Wheel (up to 4×), Plinko (real-time peg physics, multiple balls at once, nine buckets), Vault Bird (flappy, pays chips per pipe), Vault Breaker (Breakout) and Neon Serpent (Snake). The two classic cabinets pay into a shared daily ticket cap.
- **Daily Wheel** — one free spin every 24 hours, scaled by level.
- **Boutique** — 31 unlocks from 150 to 1,000,000 chips: cursor trails and auras, seven themes, three card backs, companions, titles, a lounge soundtrack, a blackjack coach, a lucky cat, VIP perks, Dragon free spins, the arcade cabinets and the private Vault slot machine. Everything cosmetic is equippable from the loadout strip.
- **Progression** — XP levels and six Vault ranks (Newcomer → Vault Legend), each rank-up paying a bonus plus Dragon free spins. Twenty-one achievements with chip rewards, lifetime stats, and a full reset in Stats.

## Controls

- Mouse / touch for everything.
- Blackjack: Deal, Hit, Stand, Double.
- Video Poker: click cards to hold them, then Draw.
- Hi-Lo: choose Higher or Lower, then cash out whenever you like.
- Vault Combo: pick four symbols and submit; ◆ is exact, ◇ is right symbol wrong spot.
- Crash: Launch, then Cash out before the bust.
- Vault Bird: Space, click or tap to flap.
- Vault Breaker: mouse, touch or arrow keys.
- Neon Serpent: arrow keys, WASD or the on-screen pad.
- `Esc` closes any modal.

## Files

```
index.html   markup and view structure
styles.css   the whole look: dark-luxe theme, animations, responsive layout
data.js      machines, paytables, boutique items, achievements, wheel segments
engine.js    pure rules: slot evaluation, poker ranking, blackjack values, roulette odds, crash points
game.js      state, persistence, UI, games, effects and sound
```

## Odds

Play-money only, but the math is honest: slots run roughly 93–98% return including features, roulette is the standard 97.3% European wheel, blackjack is a normal 3:2 game, Crash and Coin Flip are 99% and 95%, Lucky Wheel averages 90%, Plinko averages 95%, Dice pays about 99% on Small/Big, Mines returns 97% with a 500× cap, and video poker is a 9/6 Jacks or Better paytable. The house edge exists; the chips do not.

Chips have no cash value. Nothing here is real-money gambling.
