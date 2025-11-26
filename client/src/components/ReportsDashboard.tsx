import React from 'react';
import { ChannelPerformance } from '@/lib/types.ts';
import { formatCurrency, formatNumber, formatDecimal, formatPercentage } from '@/lib/formatting.ts';
import ChannelBadge from './ChannelBadge.tsx';
import Tooltip from './Tooltip.tsx';
import { InfoIcon } from './icons.tsx';

interface ReportsDashboardProps {
    reports: any; // Keep for potential future use
    dashboardData: any; // Keep for potential future use
    activeDateFilter: string;
    handleDateFilterChange: (preset: string, customRange?: { start: Date; end: Date }) => void;
    dateRange: { start: Date; end: Date };
    dailyChartData: any[]; // Keep for potential future use
    productPerformance: any[]; // Keep for potential future use
    previousPeriodData: any; // Keep for potential future use
    granularGoalData: any; // Keep for potential future use
    channelPerformance: ChannelPerformance[];
}

const ReportsDashboard: React.FC<ReportsDashboardProps> = ({ channelPerformance }) => {
    
    const tableHeaders = [
        { key: 'channel', label: 'Canal' },
        { key: 'netRevenue', label: 'Receita Líquida', tooltip: 'Receita de vendas aprovadas gerada pelo canal.' },
        { key: 'orders', label: 'Pedidos', tooltip: 'Número de pedidos aprovados atribuídos ao canal.' },
        { key: 'marketingSpend', label: 'Custo com Ads', tooltip: 'Investimento total em anúncios no canal.' },
        { key: 'roas', label: 'ROAS', tooltip: 'Retorno Sobre o Investimento em Anúncios. (Receita / Custo com Ads)' },
        { key: 'cpa', label: 'CPA', tooltip: 'Custo Por Aquisição (Pedido). (Custo com Ads / Pedidos)' },
        { key: 'netProfit', label: 'Lucro do Canal', tooltip: 'Lucro estimado do canal (Receita - COGS - Custo Ads - Taxas).' },
        { key: 'netMargin', label: 'Margem do Canal', tooltip: 'Margem de Lucro percentual do canal.' },
    ];

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-foreground tracking-tight">
                    Análise de Performance por Canal
                </h1>
                <p className="text-base text-muted-foreground mt-1">
                    Compare a eficiência e lucratividade de cada canal de aquisição no período selecionado.
                </p>
            </header>

            <div className="bg-card dark:bg-dark-card p-6 rounded-xl border border-border dark:border-dark-border shadow-sm hover-zoom">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px]">
                        <thead>
                            <tr className="border-b border-border dark:border-dark-border">
                                {tableHeaders.map(header => (
                                    <th key={header.key} className={`py-3 px-4 text-xs font-semibold uppercase text-muted-foreground dark:text-dark-muted-foreground tracking-wider ${header.key === 'channel' ? 'text-left' : 'text-right'}`}>
                                        <div className={`flex items-center gap-1 ${header.key === 'channel' ? 'justify-start' : 'justify-end'}`}>
                                            <span>{header.label}</span>
                                            {header.tooltip && (
                                                <Tooltip text={header.tooltip}>
                                                    <InfoIcon className="w-3.5 h-3.5" />
                                                </Tooltip>
                                            )}
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border dark:divide-dark-border">
                            {channelPerformance.map(item => (
                                <tr key={item.channel} className="hover:bg-card-alt/50 dark:hover:bg-dark-card-alt/50 transition-colors">
                                    <td className="p-4"><ChannelBadge channel={item.channel} /></td>
                                    <td className="p-4 text-right font-semibold text-foreground dark:text-dark-foreground tabular-nums">{formatCurrency(item.netRevenue)}</td>
                                    <td className="p-4 text-right text-muted-foreground dark:text-dark-muted-foreground tabular-nums">{formatNumber(item.orders)}</td>
                                    <td className="p-4 text-right text-muted-foreground dark:text-dark-muted-foreground tabular-nums">{formatCurrency(item.marketingSpend)}</td>
                                    <td className="p-4 text-right font-semibold text-foreground dark:text-dark-foreground tabular-nums">{formatDecimal(item.roas)}x</td>
                                    <td className="p-4 text-right text-muted-foreground dark:text-dark-muted-foreground tabular-nums">{formatCurrency(item.cpa)}</td>
                                    <td className={`p-4 text-right font-bold tabular-nums ${item.netProfit >= 0 ? 'text-accent-green dark:text-dark-accent-green' : 'text-accent-red dark:text-dark-accent-red'}`}>{formatCurrency(item.netProfit)}</td>
                                    <td className={`p-4 text-right font-semibold tabular-nums ${item.netMargin >= 15 ? 'text-accent-green dark:text-dark-accent-green' : item.netMargin > 5 ? 'text-accent-orange dark:text-dark-accent-orange' : 'text-accent-red dark:text-dark-accent-red'}`}>{formatPercentage(item.netMargin)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ReportsDashboard;