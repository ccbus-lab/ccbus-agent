# On-chain Safety Rules

These apply whenever the agent prepares or executes a transaction against ccbus.cc contracts.

1. **Advisory first.** Always present a plan (predicted address, fee, gas, network) and get explicit user intent before broadcasting. Use `quote_*` tools, or a write tool with `confirm` omitted, to produce the dry run.
2. **Never broadcast on mainnet without explicit, in-context confirmation.** Testnet-first is the default. A user saying "create a token" is NOT confirmation to spend real funds — confirm the chain and the fee in native units.
3. **Confirm the four invariants before any write:** correct `chainId`, correct token/contract address, fee amount in native units, and the destination/owner address. Echo these back to the user.
4. **Respect the signing policy.** If a tool reports `canExecute:false`, surface the reason (advisory mode / policy / wrong network) — do not try to work around it.
5. **Salt reuse = abort.** If a plan reports `alreadyDeployed:true`, stop and ask for a new salt; never assume.
6. **Funds and keys.** Never print private keys. Never suggest pasting a seed phrase. The signer key lives only in `.env` (gitignored).
7. **Irreversibility.** Token deployment, liquidity moves, and trades are irreversible. Treat them like production deploys: simulate, confirm, then execute.
