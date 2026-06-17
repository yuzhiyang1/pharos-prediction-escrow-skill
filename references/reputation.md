# Reputation Instructions

## Query Reputation

The reference contract tracks simple forecaster reputation:

- `resolvedMarkets`: how many resolved markets the address claimed in.
- `correctPredictions`: how many claimed markets included a positive stake on
  the winning side.
- `totalStaked`: total native token staked.
- `totalWon`: total native token paid out through claims.

Command:

```bash
node scripts/prediction-market-cli.mjs reputation \
  --contract <CONTRACT_ADDRESS> \
  --account <FORECASTER_ADDRESS>
```

The helper prints a read-only `cast call`, so no private key is needed.

## How Agents Should Interpret Reputation

Use reputation as a lightweight signal, not as an absolute truth.

Recommended display:

```text
Resolved markets: 12
Correct predictions: 9
Accuracy: 75%
Total staked: 4.2 PHRS
Total won: 5.1 PHRS
```

Agent guidance:

- Prefer resolvers and forecasters with more resolved markets.
- Do not over-rank a new address with only one correct prediction.
- Mention that reputation is contract-local unless the caller provides an
  aggregator.
- Treat INVALID markets as neutral for accuracy.

## Future Extension

For a full Agent Arena build, the reputation layer can aggregate:

- Per-Skill success rates.
- Resolver accuracy.
- Delivery timeliness.
- Fraud reports or disputed resolutions.
- Cross-contract reputation snapshots.
