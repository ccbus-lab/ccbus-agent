# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this project is

`ccbus-agent` is an **LLM-agnostic agent toolkit for [ccbus.cc](https://ccbus.cc)** — a multi-chain DeFi platform (token creation, liquidity, presales, trading). The agent helps users drive ccbus.cc with LLM reasoning while keeping LLM/credit spend low.

Two layers, deliberately separated:

- **Deterministic core** — an MCP server (`src/`, TypeScript + viem) that performs the real on-chain work. It is model-agnostic: any MCP-capable LLM can call it, and it spends **no** LLM tokens. This is where addresses, fees, encoding, simulation, and execution live.
- **Reasoning layer** — thin Claude Code agents/skills/commands (`.claude/`) that decide *what* to do (which template, which parameters, when to confirm) and call the core tools. Reasoning is reserved for genuine ambiguity.

> **ccbus.cc has no backend API.** Every operation is a direct smart-contract call. This agent re-implements the same contract interactions headlessly (vendored ABIs + addresses + fees), rather than scraping a UI. Source of truth for those contracts: `/home/whereq/git/ccbus.cc` (`src/utils/*ContractUtils.ts`, `src/utils/contractAddresses.ts`, `src/config/serviceFees.ts`, `src/assets/contracts/`).

## Core principles (read before working)

- **Tools do the work, not the model.** See `.claude/rules/token-economy.md`. Don't re-derive a tool's output in prose; don't spawn subagents for what a tool already does.
- **Advisory-first, testnet-first.** See `.claude/rules/onchain-safety.md`. Write tools default to a dry run; broadcasting requires `confirm:true` plus a signing policy that permits the network. The agent never holds a key unless `CCBUS_AGENT_PRIVATE_KEY` is set.

## Commands

```bash
npm install                              # install deps
npm run typecheck                        # tsc --noEmit (also: npm run lint)
npm run build                            # compile src/ -> dist/
npm run mcp                              # run the MCP server over stdio (tsx)
node --import tsx scripts/smoke.ts       # end-to-end check: plans a token on BSC Testnet via real RPC (no key)
```

There is no unit-test runner yet. `scripts/smoke.ts` is the current integration check — it exercises the full plan path (init code → CREATE2 predict over RPC) without spending gas or needing a key. Add Vitest when the tool surface grows.

Quick MCP handshake check:
```bash
printf '%s\n%s\n' \
 '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"x","version":"0"}}}' \
 '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}' \
 | node --import tsx src/server.ts
```

## Architecture

### The deterministic core (`src/`)

```
src/
  server.ts              MCP server entry (stdio). Pure — no reasoning here.
  tools/registerTools.ts All MCP tools. Read tools never sign; create_token is advisory-first.
  lib/tokenFactory.ts    The token-creation engine: init code -> CREATE2 predict -> plan -> execute.
  core/
    clients.ts           Cached viem public clients per chain.
    signer.ts            Opt-in signing + network policy gating (advisory by default).
    result.ts            ok()/fail()/guard() — bigint-safe structured JSON results.
  config/
    chains.ts            Chain registry (viem chains, testnet flags, native symbols, RPC override env).
    contractAddresses.ts Vendored CCBus contract addresses by chain.
    serviceFees.ts       Vendored per-chain native creation fees.
  abis/
    deterministicFactory.ts  deploy() + predictAddress() + ContractDeployed.
    ccbusErc20.ts            Standard-template constructor ABI + creation bytecode.
    erc20.ts                 Minimal ERC-20 read ABI.
```

**Token creation flow** (mirrors ccbus.cc's `deployDeterministicContract`):
1. `initCode = CCBusERC20 bytecode ++ abiEncode([[name,symbol], [], [decimals, supply], []])`
2. `bytecodeHash = keccak256(initCode)`
3. `predictedAddress = DeterministicFactory.predictAddress(bytecodeHash, salt)` (CREATE2 — equals the deployed address)
4. `DeterministicFactory.deploy(initCode, salt, templateId=1)` payable, `value = creation fee`

The full supply mints to the deploying EOA. Identical inputs (incl. `salt`) → identical address; vary `salt` for vanity/uniqueness. A `salt` whose predicted address already has code is refused.

### Signing model (`src/core/signer.ts`)

- **Advisory (default):** no `CCBUS_AGENT_PRIVATE_KEY` → tools quote/simulate/build only; `getWalletClient()` returns `undefined`.
- **Opt-in:** key set + `CCBUS_AGENT_SIGN_NETWORKS` permits the chain (`none` | `testnet` (default) | `all`). Mainnet writes additionally require `confirm:true` at the tool layer.

### MCP tools (current surface)

| Tool | Key? | Gas? | Purpose |
|------|------|------|---------|
| `list_chains` | no | no | Supported chains, testnet flags, factory availability, current signing mode |
| `inspect_token` | no | no | Read name/symbol/decimals/totalSupply of any ERC-20 |
| `quote_create_token` | no | no | Predicted address, fee, gas estimate for a Standard token (dry run) |
| `create_token` | for execute | on execute | Deploy a Standard token. `confirm` omitted/false → plan only |

### The reasoning layer (`.claude/`)

```
.claude/
  settings.json          Permissions (read tools allowed; create_token asks); MCP auto-enabled.
  rules/                 onchain-safety.md, token-economy.md — always-on guidance.
  agents/token-creator.md   Subagent: template choice + safe deploy workflow.
  skills/create-token/SKILL.md  Auto-triggered create-token workflow.
  commands/create-token.md  /create-token slash command.
```
`.mcp.json` registers the `ccbus` MCP server so tools appear as `mcp__ccbus__*`.

## Conventions

- **ESM + NodeNext.** Relative imports include the `.js` extension (e.g. `./config/chains.js`) even though sources are `.ts` — required by NodeNext resolution.
- **viem everywhere.** `bigint` for all token amounts and wei; never `number`. Convert with `parseUnits`/`formatUnits`/`parseEther`.
- **Tool results are structured JSON** via `ok()`/`fail()` (bigint-safe). Wrap tool bodies in `guard()` so thrown errors become structured failures. Don't add prose the caller must parse.
- **Vendored config must stay in sync** with `/home/whereq/git/ccbus.cc`. When that repo deploys to a new chain, upgrades a contract, or changes fees, update `src/config/contractAddresses.ts`, `src/config/serviceFees.ts`, `src/config/chains.ts`, and ABIs under `src/abis/`. Each vendored file notes its ccbus.cc source path.
- **Adding a vertical** (liquidity, trading, presale): add ABIs to `src/abis/`, a `lib/<domain>.ts` engine (plan + execute), tools in `registerTools.ts` (read/quote tools keyless; writes advisory-first), then an agent + skill in `.claude/`. Keep the model out of the deterministic path.

## Secrets

Keys live only in `.env` (gitignored; see `.env.example`). Never print or commit a private key. Prefer a dedicated low-value hot wallet and testnets.
