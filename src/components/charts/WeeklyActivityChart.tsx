import React from 'react';
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis } from 'recharts';

interface WeeklyPoint {
  day: string;
  hours: number;
  highlight?: boolean;
}

const BAR_COLORS = ['#C7D2FE', '#4F46E5', '#C7D2FE', '#4338CA', '#4F46E5', '#7C3AED', '#E2E8F0'];

export const WeeklyActivityChart: React.FC<{ data: WeeklyPoint[] }> = ({ data }) => {
  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 22, right: 8, left: 8, bottom: 0 }}>
          <XAxis
            dataKey="day"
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
            formatter={(value: number) => [`${value.toFixed(1)} hrs`, 'PD Training']}
          />
          <Bar dataKey="hours" radius={[6, 6, 0, 0]} maxBarSize={42}>
            {(data ?? []).map((_, index) => (
              <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
            ))}
            <LabelList
              dataKey="hours"
              position="top"
              formatter={(val: number) => `${val.toFixed(1)}h`}
              style={{ fill: '#475569', fontSize: 12, fontFamily: 'Source Code Pro', fontWeight: 500 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
