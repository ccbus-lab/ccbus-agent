# ccbus-agent — Complete Tutorial (English)

> 🌏 中文版见 [zh-CN.md](./zh-CN.md)

This guide takes you from **a fresh computer** all the way to **deploying a real token on a test blockchain** using `ccbus-agent`. It is written so that:

- **If you have never used a terminal**, you can follow every step literally.
- **If you are a senior crypto developer**, you can read the [Expert Quickstart](#expert-quickstart) and skip the rest.

Nothing in this guide spends real money unless you deliberately reach [Part 6](#part-6--going-live-with-real-funds-mainnet). We stay on **test networks** (free play money) the whole time.

---

## Table of contents

1. [What is this, in plain words](#part-0--what-is-this-in-plain-words)
2. [Expert Quickstart](#expert-quickstart)
3. [Words you'll see (mini-glossary)](#part-1--words-youll-see)
4. [Install the tools (Windows / macOS / Linux)](#part-2--install-the-tools)
5. [Get the agent onto your computer](#part-3--get-the-agent)
6. [First use — Advisory mode (100% safe, no wallet)](#part-4--first-use-advisory-mode)
7. [Going on testnet — deploy a real (free) token](#part-5--deploy-a-real-token-on-testnet)
8. [Going live with real funds (mainnet)](#part-6--going-live-with-real-funds-mainnet)
9. [Using it through Claude Code (natural language)](#part-7--using-it-through-claude-code)
10. [Advanced topics](#part-8--advanced)
11. [Safety rules](#part-9--safety-rules)
12. [Troubleshooting & FAQ](#part-10--troubleshooting--faq)
13. [Full glossary](#part-11--full-glossary)
14. [Command reference](#part-12--command-reference)

---

## Part 0 — What is this, in plain words

**ccbus.cc** is a website/toolkit for doing crypto things: creating your own coin (a "token"), adding it to an exchange, trading, running a pre-sale, and so on.

**ccbus-agent** is a helper that lets an **AI assistant** do those things *for you* by talking to the blockchain directly. You describe what you want in normal language ("create a token called Banana with 1 million supply on the test network"), and the agent figures out the exact technical steps and carries them out — after showing you a preview and asking for confirmation.

It has **two parts**:

| Part | What it is | Who/what runs it |
|------|-----------|------------------|
| **The core (an "MCP server")** | A small program that does the real blockchain work — calculating addresses, fees, and sending transactions. It is plain code; it never "thinks". | Your computer |
| **The reasoning layer** | Instructions that let an AI (like Claude) decide *what* to do and call the core. | The AI |

Why split it this way? Because the boring, exact work (math, encoding, sending) is done by **free, predictable code**, and the AI is only used for the genuinely fuzzy decisions. That keeps it **cheap, safe, and usable by any AI model**.

### Two modes of operation

- **Advisory mode (default):** The agent can *look* and *calculate and preview*, but it **cannot send anything** or spend money. There is no wallet involved. This is where everyone starts.
- **Opt-in signing mode:** You give the agent a wallet key, and now it *can* send transactions — but only on the networks you allow, and (for real-money networks) only when you explicitly confirm.

---

## Expert Quickstart

For people who already have Node 18+, Git, and an MCP client:

```bash
git clone git@github.com:ccbus-lab/ccbus-agent.git
cd ccbus-agent
npm install
node --import tsx scripts/smoke.ts     # advisory smoke test (CREATE2 predict on BSC testnet, no key)
npm run mcp                             # stdio MCP server: tools list_chains, inspect_token, quote_create_token, create_token
```

- **Advisory by default.** Execution requires `CCBUS_AGENT_PRIVATE_KEY` in `.env` plus `CCBUS_AGENT_SIGN_NETWORKS` (`none|testnet|all`, default `testnet`). Mainnet writes also need `confirm:true` on the tool call.
- The MCP server is declared in `.mcp.json` as `ccbus`; in Claude Code the tools appear as `mcp__ccbus__*`.
- Architecture, conventions, and how to add verticals: see [`CLAUDE.md`](../../CLAUDE.md).

Everything below is the beginner-friendly long form.

---

## Part 1 — Words you'll see

You don't need to memorize these; refer back as needed.

- **Blockchain / network / chain** — a shared public ledger. There are many (Ethereum, BSC, etc.).
- **Mainnet** — the *real* network. Costs real money. **Testnet** — a free practice copy.
- **Native token / gas** — every action on a chain costs a tiny fee paid in that chain's coin (e.g. BNB on BSC). On testnet this coin is free.
- **Wallet** — an app (e.g. MetaMask) that holds your coins and signs actions. It has a public **address** (safe to share, like an email) and a **private key / seed phrase** (a secret — *anyone with it controls your money*).
- **Token (ERC-20)** — a custom coin you can create. It has a name, symbol, and supply.
- **Deploy** — to publish your token's code onto a chain.
- **RPC** — the internet address the agent uses to talk to a chain. A default is built in.
- **MCP** — "Model Context Protocol", the standard way an AI connects to tools like this agent.
- **Advisory mode** — the safe default where the agent can't send anything.

---

## Part 2 — Install the tools

You need three things: **Node.js**, **Git**, and an **MCP client** (we'll use **Claude Code**). Pick your operating system.

### 2.0 How to open a "terminal"

A *terminal* is a window where you type commands.

- **Windows:** Press the **Start** button, type `PowerShell`, click **Windows PowerShell**.

  > 📷 **Screenshot:** Start menu with "PowerShell" searched.
  > ![Open PowerShell on Windows](images/01-open-terminal-windows.png)

- **macOS:** Press **⌘ (Command) + Space**, type `Terminal`, press **Enter**.

  > 📷 **Screenshot:** Spotlight search for "Terminal".
  > ![Open Terminal on macOS](images/02-open-terminal-macos.png)

- **Linux:** Open your app menu and search **Terminal** (or press `Ctrl+Alt+T`).

### 2.1 Install Node.js (version 18 or newer)

Node.js lets your computer run the agent's code.

1. Go to **https://nodejs.org**.
2. Click the big **"LTS"** download button.

   > 📷 **Screenshot:** nodejs.org with the LTS button.
   > ![Node.js download page](images/03-nodejs-download.png)

3. Open the downloaded file and click **Next / Continue / Install**, accepting defaults.

   > 📷 **Screenshot:** Node.js installer wizard (Windows).
   > ![Node.js installer](images/04-nodejs-installer-windows.png)

   - **macOS** users can alternatively run `brew install node` if they have [Homebrew](https://brew.sh).
   - **Linux** users: use [nvm](https://github.com/nvm-sh/nvm) or your package manager.

### 2.2 Install Git

Git is the tool that downloads the agent's code.

- **Windows / macOS:** Go to **https://git-scm.com/downloads**, download for your system, install with defaults.

  > 📷 **Screenshot:** git-scm.com downloads page.
  > ![Git download page](images/05-git-download.png)

- **macOS** alternative: `brew install git`.
- **Linux:** `sudo apt install git` (Debian/Ubuntu) or your package manager.

### 2.3 Check it worked

In your terminal, type these three commands (press **Enter** after each):

```bash
node --version
npm --version
git --version
```

You should see version numbers, for example:

```
v24.14.1
11.11.0
git version 2.43.0
```

> Your numbers may differ — that's fine, as long as Node is **18 or higher**.

> 📷 **Screenshot:** Terminal showing the three versions.
> ![Verify versions](images/06-verify-versions.png)

### 2.4 Install the MCP client (Claude Code)

The agent is driven by an AI tool. We recommend **Claude Code** (a command-line AI assistant by Anthropic).

- Follow the official install instructions at **https://docs.claude.com/claude-code** (typically `npm install -g @anthropic-ai/claude-code`).
- After installing, check it:

```bash
claude --version
```

> 📷 **Screenshot:** Terminal showing `claude --version`.
> ![Claude Code installed](images/07-claude-code-installed.png)

> **Don't have Claude Code?** The agent works with *any* MCP-capable client (Claude Desktop, other LLM tools). See [Part 8.4](#84-using-other-ai-clients). You can even run it standalone for testing (Part 4.2).

---

## Part 3 — Get the agent

### 3.1 Download the code

In your terminal, go to where you keep projects and clone the repo:

```bash
git clone git@github.com:ccbus-lab/ccbus-agent.git
cd ccbus-agent
```

> If you don't have SSH keys set up for GitHub, use the HTTPS form instead:
> `git clone https://github.com/ccbus-lab/ccbus-agent.git`

### 3.2 Install its dependencies

```bash
npm install
```

This downloads the libraries the agent needs. It takes ~10–30 seconds and ends with something like `added 112 packages`.

> 📷 **Screenshot:** Terminal after clone + install.
> ![Clone and install](images/08-clone-and-install.png)

### 3.3 Sanity check (no wallet, no money)

Run the built-in smoke test. It asks the **real** BSC test network to predict where a token *would* live — proving everything works, without spending anything:

```bash
node --import tsx scripts/smoke.ts
```

Real output:

```
Supported chains: Ethereum(1), BSC(56), BSC Testnet(97), Sepolia(11155111), Polygon(137), Arbitrum One(42161), Optimism(10), Base(8453)

Standard token "CCBus Smoke Token" (SMOKE) on BSC Testnet
  Supply: 1000000 (18 decimals)
  Predicted address: 0x13E466832aC43a374E2bd8117Be6835f64b7ab22
  Creation fee: 0.0000001 tBNB (0.0000001 native) -> factory 0x010fc7A93DFf13d848c49a41aD9F726C1c74A34b
  Gas estimate: unavailable (no signer)

OK: predictAddress returned a valid address via RPC.
```

If you see **"OK"**, the agent is ready. 🎉

---

## Part 4 — First use (Advisory mode)

In advisory mode the agent **cannot send anything**. You can explore freely.

### 4.1 Connect the agent to Claude Code

From inside the `ccbus-agent` folder, start Claude Code:

```bash
claude
```

Because the repo ships a `.mcp.json`, Claude Code will offer to enable the **ccbus** MCP server. Approve it. Then check it's connected by typing inside Claude Code:

```
/mcp
```

You should see `ccbus` listed as connected with its tools.

> 📷 **Screenshot:** `/mcp` output showing ccbus connected.
> ![MCP connected](images/09-claude-mcp-list.png)

### 4.2 (Optional) Run the server by itself

You can also start the core directly to confirm it boots:

```bash
npm run mcp
```

It prints `[ccbus-mcp] ready (stdio)` and waits. Press `Ctrl+C` to stop. (This raw mode is for testing; normally your AI client launches it for you.)

### 4.3 Ask which chains are supported

Just talk to the agent. Type in Claude Code:

> *Which chains can ccbus create tokens on?*

Behind the scenes it calls the `list_chains` tool, which returns:

```json
{
  "ok": true,
  "data": {
    "signingMode": "advisory",
    "signerAddress": null,
    "signPolicy": "testnet",
    "chains": [
      { "id": 56,       "name": "BSC",         "nativeSymbol": "BNB",  "isTestnet": false, "tokenFactoryAvailable": true },
      { "id": 97,       "name": "BSC Testnet", "nativeSymbol": "tBNB", "isTestnet": true,  "tokenFactoryAvailable": true },
      { "id": 11155111, "name": "Sepolia",     "nativeSymbol": "ETH",  "isTestnet": true,  "tokenFactoryAvailable": true }
    ]
  }
}
```

Note `"signingMode": "advisory"` — confirming you are in the safe mode, with **no wallet** attached.

> 📷 **Screenshot:** Claude Code answering the chains question.
> ![List chains](images/10-claude-list-chains.png)

### 4.4 Inspect an existing token

Ask:

> *Inspect the token at 0x... on BSC Testnet (chain 97).*

It calls `inspect_token` and reports the name, symbol, decimals, and total supply — read-only.

### 4.5 Preview creating a token (a "quote")

Ask:

> *Quote creating a token "My First Token" (MFT), supply 1,000,000, on BSC Testnet.*

It calls `quote_create_token` — **no money, no wallet** — and returns the exact address your token *would* get, plus the fee:

```json
{
  "ok": true,
  "data": {
    "summary": "Standard token \"My First Token\" (MFT) on BSC Testnet\n  Supply: 1000000 (18 decimals)\n  Predicted address: 0x2a44D0676b5935EAd2c295fE58B9FF7D220D37ae\n  Creation fee: 0.0000001 tBNB ...",
    "predictedAddress": "0x2a44D0676b5935EAd2c295fE58B9FF7D220D37ae",
    "creationFeeNative": "0.0000001",
    "nativeSymbol": "tBNB",
    "salt": "0xf42e586ccce55862c32257bfd0661b71f8c9e767ad96e5b3de40bca580f3f554",
    "alreadyDeployed": false,
    "templateId": 1
  }
}
```

> 📷 **Screenshot:** Claude Code showing a quote result.
> ![Quote a token](images/11-claude-quote-token.png)

### 4.6 Try to create — and watch it refuse to spend

Ask:

> *Create that token.*

Even if you say "create", in advisory mode the agent returns a **dry run** and does **not** broadcast:

```json
{
  "ok": true,
  "data": {
    "executed": false,
    "reason": "Dry run: confirm was not true. Review the plan, then call again with confirm:true to broadcast.",
    "canExecute": false,
    "plan": { "predictedAddress": "0x82469D6aeADFE4F172Fd75767102b5EeB7EC288e", "creationFeeNative": "0.0000001", "nativeSymbol": "tBNB", "alreadyDeployed": false }
  }
}
```

`"executed": false` and `"canExecute": false` mean: *nothing happened, and nothing can happen until you attach a wallet.* This is the safety net working as designed.

To actually deploy, continue to Part 5.

---

## Part 5 — Deploy a real token on testnet

Now we'll let the agent send a real transaction — but on a **free test network**, so mistakes cost nothing.

### 5.1 Create a throwaway wallet

Install **MetaMask** (browser extension) from **https://metamask.io**, then **Create a new wallet**.

> 📷 **Screenshot:** MetaMask "Create a new wallet".
> ![Create wallet](images/12-metamask-create-wallet.png)

> ⚠️ **Use a brand-new wallet just for testing.** Never reuse a wallet that holds real funds. MetaMask will show you a **Secret Recovery Phrase** — for a test wallet you can store it loosely, but **never** share a real one.

### 5.2 Add the BSC Testnet network

In MetaMask, add **BNB Smart Chain Testnet** (network search or [chainlist.org](https://chainlist.org) → search "BSC testnet" → Add). Select it.

> 📷 **Screenshot:** MetaMask with BSC Testnet selected.
> ![Add BSC testnet](images/14-add-bsc-testnet.png)

### 5.3 Get free test coins (tBNB)

Copy your wallet address from MetaMask. Go to a **BSC testnet faucet** (e.g. **https://www.bnbchain.org/en/testnet-faucet**), paste your address, and request tBNB.

> 📷 **Screenshot:** Faucet page with your address.
> ![BSC faucet](images/15-bsc-faucet.png)

Within a minute MetaMask shows a small tBNB balance.

> 📷 **Screenshot:** MetaMask showing tBNB balance.
> ![Faucet received](images/16-faucet-received.png)

### 5.4 Get the wallet's private key

`CCBUS_AGENT_PRIVATE_KEY` is simply a **standard EVM wallet private key** — a `0x` followed by 64 hex characters. It's the secret that lets the agent sign transactions from one wallet. You don't get it *from* ccbus.cc; you create a wallet and use its key. Use a **brand-new throwaway wallet for testnet** — never one that holds real funds.

There are two ways to get one.

**Option A — Export from MetaMask** (the wallet you just made)

In MetaMask: **account menu → Account details → Show private key** (it asks for your MetaMask password). Copy the key (a long `0x...` string).

> 📷 **Screenshot:** MetaMask "Show private key" (blur the key itself!).
> ![Export key](images/13-metamask-export-key.png)

**Option B — Generate one locally** (no browser needed; `viem` is already installed)

Run this **yourself** in the Claude Code prompt with a leading `! ` so the key stays on your machine and never enters the chat:

```
! node -e "import('viem/accounts').then(({generatePrivateKey,privateKeyToAccount})=>{const pk=generatePrivateKey();console.log('PRIVATE_KEY='+pk);console.log('ADDRESS    ='+privateKeyToAccount(pk).address)})"
```

It prints a fresh `PRIVATE_KEY=0x…` and its `ADDRESS=0x…`. A newly generated wallet is **empty**, so send testnet tBNB to that `ADDRESS` from the faucet ([5.3](#53-get-free-test-coins-tbnb)) before deploying.

> ⚠️ **The private key is the wallet.** Anyone who gets it controls everything in it — which is exactly why we use a **throwaway testnet wallet**, and never paste a real key into chat, screenshots, or commits.
>
> 💡 **Just exploring?** If you only want quotes, inspections, and dry runs, you don't need a key at all — skip this and stay in advisory mode.

### 5.5 Give the key to the agent (via `.env`)

In the `ccbus-agent` folder, make a copy of the example settings file:

```bash
cp .env.example .env
```

Open `.env` in any text editor and set:

```bash
CCBUS_AGENT_PRIVATE_KEY=0xYOUR_TEST_WALLET_PRIVATE_KEY
CCBUS_AGENT_SIGN_NETWORKS=testnet
```

- `CCBUS_AGENT_PRIVATE_KEY` — the key you exported. This file is **gitignored**, so it won't be committed or pushed.
- `CCBUS_AGENT_SIGN_NETWORKS=testnet` — the agent may sign **only on test networks**. Mainnets stay locked. (This is the safe default.)

Save the file.

### 5.6 Confirm the agent is now in signing mode

Restart your AI client (or re-run `npm run mcp`) so it reloads `.env`, then ask again:

> *What signing mode are you in?*

`list_chains` should now show `"signingMode": "opt-in"` and your wallet under `"signerAddress"`.

### 5.7 Deploy

Ask the agent:

> *Create a token "My First Token" (MFT), supply 1,000,000, on BSC Testnet, and deploy it.*

The agent will **first show the plan and ask you to confirm** (predicted address, fee in tBNB). This is the moment to check everything.

> 📷 **Screenshot:** Confirmation step in Claude Code.
> ![Confirm deploy](images/17-create-token-confirm.png)

Confirm. The agent calls `create_token` with `confirm: true`, which simulates, sends, and waits for the receipt. A successful result looks like:

```json
{
  "ok": true,
  "data": {
    "executed": true,
    "deployedAddress": "0x2a44D0676b5935EAd2c295fE58B9FF7D220D37ae",
    "txHash": "0xabc123...def",
    "explorerUrl": "https://testnet.bscscan.com/tx/0xabc123...def",
    "status": "success",
    "token": { "name": "My First Token", "symbol": "MFT", "decimals": 18, "totalSupply": "1000000" }
  }
}
```

> The address matches the one `quote_create_token` predicted — that's the CREATE2 guarantee.

> 📷 **Screenshot:** Success message with address + tx hash.
> ![Deploy success](images/18-deploy-success.png)

### 5.8 Verify on the block explorer

Open the `explorerUrl`, or go to **https://testnet.bscscan.com** and paste your token address. You'll see your token live, with the full supply in your wallet.

> 📷 **Screenshot:** The token on testnet BscScan.
> ![Token on BscScan](images/19-bscscan-token.png)
> 📷 **Screenshot:** The deploy transaction (Success).
> ![Transaction on BscScan](images/20-bscscan-tx.png)

**Congratulations — you deployed a token with an AI agent.** 🎉 And it cost only free test coins.

---

## Part 6 — Going live with real funds (mainnet)

Only do this once you're comfortable. **Real funds are irreversible.**

To allow mainnet, change `.env`:

```bash
CCBUS_AGENT_SIGN_NETWORKS=all
```

Even then, **every** mainnet deployment additionally requires `confirm: true` on the tool call, and the agent will restate the chain, fee (in real BNB/ETH), and address before acting. Real-money safety checklist:

1. Use a wallet you control and have **backed up**.
2. Quote first; verify the **fee in real native units** and your **balance covers fee + gas**.
3. Double-check the **chain** (56 = BSC mainnet, not 97).
4. Confirm the **predicted address** and that `alreadyDeployed` is `false`.
5. Only then confirm.

See also the [Safety rules](#part-9--safety-rules).

---

## Part 7 — Using it through Claude Code

Three ways to drive the agent, from most casual to most structured:

### 7.1 Just talk

Plain language works: *"inspect this token", "quote a 10M-supply token on Sepolia", "deploy it"*. The agent picks the right tool.

### 7.2 The `/create-token` slash command

Type:

```
/create-token Banana BNANA 1000000 on BSC Testnet
```

This runs a guided create-token flow (quote → confirm → deploy).

### 7.3 The `token-creator` agent

For a focused session, ask Claude Code to use the **token-creator** subagent. It specializes in choosing a token template, sanity-checking parameters, and walking you safely from quote to deployment.

---

## Part 8 — Advanced

### 8.1 Vanity / deterministic addresses

The address is fully determined by `name`, `symbol`, `supply`, `decimals`, and **`salt`**. Same inputs → same address, every time. Want an address starting with specific characters? Ask the agent to vary the `salt` and re-quote until you like the result, then deploy that exact salt. Never deploy a salt where `alreadyDeployed: true`.

### 8.2 Faster / private RPC

Public RPCs are rate-limited. In `.env`, set your own per chain, e.g.:

```bash
RPC_URL_97=https://your-bsc-testnet-rpc
RPC_URL_56=https://your-bsc-mainnet-rpc
```

### 8.3 The signing-policy matrix

| `CCBUS_AGENT_SIGN_NETWORKS` | Key set? | Testnet writes | Mainnet writes |
|---|---|---|---|
| (no key) | no | ❌ advisory | ❌ advisory |
| `none` | yes | ❌ | ❌ |
| `testnet` (default) | yes | ✅ with `confirm` | ❌ |
| `all` | yes | ✅ with `confirm` | ✅ with `confirm` |

### 8.4 Using other AI clients

The core is a standard **MCP server**, so it works with any MCP client (Claude Desktop, other LLM runtimes). Point the client at:

```json
{
  "mcpServers": {
    "ccbus": { "command": "node", "args": ["--import", "tsx", "src/server.ts"] }
  }
}
```

(run from the `ccbus-agent` directory), or use the built `dist/server.js` after `npm run build`.

### 8.5 Keeping in sync with ccbus.cc

The agent vendors contract addresses, fees, and ABIs from the ccbus.cc project. When ccbus.cc deploys to new chains or changes fees, update `src/config/*` and `src/abis/*`. See [`CLAUDE.md`](../../CLAUDE.md).

---

## Part 9 — Safety rules

1. **Testnet first, always.** Prove your flow for free before mainnet.
2. **A throwaway wallet for the agent.** Never load the agent's `.env` key with a wallet holding meaningful funds.
3. **The `.env` file is secret.** It is gitignored. Never paste your key into chat, screenshots, or commits.
4. **"Create" is not "confirm".** The agent always previews; you confirm. Read the plan.
5. **Verify the four invariants** before any deploy: chain, fee, supply, address.
6. **Mainnet is irreversible.** Treat it like a production deploy.

---

## Part 10 — Troubleshooting & FAQ

**`command not found: node` / `git` / `claude`** — The tool isn't installed or your terminal needs restarting. Re-do [Part 2](#part-2--install-the-tools) and open a fresh terminal.

**`npm install` fails** — Ensure Node is **18+** (`node --version`). Try again on a stable internet connection.

**Smoke test can't reach the network** — A public RPC may be busy. Re-run, or set a custom `RPC_URL_97` ([8.2](#82-faster--private-rpc)).

**The agent says `canExecute: false`** — You're in advisory mode (no key), or the signing policy forbids the network. Check `.env` ([5.5](#55-give-the-key-to-the-agent-via-env), [8.3](#83-the-signing-policy-matrix)).

**"A contract already exists at the predicted address"** — That salt was used before. Ask for a new salt ([8.1](#81-vanity--deterministic-addresses)).

**Transaction failed / out of gas** — Your test wallet needs more tBNB from the faucet ([5.3](#53-get-free-test-coins-tbnb)).

**Can I use a network other than BSC testnet?** — Yes; the factory is also on Sepolia (11155111) and BSC mainnet (56). `list_chains` shows where `tokenFactoryAvailable` is true.

**Does this work without Claude Code?** — Yes, any MCP client ([8.4](#84-using-other-ai-clients)).

---

## Part 11 — Full glossary

| Term | Meaning |
|------|---------|
| Address | Public ID of a wallet or contract (`0x...`). Safe to share. |
| Advisory mode | Default safe mode; agent cannot send transactions. |
| ABI | The "menu" describing a contract's functions. |
| BSC | BNB Smart Chain. Testnet chain id 97, mainnet 56. |
| CREATE2 | A method that makes a contract's address predictable before deploying. |
| Decimals | How divisible a token is (usually 18). |
| Deploy | Publish a contract onto a chain. |
| Faucet | A site that gives free testnet coins. |
| Gas | The small fee paid to run a transaction. |
| Mainnet | The real network (real money). |
| MCP | Model Context Protocol — how AIs connect to tools. |
| Native token | A chain's own coin (BNB, ETH) used for gas/fees. |
| Private key / seed phrase | The secret that controls a wallet. Never share. |
| RPC | The endpoint used to talk to a chain. |
| Salt | A value that, with the token details, fixes the deployed address. |
| Testnet | Free practice network. |
| Token (ERC-20) | A custom coin with name, symbol, supply. |

---

## Part 12 — Command reference

```bash
# Setup
git clone git@github.com:ccbus-lab/ccbus-agent.git
cd ccbus-agent
npm install

# Checks (no wallet, no money)
npm run typecheck                      # compile-check the code
node --import tsx scripts/smoke.ts     # plan a token on BSC testnet via real RPC

# Run the core
npm run mcp                            # MCP server over stdio (dev, via tsx)
npm run build && npm run mcp:dist      # compiled build, then run dist/server.js

# Configuration (.env)
CCBUS_AGENT_PRIVATE_KEY=0x...          # omit for advisory mode
CCBUS_AGENT_SIGN_NETWORKS=testnet      # none | testnet | all
RPC_URL_97=https://...                 # optional per-chain RPC override
```

| Tool (in chat: `mcp__ccbus__*`) | Needs key | Spends gas | Purpose |
|------|-----------|-----------|---------|
| `list_chains` | no | no | Supported chains + current signing mode |
| `inspect_token` | no | no | Read an ERC-20's name/symbol/decimals/supply |
| `quote_create_token` | no | no | Preview address + fee (dry run) |
| `create_token` | to execute | on execute | Deploy a Standard token (`confirm:true` to broadcast) |

---

*Built on `ccbus-agent`. For architecture and contributing, see [`CLAUDE.md`](../../CLAUDE.md) and [`README.md`](../../README.md).*
