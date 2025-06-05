export default function PriceTag({ price }) {
  return <span className="text-accent font-semibold">€{price.toFixed(2)}</span>;
}
