export function sum(items: { line_total?: number }[]) {
  return items.reduce((a, b) => a + (Number(b.line_total || 0)), 0);
}
export function vat(amount: number, rate = 0.075) {
  return +(amount * rate).toFixed(2);
}
export function formatNaira(n: number) {
  return `₦${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
