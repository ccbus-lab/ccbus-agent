# Tutorial screenshots

The tutorials reference images by filename below. Drop real screenshots here
using these exact names and they will render in `en.md` / `zh-CN.md`.

Each entry says **exactly what to capture**. Capture at a readable resolution
(≥ 1280px wide), crop to the relevant window, and avoid showing any real
private keys, seed phrases, or mainnet wallet balances.

| File | What to capture |
|------|-----------------|
| `01-open-terminal-windows.png` | Windows: Start menu search for "PowerShell", "Windows PowerShell" app highlighted |
| `02-open-terminal-macos.png` | macOS: Spotlight (⌘+Space) with "Terminal" typed |
| `03-nodejs-download.png` | Browser at https://nodejs.org showing the "LTS" download button |
| `04-nodejs-installer-windows.png` | Windows Node.js installer wizard, "Next" / accept-license screen |
| `05-git-download.png` | Browser at https://git-scm.com/downloads |
| `06-verify-versions.png` | Terminal showing output of `node --version`, `npm --version`, `git --version` |
| `07-claude-code-installed.png` | Terminal showing `claude --version` after install |
| `08-clone-and-install.png` | Terminal after `git clone` + `npm install` completes |
| `09-claude-mcp-list.png` | Claude Code: `/mcp` output showing the `ccbus` server connected |
| `10-claude-list-chains.png` | Claude Code conversation: asking "which chains are supported?" and the answer |
| `11-claude-quote-token.png` | Claude Code: a `quote_create_token` result with predicted address + fee |
| `12-metamask-create-wallet.png` | MetaMask "Create a new wallet" screen (DO NOT show the seed phrase) |
| `13-metamask-export-key.png` | MetaMask Account details → "Show private key" prompt (blur the actual key) |
| `14-add-bsc-testnet.png` | MetaMask network added: "BNB Smart Chain Testnet" selected |
| `15-bsc-faucet.png` | A BSC testnet faucet page (e.g. https://www.bnbchain.org/en/testnet-faucet) with your address pasted |
| `16-faucet-received.png` | MetaMask showing a small tBNB balance after the faucet |
| `17-create-token-confirm.png` | Claude Code: the confirmation step before deploying (plan shown, asking to confirm) |
| `18-deploy-success.png` | Claude Code: success message with deployed address + tx hash + explorer link |
| `19-bscscan-token.png` | testnet.bscscan.com showing the deployed token contract |
| `20-bscscan-tx.png` | testnet.bscscan.com showing the deploy transaction (status: Success) |

> **Note on screenshots vs terminal output:** Where the tutorial shows a command
> and its output in a code block, that output is *real* and copied from a live
> run — you don't need a screenshot for those. Screenshots are only for GUI
> steps (installers, browser, wallet, the Claude Code chat window).
