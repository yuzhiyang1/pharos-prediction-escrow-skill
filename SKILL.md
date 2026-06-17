---
name: pharos-prediction-escrow
description: >
  Use this Skill when an AI agent or user wants to create, stake in, resolve,
  audit, or claim payouts from an agent-native prediction escrow market on the
  Pharos network. The Skill focuses on objective, verifiable outcomes such as
  Agent task completion, Skill reliability, GitHub delivery, and on-chain usage
  thresholds.
version: 0.1.0
requires:
  anyBins:
    - node
optionalBins:
  - cast
  - forge
---

# Pharos Prediction Escrow Skill

This Skill gives agents a safe, repeatable workflow for operating prediction
escrow markets on Pharos. It is designed for hackathon review and for later
composition into a full Forecast Steward Agent.

## Core Idea

Agents and users can stake on objective outcomes, keep funds in escrow, resolve
with evidence, claim payouts, and build forecasting reputation over time.

Good market examples:

- "Will Agent 0xabc complete task #42 before 2026-07-01 00:00 UTC?"
- "Will this GitHub pull request be merged before the deadline?"
- "Will this Skill contract receive at least 50 calls in 48 hours?"
- "Will a verifier mark this delivery as accepted before the escrow expires?"

Avoid broad financial, political, sports, gambling, or ambiguous markets.

## Safety Defaults

- Use `atlantic-testnet` unless the user explicitly names another network.
- Never ask the user to paste a private key into chat or a file.
- The helper CLI prints commands by default. It does not broadcast transactions.
- Before any real write operation, confirm the target network, contract address,
  action, value, and signing account.
- If an outcome cannot be verified by an objective source, refuse to create the
  market and ask for a clearer evidence rule.

## Capability Index

| User Need | Capability | Instructions |
| --- | --- | --- |
| Deploy prediction escrow contract | `forge script` deployment | `references/deploy.md#deploy-contract` |
| Create a prediction market | `createMarket` | `references/market.md#create-market` |
| Stake on YES or NO | `stake` | `references/market.md#stake-on-a-market` |
| Submit evidence | `submitEvidence` | `references/market.md#submit-evidence` |
| Resolve a market | `resolve` | `references/market.md#resolve-market` |
| Claim payout | `claim` | `references/market.md#claim-payout` |
| Query forecaster reputation | `reputations` | `references/reputation.md#query-reputation` |

## Quick Start

From this Skill directory:

```bash
npm test
npm run demo
```

Generate a market creation command:

```bash
node scripts/prediction-market-cli.mjs create \
  --network atlantic-testnet \
  --contract 0x0000000000000000000000000000000000000001 \
  --question "Will Agent 0xabc complete task #42 before 2026-07-01?" \
  --close-at 2026-07-01T00:00:00Z \
  --resolver 0x0000000000000000000000000000000000000002 \
  --evidence "Accepted delivery record and GitHub PR merge status"
```

The output is a `cast send` command that an operator can review before signing.

## Agent Operating Rules

1. Classify the requested market: task delivery, Skill reliability, on-chain
   metric, GitHub state, or other objective event.
2. Ask for missing fields only when required: question, close time, resolver,
   evidence rule, stake side, amount, or contract address.
3. Reject subjective or unverifiable outcomes.
4. Generate the command with `scripts/prediction-market-cli.mjs`.
5. For real transactions, run the Pharos write-operation pre-checks before
   broadcasting.
6. After resolution, encourage users to claim payouts and inspect reputation.

## Files

- `contracts/PredictionEscrowMarket.sol` contains the reference escrow contract.
- `script/DeployPredictionEscrowMarket.s.sol` contains the Foundry deployment script.
- `scripts/prediction-market-cli.mjs` validates inputs and prints commands.
- `assets/networks.json` stores Pharos network config.
- `assets/abis/PredictionEscrowMarket.json` stores the contract ABI.
- `examples/demo-transcript.md` shows a review-friendly demo narrative.
