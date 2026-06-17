#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const skillRoot = dirname(__dirname);
const networksPath = join(skillRoot, "assets", "networks.json");

const ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;
const OUTCOMES = new Map([
  ["yes", 1],
  ["no", 2],
  ["invalid", 3],
]);

export function loadNetworks() {
  return JSON.parse(readFileSync(networksPath, "utf8"));
}

export function getNetwork(name = undefined) {
  const config = loadNetworks();
  const targetName = name || config.defaultNetwork;
  const network = config.networks.find((item) => item.name === targetName);
  if (!network) {
    throw new Error(`Unknown network "${targetName}". Use: ${config.networks.map((item) => item.name).join(", ")}`);
  }
  return network;
}

export function parseArgs(argv) {
  const [command, ...rest] = argv;
  const options = {};

  for (let i = 0; i < rest.length; i += 1) {
    const item = rest[i];
    if (!item.startsWith("--")) {
      throw new Error(`Unexpected argument: ${item}`);
    }

    const key = item.slice(2);
    const next = rest[i + 1];
    if (!next || next.startsWith("--")) {
      options[key] = true;
    } else {
      options[key] = next;
      i += 1;
    }
  }

  return { command, options };
}

function requireOption(options, key) {
  const value = options[key];
  if (value === undefined || value === "") {
    throw new Error(`Missing required option --${key}`);
  }
  return value;
}

function assertAddress(value, label) {
  if (!ADDRESS_RE.test(value)) {
    throw new Error(`${label} must be an EVM address: 0x + 40 hex characters`);
  }
}

function parseMarketId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("--market-id must be a positive integer");
  }
  return id;
}

function parseCloseTime(value) {
  const timestampMs = Date.parse(value);
  if (!Number.isFinite(timestampMs)) {
    throw new Error("--close-at must be an ISO datetime, for example 2026-07-01T00:00:00Z");
  }

  const unixSeconds = Math.floor(timestampMs / 1000);
  if (unixSeconds <= Math.floor(Date.now() / 1000)) {
    throw new Error("--close-at must be in the future");
  }

  return unixSeconds;
}

function parseAmount(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("--amount must be a positive number in native token units");
  }
  return value;
}

function shellQuote(value) {
  // 用双引号包裹参数，方便复制到 Bash；PowerShell 用户可保持原样使用。
  return `"${String(value).replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`;
}

function header(network) {
  return [
    `# Network: ${network.name} (chainId ${network.chainId}, token ${network.nativeToken})`,
    `# RPC: ${network.rpcUrl}`,
    "# Review the command before signing. Keep PRIVATE_KEY in your shell environment.",
  ].join("\n");
}

function privateKeyExpr() {
  return "$PRIVATE_KEY";
}

export function buildDeployCommand(options = {}) {
  const network = getNetwork(options.network);
  return [
    header(network),
    "forge script script/DeployPredictionEscrowMarket.s.sol:DeployPredictionEscrowMarket \\",
    `  --rpc-url ${shellQuote(network.rpcUrl)} \\`,
    `  --private-key ${privateKeyExpr()} \\`,
    "  --broadcast",
  ].join("\n");
}

export function buildCreateCommand(options) {
  const network = getNetwork(options.network);
  const contract = requireOption(options, "contract");
  const resolver = requireOption(options, "resolver");
  const question = requireOption(options, "question");
  const evidence = requireOption(options, "evidence");
  const closeTime = parseCloseTime(requireOption(options, "close-at"));

  assertAddress(contract, "--contract");
  assertAddress(resolver, "--resolver");

  return [
    header(network),
    `cast send ${contract} "createMarket(string,uint64,address,string)" \\`,
    `  ${shellQuote(question)} \\`,
    `  ${closeTime} \\`,
    `  ${resolver} \\`,
    `  ${shellQuote(evidence)} \\`,
    `  --rpc-url ${shellQuote(network.rpcUrl)} \\`,
    `  --private-key ${privateKeyExpr()}`,
  ].join("\n");
}

export function buildStakeCommand(options) {
  const network = getNetwork(options.network);
  const contract = requireOption(options, "contract");
  const marketId = parseMarketId(requireOption(options, "market-id"));
  const side = String(requireOption(options, "side")).toLowerCase();
  const amount = parseAmount(requireOption(options, "amount"));

  assertAddress(contract, "--contract");
  if (!["yes", "no"].includes(side)) {
    throw new Error('--side must be "yes" or "no"');
  }

  return [
    header(network),
    `cast send ${contract} "stake(uint256,bool)" \\`,
    `  ${marketId} \\`,
    `  ${side === "yes"} \\`,
    `  --value ${amount}ether \\`,
    `  --rpc-url ${shellQuote(network.rpcUrl)} \\`,
    `  --private-key ${privateKeyExpr()}`,
  ].join("\n");
}

export function buildEvidenceCommand(options) {
  const network = getNetwork(options.network);
  const contract = requireOption(options, "contract");
  const marketId = parseMarketId(requireOption(options, "market-id"));
  const uri = requireOption(options, "uri");

  assertAddress(contract, "--contract");

  return [
    header(network),
    `cast send ${contract} "submitEvidence(uint256,string)" \\`,
    `  ${marketId} \\`,
    `  ${shellQuote(uri)} \\`,
    `  --rpc-url ${shellQuote(network.rpcUrl)} \\`,
    `  --private-key ${privateKeyExpr()}`,
  ].join("\n");
}

export function buildResolveCommand(options) {
  const network = getNetwork(options.network);
  const contract = requireOption(options, "contract");
  const marketId = parseMarketId(requireOption(options, "market-id"));
  const outcomeName = String(requireOption(options, "outcome")).toLowerCase();
  const uri = requireOption(options, "uri");
  const outcome = OUTCOMES.get(outcomeName);

  assertAddress(contract, "--contract");
  if (!outcome) {
    throw new Error('--outcome must be one of "yes", "no", or "invalid"');
  }

  return [
    header(network),
    `cast send ${contract} "resolve(uint256,uint8,string)" \\`,
    `  ${marketId} \\`,
    `  ${outcome} \\`,
    `  ${shellQuote(uri)} \\`,
    `  --rpc-url ${shellQuote(network.rpcUrl)} \\`,
    `  --private-key ${privateKeyExpr()}`,
  ].join("\n");
}

export function buildClaimCommand(options) {
  const network = getNetwork(options.network);
  const contract = requireOption(options, "contract");
  const marketId = parseMarketId(requireOption(options, "market-id"));

  assertAddress(contract, "--contract");

  return [
    header(network),
    `cast send ${contract} "claim(uint256)" \\`,
    `  ${marketId} \\`,
    `  --rpc-url ${shellQuote(network.rpcUrl)} \\`,
    `  --private-key ${privateKeyExpr()}`,
  ].join("\n");
}

export function buildReputationCommand(options) {
  const network = getNetwork(options.network);
  const contract = requireOption(options, "contract");
  const account = requireOption(options, "account");

  assertAddress(contract, "--contract");
  assertAddress(account, "--account");

  return [
    header(network),
    `cast call ${contract} "reputations(address)(uint64,uint64,uint256,uint256)" \\`,
    `  ${account} \\`,
    `  --rpc-url ${shellQuote(network.rpcUrl)}`,
  ].join("\n");
}

export function buildDemo() {
  const contract = "0x0000000000000000000000000000000000000001";
  const resolver = "0x0000000000000000000000000000000000000002";
  const account = "0x0000000000000000000000000000000000000003";
  const closeAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  return [
    "## 1. Deploy",
    buildDeployCommand({ network: "atlantic-testnet" }),
    "",
    "## 2. Create an Agent reliability market",
    buildCreateCommand({
      network: "atlantic-testnet",
      contract,
      resolver,
      question: "Will Agent 0xabc complete task #42 before the deadline?",
      "close-at": closeAt,
      evidence: "Resolver checks the GitHub PR, delivery acceptance record, and escrow deadline.",
    }),
    "",
    "## 3. Stake YES",
    buildStakeCommand({
      network: "atlantic-testnet",
      contract,
      "market-id": "1",
      side: "yes",
      amount: "0.1",
    }),
    "",
    "## 4. Submit evidence",
    buildEvidenceCommand({
      network: "atlantic-testnet",
      contract,
      "market-id": "1",
      uri: "https://github.com/example/project/pull/42",
    }),
    "",
    "## 5. Resolve YES",
    buildResolveCommand({
      network: "atlantic-testnet",
      contract,
      "market-id": "1",
      outcome: "yes",
      uri: "https://github.com/example/project/pull/42#merged",
    }),
    "",
    "## 6. Claim payout",
    buildClaimCommand({
      network: "atlantic-testnet",
      contract,
      "market-id": "1",
    }),
    "",
    "## 7. Query reputation",
    buildReputationCommand({
      network: "atlantic-testnet",
      contract,
      account,
    }),
  ].join("\n");
}

function usage() {
  return `
Usage:
  node scripts/prediction-market-cli.mjs demo
  node scripts/prediction-market-cli.mjs deploy [--network atlantic-testnet]
  node scripts/prediction-market-cli.mjs create --contract 0x... --question "..." --close-at 2026-07-01T00:00:00Z --resolver 0x... --evidence "..."
  node scripts/prediction-market-cli.mjs stake --contract 0x... --market-id 1 --side yes --amount 0.1
  node scripts/prediction-market-cli.mjs evidence --contract 0x... --market-id 1 --uri https://...
  node scripts/prediction-market-cli.mjs resolve --contract 0x... --market-id 1 --outcome yes --uri https://...
  node scripts/prediction-market-cli.mjs claim --contract 0x... --market-id 1
  node scripts/prediction-market-cli.mjs reputation --contract 0x... --account 0x...
`.trim();
}

export function runCli(argv) {
  const { command, options } = parseArgs(argv);

  switch (command) {
    case "demo":
      return buildDemo();
    case "deploy":
      return buildDeployCommand(options);
    case "create":
      return buildCreateCommand(options);
    case "stake":
      return buildStakeCommand(options);
    case "evidence":
      return buildEvidenceCommand(options);
    case "resolve":
      return buildResolveCommand(options);
    case "claim":
      return buildClaimCommand(options);
    case "reputation":
      return buildReputationCommand(options);
    case "help":
    case undefined:
      return usage();
    default:
      throw new Error(`Unknown command "${command}"\n\n${usage()}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(runCli(process.argv.slice(2)));
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}
