const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** 40.5 -> "$40.50" */
export function formatMoney(amount: number): string {
  return money.format(amount);
}

/** Today's date in the user's time zone as YYYY-MM-DD (not the UTC date). */
export function localDateString(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
