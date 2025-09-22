import { useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadialBarChart, RadialBar, LabelList
} from 'recharts';
import { Order } from '../types';

interface MetricsBarProps {
  orientation?: 'horizontal' | 'vertical';
  orders: Order[];
  isSignalRConnected: boolean;
}

const COLORS = ['#E63946', '#2A9D8F', '#457B9D', '#F4A261', '#A8DADC'];
const PAYMENT_COLORS = {
  card: '#2A9D8F',
  cash: '#F4A261',
  other: '#9CA3AF',
} as const;
const STATUS_COLORS: Record<string, string> = {
  Pending: '#FBBF24',
  Preparing: '#3B82F6',
  Ready: '#10B981',
  PickedUp: '#9CA3AF',
};

// 🧱 Custom component for LabelList
const StatusBarLabel = ({
  x = 0,
  y = 0,
  width = 0,
  height = 0,
  value = 0
}: {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  value?: number;
}) => {
  const threshold = 50; // ab wann der Balken als „lang genug“ gilt

  const isWide = width > threshold;
  const labelX = isWide ? x + width - 8 : x + width + 4;
  const fill = isWide ? "#ffffff" : "#000000"; // weiß innen, schwarz außen

  return (
    <text
      x={labelX}
      y={y + height / 2}
      dominantBaseline="middle"
      textAnchor={isWide ? "end" : "start"}
      className="text-xs"
      fill={fill}
    >
      {value}
    </text>
  );
};

const MetricsBar = ({ orientation = 'horizontal', orders, isSignalRConnected }: MetricsBarProps) => {
  const [range, setRange] = useState<'today' | 'week' | 'month'>('today');

  const filteredOrders = useMemo(() => {
    const now = new Date();
    let start: Date;
    if (range === 'today') {
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (range === 'week') {
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
    } else {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
    }
    return orders.filter(o => new Date(o.createdAt) >= start);
  }, [orders, range]);

  const ordersPerHour = useMemo(() => {
    const counts = Array.from({ length: 24 }, (_, i) => ({ hour: i, count: 0 }));
    filteredOrders.forEach(o => {
      const date = new Date(o.createdAt);
      counts[date.getHours()].count += 1;
    });
    return counts;
  }, [filteredOrders]);

  const averagePrepTime = useMemo(() => {
    const completed = filteredOrders.filter(o => o.updatedAt);
    if (completed.length === 0) return 0;
    const total = completed.reduce((sum, o) => {
      const diff = new Date(o.updatedAt!).getTime() - new Date(o.createdAt).getTime();
      return sum + diff;
    }, 0);
    return Math.round(total / completed.length / 60000);
  }, [filteredOrders]);

  const statusCounts = useMemo(() => {
    const map: Record<string, number> = { Pending: 0, Preparing: 0, Ready: 0, PickedUp: 0 };
    filteredOrders.forEach(o => {
      map[o.status] = (map[o.status] || 0) + 1;
    });
    const total = filteredOrders.length || 1;
    return Object.entries(map).map(([status, count]) => ({
      status,
      count,
      percent: Math.round((count / total) * 100),
    }));
  }, [filteredOrders]);

  const topProducts = useMemo(() => {
    const map: Record<string, number> = {};
    filteredOrders.forEach(o => {
      o.items.forEach(i => {
        map[i.name] = (map[i.name] || 0) + i.quantity;
      });
    });
    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return sorted.map(([name, value]) => ({ name, value }));
  }, [filteredOrders]);

  const completedToday = useMemo(() => {
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const completed = filteredOrders.filter(o =>
      (o.status === 'PickedUp' || o.status === 'Ready') && new Date(o.createdAt) >= start
    );
    const total = filteredOrders.filter(o => new Date(o.createdAt) >= start).length;
    return total ? Math.round((completed.length / total) * 100) : 0;
  }, [filteredOrders]);

  const paymentMethodStats = useMemo(() => {
    const counts = { card: 0, cash: 0, other: 0 };
    filteredOrders.forEach(o => {
      const method = o.payment?.method ?? 'Cash';
      if (method === 'Card') {
        counts.card += 1;
      } else if (method === 'Cash') {
        counts.cash += 1;
      } else {
        counts.other += 1;
      }
    });
    const total = counts.card + counts.cash + counts.other;
    const toPercent = (value: number) => (total ? Math.round((value / total) * 100) : 0);
    return {
      ...counts,
      total,
      cardPercent: toPercent(counts.card),
      cashPercent: toPercent(counts.cash),
      otherPercent: toPercent(counts.other),
    };
  }, [filteredOrders]);

  const paymentMethodData = useMemo(() => {
    const data: { name: string; value: number; key: keyof typeof PAYMENT_COLORS }[] = [
      { name: 'Karte', value: paymentMethodStats.card, key: 'card' },
      { name: 'Bar', value: paymentMethodStats.cash, key: 'cash' },
    ];
    if (paymentMethodStats.other > 0) {
      data.push({ name: 'Sonstige', value: paymentMethodStats.other, key: 'other' });
    }
    return data;
  }, [paymentMethodStats]);

  const containerClass = orientation === 'vertical'
    ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 relative'
    : 'flex overflow-x-auto space-x-4 relative';

  return (
    <div className={containerClass}>
      <div className="absolute top-2 right-2 flex items-center space-x-3">
        <select
          className="bg-white dark:bg-neutral-800 border border-text-gray dark:border-gray-700 rounded-md text-sm px-2 py-1"
          value={range}
          onChange={e => setRange(e.target.value as 'today' | 'week' | 'month')}
        >
          <option value="today">Heute</option>
          <option value="week">Woche</option>
          <option value="month">Monat</option>
        </select>
      </div>

      {/* Orders per hour */}
      <div className="card col-span-2 row-span-2">
        <h3 className="font-semibold mb-2">Bestellungen pro Stunde</h3>
        <div className="w-full h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ordersPerHour}>
              <XAxis
                dataKey="hour"
                tick={{ fontSize: 10, fontFamily: 'monospace' }}
                tickFormatter={(h) => `${h.toString().padStart(2, '0')}:00`}
                angle={-45}
                textAnchor="end"
                height={40}
              />
              <YAxis allowDecimals={false} />
              <Tooltip labelFormatter={(h) => `${h.toString().padStart(2, '0')}:00`} />
              <Bar dataKey="count" fill="#457B9D" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Avg prep time */}
      <div className="card flex flex-col justify-center items-center">
        <h3 className="font-semibold mb-2">Zubereitungszeit</h3>
        <p className="text-2xl font-bold">{averagePrepTime} min</p>
      </div>

      {/* Status counts */}
     <div className="card col-span-2 row-span-1">
       <h3 className="font-semibold mb-2">Bestellungen je Status</h3>
        <div className="w-full h-fit min-h-[150px]">
          <ResponsiveContainer width="100%" height={150}>
            <BarChart
              data={statusCounts}
              layout="vertical"
              barCategoryGap={8}
              margin={{ top: 10, bottom: 10, left: 0, right: 0 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="status"
                width={80}
                interval="preserveStartEnd"
              />
              <Tooltip formatter={(v: number) => `${v} Bestellungen`} />
              <Bar dataKey="count" barSize={20} radius={4}>
                {statusCounts.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.status]} />
                ))}
                <LabelList
                dataKey="count"
                content={(props) => {
                  const { x, y, width, height, value } = props as {
                    x?: number;
                    y?: number;
                    width?: number;
                    height?: number;
                    value?: number;
                  };
                  return <StatusBarLabel x={x} y={y} width={width} height={height} value={value} />;
                }}
              />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Payment method distribution */}
      <div className="card md:col-span-2">
        <h3 className="font-semibold mb-2">Bezahlmethoden</h3>
        {paymentMethodStats.total === 0 ? (
          <div className="flex h-40 items-center justify-center text-sm text-text-gray dark:text-gray-300">
            Keine Bestellungen im ausgewählten Zeitraum
          </div>
        ) : (
          <div className="w-full h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie dataKey="value" data={paymentMethodData} innerRadius={30} outerRadius={55} paddingAngle={4}>
                  {paymentMethodData.map(entry => (
                    <Cell key={`payment-${entry.key}`} fill={PAYMENT_COLORS[entry.key]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number, name: string) => [`${value} Bestellungen`, name]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2 mt-4 text-sm">
          <div>
            <p className="text-text-gray dark:text-gray-300">Karte</p>
            <p className="font-semibold">
              {paymentMethodStats.card} ({paymentMethodStats.cardPercent}%)
            </p>
          </div>
          <div>
            <p className="text-text-gray dark:text-gray-300">Bar</p>
            <p className="font-semibold">
              {paymentMethodStats.cash} ({paymentMethodStats.cashPercent}%)
            </p>
          </div>
          {paymentMethodStats.other > 0 && (
            <div className="col-span-2">
              <p className="text-text-gray dark:text-gray-300">Sonstige</p>
              <p className="font-semibold">
                {paymentMethodStats.other} ({paymentMethodStats.otherPercent}%)
              </p>
            </div>
          )}
        </div>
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
        <div className="flex flex-wrap justify-center mt-2">
          {topProducts.map((p, index) => (
            <span key={p.name} className="flex items-center mr-2 text-xs">
              <span className="w-3 h-3 rounded-full mr-1" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
              {p.name}
            </span>
          ))}
        </div>
      </div>

      {/* Completed today */}
      <div className="card flex flex-col items-center justify-center">
        <h3 className="font-semibold mb-2 text-center">Abgeschlossene Bestellungen heute</h3>
        <div className="w-20 h-20">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              innerRadius="80%"
              outerRadius="100%"
              data={[{ name: 'done', value: completedToday }]}
              startAngle={90}
              endAngle={-270}
            >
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
