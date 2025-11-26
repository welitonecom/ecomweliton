import React, { useMemo } from 'react';
import { DailyActuals, PlanningInputs } from '@/lib/types';
import { formatCurrency, formatPercentage, formatNumber, formatDecimal } from '@/lib/formatting';
import { TrendingUpIcon, TrendingDownIcon, DollarSignIcon, TargetIcon, ChartIcon } from './icons';

interface MediaPerformanceDashboardProps {
    actuals: DailyActuals[];
    planningInputs: PlanningInputs;
}

interface ChannelPerformance {
    name: string;
    spent: number;
    revenue: number;
    roas: number;
    cac: number;
    conversions: number;
    color: string;
}

const MediaPerformanceDashboard: React.FC<MediaPerformanceDashboardProps> = ({ actuals, planningInputs }) => {
    // Calcular métricas
    const metrics = useMemo(() => {
        const totalRevenue = actuals.reduce((sum, day) => sum + (day.revenue || 0), 0);
        const totalOrders = actuals.reduce((sum, day) => sum + (day.orders || 0), 0);
        const totalAdSpend = totalRevenue * (planningInputs.marketingSpendPercentage / 100);

        // Simular divisão por canal (em produção, viria da integração real)
        const metaSpent = totalAdSpend * 0.60; // 60% Meta
        const googleSpent = totalAdSpend * 0.30; // 30% Google
        const tiktokSpent = totalAdSpend * 0.10; // 10% TikTok

        // Simular conversões por canal (baseado em benchmarks reais)
        const metaRevenue = totalRevenue * 0.55;
        const googleRevenue = totalRevenue * 0.35;
        const tiktokRevenue = totalRevenue * 0.10;

        const metaOrders = totalOrders * 0.55;
        const googleOrders = totalOrders * 0.35;
        const tiktokOrders = totalOrders * 0.10;

        const channels: ChannelPerformance[] = [
            {
                name: 'Meta Ads',
                spent: metaSpent,
                revenue: metaRevenue,
                roas: metaRevenue / metaSpent,
                cac: metaSpent / metaOrders,
                conversions: metaOrders,
                color: 'blue'
            },
            {
                name: 'Google Ads',
                spent: googleSpent,
                revenue: googleRevenue,
                roas: googleRevenue / googleSpent,
                cac: googleSpent / googleOrders,
                conversions: googleOrders,
                color: 'green'
            },
            {
                name: 'TikTok Ads',
                spent: tiktokSpent,
                revenue: tiktokRevenue,
                roas: tiktokRevenue / tiktokSpent,
                cac: tiktokSpent / tiktokOrders,
                conversions: tiktokOrders,
                color: 'purple'
            }
        ];

        const totalRoas = totalRevenue / totalAdSpend;
        const totalCac = totalAdSpend / totalOrders;
        const avgCpa = totalAdSpend / totalOrders; // Cost per Acquisition

        // Identificar melhor e pior canal
        const bestChannel = channels.reduce((best, channel) =>
            channel.roas > best.roas ? channel : best
        );

        const worstChannel = channels.reduce((worst, channel) =>
            channel.cac > worst.cac ? channel : worst
        );

        return {
            totalAdSpend,
            totalRevenue,
            totalRoas,
            totalCac,
            avgCpa,
            channels,
            bestChannel,
            worstChannel
        };
    }, [actuals, planningInputs]);

    const KpiCard: React.FC<{ title: string; value: string; subtitle?: string; trend?: number; icon: React.ReactNode }> = ({
        title,
        value,
        subtitle,
        trend,
        icon
    }) => (
        <div className="bg-card p-5 rounded-xl border border-border hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-3">
                <div className="p-3 bg-primary/10 rounded-xl text-primary">
                    {icon}
                </div>
                {trend !== undefined && (
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${trend >= 0 ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'
                        }`}>
                        {trend >= 0 ? <TrendingUpIcon className="w-3 h-3" /> : <TrendingDownIcon className="w-3 h-3" />}
                        {Math.abs(trend).toFixed(1)}%
                    </div>
                )}
            </div>
            <p className="text-sm text-muted-foreground mb-1">{title}</p>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        </div>
    );

    const getChannelColor = (color: string) => {
        const colors = {
            blue: 'bg-blue-500',
            green: 'bg-green-500',
            purple: 'bg-purple-500'
        };
        return colors[color as keyof typeof colors] || 'bg-gray-500';
    };

    const getChannelTextColor = (color: string) => {
        const colors = {
            blue: 'text-blue-600',
            green: 'text-green-600',
            purple: 'text-purple-600'
        };
        return colors[color as keyof typeof colors] || 'text-gray-600';
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-foreground tracking-tight">Performance de Mídia Paga</h1>
                    <p className="text-sm text-muted-foreground mt-1">ROI e eficiência dos seus investimentos em anúncios</p>
                </div>
            </div>

            {/* KPIs principais */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard
                    title="Investimento Total"
                    value={formatCurrency(metrics.totalAdSpend)}
                    subtitle={`${formatPercentage(planningInputs.marketingSpendPercentage)} da receita`}
                    icon={<DollarSignIcon className="w-6 h-6" />}
                />
                <KpiCard
                    title="ROAS Médio"
                    value={`${formatDecimal(metrics.totalRoas)}x`}
                    subtitle={`R$ ${formatDecimal(metrics.totalRoas)} retornados por R$ 1 gasto`}
                    trend={metrics.totalRoas >= 3 ? 15 : -10}
                    icon={<TargetIcon className="w-6 h-6" />}
                />
                <KpiCard
                    title="CAC Médio"
                    value={formatCurrency(metrics.totalCac)}
                    subtitle="Custo de Aquisição por Cliente"
                    icon={<ChartIcon className="w-6 h-6" />}
                />
                <KpiCard
                    title="Receita Gerada"
                    value={formatCurrency(metrics.totalRevenue)}
                    subtitle="Por mídia paga"
                    trend={12}
                    icon={<TrendingUpIcon className="w-6 h-6" />}
                />
            </div>

            {/* Comparação de Canais */}
            <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
                <div className="px-6 py-4 border-b border-border bg-card-alt/30">
                    <h3 className="text-lg font-bold text-foreground">Comparação por Canal</h3>
                    <p className="text-xs text-muted-foreground mt-1">Análise detalhada do desempenho de cada plataforma</p>
                </div>

                <div className="p-6">
                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-border">
                                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Canal</th>
                                    <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Investido</th>
                                    <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Receita</th>
                                    <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">ROAS</th>
                                    <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">CAC</th>
                                    <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Conversões</th>
                                </tr>
                            </thead>
                            <tbody>
                                {metrics.channels.map((channel) => (
                                    <tr key={channel.name} className="border-b border-border hover:bg-card-alt/20 transition-colors">
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-3 h-3 rounded-full ${getChannelColor(channel.color)}`} />
                                                <span className="font-semibold text-foreground">{channel.name}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4 text-right text-foreground font-medium">
                                            {formatCurrency(channel.spent)}
                                        </td>
                                        <td className="py-4 px-4 text-right text-foreground font-medium">
                                            {formatCurrency(channel.revenue)}
                                        </td>
                                        <td className="py-4 px-4 text-right">
                                            <span className={`font-bold ${channel.roas >= 3 ? 'text-green-600' : 'text-orange-600'}`}>
                                                {formatDecimal(channel.roas)}x
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-right">
                                            <span className={`font-bold ${channel.cac <= 60 ? 'text-green-600' : 'text-orange-600'}`}>
                                                {formatCurrency(channel.cac)}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-right text-foreground font-medium">
                                            {formatNumber(channel.conversions, 0)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Visual Distribution */}
                    <div className="mt-6">
                        <h4 className="text-sm font-semibold text-foreground mb-3">Distribuição de Investimento</h4>
                        <div className="flex gap-1 h-8 rounded-lg overflow-hidden">
                            {metrics.channels.map((channel) => {
                                const percentage = (channel.spent / metrics.totalAdSpend) * 100;
                                return (
                                    <div
                                        key={channel.name}
                                        className={`${getChannelColor(channel.color)} flex items-center justify-center text-white text-xs font-bold transition-all hover:opacity-80`}
                                        style={{ width: `${percentage}%` }}
                                        title={`${channel.name}: ${formatPercentage(percentage)}`}
                                    >
                                        {percentage > 15 && `${percentage.toFixed(0)}%`}
                                    </div>
                                );
                            })}
                        </div>
                        <div className="flex justify-between mt-2">
                            {metrics.channels.map((channel) => (
                                <div key={channel.name} className="flex items-center gap-2">
                                    <div className={`w-3 h-3 rounded-full ${getChannelColor(channel.color)}`} />
                                    <span className="text-xs text-muted-foreground">{channel.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Insights e Recomendações */}
            <div className="grid md:grid-cols-2 gap-4">
                {/* Melhor Canal */}
                <div className="bg-gradient-to-br from-green-500/5 to-green-500/10 border-l-4 border-green-500 rounded-r-xl p-5">
                    <div className="flex items-start gap-3">
                        <TrendingUpIcon className="w-6 h-6 text-green-600 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                            <h4 className="font-bold text-sm text-green-600 mb-2">🎯 Melhor Performance</h4>
                            <p className="text-sm text-foreground">
                                <strong>{metrics.bestChannel.name}</strong> está com ROAS de <strong>{formatDecimal(metrics.bestChannel.roas)}x</strong>, seu melhor canal.
                            </p>
                            <p className="text-xs text-muted-foreground mt-2">
                                💡 <strong>Recomendação:</strong> Considere aumentar o orçamento deste canal em 20-30% para maximizar retorno.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Canal para melhorar */}
                <div className="bg-gradient-to-br from-orange-500/5 to-orange-500/10 border-l-4 border-orange-500 rounded-r-xl p-5">
                    <div className="flex items-start gap-3">
                        <TrendingDownIcon className="w-6 h-6 text-orange-600 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                            <h4 className="font-bold text-sm text-orange-600 mb-2">⚠️ Atenção Necessária</h4>
                            <p className="text-sm text-foreground">
                                <strong>{metrics.worstChannel.name}</strong> tem CAC de <strong>{formatCurrency(metrics.worstChannel.cac)}</strong>, o mais alto.
                            </p>
                            <p className="text-xs text-muted-foreground mt-2">
                                💡 <strong>Recomendação:</strong> Teste novos criativos, públicos ou considere reduzir budget temporariamente.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Benchmark */}
            <div className="bg-card rounded-xl border border-border p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">📊 Benchmark do Mercado</h3>
                <div className="grid md:grid-cols-3 gap-4">
                    <div className="p-4 bg-card-alt/30 rounded-lg">
                        <p className="text-xs text-muted-foreground mb-1">ROAS Ideal</p>
                        <p className="text-2xl font-bold text-foreground">3.0x+</p>
                        <p className="text-xs text-muted-foreground mt-1">
                            Seu: <span className={metrics.totalRoas >= 3 ? 'text-green-600 font-bold' : 'text-orange-600 font-bold'}>
                                {formatDecimal(metrics.totalRoas)}x
                            </span>
                        </p>
                    </div>
                    <div className="p-4 bg-card-alt/30 rounded-lg">
                        <p className="text-xs text-muted-foreground mb-1">CAC Recomendado</p>
                        <p className="text-2xl font-bold text-foreground">{'<'} R$ 60</p>
                        <p className="text-xs text-muted-foreground mt-1">
                            Seu: <span className={metrics.totalCac <= 60 ? 'text-green-600 font-bold' : 'text-orange-600 font-bold'}>
                                {formatCurrency(metrics.totalCac)}
                            </span>
                        </p>
                    </div>
                    <div className="p-4 bg-card-alt/30 rounded-lg">
                        <p className="text-xs text-muted-foreground mb-1">LTV / CAC Ideal</p>
                        <p className="text-2xl font-bold text-foreground">3:1</p>
                        <p className="text-xs text-muted-foreground mt-1">Para negócios sustentáveis</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MediaPerformanceDashboard;
