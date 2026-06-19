```
________/\\\\\\\\\________/\\\\\\\\\__/\\\\\\\\\\\\\______________________________        
 _____/\\\////////______/\\\////////__\/\\\/////////\\\____________________________       
  ___/\\\/_____________/\\\/___________\/\\\_______\/\\\____________________________      
   __/\\\______________/\\\_____________\/\\\\\\\\\\\\\\___/\\\____/\\\__/\\\\\\\\\\_     
    _\/\\\_____________\/\\\_____________\/\\\/////////\\\_\/\\\___\/\\\_\/\\\//////__    
     _\//\\\____________\//\\\____________\/\\\_______\/\\\_\/\\\___\/\\\_\/\\\\\\\\\\_   
      __\///\\\___________\///\\\__________\/\\\_______\/\\\_\/\\\___\/\\\_\////////\\\_  
       ____\////\\\\\\\\\____\////\\\\\\\\\_\/\\\\\\\\\\\\\/__\//\\\\\\\\\___/\\\\\\\\\\_ 
        _______\/////////________\/////////__\/////////////_____\/////////___\//////////__
```

```
__/\\\\\\____________________/\\\________
 _\////\\\___________________\/\\\________
  ____\/\\\___________________\/\\\________
   ____\/\\\_____/\\\\\\\\\____\/\\\________
    ____\/\\\____\////////\\\___\/\\\\\\\\\__
     ____\/\\\______/\\\\\\\\\\__\/\\\////\\\_
      ____\/\\\_____/\\\/////\\\__\/\\\__\/\\\_
       __/\\\\\\\\\_\//\\\\\\\\/\\_\/\\\\\\\\\__
        _\/////////___\////////\//__\/////////___
```

# ccbus-agent

An **LLM-agnostic agent toolkit** for [ccbus.cc](https://ccbus.cc) — create tokens, manage liquidity, and trade on-chain with the help of LLM reasoning, while keeping LLM/credit spend low.

ccbus.cc is a multi-chain DeFi platform with **no backend API** — everything is a direct smart-contract call. `ccbus-agent` re-implements those interactions headlessly so an agent (any MCP-capable LLM) can drive them.

## Two layers

- **Deterministic core** (`src/`) — a TypeScript + [viem](https://viem.sh) **MCP server** that does the real on-chain work: deterministic-address prediction, fee lookup, encoding, simulation, and execution. It spends **no LLM tokens** and runs identically across models.
- **Reasoning layer** (`.claude/`) — thin Claude Code agents/skills/commands that decide *what* to do and call the core tools. Reasoning is reserved for genuine ambiguity (template choice, parameters, confirmation).

## Safety model

- **Advisory by default.** With no key configured, the agent only quotes/simulates/builds — it never signs.
- **Opt-in execution.** Set `CCBUS_AGENT_PRIVATE_KEY` to enable writes. `CCBUS_AGENT_SIGN_NETWORKS` (`none` | `testnet` (default) | `all`) controls where it may sign. Mainnet writes also require an explicit `confirm:true`.
- Keys live only in `.env` (gitignored). Use a dedicated low-value hot wallet; prefer testnets.

## Quick start

```bash
npm install
cp .env.example .env          # optional — leave key blank for advisory mode
npm run typecheck
node --import tsx scripts/smoke.ts   # plans a token on BSC Testnet via real RPC (no key, no gas)
npm run mcp                    # run the MCP server over stdio
```

The MCP server is registered in `.mcp.json` as `ccbus`; in Claude Code its tools appear as `mcp__ccbus__*`.

## Tutorials

New here? Follow the step-by-step guide from a fresh computer to deploying a real (free) token on a testnet — written for everyone from non-technical users to senior developers.

- 🇬🇧 English — [docs/tutorial/en.md](docs/tutorial/en.md)
- 🇨🇳 中文 — [docs/tutorial/zh-CN.md](docs/tutorial/zh-CN.md)

## Tools

| Tool | Needs key | Spends gas | Purpose |
|------|-----------|-----------|---------|
| `list_chains` | no | no | Supported chains, testnet flags, factory availability, signing mode |
| `inspect_token` | no | no | Read name/symbol/decimals/totalSupply of any ERC-20 |
| `quote_create_token` | no | no | Predicted CREATE2 address, fee, gas estimate (dry run) |
| `create_token` | to execute | on execute | Deploy a Standard ERC-20. `confirm` omitted/false ⇒ plan only |

## Status

First vertical: **Standard token creation** (end-to-end, verified against the live BSC-testnet factory). Liquidity, trading, and presale verticals follow the same pattern — see `CLAUDE.md` → *Adding a vertical*.

## Layout

```
src/        deterministic MCP core (server, tools, lib, core, config, abis)
.claude/    agents, skills, commands, rules, settings (the reasoning layer)
scripts/    smoke.ts integration check
CLAUDE.md   architecture + conventions for contributors and agents
```

## Relationship to ccbus.cc

Contract ABIs, addresses, and fees are **vendored** from the ccbus.cc repo (each file notes its source path). Keep them in sync when ccbus.cc deploys to new chains, upgrades contracts, or changes fees.

## License

MIT
