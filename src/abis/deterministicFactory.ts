/**
 * Minimal DeterministicFactory ABI — only the members ccbus-agent uses.
 * Vendored from ccbus.cc (src/assets/contracts/create2_factory/DeterministicFactory.ts).
 *
 * deploy(bytes initCode, bytes32 salt, uint256 templateId) payable -> address
 *   Deploys `initCode` (creation bytecode + ABI-encoded constructor args) via
 *   CREATE2 under `salt`. `templateId` selects the on-chain fee tier. The native
 *   fee must be sent as msg.value.
 *
 * predictAddress(bytes32 bytecodeHash, bytes32 salt) view -> address
 *   keccak256(initCode) is the bytecodeHash. Returns the deterministic address
 *   the contract WILL have — equal to the deployed address for the same inputs.
 */
export const DETERMINISTIC_FACTORY_ABI = [
  {
    inputs: [
      { internalType: 'bytes', name: 'bytecode', type: 'bytes' },
      { internalType: 'bytes32', name: 'salt', type: 'bytes32' },
      { internalType: 'uint256', name: 'templateId', type: 'uint256' },
    ],
    name: 'deploy',
    outputs: [{ internalType: 'address', name: 'deployedAddress', type: 'address' }],
    stateMutability: 'payable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'bytes32', name: 'bytecodeHash', type: 'bytes32' },
      { internalType: 'bytes32', name: 'salt', type: 'bytes32' },
    ],
    name: 'predictAddress',
    outputs: [{ internalType: 'address', name: 'predictedAddress', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'deployedAddress', type: 'address' },
      { indexed: false, internalType: 'bytes32', name: 'salt', type: 'bytes32' },
      { indexed: true, internalType: 'address', name: 'deployer', type: 'address' },
    ],
    name: 'ContractDeployed',
    type: 'event',
  },
] as const;
