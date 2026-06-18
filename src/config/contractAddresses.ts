/**
 * CCBus contract addresses, vendored from ccbus.cc
 * (src/utils/contractAddresses.ts).
 *
 * KEEP IN SYNC: when ccbus.cc deploys to a new chain or upgrades a contract,
 * update these maps. Only the contracts the agent actually drives are vendored.
 */
import type { Address } from 'viem';

export type ContractName =
  | 'DeterministicFactory'
  | 'LiquidityRouter'
  | 'TokenLocker'
  | 'SimpleMintPresaleFactory'
  | 'MintLiquidityPresaleFactory'
  | 'MintDonationPresaleFactory';

export const CONTRACT_ADDRESSES: Record<ContractName, Record<number, Address>> = {
  DeterministicFactory: {
    56: '0xa07bdC681ef6783A63b4E2856029136a751c0604',
    97: '0x010fc7A93DFf13d848c49a41aD9F726C1c74A34b',
    11155111: '0x851AA10425ab1A1d054869ddF6b8F034ce35b0fB',
  },
  LiquidityRouter: {
    56: '0x5381990A3190876C751690B1432c29fBCFBE76E2',
    97: '0x89D30514a3d926F06762cD48B4dFab1B457521BA',
    11155111: '0xd18E5BBE8A7E1A879E86962946B7406Ed7Bf4b36',
  },
  TokenLocker: {
    56: '0xbdcE8C7982B46F27f315EAc0485C9f52386E0597',
    97: '0x6E71B8a24FdEd1065A9349F6B3134FF582CDcB95',
    11155111: '0xF09D1a0aD2b2F73157C4cb0f1b3D70b7F17FE89c',
  },
  SimpleMintPresaleFactory: {
    56: '0xF09D1a0aD2b2F73157C4cb0f1b3D70b7F17FE89c',
    97: '0x492524F70BAb01A976B9880bE5fDc7C2a2e2201c',
    11155111: '0x3768dc5FfF8Fc9982F6f6E4e16a51108fE6C1389',
  },
  MintLiquidityPresaleFactory: {
    56: '0x65CfCD4bd04a70EF69c00E3f3c5BAa9f50940B65',
    97: '0x1d52733Cb9943d1F51dc8dDd590AA091353F82D1',
    11155111: '0xb7D458c0aF295397F82Cf2E1A61195290Ffec10F',
  },
  MintDonationPresaleFactory: {
    56: '0xcc4402180cf56071D1c86F6caF170D0a75FaA582',
    97: '0x277C34011b1b27aE96892CD362fC0136A822e224',
    11155111: '0xD61EFb88780380943FfC8a1E72b40e6277E6b723',
  },
};

export function getContractAddress(name: ContractName, chainId: number): Address {
  const addr = CONTRACT_ADDRESSES[name]?.[chainId];
  if (!addr) {
    const chains = Object.keys(CONTRACT_ADDRESSES[name] ?? {}).join(', ') || 'none';
    throw new Error(`${name} is not deployed on chain ${chainId}. Deployed on: ${chains}`);
  }
  return addr;
}

export function getContractAddressSafe(name: ContractName, chainId: number): Address | undefined {
  return CONTRACT_ADDRESSES[name]?.[chainId];
}

/** Chains where the token factory is available. */
export function getFactoryChainIds(): number[] {
  return Object.keys(CONTRACT_ADDRESSES.DeterministicFactory).map(Number);
}
