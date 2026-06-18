/**
 * Opt-in signing with network policy gating.
 *
 * Advisory by default: with no CCBUS_AGENT_PRIVATE_KEY the agent can only
 * quote/simulate/build — getWalletClient() returns undefined and write tools
 * refuse to execute.
 *
 * When a key IS present, CCBUS_AGENT_SIGN_NETWORKS controls where it may sign:
 *   - "none"    : never sign (pure advisory)
 *   - "testnet" : only testnets (default)
 *   - "all"     : testnets + mainnets
 *
 * Mainnet writes additionally require an explicit confirm flag at the tool layer.
 */
import {
  createWalletClient,
  http,
  type Account,
  type WalletClient,
} from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { getChain, isTestnet, resolveRpcUrl } from '../config/chains.js';

export type SignPolicy = 'none' | 'testnet' | 'all';

export function getSignPolicy(): SignPolicy {
  const raw = (process.env.CCBUS_AGENT_SIGN_NETWORKS ?? 'testnet').trim().toLowerCase();
  if (raw === 'none' || raw === 'all' || raw === 'testnet') return raw;
  return 'testnet';
}

function loadAccount(): Account | undefined {
  const key = process.env.CCBUS_AGENT_PRIVATE_KEY?.trim();
  if (!key) return undefined;
  const normalized = (key.startsWith('0x') ? key : `0x${key}`) as `0x${string}`;
  return privateKeyToAccount(normalized);
}

let cachedAccount: Account | null | undefined;

/** The configured signer account, or undefined in advisory mode. */
export function getAccount(): Account | undefined {
  if (cachedAccount === undefined) {
    cachedAccount = loadAccount() ?? null;
  }
  return cachedAccount ?? undefined;
}

export interface SignEligibility {
  canSign: boolean;
  /** Present when canSign is false — a human-readable reason to surface. */
  reason?: string;
}

/** Whether the agent is allowed to sign a write on `chainId`, before confirm checks. */
export function canSignOn(chainId: number): SignEligibility {
  const account = getAccount();
  if (!account) {
    return { canSign: false, reason: 'Advisory mode: no CCBUS_AGENT_PRIVATE_KEY configured. Set one to enable execution.' };
  }
  const policy = getSignPolicy();
  if (policy === 'none') {
    return { canSign: false, reason: 'Signing disabled by policy (CCBUS_AGENT_SIGN_NETWORKS=none).' };
  }
  if (policy === 'testnet' && !isTestnet(chainId)) {
    return {
      canSign: false,
      reason: `Policy CCBUS_AGENT_SIGN_NETWORKS=testnet forbids signing on mainnet chain ${chainId}. Set =all to allow (mainnet writes still require confirm:true).`,
    };
  }
  return { canSign: true };
}

/** A wallet client for `chainId`, or undefined if not eligible to sign. */
export function getWalletClient(chainId: number): WalletClient | undefined {
  const account = getAccount();
  if (!account) return undefined;
  if (!canSignOn(chainId).canSign) return undefined;

  const entry = getChain(chainId);
  return createWalletClient({
    account,
    chain: entry.viemChain,
    transport: http(resolveRpcUrl(chainId)),
  });
}
