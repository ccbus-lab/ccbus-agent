/**
 * Standard token (CCBusERC20) creation via DeterministicFactory.
 *
 * Mirrors ccbus.cc's deploy path (encodeERC20Contract + deployDeterministicContract):
 *   1. initCode = creationBytecode ++ abiEncode(constructorArgs)
 *   2. bytecodeHash = keccak256(initCode)
 *   3. predicted address = factory.predictAddress(bytecodeHash, salt)  [CREATE2]
 *   4. factory.deploy(initCode, salt, templateId) payable, value = creation fee
 * The predicted address equals the deployed address for identical inputs.
 */
import { randomBytes } from 'node:crypto';
import {
  encodeDeployData,
  formatEther,
  keccak256,
  parseUnits,
  toHex,
  type Address,
  type Hex,
} from 'viem';
import { CCBUS_ERC20_BYTECODE, CCBUS_ERC20_CONSTRUCTOR_ABI } from '../abis/ccbusErc20.js';
import { DETERMINISTIC_FACTORY_ABI } from '../abis/deterministicFactory.js';
import { getChain } from '../config/chains.js';
import { getContractAddress } from '../config/contractAddresses.js';
import { getNativeFeeAmount, getServiceFeeInWei } from '../config/serviceFees.js';
import { getPublicClient } from '../core/clients.js';
import { getAccount, canSignOn, getWalletClient } from '../core/signer.js';

/** ContractTemplate.STANDARD */
export const STANDARD_TEMPLATE_ID = 1;

export interface StandardTokenParams {
  chainId: number;
  name: string;
  symbol: string;
  /** Whole-token supply, decimal string (e.g. "1000000"). Converted via decimals. */
  totalSupply: string;
  decimals?: number; // default 18
  /** 32-byte hex salt. Omit to generate a random one. */
  salt?: Hex;
}

export interface StandardTokenPlan {
  chainId: number;
  chainName: string;
  nativeSymbol: string;
  factory: Address;
  templateId: number;
  name: string;
  symbol: string;
  decimals: number;
  totalSupplyWhole: string;
  totalSupplyBaseUnits: bigint;
  salt: Hex;
  bytecodeHash: Hex;
  initCode: Hex;
  predictedAddress: Address;
  creationFeeWei: bigint;
  creationFeeNative: string;
  gasEstimate: bigint | null;
  /** True if a contract already exists at the predicted address (salt reuse). */
  alreadyDeployed: boolean;
}

function normalizeSalt(salt?: Hex): Hex {
  if (!salt) return toHex(randomBytes(32));
  const bytes = salt.startsWith('0x') ? salt.slice(2) : salt;
  if (bytes.length !== 64) throw new Error('salt must be 32 bytes (64 hex chars)');
  return (`0x${bytes}`) as Hex;
}

export function buildStandardTokenInitCode(args: {
  name: string;
  symbol: string;
  decimals: number;
  totalSupplyBaseUnits: bigint;
}): Hex {
  return encodeDeployData({
    abi: CCBUS_ERC20_CONSTRUCTOR_ABI,
    bytecode: CCBUS_ERC20_BYTECODE,
    args: [
      [args.name, args.symbol],
      [],
      [BigInt(args.decimals), args.totalSupplyBaseUnits],
      [],
    ],
  });
}

/** Compute everything needed to deploy, without sending a transaction. */
export async function planStandardTokenCreation(
  params: StandardTokenParams,
): Promise<StandardTokenPlan> {
  const decimals = params.decimals ?? 18;
  if (!params.name.trim()) throw new Error('name is required');
  if (!params.symbol.trim()) throw new Error('symbol is required');
  if (decimals < 0 || decimals > 36) throw new Error('decimals must be between 0 and 36');

  const chain = getChain(params.chainId);
  const factory = getContractAddress('DeterministicFactory', params.chainId);
  const totalSupplyBaseUnits = parseUnits(params.totalSupply, decimals);
  if (totalSupplyBaseUnits <= 0n) throw new Error('totalSupply must be greater than 0');

  const salt = normalizeSalt(params.salt);
  const initCode = buildStandardTokenInitCode({
    name: params.name,
    symbol: params.symbol,
    decimals,
    totalSupplyBaseUnits,
  });
  const bytecodeHash = keccak256(initCode);

  const publicClient = getPublicClient(params.chainId);
  const predictedAddress = (await publicClient.readContract({
    address: factory,
    abi: DETERMINISTIC_FACTORY_ABI,
    functionName: 'predictAddress',
    args: [bytecodeHash, salt],
  })) as Address;

  const code = await publicClient.getCode({ address: predictedAddress });
  const alreadyDeployed = !!code && code !== '0x';

  const creationFeeWei = getServiceFeeInWei('standardTokenCreation', params.chainId);

  // Best-effort gas estimate; only possible with an account. Never blocks the plan.
  let gasEstimate: bigint | null = null;
  const account = getAccount();
  if (account && !alreadyDeployed) {
    try {
      gasEstimate = await publicClient.estimateContractGas({
        address: factory,
        abi: DETERMINISTIC_FACTORY_ABI,
        functionName: 'deploy',
        args: [initCode, salt, BigInt(STANDARD_TEMPLATE_ID)],
        account,
        value: creationFeeWei,
      });
    } catch {
      gasEstimate = null;
    }
  }

  return {
    chainId: params.chainId,
    chainName: chain.name,
    nativeSymbol: chain.nativeSymbol,
    factory,
    templateId: STANDARD_TEMPLATE_ID,
    name: params.name,
    symbol: params.symbol,
    decimals,
    totalSupplyWhole: params.totalSupply,
    totalSupplyBaseUnits,
    salt,
    bytecodeHash,
    initCode,
    predictedAddress,
    creationFeeWei,
    creationFeeNative: getNativeFeeAmount('standardTokenCreation', params.chainId),
    gasEstimate,
    alreadyDeployed,
  };
}

export interface ExecutionResult {
  txHash: Hex;
  deployedAddress: Address;
  explorerUrl: string;
  blockNumber: bigint;
  gasUsed: bigint;
  status: 'success' | 'reverted';
}

/**
 * Execute a previously-computed plan. Caller is responsible for confirm/policy
 * gating; this performs a final simulate (revert protection) then sends.
 */
export async function executeStandardTokenCreation(
  plan: StandardTokenPlan,
): Promise<ExecutionResult> {
  if (plan.alreadyDeployed) {
    throw new Error(`A contract already exists at ${plan.predictedAddress} (salt reuse). Use a different salt.`);
  }

  const eligibility = canSignOn(plan.chainId);
  if (!eligibility.canSign) {
    throw new Error(eligibility.reason ?? 'Not eligible to sign on this chain.');
  }
  const walletClient = getWalletClient(plan.chainId);
  if (!walletClient || !walletClient.account) {
    throw new Error('No wallet client available (advisory mode).');
  }

  const publicClient = getPublicClient(plan.chainId);

  // Final simulate — reverts here cost no gas.
  const { request } = await publicClient.simulateContract({
    address: plan.factory,
    abi: DETERMINISTIC_FACTORY_ABI,
    functionName: 'deploy',
    args: [plan.initCode, plan.salt, BigInt(plan.templateId)],
    account: walletClient.account,
    value: plan.creationFeeWei,
  });

  const txHash = await walletClient.writeContract(request);
  const receipt = await publicClient.waitForTransactionReceipt({
    hash: txHash,
    timeout: 300_000,
    pollingInterval: 4_000,
  });

  const chain = getChain(plan.chainId);
  return {
    txHash,
    deployedAddress: plan.predictedAddress,
    explorerUrl: `${chain.explorerTxBase}${txHash}`,
    blockNumber: receipt.blockNumber,
    gasUsed: receipt.gasUsed,
    status: receipt.status,
  };
}

/** Human-readable summary of a plan, for the advisory text shown to users. */
export function summarizePlan(plan: StandardTokenPlan): string {
  const gas = plan.gasEstimate ? `~${plan.gasEstimate.toString()} gas units` : 'unavailable (no signer)';
  return [
    `Standard token "${plan.name}" (${plan.symbol}) on ${plan.chainName}`,
    `  Supply: ${plan.totalSupplyWhole} (${plan.decimals} decimals)`,
    `  Predicted address: ${plan.predictedAddress}`,
    `  Creation fee: ${plan.creationFeeNative} ${plan.nativeSymbol} (${formatEther(plan.creationFeeWei)} native) -> factory ${plan.factory}`,
    `  Gas estimate: ${gas}`,
    plan.alreadyDeployed ? '  WARNING: a contract already exists at the predicted address (salt reuse).' : '',
  ].filter(Boolean).join('\n');
}
