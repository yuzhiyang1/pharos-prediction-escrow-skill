// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "forge-std/console2.sol";
import "../contracts/PredictionEscrowMarket.sol";

contract DeployPredictionEscrowMarket is Script {
    function run() external {
        // 部署时只创建一个无构造参数的预测托管合约，方便审核者复现。
        vm.startBroadcast();
        PredictionEscrowMarket market = new PredictionEscrowMarket();
        vm.stopBroadcast();

        console2.log("PredictionEscrowMarket:", address(market));
    }
}
