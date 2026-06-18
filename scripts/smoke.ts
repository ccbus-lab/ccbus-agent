/**
 * Smoke test (no key required): plans a Standard token on BSC Testnet, hitting
 * the real factory's predictAddress over RPC. Verifies the deterministic core
 * works end-to-end in advisory mode.
 *
 * Run: node --import tsx scripts/smoke.ts
 */
import { planStandardTokenCreation, summarizePlan } from '../src/lib/tokenFactory.js';
import { listChains } from '../src/config/chains.js';

async function main() {
  console.log('Supported chains:', listChains().map((c) => `${c.name}(${c.id})`).join(', '));

  const plan = await planStandardTokenCreation({
    chainId: 97, // BSC Testnet
    name: 'CCBus Smoke Token',
    symbol: 'SMOKE',
    totalSupply: '1000000',
    decimals: 18,
    salt: '0x' + '00'.repeat(31) + '01', // fixed salt -> deterministic result
  });

  console.log('\n' + summarizePlan(plan));
  console.log('\nbytecodeHash:', plan.bytecodeHash);

  if (!plan.predictedAddress.startsWith('0x') || plan.predictedAddress.length !== 42) {
    throw new Error('predictedAddress looks wrong: ' + plan.predictedAddress);
  }
  console.log('\nOK: predictAddress returned a valid address via RPC.');
}

main().catch((e) => {
  console.error('SMOKE FAILED:', e instanceof Error ? e.message : e);
  process.exit(1);
});
