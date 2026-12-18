import React from 'react';
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { formatCurrency } from '../../utils/format';

interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
}

const REV_COLORS = ['#C7D2FE', '#4F46E5', '#C7D2FE', '#4338CA', '#7C3AED', '#4338CA'];

export const MonthlyRevenueChart: React.FC<{ data: MonthlyRevenuePoint[] }> = ({ data }) => {
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 22, right: 8, left: 8, bottom: 0 }}>
          <XAxis
            dataKey="month"
            axisLine={{ stroke: '#F1F5F9' }}
            tickLine={false}
            tick={{ fill: '#475569', fontSize: 12, fontFamily: 'Inter', fontWeight: 500 }}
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
            formatter={(value: number) => [formatCurrency(value), 'Revenue']}
          />
          <Bar dataKey="revenue" radius={[6, 6, 0, 0]} maxBarSize={48}>
            {data.map((_, index) => (
              <Cell key={`rev-${index}`} fill={REV_COLORS[index % REV_COLORS.length]} />
            ))}
            <LabelList
              dataKey="revenue"
              position="top"
              formatter={(val: number) => `₹${Math.round(val / 1000)}k`}
              style={{ fill: '#475569', fontSize: 12, fontFamily: 'Source Code Pro', fontWeight: 500 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
