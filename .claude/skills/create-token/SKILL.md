---
name: create-token
description: Create or deploy a Standard ERC-20 token on ccbus.cc via the DeterministicFactory. Use when the user asks to create / launch / deploy a token. Handles quoting the deterministic address and fee, then deploying with confirmation. Testnet-first and advisory by default.
---

# Create Token

Deploy a Standard CCBus ERC-20 (template id 1) through the `ccbus` MCP server.

## When this triggers
The user wants to create, launch, mint, or deploy a fungible token.

## Inputs to collect
- `chainId` — default to a testnet (97 = BSC Testnet, 11155111 = Sepolia) unless the user explicitly chose mainnet.
- `name`, `symbol`
- `totalSupply` — whole tokens, decimal string (e.g. "1000000")
- `decimals` — default 18
- `salt` — optional; only for deterministic / vanity addresses

## Procedure (cheap path first — see ../../rules/token-economy.md)
1. Call `mcp__ccbus__quote_create_token` with the collected inputs. This needs **no key** and spends **no gas**. Present:
   - predicted (CREATE2) address
   - creation fee in native units
   - gas estimate (if available)
2. Restate the four invariants — chainId, name/symbol, supply, fee — and get explicit confirmation. For mainnet, make the real-fund spend explicit.
3. Call `mcp__ccbus__create_token` with the same inputs **plus `confirm: true`**.
   - If the result has `executed: false` and `canExecute: false`, relay the `reason` (advisory mode / signing policy / wrong network). Do not attempt to bypass.
   - On success, report `deployedAddress`, `txHash`, and `explorerUrl`.

## Guardrails
- Never deploy a salt that quote reports `alreadyDeployed: true` — ask for a new salt.
- Only the Standard template is supported by the tool. For reflection/presale/etc., direct the user to the ccbus.cc web UI route; do not fake it.
- Follow ../../rules/onchain-safety.md.
