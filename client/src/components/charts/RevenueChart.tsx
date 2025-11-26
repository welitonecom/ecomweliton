import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
} from 'recharts';

interface ChartDataPoint {
  date: string;
  revenue: number;
  target?: number;
  profit?: number;
  costs?: number;
}

interface RevenueChartProps {
  data: ChartDataPoint[];
  title?: string;
  type?: 'line' | 'bar' | 'composed';
  height?: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card dark:bg-dark-card p-3 rounded-lg border border-border dark:border-dark-border shadow-lg">
        <p className="text-sm font-semibold text-foreground dark:text-dark-foreground">
          {label}
        </p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: entry.color }} className="text-sm">
            {entry.name}: R$ {entry.value?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const RevenueChart: React.FC<RevenueChartProps> = ({
  data,
  title = 'Receita',
  type = 'line',
  height = 300,
}) => {
  const chartConfig = {
    margin: { top: 5, right: 30, left: 0, bottom: 5 },
  };

  const renderChart = () => {
    switch (type) {
      case 'bar':
        return (
          <BarChart data={data} {...chartConfig}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="date" stroke="var(--muted-foreground)" />
            <YAxis stroke="var(--muted-foreground)" />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="revenue" fill="var(--color-blue-500)" name="Receita" radius={[8, 8, 0, 0]} />
            {data[0]?.target && <Bar dataKey="target" fill="var(--color-blue-300)" name="Meta" radius={[8, 8, 0, 0]} />}
          </BarChart>
        );
      case 'composed':
        return (
          <ComposedChart data={data} {...chartConfig}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="date" stroke="var(--muted-foreground)" />
            <YAxis stroke="var(--muted-foreground)" />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="revenue" fill="var(--color-blue-500)" name="Receita" radius={[8, 8, 0, 0]} />
            {data[0]?.costs && <Bar dataKey="costs" fill="var(--color-red-500)" name="Custos" radius={[8, 8, 0, 0]} />}
            {data[0]?.profit && <Line type="monotone" dataKey="profit" stroke="var(--color-green-500)" name="Lucro" strokeWidth={2} />}
          </ComposedChart>
        );
      default:
        return (
          <LineChart data={data} {...chartConfig}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="date" stroke="var(--muted-foreground)" />
            <YAxis stroke="var(--muted-foreground)" />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line type="monotone" dataKey="revenue" stroke="var(--color-blue-500)" name="Receita" strokeWidth={2} dot={{ fill: 'var(--color-blue-500)', r: 4 }} />
            {data[0]?.target && <Line type="monotone" dataKey="target" stroke="var(--color-blue-300)" name="Meta" strokeWidth={2} strokeDasharray="5 5" />}
          </LineChart>
        );
    }
  };

  return (
    <div className="w-full bg-card dark:bg-dark-card rounded-lg border border-border dark:border-dark-border p-6">
      {title && (
        <h3 className="text-lg font-semibold text-foreground dark:text-dark-foreground mb-4">
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        {renderChart()}
      </ResponsiveContainer>
    </div>
  );
};

export default RevenueChart;
