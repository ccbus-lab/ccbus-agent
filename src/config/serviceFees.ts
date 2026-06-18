/**
 * CCBus service fees, vendored from ccbus.cc (src/config/serviceFees.ts).
 *
 * These are the native-token fees charged by CCBus contracts, per chain. They
 * are sent as `value` with the relevant transaction. On-chain values are the
 * ultimate source of truth; for token creation the factory may also expose a
 * per-template fee getter, but these vendored values match the deployed config
 * and are used for quoting without an RPC round-trip.
 *
 * KEEP IN SYNC with ccbus.cc when fees change.
 */
import { parseEther } from 'viem';

export type ServiceName =
  | 'standardTokenCreation'
  | 'holdReflectionTokenCreation'
  | 'lpReflectionTokenCreation'
  | 'multiFunctionTokenCreation'
  | 'holdWithInviterTokenCreation'
  | 'protocol314TokenCreation'
  | 'lpBurnTokenCreation'
  | 'lpReflectionWithInviterTokenCreation'
  | 'blackholeTokenCreation'
  | 'holdOthersTokenCreation'
  | 'lpMineTokenCreation';

type FeeConfig = Record<number, string>; // chainId -> native amount (string)

// Only token-creation fees are vendored for the current vertical. Each map
// mirrors the ccbus.cc per-chain values; `default` is the mainnet fallback.
const FEES: Record<ServiceName, FeeConfig & { default: string }> = {
  standardTokenCreation: { default: '0.03', 1: '0.03', 56: '0.03', 97: '0.0000001', 11155111: '0.0000001', 137: '0.3', 42161: '0.03', 10: '0.03', 8453: '0.03' },
  holdReflectionTokenCreation: { default: '0.08', 1: '0.08', 56: '0.08', 97: '0.0000001', 11155111: '0.0000001', 137: '0.8', 42161: '0.08', 10: '0.08', 8453: '0.08' },
  lpReflectionTokenCreation: { default: '0.1', 1: '0.1', 56: '0.1', 97: '0.0000001', 11155111: '0.0000001', 137: '1', 42161: '0.1', 10: '0.1', 8453: '0.1' },
  multiFunctionTokenCreation: { default: '0.05', 1: '0.05', 56: '0.05', 97: '0.0000001', 11155111: '0.0000001', 137: '0.5', 42161: '0.05', 10: '0.05', 8453: '0.05' },
  holdWithInviterTokenCreation: { default: '0.1', 1: '0.1', 56: '0.1', 97: '0.0000001', 11155111: '0.0000001', 137: '1', 42161: '0.1', 10: '0.1', 8453: '0.1' },
  protocol314TokenCreation: { default: '0.1', 1: '0.1', 56: '0.1', 97: '0.0000001', 11155111: '0.0000001', 137: '1', 42161: '0.1', 10: '0.1', 8453: '0.1' },
  lpBurnTokenCreation: { default: '0.1', 1: '0.1', 56: '0.1', 97: '0.0000001', 11155111: '0.0000001', 137: '1', 42161: '0.1', 10: '0.1', 8453: '0.1' },
  lpReflectionWithInviterTokenCreation: { default: '0.1', 1: '0.1', 56: '0.1', 97: '0.0000001', 11155111: '0.0000001', 137: '1', 42161: '0.1', 10: '0.1', 8453: '0.1' },
  blackholeTokenCreation: { default: '0.1', 1: '0.1', 56: '0.1', 97: '0.0000001', 11155111: '0.0000001', 137: '1', 42161: '0.1', 10: '0.1', 8453: '0.1' },
  holdOthersTokenCreation: { default: '0.08', 1: '0.08', 56: '0.08', 97: '0.0000001', 11155111: '0.0000001', 137: '0.8', 42161: '0.08', 10: '0.08', 8453: '0.08' },
  lpMineTokenCreation: { default: '0.1', 1: '0.1', 56: '0.1', 97: '0.0000001', 11155111: '0.0000001', 137: '1', 42161: '0.1', 10: '0.1', 8453: '0.1' },
};

/** Native fee as a decimal string (e.g. "0.03"). */
export function getNativeFeeAmount(service: ServiceName, chainId: number): string {
  const cfg = FEES[service];
  return cfg[chainId] ?? cfg.default;
}

/** Native fee in wei. */
export function getServiceFeeInWei(service: ServiceName, chainId: number): bigint {
  return parseEther(getNativeFeeAmount(service, chainId));
}
