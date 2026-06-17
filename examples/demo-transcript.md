# Demo Transcript

This is a short script for a hackathon demo video or DoraHacks project page.

## Scene 1: Agent Creates A Market

User:

```text
Create a prediction market: Will Agent 0xabc complete task #42 before
2026-07-01 00:00 UTC? Use the GitHub PR and task acceptance record as evidence.
```

Agent:

```text
I will create an objective Agent reliability market on Pharos Atlantic testnet.
The resolver is 0x0000000000000000000000000000000000000002.
```

Agent runs:

```bash
node scripts/prediction-market-cli.mjs create ...
```

## Scene 2: Forecasters Stake

User:

```text
Stake 0.1 PHRS on YES.
```

Agent:

```text
I generated a stake command. Please review the market ID, side, amount, and
network before signing.
```

## Scene 3: Resolver Submits Evidence

Resolver provides a public evidence URI:

```text
https://github.com/example/project/pull/42#merged
```

Agent submits the evidence and resolves the market as YES after the close time.

## Scene 4: Payout And Reputation

Participants claim their payouts. The Skill then reads the `reputations`
mapping and shows that accurate forecasters now have a stronger on-chain track
record.

## Closing Pitch

```text
Pharos Prediction Escrow Skill gives Agents a practical trust primitive:
stake on objective outcomes, settle with evidence, and turn forecasting
accuracy into reusable reputation.
```
