# DoraHacks Submission Draft

## Project Name

Pharos Prediction Escrow Skill

## One-Liner

A reusable Skill that lets Agents create verifiable prediction escrows, settle
outcomes on-chain, and build forecaster reputation.

## Description

Pharos Prediction Escrow Skill turns objective Agent outcomes into
escrow-backed prediction markets. Agents can create markets for task delivery,
Skill reliability, or on-chain usage thresholds. Users stake on YES or NO.
Resolvers submit public evidence. Payouts settle automatically. Each
forecaster builds reputation from resolved predictions.

The project deliberately avoids broad speculative markets. It focuses on
Agent reliability: whether a task is completed, a Skill passes validation, a
pull request is merged, or an on-chain usage threshold is reached.

## Problem

Agent economies need more than payments. They need ways to price confidence,
verify delivery, and remember which forecasters and resolvers are reliable.
Without escrow and reputation, Agent-to-Agent coordination becomes fragile.

## Solution

This Skill provides a repeatable workflow:

1. Create an objective market.
2. Stake testnet native token into escrow.
3. Submit public resolution evidence.
4. Resolve YES, NO, or INVALID.
5. Claim payouts.
6. Update forecaster reputation.

## Pharos Fit

- Uses Pharos network configuration.
- Focuses on AI Agent economy infrastructure.
- Supports on-chain payments and escrow.
- Produces reusable Skill instructions and command flows.
- Can be composed into a full Forecast Steward Agent in Phase 2.

## Repository Contents

- `SKILL.md`
- `assets/logo.png`
- `contracts/PredictionEscrowMarket.sol`
- `scripts/prediction-market-cli.mjs`
- `references/`
- `assets/`
- `examples/`
- `test/`

## Demo Commands

```bash
npm test
npm run demo
```

## Track / Tags

AI Agent, Skill-to-Agent, Pharos, prediction market, escrow, reputation,
on-chain payment, RealFi.

## Future Work

- USDC/ERC20 staking support.
- Resolver committee and dispute windows.
- Cross-market reputation aggregation.
- x402-style paid evidence providers.
- Full Agent Arena UI.
