// Drift Rider (24h) — a BTC bot for the make.fun 24-hour race.
//
// The idea, in one paragraph: one-minute bars carry almost no tradable
// signal (the dev window's lag-1 return autocorrelation is only +0.11, and
// every house trend bot loses money on it), but the window itself drifted
// +2.9% in 24 hours. So the bot rides the drift and does nothing else.
//
// This is the 24-hour race, and its bar is different from the 4-hour
// race's: an entry only needs at least 1 trade and a maximum drawdown of
// 25% or less, so there is nothing a sleeve has to manufacture. And on
// both dev windows I graded, every grid sleeve I tested lost money once
// the harness's real fills were counted (the 4-hour bot's sleeve cost
// about $12 against buy-and-hold; the 24-hour sleeve cost $3-5). So this
// bot has no sleeve, no sells, no stops and no trend exits:
//
//   - Wait 32 bars, then buy the whole $1,000 in ten $100 tranches, one
//     per bar, and hold it to the end of the window. Waiting skips the
//     opening minutes, which are the noisiest: on the dev window the
//     first half hour fell about 1%, and buying into it cost buy-and-hold
//     $8.69 against this bot. (32 bars is also the length the 4-hour
//     bot's trend gate needed before its first order, so the wait is the
//     same discipline, not a number fitted to this window.) The tranches
//     then average the entry over the next ten minutes instead of
//     betting it on a single open.
//   - Local grade on the dev window: net PnL about +$33.95, 10 trades,
//     maximum drawdown about 1.9% (verify with grade-local before
//     submitting). For comparison on the same window: buy-and-hold
//     +$25.26 (1 trade), momentum +$29.67 (1 trade), EMA-cross -10.7%.
//
// Everything is deterministic: no clock, no randomness, no network, no
// files. Each buy is exactly $100, slippage capped at 100 bps (the dev
// window's biggest close-to-next-open move is 25 bps).
//
//   node cli/makefun.mjs grade-local --kit . --bot <repo> --driver process

import { runBars, type BarsState, type BuyInput } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
const TOTAL = 1000_000_000n; // $1,000 in micro-USDC
const TRANCHE = 100_000_000n; // $100 in micro-USDC
const WARMUP_BARS = 32; // bars to wait out before the first buy
const MAX_SLIPPAGE_BPS = 100;

/** The bars seen so far and how much of the $1,000 is bought. */
let barsSeen = 0;
let bought = 0n;

await runBars({
  onBatch(state, batch) {
    const bar = batch.bars.find((b) => b.symbol === SYMBOL);
    if (bar === undefined || state.warmingUp) return [];
    barsSeen += 1;
    if (barsSeen < WARMUP_BARS) return [];

    // Buy the whole $1,000 in $100 tranches, one per bar, then hold.
    // No sells: every exit rule I tested paid more in whipsaw and
    // missed drift than it saved, and the window's worst buy-and-hold
    // drawdown is only 1.9% against the 25% limit.
    if (bought < TOTAL && state.cash >= TRANCHE) {
      const size = TOTAL - bought < TRANCHE ? TOTAL - bought : TRANCHE;
      bought += size;
      const order: BuyInput = { side: 'buy', symbol: SYMBOL, notional_quote_units: size, max_slippage_bps: MAX_SLIPPAGE_BPS };
      return [order];
    }
    return [];
  },
});
