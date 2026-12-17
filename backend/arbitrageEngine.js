export function positiveFinite(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

export function executableQuote(levels, notionalUsd) {
  let remaining = notionalUsd;
  let totalQuantity = 0;
  let totalCost = 0;

  for (const [rawPrice, rawQuantity] of levels) {
    const price = positiveFinite(rawPrice);
    const quantity = positiveFinite(rawQuantity);
    if (!price || !quantity) continue;
    const levelCost = price * quantity;
    const consumedCost = Math.min(remaining, levelCost);
    if (consumedCost <= 0) break;
    totalQuantity += consumedCost / price;
    totalCost += consumedCost;
    remaining -= consumedCost;
  }

  if (remaining > 1e-8 || totalQuantity <= 0) return null;
  return { averagePrice: totalCost / totalQuantity, quantity: totalQuantity };
}

export function executableSellQuote(levels, quantityToSell) {
  let remaining = quantityToSell;
  let proceeds = 0;
  for (const [rawPrice, rawQuantity] of levels) {
    const price = positiveFinite(rawPrice);
    const quantity = positiveFinite(rawQuantity);
    if (!price || !quantity) continue;
    const consumed = Math.min(remaining, quantity);
    proceeds += consumed * price;
    remaining -= consumed;
  }
  if (remaining > 1e-12) return null;
  return { averagePrice: proceeds / quantityToSell, proceeds };
}

export function calculateDirection({
  direction,
  notionalUsd,
  cexBuyAsk,
  cexSellBid,
  dexUsdcForEth,
  dexEthForUsdc,
  binanceFeeBps,
  dexFeeBps,
  gasUsd,
  slippageBps,
}) {
  if (!positiveFinite(notionalUsd)) throw new Error('Notional must be positive.');
  if (!positiveFinite(binanceFeeBps) && binanceFeeBps !== 0) throw new Error('Invalid Binance fee.');
  if (!positiveFinite(dexFeeBps) && dexFeeBps !== 0) throw new Error('Invalid DEX fee.');
  if (!positiveFinite(gasUsd) && gasUsd !== 0) throw new Error('Invalid gas estimate.');

  if (direction === 'CEX_TO_DEX') {
    if (!positiveFinite(cexBuyAsk) || !positiveFinite(dexUsdcForEth)) {
      throw new Error('Required CEX/DEX quote unavailable.');
    }
    const binanceFee = notionalUsd * binanceFeeBps / 10000;
    const ethQuantity = (notionalUsd - binanceFee) / cexBuyAsk;
    const dexGrossUsd = ethQuantity * dexUsdcForEth;
    const dexFeeUsd = dexGrossUsd * dexFeeBps / 10000;
    const slippageUsd = dexGrossUsd * (slippageBps || 0) / 10000;
    const netUsd = dexGrossUsd - notionalUsd - binanceFee - dexFeeUsd - gasUsd - slippageUsd;
    return {
      direction,
      grossUsd: dexGrossUsd - notionalUsd,
      grossSpreadBps: (dexGrossUsd - notionalUsd) / notionalUsd * 10000,
      netUsd,
      netSpreadBps: netUsd / notionalUsd * 10000,
      costsUsd: binanceFee + dexFeeUsd + gasUsd + slippageUsd,
      dexInputAmount: ethQuantity,
      dexOutputAmount: dexGrossUsd,
    };
  }

  if (direction === 'DEX_TO_CEX') {
    if (!positiveFinite(dexEthForUsdc) || !positiveFinite(cexSellBid)) {
      throw new Error('Required DEX/CEX quote unavailable.');
    }
    const usdcAfterDexFee = notionalUsd * (1 - dexFeeBps / 10000);
    const ethQuantity = dexEthForUsdc * usdcAfterDexFee;
    const cexGrossUsd = ethQuantity * cexSellBid;
    const binanceFeeUsd = cexGrossUsd * binanceFeeBps / 10000;
    const slippageUsd = cexGrossUsd * (slippageBps || 0) / 10000;
    const netUsd = cexGrossUsd - binanceFeeUsd - gasUsd - slippageUsd - notionalUsd;
    return {
      direction,
      grossUsd: cexGrossUsd - notionalUsd,
      grossSpreadBps: (cexGrossUsd - notionalUsd) / notionalUsd * 10000,
      netUsd,
      netSpreadBps: netUsd / notionalUsd * 10000,
      costsUsd: binanceFeeUsd + notionalUsd * dexFeeBps / 10000 + gasUsd + slippageUsd,
      dexInputAmount: usdcAfterDexFee,
      dexOutputAmount: ethQuantity,
    };
  }

  throw new Error('Unknown arbitrage direction.');
}
