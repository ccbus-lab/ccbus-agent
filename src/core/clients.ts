/** viem client factories. Public clients are cached per chain. */
import { createPublicClient, http, type PublicClient } from 'viem';
import { getChain, resolveRpcUrl } from '../config/chains.js';

const publicClients = new Map<number, PublicClient>();

export function getPublicClient(chainId: number): PublicClient {
  const cached = publicClients.get(chainId);
  if (cached) return cached;

  const entry = getChain(chainId);
  const client = createPublicClient({
    chain: entry.viemChain,
    transport: http(resolveRpcUrl(chainId)),
  }) as PublicClient;

  publicClients.set(chainId, client);
  return client;
}
