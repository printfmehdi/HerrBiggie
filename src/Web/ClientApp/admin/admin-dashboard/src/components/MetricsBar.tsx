import { useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadialBarChart, RadialBar
} from 'recharts';
import { Order } from '../types';

interface MetricsBarProps {
  orientation?: 'horizontal' | 'vertical';
  orders: Order[];
  isSignalRConnected: boolean;
}

const COLORS = ['#E63946', '#2A9D8F', '#457B9D', '#F4A261', '#A8DADC'];

const MetricsBar = ({ orientation = 'horizontal', orders, isSignalRConnected }: MetricsBarProps) => {
  // Orders per hour
  const ordersPerHour = useMemo(() => {
    const counts = Array.from({ length: 24 }, (_, i) => ({ hour: i, count: 0 }));
    orders.forEach(o => {
      const date = new Date(o.createdAt);
      counts[date.getHours()].count += 1;
    });
    return counts;
  }, [orders]);

  // Average preparation time in minutes
  const averagePrepTime = useMemo(() => {
    const completed = orders.filter(o => o.updatedAt);
    if (completed.length === 0) return 0;
    const total = completed.reduce((sum, o) => {
      const diff = new Date(o.updatedAt!).getTime() - new Date(o.createdAt).getTime();
      return sum + diff;
    }, 0);
    return Math.round(total / completed.length / 60000);
  }, [orders]);

  // Status counts (as throughput proxy)
  const statusCounts = useMemo(() => {
    const map: Record<string, number> = { Pending: 0, Preparing: 0, Ready: 0, PickedUp: 0 };
    orders.forEach(o => { map[o.status] = (map[o.status] || 0) + 1; });
    return Object.entries(map).map(([status, count]) => ({ status, count }));
  }, [orders]);

  // Top 5 products
  const topProducts = useMemo(() => {
    const map: Record<string, number> = {};
    orders.forEach(o => {
      o.items.forEach(i => {
        map[i.name] = (map[i.name] || 0) + i.quantity;
      });
    });
    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return sorted.map(([name, value]) => ({ name, value }));
  }, [orders]);

  // Completed today
  const completedToday = useMemo(() => {
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const completed = orders.filter(o => (o.status === 'PickedUp' || o.status === 'Ready') && new Date(o.createdAt) >= start);
    const total = orders.filter(o => new Date(o.createdAt) >= start).length;
    return total ? Math.round((completed.length / total) * 100) : 0;
  }, [orders]);

  const containerClass = orientation === 'vertical'
    ? 'flex flex-col space-y-4'
    : 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4';

  return (
    <div className={containerClass}>
      {/* Orders per hour */}
      <div className="card">
        <h3 className="font-semibold mb-2">Bestellungen pro Stunde</h3>
        <div className="w-full h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ordersPerHour}>
              <XAxis dataKey="hour" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#457B9D" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Average preparation time */}
      <div className="card flex flex-col justify-center items-center">
        <h3 className="font-semibold mb-2">Ø Zubereitungszeit</h3>
        <p className="text-2xl font-bold">{averagePrepTime} min</p>
      </div>

      {/* Throughput by status */}
      <div className="card">
        <h3 className="font-semibold mb-2">Bestellungen je Status</h3>
        <div className="w-full h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusCounts} layout="vertical">
              <XAxis type="number" allowDecimals={false} hide />
              <YAxis type="category" dataKey="status" width={80} />
              <Tooltip />
              <Bar dataKey="count" fill="#E63946" barSize={20} radius={4} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* SignalR status */}
      <div className="card flex items-center justify-between">
        <span className="font-semibold">Live-Zustand</span>
        {isSignalRConnected ? (
          <span className="flex items-center text-green-500">
            <span className="w-3 h-3 bg-green-500 rounded-full mr-2" />Live
          </span>
        ) : (
          <span className="flex items-center text-yellow-500">
            <span className="w-3 h-3 bg-yellow-500 rounded-full mr-2" />Polling
          </span>
        )}
      </div>

      {/* Top products */}
      <div className="card">
        <h3 className="font-semibold mb-2">Top 5 Produkte</h3>
        <div className="w-full h-40">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie dataKey="value" data={topProducts} innerRadius={30} outerRadius={55} paddingAngle={4}>
                {topProducts.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Completed orders today */}
      <div className="card flex flex-col items-center justify-center">
        <h3 className="font-semibold mb-2 text-center">Abgeschlossene Bestellungen heute</h3>
        <div className="w-20 h-20">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart innerRadius="80%" outerRadius="100%" data={[{ name: 'done', value: completedToday }]} startAngle={90} endAngle={-270}>
              <RadialBar dataKey="value" cornerRadius={10} fill="#2A9D8F" />
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
        <span className="text-xl font-bold mt-2">{completedToday}%</span>
      </div>
    </div>
  );
};

export default MetricsBar;
