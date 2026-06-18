/**
 * Registers all ccbus-agent MCP tools.
 *
 * Design: tools are deterministic. Read tools (list_chains, inspect_token,
 * quote_create_token) never sign and never need a key. The one write tool
 * (create_token) is advisory-first: it always returns a full plan and only
 * executes when confirm:true AND signing policy/keys allow it.
 */
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { formatUnits, getAddress, type Address } from 'viem';
import { listChains, getChain } from '../config/chains.js';
import { getFactoryChainIds } from '../config/contractAddresses.js';
import { getPublicClient } from '../core/clients.js';
import { getAccount, canSignOn, getSignPolicy } from '../core/signer.js';
import { ERC20_READ_ABI } from '../abis/erc20.js';
import { ok, fail, guard } from '../core/result.js';
import {
  planStandardTokenCreation,
  executeStandardTokenCreation,
  summarizePlan,
} from '../lib/tokenFactory.js';

export function registerTools(server: McpServer): void {
  // ---- list_chains ---------------------------------------------------------
  server.registerTool(
    'list_chains',
    {
      title: 'List supported chains',
      description:
        'List chains the agent knows, which are testnets, and where the CCBus token factory is deployed. Also reports the current signing mode. No key required.',
      inputSchema: {},
    },
    async () =>
      guard(async () => {
        const factoryChains = new Set(getFactoryChainIds());
        const account = getAccount();
        return ok({
          signingMode: account ? 'opt-in' : 'advisory',
          signerAddress: account?.address ?? null,
          signPolicy: getSignPolicy(),
          chains: listChains().map((c) => ({
            id: c.id,
            name: c.name,
            nativeSymbol: c.nativeSymbol,
            isTestnet: c.isTestnet,
            tokenFactoryAvailable: factoryChains.has(c.id),
          })),
        });
      }),
  );

  // ---- inspect_token -------------------------------------------------------
  server.registerTool(
    'inspect_token',
    {
      title: 'Inspect an ERC-20 token',
      description:
        'Read name, symbol, decimals and total supply of any ERC-20 token at an address on a given chain. Read-only; no key required.',
      inputSchema: {
        chainId: z.number().int().describe('Chain ID (e.g. 97 for BSC Testnet)'),
        address: z.string().describe('ERC-20 contract address (0x...)'),
      },
    },
    async ({ chainId, address }) =>
      guard(async () => {
        const token = getAddress(address) as Address;
        const client = getPublicClient(chainId);
        const [name, symbol, decimals, totalSupply] = await Promise.all([
          client.readContract({ address: token, abi: ERC20_READ_ABI, functionName: 'name' }),
          client.readContract({ address: token, abi: ERC20_READ_ABI, functionName: 'symbol' }),
          client.readContract({ address: token, abi: ERC20_READ_ABI, functionName: 'decimals' }),
          client.readContract({ address: token, abi: ERC20_READ_ABI, functionName: 'totalSupply' }),
        ]);
        const dec = Number(decimals);
        return ok({
          chainId,
          address: token,
          name,
          symbol,
          decimals: dec,
          totalSupplyBaseUnits: totalSupply as bigint,
          totalSupply: formatUnits(totalSupply as bigint, dec),
        });
      }),
  );

  // ---- quote_create_token --------------------------------------------------
  server.registerTool(
    'quote_create_token',
    {
      title: 'Quote a standard token deployment',
      description:
        'Compute the deterministic (CREATE2) address, creation fee and gas estimate for a Standard CCBus ERC-20, WITHOUT deploying. Always safe to call; no key required. Use this to preview before create_token.',
      inputSchema: {
        chainId: z.number().int(),
        name: z.string().describe('Token name, e.g. "My Token"'),
        symbol: z.string().describe('Token symbol, e.g. "MYT"'),
        totalSupply: z.string().describe('Whole-token supply as a decimal string, e.g. "1000000"'),
        decimals: z.number().int().min(0).max(36).optional().describe('Default 18'),
        salt: z.string().optional().describe('Optional 32-byte hex salt for a deterministic/vanity address'),
      },
    },
    async (args) =>
      guard(async () => {
        const plan = await planStandardTokenCreation({
          chainId: args.chainId,
          name: args.name,
          symbol: args.symbol,
          totalSupply: args.totalSupply,
          decimals: args.decimals,
          salt: args.salt as `0x${string}` | undefined,
        });
        return ok({
          summary: summarizePlan(plan),
          predictedAddress: plan.predictedAddress,
          creationFeeNative: plan.creationFeeNative,
          creationFeeWei: plan.creationFeeWei,
          nativeSymbol: plan.nativeSymbol,
          gasEstimate: plan.gasEstimate,
          salt: plan.salt,
          alreadyDeployed: plan.alreadyDeployed,
          factory: plan.factory,
          templateId: plan.templateId,
        });
      }),
  );

  // ---- create_token --------------------------------------------------------
  server.registerTool(
    'create_token',
    {
      title: 'Create a standard ERC-20 token',
      description:
        'Deploy a Standard CCBus ERC-20 via the DeterministicFactory. ADVISORY BY DEFAULT: with confirm omitted/false it returns the plan only (a dry run) and does NOT broadcast. Set confirm:true to execute — execution additionally requires a configured signer key and a signing policy that permits the target network (mainnet always requires confirm:true).',
      inputSchema: {
        chainId: z.number().int(),
        name: z.string(),
        symbol: z.string(),
        totalSupply: z.string().describe('Whole-token supply, e.g. "1000000"'),
        decimals: z.number().int().min(0).max(36).optional(),
        salt: z.string().optional(),
        confirm: z.boolean().optional().describe('Must be true to actually broadcast. Default false (dry run).'),
      },
    },
    async (args) =>
      guard(async () => {
        const plan = await planStandardTokenCreation({
          chainId: args.chainId,
          name: args.name,
          symbol: args.symbol,
          totalSupply: args.totalSupply,
          decimals: args.decimals,
          salt: args.salt as `0x${string}` | undefined,
        });

        const eligibility = canSignOn(args.chainId);
        const confirmed = args.confirm === true;

        // Dry run: not confirmed, or not eligible to sign.
        if (!confirmed || !eligibility.canSign) {
          const chain = getChain(args.chainId);
          return ok({
            executed: false,
            reason: !confirmed
              ? 'Dry run: confirm was not true. Review the plan, then call again with confirm:true to broadcast.'
              : eligibility.reason,
            canExecute: eligibility.canSign,
            requiresMainnetConfirm: !chain.isTestnet,
            plan: {
              summary: summarizePlan(plan),
              predictedAddress: plan.predictedAddress,
              creationFeeNative: plan.creationFeeNative,
              creationFeeWei: plan.creationFeeWei,
              nativeSymbol: plan.nativeSymbol,
              gasEstimate: plan.gasEstimate,
              salt: plan.salt,
              alreadyDeployed: plan.alreadyDeployed,
            },
          });
        }

        if (plan.alreadyDeployed) {
          return fail(
            `A contract already exists at the predicted address ${plan.predictedAddress} (salt reuse). Use a different salt.`,
          );
        }

        const result = await executeStandardTokenCreation(plan);
        return ok({
          executed: true,
          deployedAddress: result.deployedAddress,
          txHash: result.txHash,
          explorerUrl: result.explorerUrl,
          status: result.status,
          gasUsed: result.gasUsed,
          blockNumber: result.blockNumber,
          token: { name: plan.name, symbol: plan.symbol, decimals: plan.decimals, totalSupply: plan.totalSupplyWhole },
        });
      }),
  );
}
