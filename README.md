# Letter Exchange

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/madebyritsu/letter-exchange/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/madebyritsu/letter-exchange/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Buy letters. Spell words. Sell them before the market turns.**

A small, complete, original word game for make.fun's
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
bounty. Runs in desktop Chrome from static files — no install, no network.

## The twist — prices move

Each day the Letter Market shows 12 priced letter tiles. Buy a letter and
every twin still on the board gets pricier (▲). Ignore a letter and it gets
cheaper at the end of the day (▼). Buy low, spell big: long words and rare
letters pay the most.

## How to play

1. **BUY** — Click a market tile to buy its letter (start with 60 coins).
2. **SPELL** — Click rack letters (or type A–Z) to build a word of 3–8
   letters. Its value shows live.
3. **SELL** — Press SELL (or Enter). A real word pays its value in coins;
   a fake word pays nothing.

10 days. Beat the wealth target — 360 coins by Day 10 — to become
**MARKET MASTER**.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Files

- `game/` — the game (ES modules, no dependencies, no network)
- `game/src/words.js` — hand-written word list (2,274 common English words)
- `screenshots/` — 4 JPEG screenshots (how-to, market, sale, final)
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
