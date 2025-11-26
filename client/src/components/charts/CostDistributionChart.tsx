import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface CostData {
  name: string;
  value: number;
  color?: string;
}

interface CostDistributionChartProps {
  data: CostData[];
  title?: string;
  height?: number;
}

const COLORS = [
  'var(--color-blue-500)',
  'var(--color-red-500)',
  'var(--color-yellow-500)',
  'var(--color-green-500)',
  'var(--color-purple-500)',
  'var(--color-pink-500)',
];

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const percentage = ((data.value / payload[0].payload.total) * 100).toFixed(1);
    return (
      <div className="bg-card dark:bg-dark-card p-3 rounded-lg border border-border dark:border-dark-border shadow-lg">
        <p className="text-sm font-semibold text-foreground dark:text-dark-foreground">
          {data.name}
        </p>
        <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground">
          R$ {data.value?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </p>
      </div>
    );
  }
  return null;
};

export const CostDistributionChart: React.FC<CostDistributionChartProps> = ({
  data,
  title = 'Distribuição de Custos',
  height = 300,
}) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const dataWithTotal = data.map(item => ({ ...item, total }));

  return (
    <div className="w-full bg-card dark:bg-dark-card rounded-lg border border-border dark:border-dark-border p-6">
      {title && (
        <h3 className="text-lg font-semibold text-foreground dark:text-dark-foreground mb-4">
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={dataWithTotal}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CostDistributionChart;
