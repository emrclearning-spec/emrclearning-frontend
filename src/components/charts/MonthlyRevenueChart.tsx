import React from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  LabelList,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency } from '../../utils/format';

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
  online?: number;
  offline?: number;
  live?: number;
}

interface MonthlyRevenueChartProps {
  data: MonthlyRevenuePoint[];
}

export const MonthlyRevenueChart: React.FC<MonthlyRevenueChartProps> = ({ data }) => {
  const chartData = (data ?? []).map((d) => ({
    month: d.month,
    online: d.online ?? d.revenue ?? 0,
    offline: d.offline ?? 0,
    live: d.live ?? 0,
    total: d.revenue ?? (d.online ?? 0) + (d.offline ?? 0) + (d.live ?? 0),
  }));

  return (
    <div className="h-64 w-full" role="img" aria-label="Monthly training revenue bar chart">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData} margin={{ top: 24, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
          <XAxis
            dataKey="month"
            axisLine={{ stroke: '#E2E8F0' }}
            tickLine={false}
            tick={{ fill: '#475569', fontSize: 12, fontFamily: 'Inter', fontWeight: 500 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'Inter' }}
            tickFormatter={(val: number) =>
              val >= 100000 ? `₹${(val / 100000).toFixed(1)}L` : val >= 1000 ? `₹${Math.round(val / 1000)}k` : `₹${val}`
            }
          />
          <Tooltip
            cursor={{ fill: '#F1F5F9', opacity: 0.6 }}
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderColor: '#E2E8F0',
              borderRadius: '10px',
              fontSize: '12px',
              fontFamily: 'Inter',
            }}
            formatter={(value: number, name: string) => [
              formatCurrency(value),
              name.charAt(0).toUpperCase() + name.slice(1),
            ]}
          />
          <Legend
            verticalAlign="top"
            align="left"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ paddingBottom: 12, fontSize: 12, fontFamily: 'Inter' }}
          />
          <Bar dataKey="online" name="Online" stackId="rev" fill="#0B3B75" maxBarSize={44} />
          <Bar dataKey="offline" name="Offline" stackId="rev" fill="#0F766E" maxBarSize={44} />
          <Bar dataKey="live" name="Live" stackId="rev" fill="#1E5FA8" radius={[4, 4, 0, 0]} maxBarSize={44} />
          <Line
            type="monotone"
            dataKey="total"
            name="Total"
            stroke="#0B3B75"
            strokeWidth={2}
            dot={{ r: 4, fill: '#0B3B75', stroke: '#FFFFFF', strokeWidth: 2 }}
            legendType="none"
          >
            <LabelList
              dataKey="total"
              position="top"
              formatter={(val: number) =>
                val >= 100000 ? `₹${(val / 100000).toFixed(2)}L` : val >= 1000 ? `₹${(val / 1000).toFixed(1)}k` : `₹${val}`
              }
              style={{ fill: '#0F172A', fontSize: 11, fontFamily: 'Source Code Pro', fontWeight: 600 }}
            />
          </Line>
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};
