# Deployment Instructions

## Deploy Contract

Use the Atlantic testnet for hackathon review unless the user explicitly
requests another network.

Generate a deploy command:

```bash
node scripts/prediction-market-cli.mjs deploy --network atlantic-testnet
```

The helper prints a `forge script` command. This repository already includes
`script/DeployPredictionEscrowMarket.s.sol`:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../contracts/PredictionEscrowMarket.sol";

contract DeployPredictionEscrowMarket is Script {
    function run() external {
        // 使用 PRIVATE_KEY 对应账户部署，部署结果会输出到广播日志。
        vm.startBroadcast();
        PredictionEscrowMarket market = new PredictionEscrowMarket();
        vm.stopBroadcast();

        console2.log("PredictionEscrowMarket:", address(market));
    }
}
```

Before broadcasting, the agent must check:

1. `$PRIVATE_KEY` is set in the shell environment.
2. The derived signer address is the intended deployer.
3. The target network is correct.
4. The deployer has enough native token for gas.

Expected Pharos defaults:

- Network: `atlantic-testnet`
- RPC: `https://atlantic.dplabs-internal.com`
- Chain ID: `688689`
- Native token: `PHRS`

## Verify Contract

After deployment, wait about 10 seconds for the explorer indexer. Then verify
with Blockscout-compatible settings:

```bash
forge verify-contract <CONTRACT_ADDRESS> contracts/PredictionEscrowMarket.sol:PredictionEscrowMarket \
  --chain-id 688689 \
  --verifier blockscout \
  --verifier-url https://api.socialscan.io/pharos-atlantic-testnet
```

If verification fails, check compiler version, optimizer settings, constructor
arguments, and explorer indexing delay.
