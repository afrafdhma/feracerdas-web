export function formatDistance(km) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(km) + " km";
}
