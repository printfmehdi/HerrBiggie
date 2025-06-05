import Card from '../atoms/Card';
import PriceTag from './PriceTag';

export default function OrderCard({ order }) {
  return (
    <Card className="mb-2">
      <div className="flex justify-between items-center">
        <div>
          <p className="font-semibold">{order.name}</p>
          <p className="text-sm text-muted">{order.quantity}x</p>
        </div>
        <PriceTag price={order.total} />
      </div>
    </Card>
  );
}
