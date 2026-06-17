import assert from "node:assert/strict";
import test from "node:test";
import {
  buildCreateCommand,
  buildReputationCommand,
  buildResolveCommand,
  buildStakeCommand,
  runCli,
} from "../scripts/prediction-market-cli.mjs";

const CONTRACT = "0x0000000000000000000000000000000000000001";
const RESOLVER = "0x0000000000000000000000000000000000000002";
const ACCOUNT = "0x0000000000000000000000000000000000000003";

test("builds a createMarket command for Pharos Atlantic testnet", () => {
  const command = buildCreateCommand({
    network: "atlantic-testnet",
    contract: CONTRACT,
    resolver: RESOLVER,
    question: "Will an Agent finish the task?",
    "close-at": "2099-01-01T00:00:00Z",
    evidence: "Accepted delivery record",
  });

  assert.match(command, /createMarket\(string,uint64,address,string\)/);
  assert.match(command, /https:\/\/atlantic\.dplabs-internal\.com/);
  assert.match(command, /Will an Agent finish the task\?/);
});

test("builds stake command with value in native token units", () => {
  const command = buildStakeCommand({
    contract: CONTRACT,
    "market-id": "7",
    side: "yes",
    amount: "0.25",
  });

  assert.match(command, /stake\(uint256,bool\)/);
  assert.match(command, /--value 0\.25ether/);
});

test("rejects invalid EVM addresses", () => {
  assert.throws(
    () =>
      buildCreateCommand({
        contract: "0x123",
        resolver: RESOLVER,
        question: "Will this fail?",
        "close-at": "2099-01-01T00:00:00Z",
        evidence: "Any evidence",
      }),
    /EVM address/
  );
});

test("rejects unsupported resolution outcomes", () => {
  assert.throws(
    () =>
      buildResolveCommand({
        contract: CONTRACT,
        "market-id": "1",
        outcome: "maybe",
        uri: "https://example.com/evidence",
      }),
    /outcome/
  );
});

test("builds reputation read command without private key", () => {
  const command = buildReputationCommand({
    contract: CONTRACT,
    account: ACCOUNT,
  });

  assert.match(command, /cast call/);
  assert.doesNotMatch(command, /private-key/);
});

test("demo output includes the full review flow", () => {
  const output = runCli(["demo"]);

  assert.match(output, /Deploy/);
  assert.match(output, /Create an Agent reliability market/);
  assert.match(output, /Query reputation/);
});
