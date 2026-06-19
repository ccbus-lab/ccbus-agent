# ccbus-agent — 完整教程（中文）

> 🌏 English version: [en.md](./en.md)

本教程带你从**一台全新的电脑**，一步步走到**用 `ccbus-agent` 在测试区块链上真实部署一个代币**。它的写法兼顾两类人：

- **从没用过命令行的人**：可以逐字照做每一步。
- **资深加密货币 / 开发者**：直接看 [专家速通](#专家速通) 即可，其余可跳过。

除非你刻意进行到 [第 6 部分（主网真实资金）](#第-6-部分--使用真实资金主网)，本教程**不会花掉任何真钱**。全程都在**测试网**（免费的演练币）上操作。

---

## 目录

1. [一句话讲清这是什么](#第-0-部分--一句话讲清这是什么)
2. [专家速通](#专家速通)
3. [你会遇到的名词（小词典）](#第-1-部分--你会遇到的名词)
4. [安装工具（Windows / macOS / Linux）](#第-2-部分--安装工具)
5. [把 agent 下载到电脑](#第-3-部分--获取-agent)
6. [首次使用 — 顾问模式（100% 安全，无需钱包）](#第-4-部分--首次使用顾问模式)
7. [上测试网 — 真实部署一个（免费）代币](#第-5-部分--在测试网部署真实代币)
8. [使用真实资金（主网）](#第-6-部分--使用真实资金主网)
9. [通过 Claude Code 使用（自然语言）](#第-7-部分--通过-claude-code-使用)
10. [进阶主题](#第-8-部分--进阶)
11. [安全准则](#第-9-部分--安全准则)
12. [故障排查与常见问题](#第-10-部分--故障排查与常见问题)
13. [完整词典](#第-11-部分--完整词典)
14. [命令速查](#第-12-部分--命令速查)

---

## 第 0 部分 — 一句话讲清这是什么

**ccbus.cc** 是一个做加密货币相关操作的网站 / 工具箱：创建你自己的币（“代币 / token”）、上交易所、交易、做预售等等。

**ccbus-agent** 是一个助手，它让一个 **AI 助理**直接与区块链对话、替你完成这些操作。你用日常语言描述需求（“在测试网上创建一个叫 Banana、总量一百万的代币”），agent 会算出确切的技术步骤并执行——并且会**先给你预览、征得你确认**之后才动手。

它由**两部分**组成：

| 部分 | 是什么 | 在哪运行 |
|------|--------|----------|
| **核心（一个 “MCP 服务器”）** | 一个小程序，做真正的链上工作——计算地址、费用、发送交易。它是纯代码，从不“思考”。 | 你的电脑 |
| **推理层** | 一组说明，让 AI（如 Claude）决定*做什么*并调用核心。 | AI |

为什么这样拆分？因为枯燥而精确的工作（数学、编码、发送）交给**免费、可预测的代码**，AI 只用于真正模糊的判断。这样既**省钱、安全，又能被任何 AI 模型使用**。

### 两种运行模式

- **顾问模式（默认）**：agent 可以*查看*、*计算并预览*，但**不能发送任何东西**，也不会花钱。完全不涉及钱包。所有人都从这里开始。
- **可选签名模式**：你把一个钱包私钥交给 agent，于是它*可以*发送交易——但仅限于你允许的网络；并且（对真钱网络）只有在你明确确认后才执行。

---

## 专家速通

如果你已经有 Node 18+、Git 和一个 MCP 客户端：

```bash
git clone git@github.com:ccbus-lab/ccbus-agent.git
cd ccbus-agent
npm install
node --import tsx scripts/smoke.ts     # 顾问模式冒烟测试（在 BSC 测试网做 CREATE2 地址预测，无需私钥）
npm run mcp                             # stdio MCP 服务器：工具 list_chains, inspect_token, quote_create_token, create_token
```

- **默认顾问模式。** 执行需要在 `.env` 中设置 `CCBUS_AGENT_PRIVATE_KEY`，以及 `CCBUS_AGENT_SIGN_NETWORKS`（`none|testnet|all`，默认 `testnet`）。主网写操作还需在工具调用上传 `confirm:true`。
- MCP 服务器在 `.mcp.json` 中声明为 `ccbus`；在 Claude Code 中工具显示为 `mcp__ccbus__*`。
- 架构、约定与如何新增功能模块：见 [`CLAUDE.md`](../../CLAUDE.md)。

以下是面向新手的详细版。

---

## 第 1 部分 — 你会遇到的名词

不必背诵，需要时回来查即可。

- **区块链 / 网络 / 链** — 一个共享的公开账本。有很多条（以太坊、BSC 等）。
- **主网（Mainnet）** — *真实*网络，花真钱。**测试网（Testnet）** — 免费的演练副本。
- **原生代币 / Gas** — 链上每个操作都要付一点点手续费，用该链的币支付（如 BSC 上的 BNB）。测试网上这种币是免费的。
- **钱包** — 一个 app（如 MetaMask），保管你的币并为操作签名。它有一个公开**地址**（可以分享，类似邮箱）和一个**私钥 / 助记词**（绝密——*谁拿到谁就能控制你的钱*）。
- **代币（ERC-20）** — 你可以创建的自定义币，有名称、符号、总量。
- **部署（Deploy）** — 把你代币的代码发布到链上。
- **RPC** — agent 与某条链通信用的网络地址，内置了默认值。
- **MCP** — “模型上下文协议”，AI 连接此类工具的标准方式。
- **顾问模式** — 安全的默认模式，agent 不能发送任何东西。

---

## 第 2 部分 — 安装工具

你需要三样东西：**Node.js**、**Git**，以及一个 **MCP 客户端**（这里用 **Claude Code**）。选择你的操作系统。

### 2.0 如何打开“终端”

*终端*是一个你输入命令的窗口。

- **Windows：** 按 **开始**，输入 `PowerShell`，点击 **Windows PowerShell**。

  > 📷 **截图：** 开始菜单搜索 “PowerShell”。
  > ![Windows 打开 PowerShell](images/01-open-terminal-windows.png)

- **macOS：** 按 **⌘（Command）+ 空格**，输入 `Terminal`，回车。

  > 📷 **截图：** Spotlight 搜索 “Terminal”。
  > ![macOS 打开终端](images/02-open-terminal-macos.png)

- **Linux：** 在应用菜单搜索 **Terminal**（或按 `Ctrl+Alt+T`）。

### 2.1 安装 Node.js（18 或更高版本）

Node.js 让你的电脑能运行 agent 的代码。

1. 打开 **https://nodejs.org**。
2. 点击大大的 **“LTS”** 下载按钮。

   > 📷 **截图：** nodejs.org 的 LTS 按钮。
   > ![Node.js 下载页](images/03-nodejs-download.png)

3. 打开下载的文件，一路 **下一步 / 继续 / 安装**，保持默认。

   > 📷 **截图：** Node.js 安装向导（Windows）。
   > ![Node.js 安装程序](images/04-nodejs-installer-windows.png)

   - **macOS** 用户若装了 [Homebrew](https://brew.sh)，也可运行 `brew install node`。
   - **Linux** 用户：用 [nvm](https://github.com/nvm-sh/nvm) 或包管理器。

### 2.2 安装 Git

Git 用来下载 agent 的代码。

- **Windows / macOS：** 打开 **https://git-scm.com/downloads**，下载对应系统版本，默认安装。

  > 📷 **截图：** git-scm.com 下载页。
  > ![Git 下载页](images/05-git-download.png)

- **macOS** 备选：`brew install git`。
- **Linux：** `sudo apt install git`（Debian/Ubuntu）或你的包管理器。

### 2.3 验证安装成功

在终端依次输入这三条命令（每条后按**回车**）：

```bash
node --version
npm --version
git --version
```

应当看到版本号，例如：

```
v24.14.1
11.11.0
git version 2.43.0
```

> 你的数字可能不同——没关系，只要 Node 是 **18 或更高**即可。

> 📷 **截图：** 终端显示三个版本号。
> ![验证版本](images/06-verify-versions.png)

### 2.4 安装 MCP 客户端（Claude Code）

agent 由一个 AI 工具驱动。我们推荐 **Claude Code**（Anthropic 出品的命令行 AI 助手）。

- 按官方说明安装：**https://docs.claude.com/claude-code**（通常是 `npm install -g @anthropic-ai/claude-code`）。
- 安装后验证：

```bash
claude --version
```

> 📷 **截图：** 终端显示 `claude --version`。
> ![Claude Code 已安装](images/07-claude-code-installed.png)

> **没有 Claude Code？** 该 agent 可与*任何*支持 MCP 的客户端配合（Claude Desktop、其他 LLM 工具），见 [第 8.4 节](#84-使用其他-ai-客户端)。你也可以独立运行它做测试（4.2 节）。

---

## 第 3 部分 — 获取 agent

### 3.1 下载代码

在终端进入你存放项目的目录，克隆仓库：

```bash
git clone git@github.com:ccbus-lab/ccbus-agent.git
cd ccbus-agent
```

> 如果你没有为 GitHub 配置 SSH 密钥，改用 HTTPS 形式：
> `git clone https://github.com/ccbus-lab/ccbus-agent.git`

### 3.2 安装依赖

```bash
npm install
```

这会下载 agent 所需的库，约 10–30 秒，结束时显示类似 `added 112 packages`。

> 📷 **截图：** 克隆 + 安装完成后的终端。
> ![克隆与安装](images/08-clone-and-install.png)

### 3.3 自检（无需钱包、不花钱）

运行内置的冒烟测试。它会向**真实**的 BSC 测试网询问某个代币*将会*出现在哪个地址——在不花任何东西的前提下证明一切正常：

```bash
node --import tsx scripts/smoke.ts
```

真实输出：

```
Supported chains: Ethereum(1), BSC(56), BSC Testnet(97), Sepolia(11155111), Polygon(137), Arbitrum One(42161), Optimism(10), Base(8453)

Standard token "CCBus Smoke Token" (SMOKE) on BSC Testnet
  Supply: 1000000 (18 decimals)
  Predicted address: 0x13E466832aC43a374E2bd8117Be6835f64b7ab22
  Creation fee: 0.0000001 tBNB (0.0000001 native) -> factory 0x010fc7A93DFf13d848c49a41aD9F726C1c74A34b
  Gas estimate: unavailable (no signer)

OK: predictAddress returned a valid address via RPC.
```

只要看到 **“OK”**，agent 就准备好了。🎉

---

## 第 4 部分 — 首次使用（顾问模式）

在顾问模式下，agent **不能发送任何东西**。你可以自由探索。

### 4.1 把 agent 连接到 Claude Code

在 `ccbus-agent` 目录内启动 Claude Code：

```bash
claude
```

由于仓库自带 `.mcp.json`，Claude Code 会提示启用 **ccbus** MCP 服务器。同意它。然后在 Claude Code 内输入以下命令检查连接：

```
/mcp
```

你应当看到 `ccbus` 已连接，并列出它的工具。

> 📷 **截图：** `/mcp` 显示 ccbus 已连接。
> ![MCP 已连接](images/09-claude-mcp-list.png)

### 4.2 （可选）单独运行核心

你也可以直接启动核心来确认它能跑起来：

```bash
npm run mcp
```

它会打印 `[ccbus-mcp] ready (stdio)` 并等待。按 `Ctrl+C` 停止。（这种裸模式用于测试；平常由你的 AI 客户端替你启动。）

### 4.3 问问支持哪些链

直接和 agent 对话。在 Claude Code 输入：

> *ccbus 能在哪些链上创建代币？*

它在背后调用 `list_chains` 工具，返回：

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

注意 `"signingMode": "advisory"`——这确认你处于安全模式，**没有挂任何钱包**。

> 📷 **截图：** Claude Code 回答支持的链。
> ![列出链](images/10-claude-list-chains.png)

### 4.4 查看一个已存在的代币

询问：

> *查看 BSC 测试网（链 97）上地址 0x... 的代币。*

它调用 `inspect_token`，返回名称、符号、精度和总量——只读。

### 4.5 预览创建代币（“报价”）

询问：

> *报价：在 BSC 测试网创建一个代币 “My First Token”（MFT），总量 1,000,000。*

它调用 `quote_create_token`——**不花钱、无需钱包**——返回你的代币*将会*得到的确切地址，以及费用：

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

> 📷 **截图：** Claude Code 显示报价结果。
> ![代币报价](images/11-claude-quote-token.png)

### 4.6 试着创建——看它拒绝花钱

询问：

> *创建这个代币。*

即使你说“创建”，在顾问模式下 agent 也只返回一次**演练（dry run）**，并**不会**广播：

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

`"executed": false` 和 `"canExecute": false` 意味着：*什么都没发生，而且在你挂上钱包之前什么也不会发生。* 这正是安全网在按设计工作。

要真正部署，请继续看第 5 部分。

---

## 第 5 部分 — 在测试网部署真实代币

现在让 agent 发送一笔真实交易——但在**免费测试网**上，所以犯错不花钱。

### 5.1 创建一个一次性钱包

从 **https://metamask.io** 安装 **MetaMask**（浏览器扩展），然后 **创建新钱包**。

> 📷 **截图：** MetaMask “创建新钱包”。
> ![创建钱包](images/12-metamask-create-wallet.png)

> ⚠️ **专门为测试用一个全新钱包。** 切勿复用持有真实资金的钱包。MetaMask 会显示一段**助记词**——测试钱包可以随意保存，但**绝不要**分享真实钱包的助记词。

### 5.2 添加 BSC 测试网网络

在 MetaMask 中添加 **BNB Smart Chain Testnet**（网络搜索，或访问 [chainlist.org](https://chainlist.org) → 搜索 “BSC testnet” → 添加）。然后选中它。

> 📷 **截图：** MetaMask 选中 BSC 测试网。
> ![添加 BSC 测试网](images/14-add-bsc-testnet.png)

### 5.3 领取免费测试币（tBNB）

从 MetaMask 复制你的钱包地址。打开一个 **BSC 测试网水龙头**（如 **https://www.bnbchain.org/en/testnet-faucet**），粘贴地址，领取 tBNB。

> 📷 **截图：** 填好地址的水龙头页面。
> ![BSC 水龙头](images/15-bsc-faucet.png)

约一分钟后，MetaMask 会显示一小笔 tBNB 余额。

> 📷 **截图：** MetaMask 显示 tBNB 余额。
> ![水龙头到账](images/16-faucet-received.png)

### 5.4 获取钱包私钥

`CCBUS_AGENT_PRIVATE_KEY` 其实就是一个**标准的 EVM 钱包私钥**——`0x` 后面跟 64 个十六进制字符。它是让 agent 代表某个钱包签名交易的机密。你**不是**从 ccbus.cc *获取*它的；而是自己创建一个钱包并使用它的私钥。请**专门为测试网用一个全新的一次性钱包**——绝不要用持有真实资金的钱包。

获取方式有两种。

**方式 A — 从 MetaMask 导出**（即你刚创建的钱包）

在 MetaMask 中：**账户菜单 → 账户详情 → 显示私钥**（需要输入 MetaMask 密码）。复制私钥（一长串 `0x...`）。

> 📷 **截图：** MetaMask “显示私钥”（请把私钥本身打码！）。
> ![导出私钥](images/13-metamask-export-key.png)

**方式 B — 本地生成一个**（无需浏览器；`viem` 已经装好）

请**自己**在 Claude Code 输入框中运行下面这条命令，并在开头加上 `! `，这样私钥只留在你本机、不会进入聊天记录：

```
! node -e "import('viem/accounts').then(({generatePrivateKey,privateKeyToAccount})=>{const pk=generatePrivateKey();console.log('PRIVATE_KEY='+pk);console.log('ADDRESS    ='+privateKeyToAccount(pk).address)})"
```

它会打印一个全新的 `PRIVATE_KEY=0x…` 及其 `ADDRESS=0x…`。新生成的钱包是**空的**，所以部署前要先从水龙头（[5.3](#53-领取免费测试币tbnb)）给这个 `ADDRESS` 转一些测试网 tBNB。

> ⚠️ **私钥就等于钱包本身。** 谁拿到它，就能控制钱包里的一切——这正是我们使用**一次性测试钱包**、并且绝不把真实私钥粘贴进聊天、截图或提交的原因。
>
> 💡 **只是想探索？** 如果你只需要报价、查询和演练，那根本不需要私钥——跳过本步，保持在顾问模式即可。

### 5.5 把私钥交给 agent（通过 `.env`）

在 `ccbus-agent` 目录里，复制一份示例配置文件：

```bash
cp .env.example .env
```

用任意文本编辑器打开 `.env`，设置：

```bash
CCBUS_AGENT_PRIVATE_KEY=0x你的测试钱包私钥
CCBUS_AGENT_SIGN_NETWORKS=testnet
```

- `CCBUS_AGENT_PRIVATE_KEY` — 你导出的私钥。该文件已被 **gitignore**，不会被提交或推送。
- `CCBUS_AGENT_SIGN_NETWORKS=testnet` — agent **只能在测试网**签名，主网保持锁定。（这是安全默认值。）

保存文件。

### 5.6 确认 agent 已进入签名模式

重启你的 AI 客户端（或重新运行 `npm run mcp`）以重新加载 `.env`，然后再次询问：

> *你现在处于什么签名模式？*

`list_chains` 现在应显示 `"signingMode": "opt-in"`，并在 `"signerAddress"` 下显示你的钱包地址。

### 5.7 部署

让 agent：

> *在 BSC 测试网创建并部署一个代币 “My First Token”（MFT），总量 1,000,000。*

agent 会**先展示方案并请你确认**（预测地址、以 tBNB 计的费用）。这是检查一切的时刻。

> 📷 **截图：** Claude Code 中的确认步骤。
> ![确认部署](images/17-create-token-confirm.png)

确认。agent 以 `confirm: true` 调用 `create_token`，它会模拟、发送并等待回执。成功结果如下：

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

> 这个地址与 `quote_create_token` 预测的完全一致——这正是 CREATE2 的保证。

> 📷 **截图：** 含地址与交易哈希的成功提示。
> ![部署成功](images/18-deploy-success.png)

### 5.8 在区块浏览器上验证

打开 `explorerUrl`，或访问 **https://testnet.bscscan.com** 粘贴你的代币地址。你会看到你的代币已上线，全部总量都在你的钱包里。

> 📷 **截图：** 测试网 BscScan 上的代币。
> ![BscScan 上的代币](images/19-bscscan-token.png)
> 📷 **截图：** 部署交易（Success）。
> ![BscScan 上的交易](images/20-bscscan-tx.png)

**恭喜——你用一个 AI agent 部署了一个代币。** 🎉 而且只花了免费的测试币。

---

## 第 6 部分 — 使用真实资金（主网）

请在你足够熟练后再做。**真实资金不可逆。**

要允许主网，修改 `.env`：

```bash
CCBUS_AGENT_SIGN_NETWORKS=all
```

即便如此，**每一次**主网部署仍额外需要在工具调用上传 `confirm: true`，并且 agent 会在动手前再次复述链、费用（以真实 BNB/ETH 计）和地址。真钱安全清单：

1. 使用你掌控且已**备份**的钱包。
2. 先报价；核对**以真实原生币计的费用**，并确认**余额足以覆盖费用 + Gas**。
3. 反复核对**链**（56 = BSC 主网，而非 97）。
4. 确认**预测地址**，且 `alreadyDeployed` 为 `false`。
5. 然后才确认。

另见 [安全准则](#第-9-部分--安全准则)。

---

## 第 7 部分 — 通过 Claude Code 使用

从最随意到最结构化，有三种驱动方式：

### 7.1 直接对话

日常语言即可：*“查看这个代币”、“在 Sepolia 上报价一个 1000 万总量的代币”、“部署它”*。agent 会自己选对工具。

### 7.2 `/create-token` 斜杠命令

输入：

```
/create-token Banana BNANA 1000000 on BSC Testnet
```

它会运行一个引导式的创建流程（报价 → 确认 → 部署）。

### 7.3 `token-creator` 子代理

若需要专注的会话，让 Claude Code 使用 **token-creator** 子代理。它擅长选择代币模板、检查参数合理性，并安全地带你从报价走到部署。

---

## 第 8 部分 — 进阶

### 8.1 靓号 / 确定性地址

地址完全由 `name`、`symbol`、`supply`、`decimals` 和 **`salt`** 决定。相同输入 → 每次都是相同地址。想要以特定字符开头的地址？让 agent 变换 `salt` 并反复报价，直到满意，再用那个确切的 salt 部署。切勿部署 `alreadyDeployed: true` 的 salt。

### 8.2 更快 / 私有的 RPC

公共 RPC 有速率限制。可在 `.env` 中按链设置你自己的，例如：

```bash
RPC_URL_97=https://你的-bsc-测试网-rpc
RPC_URL_56=https://你的-bsc-主网-rpc
```

### 8.3 签名策略矩阵

| `CCBUS_AGENT_SIGN_NETWORKS` | 是否设了私钥 | 测试网写操作 | 主网写操作 |
|---|---|---|---|
| （无私钥） | 否 | ❌ 顾问 | ❌ 顾问 |
| `none` | 是 | ❌ | ❌ |
| `testnet`（默认） | 是 | ✅ 需 `confirm` | ❌ |
| `all` | 是 | ✅ 需 `confirm` | ✅ 需 `confirm` |

### 8.4 使用其他 AI 客户端

核心是一个标准 **MCP 服务器**，因此可与任意 MCP 客户端配合（Claude Desktop、其他 LLM 运行时）。把客户端指向：

```json
{
  "mcpServers": {
    "ccbus": { "command": "node", "args": ["--import", "tsx", "src/server.ts"] }
  }
}
```

（在 `ccbus-agent` 目录下运行），或在 `npm run build` 后使用编译产物 `dist/server.js`。

### 8.5 与 ccbus.cc 保持同步

agent 从 ccbus.cc 项目中“内置（vendor）”了合约地址、费用和 ABI。当 ccbus.cc 部署到新链或更改费用时，更新 `src/config/*` 与 `src/abis/*`。详见 [`CLAUDE.md`](../../CLAUDE.md)。

---

## 第 9 部分 — 安全准则

1. **永远先测试网。** 上主网前先免费跑通整个流程。
2. **给 agent 用一次性钱包。** 切勿把含有重要资金的钱包私钥放进 agent 的 `.env`。
3. **`.env` 是机密。** 它已被 gitignore。切勿把私钥粘贴进聊天、截图或提交。
4. **“创建”不等于“确认”。** agent 总会预览，由你确认。请读方案。
5. **部署前核对四项不变量**：链、费用、总量、地址。
6. **主网不可逆。** 当作生产部署来对待。

---

## 第 10 部分 — 故障排查与常见问题

**`command not found: node` / `git` / `claude`** — 工具未安装，或需要重启终端。重做 [第 2 部分](#第-2-部分--安装工具) 并打开一个新终端。

**`npm install` 失败** — 确认 Node 为 **18+**（`node --version`）。在网络稳定时重试。

**冒烟测试连不上网络** — 公共 RPC 可能繁忙。重试，或设置自定义 `RPC_URL_97`（[8.2](#82-更快--私有的-rpc)）。

**agent 提示 `canExecute: false`** — 你在顾问模式（无私钥），或签名策略不允许该网络。检查 `.env`（[5.5](#55-把私钥交给-agent通过-env)、[8.3](#83-签名策略矩阵)）。

**“预测地址处已存在合约”** — 该 salt 用过了。换一个新的 salt（[8.1](#81-靓号--确定性地址)）。

**交易失败 / Gas 不足** — 你的测试钱包需要从水龙头领更多 tBNB（[5.3](#53-领取免费测试币tbnb)）。

**能用 BSC 测试网以外的网络吗？** — 可以；工厂也部署在 Sepolia（11155111）和 BSC 主网（56）。`list_chains` 会显示哪些链 `tokenFactoryAvailable` 为 true。

**没有 Claude Code 也能用吗？** — 可以，任意 MCP 客户端均可（[8.4](#84-使用其他-ai-客户端)）。

---

## 第 11 部分 — 完整词典

| 名词 | 含义 |
|------|------|
| 地址（Address） | 钱包或合约的公开标识（`0x...`），可分享。 |
| 顾问模式 | 默认的安全模式；agent 不能发送交易。 |
| ABI | 描述合约函数的“菜单”。 |
| BSC | BNB 智能链。测试网链 id 97，主网 56。 |
| CREATE2 | 一种让合约地址在部署前即可预测的方法。 |
| 精度（Decimals） | 代币的可分割程度（通常 18）。 |
| 部署（Deploy） | 把合约发布到链上。 |
| 水龙头（Faucet） | 发放免费测试币的网站。 |
| Gas | 运行交易所付的小额手续费。 |
| 主网（Mainnet） | 真实网络（真钱）。 |
| MCP | 模型上下文协议——AI 连接工具的方式。 |
| 原生代币 | 一条链自身的币（BNB、ETH），用于 Gas/费用。 |
| 私钥 / 助记词 | 控制钱包的机密，绝不分享。 |
| RPC | 与链通信所用的端点。 |
| Salt | 与代币信息一起决定部署地址的一个值。 |
| 测试网（Testnet） | 免费的演练网络。 |
| 代币（ERC-20） | 带名称、符号、总量的自定义币。 |

---

## 第 12 部分 — 命令速查

```bash
# 安装
git clone git@github.com:ccbus-lab/ccbus-agent.git
cd ccbus-agent
npm install

# 检查（无需钱包、不花钱）
npm run typecheck                      # 编译检查代码
node --import tsx scripts/smoke.ts     # 在 BSC 测试网通过真实 RPC 规划一个代币

# 运行核心
npm run mcp                            # 通过 stdio 运行 MCP 服务器（开发，经 tsx）
npm run build && npm run mcp:dist      # 先编译，再运行 dist/server.js

# 配置（.env）
CCBUS_AGENT_PRIVATE_KEY=0x...          # 留空即为顾问模式
CCBUS_AGENT_SIGN_NETWORKS=testnet      # none | testnet | all
RPC_URL_97=https://...                 # 可选的按链 RPC 覆盖
```

| 工具（聊天中：`mcp__ccbus__*`） | 需私钥 | 花 Gas | 用途 |
|------|--------|--------|------|
| `list_chains` | 否 | 否 | 支持的链 + 当前签名模式 |
| `inspect_token` | 否 | 否 | 读取某 ERC-20 的名称/符号/精度/总量 |
| `quote_create_token` | 否 | 否 | 预览地址 + 费用（演练） |
| `create_token` | 执行时 | 执行时 | 部署一个标准代币（`confirm:true` 才广播） |

---

*基于 `ccbus-agent` 构建。架构与贡献指南见 [`CLAUDE.md`](../../CLAUDE.md) 和 [`README.md`](../../README.md)。*
