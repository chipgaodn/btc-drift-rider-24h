# Drift Rider (24h) — a BTC bot for make.fun

[![make.fun · btc-race-24h-20261201-1800](https://make.fun/badge/btc-race-24h-20261201-1800.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![rank](https://make.fun/badge/btc-race-24h-20261201-1800/chipgaodn/btc-drift-rider-24h/rank.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![reward](https://make.fun/badge/btc-race-24h-20261201-1800/chipgaodn/btc-drift-rider-24h/reward.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)

Entry for make.fun's ["BTC race, 24 hours"](https://make.fun/bounty/btc-race-24h-20261201-1800)
(`btc-race-24h-20261201-1800`): a bot that trades Coinbase Wrapped BTC
(cbBTC) against USDC, one closed 1-minute bar at a time, on a replay of
on-chain Orca prices. $1,000 of paper money, long only, no leverage.

## The idea

One-minute bars carry almost no tradable signal: on the dev window the
lag-1 return autocorrelation is only +0.11, and every house trend bot
loses money on it. But the window itself drifted +2.9% in 24 hours. So
this bot rides the drift and does nothing else.

The 24-hour race only needs 1 trade and a maximum drawdown of 25% or
less, so there is nothing a trading sleeve has to manufacture. And on both
dev windows I graded, every grid sleeve I tested lost money once the
harness's real fills were counted. So this bot has no sleeve, no sells, no
stops and no trend exits: it waits 32 bars, buys the whole $1,000 in ten
$100 tranches (one per bar), and holds to the end. Waiting skips the
opening minutes, which are the noisiest part of the window.

## Local grade (dev window, `grade-local --driver process`)

- Net PnL **+$33.95** (return +3.39%), **10 trades**, max drawdown 1.9%.
- For comparison on the same window: buy-and-hold +$25.26 (1 trade),
  momentum +$29.67 (1 trade), EMA-cross −10.7% (72 trades).

## Layout

- `main.ts` — the bot (Node 22, standard library only).
- `vendor/makefun-bars.ts` — the kit's bars-replay SDK shim, byte-identical.

## Grade it

```
node <kit>/cli/makefun.mjs grade-local --kit <kit> --bot . --driver process
```
