import assert from 'node:assert/strict';
import { createCoalition, discountTier, calculateSettlement, exportAudit, toStroops, fromStroops } from './core.mjs';

const coalition = createCoalition({
  id: 'coffee-2026', organizer: 'GORG...', totalPriceXlm: '100', minBuyers: 3,
  memoHash: 'memo-coffee', deadline: '2099-01-01T00:00:00Z',
  tiers: [{ minBuyers: 3, discountPercent: 10 }, { minBuyers: 5, discountPercent: 20 }]
});

assert.equal(toStroops('1.2345678'), 12345678n);
assert.equal(fromStroops(12345678n), '1.2345678');
assert.equal(discountTier(coalition, 4).discountPercent, 10);
assert.equal(discountTier(coalition, 5).discountPercent, 20);

const payments = [
  { txHash: 'tx-a', from: 'G-A', amountXlm: '30', memoHash: 'memo-coffee' },
  { txHash: 'tx-b', from: 'G-B', amountXlm: '30', memoHash: 'memo-coffee' },
  { txHash: 'tx-c', from: 'G-C', amountXlm: '30', memoHash: 'memo-coffee' },
  { txHash: 'wrong-memo', from: 'G-D', amountXlm: '99', memoHash: 'other' },
  { txHash: 'duplicate', from: 'G-A', amountXlm: '30', memoHash: 'memo-coffee' }
];
const unlocked = calculateSettlement(coalition, payments, { now: '2026-12-21T00:00:00Z' });
assert.equal(unlocked.status, 'unlocked');
assert.equal(unlocked.buyerCount, 3);
assert.equal(unlocked.discountedTotalXlm, '90');
assert.equal(unlocked.perBuyerXlm, '30');
assert.equal(unlocked.refunds.length, 0);

const overpaid = calculateSettlement(coalition, [
  ...payments.slice(0, 2),
  { txHash: 'tx-c2', from: 'G-C', amountXlm: '40', memoHash: 'memo-coffee' }
], { now: '2026-12-21T00:00:00Z' });
assert.equal(overpaid.refunds[0].amountXlm, '10');

const collecting = calculateSettlement(coalition, payments.slice(0, 2), { now: '2026-12-21T00:00:00Z' });
assert.equal(collecting.status, 'collecting');
assert.equal(collecting.refunds.length, 2);
assert.equal(collecting.refunds[0].reason, 'threshold_not_met');

const expired = calculateSettlement({ ...coalition, deadline: '2020-01-01T00:00:00Z' }, payments.slice(0, 2), { now: '2026-12-21T00:00:00Z' });
assert.equal(expired.status, 'expired');
assert.equal(exportAudit(coalition, payments).includes('coffee-2026'), true);
console.log('All SplitOrbit core tests passed.');
