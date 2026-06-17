# Market Operation Instructions

This file defines the repeatable agent workflow for prediction escrow markets.

## Create Market

Required inputs:

- Contract address
- Market question
- Close time in ISO format
- Resolver address
- Evidence rule
- Network, defaulting to `atlantic-testnet`

Validation rules:

- The question must describe one objective outcome.
- The close time must be in the future.
- The resolver must be an EVM address.
- The evidence rule must name the source used for resolution.
- Reject markets about illegal gambling, private personal data, or subjective
  claims such as "will people like this product?"

Command:

```bash
node scripts/prediction-market-cli.mjs create \
  --network atlantic-testnet \
  --contract <CONTRACT_ADDRESS> \
  --question "<QUESTION>" \
  --close-at <ISO_DATETIME> \
  --resolver <RESOLVER_ADDRESS> \
  --evidence "<EVIDENCE_RULE>"
```

## Stake On A Market

Required inputs:

- Contract address
- Market ID
- Side: `yes` or `no`
- Amount in native token units

Command:

```bash
node scripts/prediction-market-cli.mjs stake \
  --contract <CONTRACT_ADDRESS> \
  --market-id <MARKET_ID> \
  --side yes \
  --amount 0.1
```

Before broadcasting, confirm the amount and remind the user this is testnet
escrow staking for an objective outcome.

## Submit Evidence

Only the creator or resolver can submit evidence in the reference contract.

Good evidence URIs include:

- GitHub pull request URL
- Block explorer transaction URL
- IPFS CID
- Public API result snapshot
- Task acceptance record

Command:

```bash
node scripts/prediction-market-cli.mjs evidence \
  --contract <CONTRACT_ADDRESS> \
  --market-id <MARKET_ID> \
  --uri <EVIDENCE_URI>
```

## Resolve Market

The resolver can finalize a market after the close time.

Allowed outcomes:

- `yes`
- `no`
- `invalid`

Use `invalid` only when the evidence source failed or the original market
definition changed enough that neither YES nor NO is fair.

Command:

```bash
node scripts/prediction-market-cli.mjs resolve \
  --contract <CONTRACT_ADDRESS> \
  --market-id <MARKET_ID> \
  --outcome yes \
  --uri <FINAL_EVIDENCE_URI>
```

## Claim Payout

After resolution, each participant claims independently.

Command:

```bash
node scripts/prediction-market-cli.mjs claim \
  --contract <CONTRACT_ADDRESS> \
  --market-id <MARKET_ID>
```

Payout behavior:

- YES winners split the NO pool pro rata.
- NO winners split the YES pool pro rata.
- INVALID returns each participant's own stake.
- If the resolved winning side has no stakers, participants receive refunds.
- Losing positions receive zero.

## Error Handling

| Error | Likely Cause | Agent Response |
| --- | --- | --- |
| `market not found` | Wrong market ID or contract | Ask user to verify market ID and contract address. |
| `market closed` | Stake after close time | Explain that new stakes are no longer accepted. |
| `not resolver` | Wrong signer for resolution | Ask for the resolver account or stop. |
| `not closed` | Resolve too early | Show the close time and wait. |
| `already claimed` | Duplicate claim | Explain that payout was already claimed. |
| `payout failed` | Receiver rejected native token | Tell user the receiving account/contract blocked transfer. |
