/**
 * Pure SplitOrbit settlement logic. Amounts are normalized to integer stroops
 * internally so that decimal floating point cannot change a refund decision.
 */

export const STROOPS_PER_XLM = 10_000_000n;

export function toStroops(value) {
  if (typeof value === 'bigint') return value;
  const text = String(value ?? '0').trim();
  if (!/^\d+(?:\.\d{0,7})?$/.test(text)) throw new Error(`Invalid XLM amount: ${value}`);
  const [whole, fraction = ''] = text.split('.');
  return BigInt(whole) * STROOPS_PER_XLM + BigInt((fraction + '0000000').slice(0, 7));
}

export function fromStroops(value) {
  const n = BigInt(value);
  const whole = n / STROOPS_PER_XLM;
  const fraction = (n % STROOPS_PER_XLM).toString().padStart(7, '0').replace(/0+$/, '');
  return fraction ? `${whole}.${fraction}` : `${whole}`;
}

export function createCoalition(input) {
  if (!input || !input.id) throw new Error('A coalition id is required');
  if (!Number.isInteger(input.minBuyers) || input.minBuyers < 1) throw new Error('minBuyers must be a positive integer');
  const tiers = (input.tiers || []).map(t => ({
    minBuyers: Number(t.minBuyers),
    discountPercent: Number(t.discountPercent)
  })).sort((a, b) => a.minBuyers - b.minBuyers);
  if (!tiers.length) tiers.push({ minBuyers: input.minBuyers, discountPercent: 0 });
  for (const tier of tiers) {
    if (!Number.isInteger(tier.minBuyers) || tier.minBuyers < 1 || tier.discountPercent < 0 || tier.discountPercent >= 100) {
      throw new Error('Invalid discount tier');
    }
  }
  return {
    id: String(input.id), organizer: input.organizer || '',
    totalPriceStroops: toStroops(input.totalPriceXlm ?? input.totalPrice ?? '0'),
    minBuyers: input.minBuyers, deadline: input.deadline || null,
    memoHash: input.memoHash || '', tiers,
    currency: 'XLM'
  };
}

export function discountTier(coalition, buyerCount) {
  const eligible = coalition.tiers.filter(t => t.minBuyers <= buyerCount);
  return eligible.length ? eligible[eligible.length - 1] : null;
}

function paymentKey(payment) {
  return payment.txHash || `${payment.from || ''}:${payment.memoHash || ''}:${payment.amountXlm}`;
}

export function calculateSettlement(coalitionInput, rawPayments = [], options = {}) {
  const coalition = coalitionInput.totalPriceStroops === undefined ? createCoalition(coalitionInput) : coalitionInput;
  const now = options.now ? new Date(options.now) : new Date();
  const deadlinePassed = coalition.deadline && now > new Date(coalition.deadline);
  const seen = new Set();
  const payments = [];
  for (const p of rawPayments) {
    const txHash = p.txHash || p.hash || '';
    const from = p.from || p.source || p.account || '';
    let amount;
    try { amount = toStroops(p.amountStroops ?? p.amountXlm ?? p.amount ?? '0'); } catch { continue; }
    const memoHash = p.memoHash || p.memo || '';
    const key = paymentKey({ ...p, txHash });
    if (!txHash || amount <= 0n || seen.has(key)) continue;
    seen.add(key);
    if (coalition.memoHash && memoHash !== coalition.memoHash) continue;
    payments.push({ txHash, from, amountStroops: amount, amountXlm: fromStroops(amount), memoHash, createdAt: p.createdAt || p.created_at || null });
  }
  const uniqueBuyers = [...new Set(payments.map(p => p.from).filter(Boolean))];
  const tier = discountTier(coalition, uniqueBuyers.length);
  const reached = uniqueBuyers.length >= coalition.minBuyers && !!tier && !deadlinePassed;
  const expectedTotal = reached ? (coalition.totalPriceStroops * BigInt(100 - Math.round(tier.discountPercent))) / 100n : null;
  const perBuyer = reached ? (expectedTotal + BigInt(uniqueBuyers.length) - 1n) / BigInt(uniqueBuyers.length) : null;
  const refunds = [];
  const balances = [];
  for (const p of payments) {
    const target = reached ? perBuyer : 0n;
    const refund = p.amountStroops > target ? p.amountStroops - target : 0n;
    const due = target > p.amountStroops ? target - p.amountStroops : 0n;
    if (refund) refunds.push({ txHash: p.txHash, from: p.from, amountXlm: fromStroops(refund), amountStroops: refund, reason: reached ? 'overpayment' : (deadlinePassed ? 'deadline_not_met' : 'threshold_not_met') });
    balances.push({ txHash: p.txHash, from: p.from, paidXlm: p.amountXlm, targetXlm: fromStroops(target), additionalDueXlm: fromStroops(due) });
  }
  return {
    coalitionId: coalition.id, status: reached ? 'unlocked' : (deadlinePassed ? 'expired' : 'collecting'),
    reached, deadlinePassed, buyerCount: uniqueBuyers.length, uniqueBuyers,
    tier: tier ? { minBuyers: tier.minBuyers, discountPercent: tier.discountPercent } : null,
    totalPriceXlm: fromStroops(coalition.totalPriceStroops),
    discountedTotalXlm: expectedTotal === null ? null : fromStroops(expectedTotal),
    perBuyerXlm: perBuyer === null ? null : fromStroops(perBuyer),
    receivedXlm: fromStroops(payments.reduce((sum, p) => sum + p.amountStroops, 0n)),
    payments, balances, refunds,
    note: reached ? 'Organizer may settle and issue listed refunds.' : 'No funds are held by SplitOrbit; list the full refunds for organizer execution.'
  };
}

export function exportAudit(coalition, payments, options = {}) {
  const settlement = calculateSettlement(coalition, payments, options);
  return JSON.stringify({ exportedAt: new Date().toISOString(), coalition: { ...coalition, totalPriceStroops: undefined }, settlement }, (_, value) => typeof value === 'bigint' ? value.toString() : value, 2);
}
