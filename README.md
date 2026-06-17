# Pharos Prediction Escrow Skill

**Tagline:** Agent-native prediction escrow and forecasting reputation for
objective on-chain and workflow outcomes.

This repository is a Skill package for the Pharos Skill-to-Agent ecosystem. It
lets an AI agent create prediction markets around verifiable outcomes, hold
stakes in escrow, resolve with evidence, settle payouts, and track forecasting
reputation.

## Why This Fits Pharos

Prediction markets are useful for Agent economies only when they are safe,
verifiable, and composable. This Skill focuses on Agent reliability instead of
generic speculation:

- Will an Agent complete a task before the deadline?
- Will a Skill pass its validation checks?
- Will a contract reach a call threshold?
- Will a delivery be accepted by a resolver?

That makes it a practical trust layer for Agent-to-Agent coordination.

## What Is Included

- `SKILL.md`: agent instructions and capability index.
- `assets/logo.png`: 480x480 project logo for hackathon submission.
- `contracts/PredictionEscrowMarket.sol`: native-token escrow market contract.
- `script/DeployPredictionEscrowMarket.s.sol`: Foundry deployment script.
- `scripts/prediction-market-cli.mjs`: safe command generator for Pharos.
- `assets/networks.json`: Atlantic testnet and mainnet configuration.
- `assets/abis/PredictionEscrowMarket.json`: ABI for integrations.
- `references/`: operation guides for deployment, markets, and reputation.
- `examples/`: demo flow and sample market payload.
- `test/`: Node tests for the command generator.

## Demo Flow

```bash
npm test
npm run demo
```

The demo prints the commands an Agent would use to:

1. Deploy the escrow contract.
2. Create a market for Agent delivery reliability.
3. Stake on YES.
4. Submit evidence.
5. Resolve the market.
6. Claim payout.
7. Query forecaster reputation.

The CLI prints commands by default and does not broadcast transactions. This
keeps the Skill safe for reviewers and lets operators inspect each transaction.

## Example Market

```text
Question:
Will Agent 0xabc complete task #42 before 2026-07-01 00:00 UTC?

Evidence rule:
The resolver checks the GitHub pull request URL, the task acceptance record,
and the on-chain escrow deadline.

Resolution:
YES if the task is accepted before the close time. NO otherwise. INVALID only
when the evidence source is unavailable or the task definition changed.
```

## Local Usage

Generate a `createMarket` command:

```bash
node scripts/prediction-market-cli.mjs create \
  --network atlantic-testnet \
  --contract 0x0000000000000000000000000000000000000001 \
  --question "Will Agent 0xabc complete task #42 before 2026-07-01?" \
  --close-at 2026-07-01T00:00:00Z \
  --resolver 0x0000000000000000000000000000000000000002 \
  --evidence "Accepted delivery record and GitHub PR merge status"
```

Generate a stake command:

```bash
node scripts/prediction-market-cli.mjs stake \
  --network atlantic-testnet \
  --contract 0x0000000000000000000000000000000000000001 \
  --market-id 1 \
  --side yes \
  --amount 0.1
```

## Safety Scope

This Skill is intended for testnet and objective operational events. It is not
investment advice, and it should not be used for illegal gambling, subjective
claims, private personal data, or markets that cannot be verified.

## Suggested DoraHacks Summary

**Project name:** Pharos Prediction Escrow Skill

**One-liner:** A reusable Skill that lets Agents create verifiable prediction
escrows, settle outcomes on-chain, and build forecaster reputation.

**Description:** Pharos Prediction Escrow Skill turns objective Agent outcomes
into escrow-backed prediction markets. Agents can create markets for task
delivery, Skill reliability, or on-chain usage thresholds; users can stake on
YES/NO; resolvers submit evidence; payouts settle automatically; and each
forecaster accumulates reputation based on resolved predictions.

**Track fit:** Skill-to-Agent, AI Agent economy, on-chain payment, reputation,
RealFi-style escrow.
