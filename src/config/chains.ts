/**
 * Chain registry for ccbus-agent.
 *
 * Vendored to keep the agent standalone (no dependency on the ccbus.cc repo at
 * runtime). viem ships chain definitions; we map ccbus's supported chain IDs to
 * them and annotate which are testnets and which native symbol they use.
 *
 * RPC resolution order: env override (RPC_URL_<chainId>) -> viem default public RPC.
 */
import {
  mainnet,
  bsc,
  bscTestnet,
  sepolia,
  polygon,
  arbitrum,
  optimism,
  base,
  type Chain,
} from 'viem/chains';

export interface ChainEntry {
  id: number;
  name: string;
  nativeSymbol: string;
  isTestnet: boolean;
  viemChain: Chain;
  explorerTxBase: string;
}

const ENTRIES: ChainEntry[] = [
  { id: 1, name: 'Ethereum', nativeSymbol: 'ETH', isTestnet: false, viemChain: mainnet, explorerTxBase: 'https://etherscan.io/tx/' },
  { id: 56, name: 'BSC', nativeSymbol: 'BNB', isTestnet: false, viemChain: bsc, explorerTxBase: 'https://bscscan.com/tx/' },
  { id: 97, name: 'BSC Testnet', nativeSymbol: 'tBNB', isTestnet: true, viemChain: bscTestnet, explorerTxBase: 'https://testnet.bscscan.com/tx/' },
  { id: 11155111, name: 'Sepolia', nativeSymbol: 'ETH', isTestnet: true, viemChain: sepolia, explorerTxBase: 'https://sepolia.etherscan.io/tx/' },
  { id: 137, name: 'Polygon', nativeSymbol: 'POL', isTestnet: false, viemChain: polygon, explorerTxBase: 'https://polygonscan.com/tx/' },
  { id: 42161, name: 'Arbitrum One', nativeSymbol: 'ETH', isTestnet: false, viemChain: arbitrum, explorerTxBase: 'https://arbiscan.io/tx/' },
  { id: 10, name: 'Optimism', nativeSymbol: 'ETH', isTestnet: false, viemChain: optimism, explorerTxBase: 'https://optimistic.etherscan.io/tx/' },
  { id: 8453, name: 'Base', nativeSymbol: 'ETH', isTestnet: false, viemChain: base, explorerTxBase: 'https://basescan.org/tx/' },
];

const BY_ID = new Map<number, ChainEntry>(ENTRIES.map((e) => [e.id, e]));

export function getChain(chainId: number): ChainEntry {
  const entry = BY_ID.get(chainId);
  if (!entry) {
    throw new Error(
      `Unsupported chainId ${chainId}. Known chains: ${ENTRIES.map((e) => e.id).join(', ')}`,
    );
  }
  return entry;
}

export function getChainSafe(chainId: number): ChainEntry | undefined {
  return BY_ID.get(chainId);
}

export function listChains(): ChainEntry[] {
  return [...ENTRIES];
}

export function isTestnet(chainId: number): boolean {
  return !!BY_ID.get(chainId)?.isTestnet;
}

/** Resolve the RPC URL for a chain: env override first, else viem's default. */
export function resolveRpcUrl(chainId: number): string | undefined {
  const override = process.env[`RPC_URL_${chainId}`];
  if (override && override.trim()) return override.trim();
  return undefined; // undefined -> viem uses the chain's default public http RPC
}
