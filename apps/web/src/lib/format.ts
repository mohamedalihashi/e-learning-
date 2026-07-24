export function formatMoney(minor: number, currency: string): string {
  if (minor === 0) {
    return 'Bilaash';
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency
  }).format(minor / 100);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}
