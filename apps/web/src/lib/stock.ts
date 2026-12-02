export type StockTone = 'ok' | 'low' | 'out';

const LOW_STOCK_THRESHOLD = 10;

export function stockTone(stock: number): StockTone {
  if (stock <= 0) return 'out';
  return stock < LOW_STOCK_THRESHOLD ? 'low' : 'ok';
}
