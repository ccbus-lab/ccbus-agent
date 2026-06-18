---
description: Quote and (with confirmation) deploy a Standard ERC-20 token on ccbus.cc
argument-hint: [name] [symbol] [supply] on [chain]
---

Help the user create a Standard ERC-20 token on ccbus.cc.

Request: $ARGUMENTS

Steps:
1. Parse name, symbol, supply, and chain from the request. Default chain to BSC Testnet (97) and decimals to 18 unless specified. Ask only for what's truly missing.
2. Call `mcp__ccbus__quote_create_token` and show the predicted address, creation fee (native units), and gas estimate.
3. Restate chainId, name/symbol, supply, fee, and predicted address. Ask for explicit confirmation. For mainnet, make clear real funds will be spent.
4. On confirmation, call `mcp__ccbus__create_token` with `confirm: true`. Relay the deployed address, tx hash, and explorer URL — or, if `canExecute` is false, the reason.

Follow `.claude/rules/onchain-safety.md` and `.claude/rules/token-economy.md`.
