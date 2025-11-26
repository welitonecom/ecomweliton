import React, { useState, useMemo, useEffect } from 'react';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/formatting';
import { PlusCircleIcon, Trash2Icon, DownloadIcon, ChartIcon, TrendingUpIcon, TrendingDownIcon } from './icons';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

interface HistoricalDataEntry {
    id: string;
    month: number;
    year: number;
    revenue: number;
    investment: number;
    sessions: number;
    orders: number;
    // Calculados automaticamente
    marketingPercentage: number;
    cps: number;
    averageTicket: number;
    conversionRate: number;
    roas: number;
}

interface HistoricalAnalysisProps {
    showToast: (message: string, type: 'success' | 'error') => void;
}

const CurrencyInput: React.FC<{
    value: number;
    onChange: (value: number) => void;
    className?: string;
    placeholder?: string;
}> = ({ value, onChange, className, placeholder }) => {
    const formatValue = (val: number) => {
        if (!val) return '';
        return val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const [displayValue, setDisplayValue] = useState(formatValue(value));

    useEffect(() => {
        setDisplayValue(formatValue(value));
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let inputValue = e.target.value;
        const digits = inputValue.replace(/\D/g, '');

        if (digits === '') {
            setDisplayValue('');
            onChange(0);
            return;
        }

        const numberValue = parseInt(digits) / 100;
        setDisplayValue(numberValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
        onChange(numberValue);
    };

    return (
        <input
            type="text"
            value={displayValue}
            onChange={handleChange}
            className={className}
            placeholder={placeholder}
            inputMode="numeric"
        />
    );
};

const HistoricalAnalysis: React.FC<HistoricalAnalysisProps> = ({ showToast }) => {
    const [historicalData, setHistoricalData] = useState<HistoricalDataEntry[]>([]);
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [selectedPeriod, setSelectedPeriod] = useState<3 | 6 | 12 | 'all'>('all');

    const [newEntry, setNewEntry] = useState({
        month: new Date().getMonth(),
        year: new Date().getFullYear(),
        revenue: 0,
        investment: 0,
        sessions: 0,
        orders: 0
    });

    const monthNames = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];

    const shortMonthNames = [
        'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
        'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
    ];

    // Calcular métricas automaticamente
    const calculateMetrics = (data: typeof newEntry): Omit<HistoricalDataEntry, 'id'> => {
        const marketingPercentage = data.revenue > 0 ? (data.investment / data.revenue) * 100 : 0;
        const cps = data.sessions > 0 ? data.investment / data.sessions : 0;
        const averageTicket = data.orders > 0 ? data.revenue / data.orders : 0;
        const conversionRate = data.sessions > 0 ? (data.orders / data.sessions) * 100 : 0;
        const roas = data.investment > 0 ? data.revenue / data.investment : 0;

        return {
            ...data,
            marketingPercentage,
            cps,
            averageTicket,
            conversionRate,
            roas
        };
    };

    // Popular automaticamente com dados históricos dos últimos 12 meses
    useEffect(() => {
        if (historicalData.length === 0) {
            const mockData: HistoricalDataEntry[] = [];
            const now = new Date();
            const currentMonth = now.getMonth();
            const currentYear = now.getFullYear();

            // Gerar dados dos últimos 12 meses
            for (let i = 11; i >= 0; i--) {
                const monthDate = new Date(currentYear, currentMonth - i, 1);
                const month = monthDate.getMonth();
                const year = monthDate.getFullYear();

                // Sazonalidade realista para e-commerce de moda
                // Novembro/Dezembro: alta (Black Friday, Natal)
                // Janeiro: média-alta (verão)
                // Fevereiro/Março: baixa (pós-férias)
                // Maio: média (Dia das Mães)
                let seasonalityMultiplier = 1.0;
                if (month === 10) seasonalityMultiplier = 1.35; // Novembro (Black Friday)
                else if (month === 11) seasonalityMultiplier = 1.25; // Dezembro (Natal)
                else if (month === 0) seasonalityMultiplier = 1.10; // Janeiro (verão)
                else if (month === 4) seasonalityMultiplier = 1.15; // Maio (Dia das Mães)
                else if (month === 1 || month === 2) seasonalityMultiplier = 0.85; // Fev/Mar (baixa)
                else seasonalityMultiplier = 0.95 + Math.random() * 0.10;

                // Tendência de crescimento gradual (2% ao mês)
                const growthFactor = Math.pow(1.02, i);

                // Faturamento base: R$ 50.000 com variações
                const baseRevenue = 50000;
                const revenue = baseRevenue * seasonalityMultiplier * growthFactor * (0.92 + Math.random() * 0.16);

                // Pedidos baseados no ticket médio de R$ 280
                const orders = Math.round(revenue / (280 * (0.90 + Math.random() * 0.20)));

                // Investimento: 15% da receita
                const investment = revenue * (0.14 + Math.random() * 0.02);

                // Sessões baseadas em conversão de 1.8%
                const sessions = Math.round(orders / (0.018 * (0.9 + Math.random() * 0.2)));

                const metrics = calculateMetrics({
                    month,
                    year,
                    revenue,
                    investment,
                    sessions,
                    orders
                });

                mockData.push({
                    id: `${year}-${month}-${Date.now()}-${i}`,
                    ...metrics
                });
            }

            // Ordenar do mais recente para o mais antigo
            mockData.sort((a, b) => {
                if (a.year !== b.year) return b.year - a.year;
                return b.month - a.month;
            });

            setHistoricalData(mockData);
        }
    }, []);


    // Adicionar novo registro
    const handleAddEntry = () => {
        if (newEntry.revenue === 0 || newEntry.investment === 0 || newEntry.sessions === 0 || newEntry.orders === 0) {
            showToast('Preencha todos os campos com valores válidos', 'error');
            return;
        }

        if (newEntry.orders > newEntry.sessions) {
            showToast('Número de pedidos não pode ser maior que sessões', 'error');
            return;
        }

        const calculatedEntry: HistoricalDataEntry = {
            id: Date.now().toString(),
            ...calculateMetrics(newEntry)
        };

        setHistoricalData(prev => [...prev, calculatedEntry].sort((a, b) => {
            if (a.year !== b.year) return b.year - a.year;
            return b.month - a.month;
        }));

        setNewEntry({
            month: new Date().getMonth(),
            year: new Date().getFullYear(),
            revenue: 0,
            investment: 0,
            sessions: 0,
            orders: 0
        });
        setIsAddingNew(false);
        showToast('Dados históricos adicionados com sucesso!', 'success');
    };

    // Deletar registro
    const handleDelete = (id: string) => {
        if (window.confirm('Tem certeza que deseja excluir este registro?')) {
            setHistoricalData(prev => prev.filter(entry => entry.id !== id));
            showToast('Registro excluído com sucesso!', 'success');
        }
    };

    // Dados filtrados por período
    const filteredData = useMemo(() => {
        if (selectedPeriod === 'all') return historicalData;
        return historicalData.slice(0, selectedPeriod);
    }, [historicalData, selectedPeriod]);

    // Dados preparados para o gráfico (ordem cronológica)
    const chartData = useMemo(() => {
        return [...filteredData]
            .sort((a, b) => {
                if (a.year !== b.year) return a.year - b.year;
                return a.month - b.month;
            })
            .map(entry => ({
                name: `${shortMonthNames[entry.month]}/${entry.year.toString().slice(2)}`,
                Faturamento: entry.revenue,
                Investimento: entry.investment,
                ROAS: entry.roas,
                Conversão: entry.conversionRate
            }));
    }, [filteredData]);

    // Calcular KPIs do período
    const periodKPIs = useMemo(() => {
        if (filteredData.length === 0) {
            return {
                totalRevenue: 0,
                avgRevenue: 0,
                avgROAS: 0,
                growth: 0,
                bestMonth: null as HistoricalDataEntry | null
            };
        }

        const totalRevenue = filteredData.reduce((sum, entry) => sum + entry.revenue, 0);
        const avgRevenue = totalRevenue / filteredData.length;
        const avgROAS = filteredData.reduce((sum, entry) => sum + entry.roas, 0) / filteredData.length;

        // Calcular crescimento (primeiro vs último do período filtrado)
        const sortedByDate = [...filteredData].sort((a, b) => {
            if (a.year !== b.year) return a.year - b.year;
            return a.month - b.month;
        });
        const firstMonth = sortedByDate[0];
        const lastMonth = sortedByDate[sortedByDate.length - 1];
        const growth = firstMonth && lastMonth && firstMonth.revenue > 0
            ? ((lastMonth.revenue - firstMonth.revenue) / firstMonth.revenue) * 100
            : 0;

        // Encontrar melhor mês (maior faturamento)
        const bestMonth = filteredData.reduce((best, entry) =>
            entry.revenue > best.revenue ? entry : best
            , filteredData[0]);

        return {
            totalRevenue,
            avgRevenue,
            avgROAS,
            growth,
            bestMonth
        };
    }, [filteredData]);

    // INSIGHTS ESTRATÉGICOS
    const strategicInsights = useMemo(() => {
        if (filteredData.length < 2) return null;

        const insights: Array<{ type: 'success' | 'warning' | 'info' | 'trend'; icon: string; title: string; message: string }> = [];

        // 1. TENDÊNCIA MÊS A MÊS (MoM)
        const momGrowths = filteredData.slice(0, -1).map((entry, index) => {
            const prevEntry = filteredData[index + 1];
            if (!prevEntry) return 0;
            return ((entry.revenue - prevEntry.revenue) / prevEntry.revenue) * 100;
        });
        const avgMomGrowth = momGrowths.reduce((a, b) => a + b, 0) / momGrowths.length;

        if (avgMomGrowth > 5) {
            insights.push({
                type: 'success',
                icon: '📈',
                title: 'Tendência de Crescimento',
                message: `Crescimento médio de ${avgMomGrowth.toFixed(1)}% ao mês. Seu negócio está em expansão consistente!`
            });
        } else if (avgMomGrowth < -5) {
            insights.push({
                type: 'warning',
                icon: '📉',
                title: 'Tendência de Queda',
                message: `Queda média de ${Math.abs(avgMomGrowth).toFixed(1)}% ao mês. Revise estratégias de marketing e produto.`
            });
        } else {
            insights.push({
                type: 'info',
                icon: '➡️',
                title: 'Faturamento Estável',
                message: `Variação média de ${avgMomGrowth.toFixed(1)}% ao mês. Faturamento consistente, busque oportunidades de crescimento.`
            });
        }

        // 2. SAZONALIDADE (se tiver dados de 6+ meses)
        if (filteredData.length >= 6) {
            const monthlyAvg: Record<number, { total: number; count: number }> = {};
            filteredData.forEach(entry => {
                if (!monthlyAvg[entry.month]) monthlyAvg[entry.month] = { total: 0, count: 0 };
                monthlyAvg[entry.month].total += entry.revenue;
                monthlyAvg[entry.month].count += 1;
            });

            const monthlyAverages = Object.entries(monthlyAvg).map(([month, data]) => ({
                month: parseInt(month),
                avg: data.total / data.count
            }));

            const bestSeasonMonth = monthlyAverages.reduce((best, curr) => curr.avg > best.avg ? curr : best);
            const worstSeasonMonth = monthlyAverages.reduce((worst, curr) => curr.avg < worst.avg ? curr : worst);

            if (monthlyAverages.length >= 3) {
                const seasonalityDiff = ((bestSeasonMonth.avg - worstSeasonMonth.avg) / worstSeasonMonth.avg) * 100;
                if (seasonalityDiff > 20) {
                    insights.push({
                        type: 'trend',
                        icon: '📅',
                        title: 'Sazonalidade Identificada',
                        message: `${monthNames[bestSeasonMonth.month]} vende ${seasonalityDiff.toFixed(0)}% mais que ${monthNames[worstSeasonMonth.month]}. Prepare estoque e marketing para alta temporada!`
                    });
                }
            }
        }

        // 3. EFICIÊNCIA DE MARKETING
        const avgMarketingPercent = filteredData.reduce((sum, e) => sum + e.marketingPercentage, 0) / filteredData.length;
        const avgROAS = filteredData.reduce((sum, e) => sum + e.roas, 0) / filteredData.length;

        if (avgROAS >= 4) {
            insights.push({
                type: 'success',
                icon: '💰',
                title: 'Marketing Eficiente',
                message: `ROAS médio de ${avgROAS.toFixed(1)}x. Cada R$ 1 investido retorna R$ ${avgROAS.toFixed(2)}. Excelente performance!`
            });
        } else if (avgROAS < 2) {
            insights.push({
                type: 'warning',
                icon: '⚠️',
                title: 'Marketing Ineficiente',
                message: `ROAS médio de ${avgROAS.toFixed(1)}x (abaixo de 2x). Revise campanhas, públicos e criativos urgentemente.`
            });
        }

        // 4. PROJEÇÃO PRÓXIMO MÊS
        if (filteredData.length >= 3) {
            const last3Months = filteredData.slice(0, 3);
            const avgLast3 = last3Months.reduce((sum, e) => sum + e.revenue, 0) / 3;
            const projectedNext = avgLast3 * (1 + (avgMomGrowth / 100));

            insights.push({
                type: 'info',
                icon: '🔮',
                title: 'Projeção Próximo Mês',
                message: `Baseado nos últimos 3 meses, projeção de ${formatCurrency(projectedNext)} para o próximo mês.`
            });
        }

        // 5. ALERTA DE CONVERSÃO
        const avgConversion = filteredData.reduce((sum, e) => sum + e.conversionRate, 0) / filteredData.length;
        if (avgConversion < 1.0) {
            insights.push({
                type: 'warning',
                icon: '🎯',
                title: 'Taxa de Conversão Baixa',
                message: `Conversão média de ${avgConversion.toFixed(2)}% (ideal: >1.5%). Otimize site, checkout e ofertas.`
            });
        }

        return insights.slice(0, 4); // Máximo 4 insights
    }, [filteredData, monthNames]);


    // Exportar para CSV
    const handleExportCSV = () => {
        if (historicalData.length === 0) {
            showToast('Não há dados para exportar', 'error');
            return;
        }

        const headers = [
            'Mês/Ano',
            'Faturamento',
            'Investimento',
            'Sessões',
            'Pedidos',
            '% Marketing',
            'CPS',
            'Valor Médio do Pedido',
            'Taxa Conversão',
            'ROAS'
        ];

        const rows = historicalData.map(entry => [
            `${monthNames[entry.month]}/${entry.year}`,
            entry.revenue.toFixed(2),
            entry.investment.toFixed(2),
            entry.sessions,
            entry.orders,
            entry.marketingPercentage.toFixed(2),
            entry.cps.toFixed(2),
            entry.averageTicket.toFixed(2),
            entry.conversionRate.toFixed(2),
            entry.roas.toFixed(2)
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `analise-historica-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();

        showToast('Dados exportados com sucesso!', 'success');
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Análise Histórica</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Acompanhe a evolução do seu negócio e identifique tendências.
                    </p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={handleExportCSV}
                        disabled={historicalData.length === 0}
                        className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-card-alt transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                    >
                        <DownloadIcon className="w-4 h-4" />
                        Exportar CSV
                    </button>
                    <button
                        onClick={() => setIsAddingNew(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium shadow-sm"
                    >
                        <PlusCircleIcon className="w-5 h-5" />
                        Adicionar Mês
                    </button>
                </div>
            </header>

            {/* Filtros de Período */}
            {historicalData.length > 0 && (
                <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm font-medium text-muted-foreground">Período:</span>
                    <div className="flex gap-2">
                        {([3, 6, 12, 'all'] as const).map((period) => (
                            <button
                                key={period}
                                onClick={() => setSelectedPeriod(period)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${selectedPeriod === period
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : 'bg-card border border-border text-muted-foreground hover:bg-card-alt hover:text-foreground'
                                    }`}
                            >
                                {period === 'all' ? 'Todos' : `Últimos ${period} meses`}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Insights Estratégicos */}
            {strategicInsights && strategicInsights.length > 0 && (
                <div className="bg-gradient-to-br from-card to-card-alt rounded-xl border border-border p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-2xl">💡</span>
                        <h3 className="text-lg font-bold text-foreground">Insights Estratégicos</h3>
                        <span className="text-xs text-muted-foreground ml-auto">Baseado no histórico</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {strategicInsights.map((insight, index) => {
                            const bgColor = insight.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' :
                                insight.type === 'warning' ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800' :
                                    insight.type === 'trend' ? 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800' :
                                        'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';

                            const textColor = insight.type === 'success' ? 'text-green-700 dark:text-green-300' :
                                insight.type === 'warning' ? 'text-yellow-700 dark:text-yellow-300' :
                                    insight.type === 'trend' ? 'text-purple-700 dark:text-purple-300' :
                                        'text-blue-700 dark:text-blue-300';

                            return (
                                <div key={index} className={`${bgColor} border rounded-lg p-4`}>
                                    <div className="flex items-start gap-3">
                                        <span className="text-2xl flex-shrink-0">{insight.icon}</span>
                                        <div className="flex-1">
                                            <h4 className={`font-bold text-sm mb-1 ${textColor}`}>{insight.title}</h4>
                                            <p className="text-xs text-foreground/80">{insight.message}</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Cards de KPIs */}
            {historicalData.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Faturamento Médio */}
                    <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-xl p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Faturamento Médio</span>
                            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                                <span className="text-primary text-lg">💰</span>
                            </div>
                        </div>
                        <div className="text-2xl font-bold text-foreground mb-1">
                            {formatCurrency(periodKPIs.avgRevenue)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {selectedPeriod === 'all' ? 'Todos os meses' : `Últimos ${selectedPeriod} meses`}
                        </div>
                    </div>

                    {/* ROAS Médio */}
                    <div className="bg-gradient-to-br from-accent-blue/10 to-accent-blue/5 border border-accent-blue/20 rounded-xl p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">ROAS Médio</span>
                            <div className="w-8 h-8 rounded-lg bg-accent-blue/20 flex items-center justify-center">
                                <span className="text-accent-blue text-lg">📊</span>
                            </div>
                        </div>
                        <div className={`text-2xl font-bold mb-1 ${periodKPIs.avgROAS >= 3 ? 'text-accent-green' : periodKPIs.avgROAS >= 2 ? 'text-accent-orange' : 'text-accent-red'}`}>
                            {formatNumber(periodKPIs.avgROAS)}x
                        </div>
                        <div className="text-xs text-muted-foreground">
                            Retorno sobre investimento
                        </div>
                    </div>

                    {/* Crescimento */}
                    <div className={`bg-gradient-to-br ${periodKPIs.growth >= 0 ? 'from-accent-green/10 to-accent-green/5 border-accent-green/20' : 'from-accent-red/10 to-accent-red/5 border-accent-red/20'} border rounded-xl p-4 shadow-sm`}>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Crescimento</span>
                            <div className={`w-8 h-8 rounded-lg ${periodKPIs.growth >= 0 ? 'bg-accent-green/20' : 'bg-accent-red/20'} flex items-center justify-center`}>
                                {periodKPIs.growth >= 0 ? (
                                    <TrendingUpIcon className="w-5 h-5 text-accent-green" />
                                ) : (
                                    <TrendingDownIcon className="w-5 h-5 text-accent-red" />
                                )}
                            </div>
                        </div>
                        <div className={`text-2xl font-bold mb-1 ${periodKPIs.growth >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                            {periodKPIs.growth >= 0 ? '+' : ''}{periodKPIs.growth.toFixed(1)}%
                        </div>
                        <div className="text-xs text-muted-foreground">
                            Primeiro vs último mês
                        </div>
                    </div>

                    {/* Melhor Mês */}
                    <div className="bg-gradient-to-br from-accent-orange/10 to-accent-orange/5 border border-accent-orange/20 rounded-xl p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Melhor Mês</span>
                            <div className="w-8 h-8 rounded-lg bg-accent-orange/20 flex items-center justify-center">
                                <span className="text-accent-orange text-lg">🏆</span>
                            </div>
                        </div>
                        {periodKPIs.bestMonth ? (
                            <>
                                <div className="text-2xl font-bold text-foreground mb-1">
                                    {formatCurrency(periodKPIs.bestMonth.revenue)}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    {monthNames[periodKPIs.bestMonth.month]} {periodKPIs.bestMonth.year}
                                </div>
                            </>
                        ) : (
                            <div className="text-sm text-muted-foreground">Sem dados</div>
                        )}
                    </div>
                </div>
            )}

            {/* Gráficos */}
            {historicalData.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-card p-4 rounded-xl border border-border shadow-sm">
                        <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
                            <ChartIcon className="w-4 h-4 text-primary" />
                            Faturamento vs Investimento
                        </h3>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="colorInvest" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="hsl(var(--accent-red))" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="hsl(var(--accent-red))" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(value) => `R$${value / 1000}k`} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                                        formatter={(value: number) => formatCurrency(value)}
                                    />
                                    <Legend />
                                    <Area type="monotone" dataKey="Faturamento" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={2} />
                                    <Area type="monotone" dataKey="Investimento" stroke="hsl(var(--accent-red))" fillOpacity={1} fill="url(#colorInvest)" strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-card p-4 rounded-xl border border-border shadow-sm">
                        <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
                            <ChartIcon className="w-4 h-4 text-accent-blue" />
                            ROAS e Taxa de Conversão
                        </h3>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                                    <YAxis yAxisId="left" orientation="left" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                                    <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(value) => `${value}%`} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                                    />
                                    <Legend />
                                    <Bar yAxisId="left" dataKey="ROAS" fill="hsl(var(--accent-blue))" radius={[4, 4, 0, 0]} />
                                    <Bar yAxisId="right" dataKey="Conversão" fill="hsl(var(--accent-green))" radius={[4, 4, 0, 0]} name="Taxa de Conversão (%)" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}

            {/* Formulário de Novo Registro */}
            {isAddingNew && (
                <div className="bg-card rounded-xl border border-border p-6 shadow-md animate-fade-in">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-foreground">Adicionar Dados Históricos</h3>
                        <button onClick={() => setIsAddingNew(false)} className="text-muted-foreground hover:text-foreground">Cancelar</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-2">Mês</label>
                            <select
                                value={newEntry.month}
                                onChange={(e) => setNewEntry(prev => ({ ...prev, month: parseInt(e.target.value) }))}
                                className="w-full px-3 py-2.5 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                            >
                                {monthNames.map((name, index) => (
                                    <option key={index} value={index}>{name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-2">Ano</label>
                            <input
                                type="number"
                                value={newEntry.year}
                                onChange={(e) => setNewEntry(prev => ({ ...prev, year: parseInt(e.target.value) }))}
                                className="w-full px-3 py-2.5 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-2">Faturamento (R$)</label>
                            <CurrencyInput
                                value={newEntry.revenue}
                                onChange={(val) => setNewEntry(prev => ({ ...prev, revenue: val }))}
                                className="w-full px-3 py-2.5 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                                placeholder="0,00"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-2">Investimento (R$)</label>
                            <CurrencyInput
                                value={newEntry.investment}
                                onChange={(val) => setNewEntry(prev => ({ ...prev, investment: val }))}
                                className="w-full px-3 py-2.5 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                                placeholder="0,00"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-2">Sessões</label>
                            <input
                                type="number"
                                value={newEntry.sessions || ''}
                                onChange={(e) => setNewEntry(prev => ({ ...prev, sessions: parseInt(e.target.value) || 0 }))}
                                className="w-full px-3 py-2.5 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                                placeholder="0"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-2">Pedidos</label>
                            <input
                                type="number"
                                value={newEntry.orders || ''}
                                onChange={(e) => setNewEntry(prev => ({ ...prev, orders: parseInt(e.target.value) || 0 }))}
                                className="w-full px-3 py-2.5 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                                placeholder="0"
                            />
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end">
                        <button
                            onClick={handleAddEntry}
                            className="bg-primary text-primary-foreground px-6 py-2.5 rounded-lg font-semibold hover:bg-primary/90 transition-colors shadow-sm"
                        >
                            Salvar Registro
                        </button>
                    </div>
                </div>
            )}

            {/* Tabela de Dados */}
            <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-card-alt border-b border-border">
                                <th className="py-3 px-4 text-left font-semibold text-muted-foreground">Período</th>
                                <th className="py-3 px-4 text-right font-semibold text-muted-foreground">Faturamento</th>
                                <th className="py-3 px-4 text-right font-semibold text-muted-foreground">Investimento</th>
                                <th className="py-3 px-4 text-right font-semibold text-muted-foreground">ROAS</th>
                                <th className="py-3 px-4 text-right font-semibold text-muted-foreground">Conv. (%)</th>
                                <th className="py-3 px-4 text-right font-semibold text-muted-foreground">Valor Médio</th>
                                <th className="py-3 px-4 text-right font-semibold text-muted-foreground">CPS</th>
                                <th className="py-3 px-4 text-center font-semibold text-muted-foreground">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filteredData.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-8 text-center text-muted-foreground">
                                        Nenhum dado histórico registrado. Comece adicionando o mês anterior.
                                    </td>
                                </tr>
                            ) : (
                                filteredData.map((entry, index) => {
                                    // Calcular variação em relação ao mês anterior (se existir)
                                    const previousEntry = filteredData[index + 1];
                                    const revenueGrowth = previousEntry ? ((entry.revenue - previousEntry.revenue) / previousEntry.revenue) * 100 : 0;

                                    return (
                                        <tr key={entry.id} className="hover:bg-card-alt/50 transition-colors group">
                                            <td className="py-3 px-4 font-medium text-foreground">
                                                {monthNames[entry.month]} {entry.year}
                                            </td>
                                            <td className="py-3 px-4 text-right font-semibold text-foreground">
                                                <div className="flex flex-col items-end">
                                                    <span>{formatCurrency(entry.revenue)}</span>
                                                    {previousEntry && (
                                                        <span className={`text-[10px] flex items-center font-bold ${revenueGrowth >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                                            {revenueGrowth >= 0 ? <TrendingUpIcon className="w-3 h-3 mr-0.5" /> : <TrendingDownIcon className="w-3 h-3 mr-0.5" />}
                                                            {Math.abs(revenueGrowth).toFixed(1)}%
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-right text-muted-foreground">{formatCurrency(entry.investment)}</td>
                                            <td className={`py-3 px-4 text-right font-bold ${entry.roas >= 5 ? 'text-green-600 dark:text-green-400' : entry.roas >= 2 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'}`}>
                                                {formatNumber(entry.roas)}x
                                            </td>
                                            <td className="py-3 px-4 text-right text-muted-foreground">{formatPercentage(entry.conversionRate)}</td>
                                            <td className="py-3 px-4 text-right text-muted-foreground">{formatCurrency(entry.averageTicket)}</td>
                                            <td className="py-3 px-4 text-right text-muted-foreground">{formatCurrency(entry.cps)}</td>
                                            <td className="py-3 px-4 text-center">
                                                <button
                                                    onClick={() => handleDelete(entry.id)}
                                                    className="p-1.5 text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                    title="Excluir registro"
                                                >
                                                    <Trash2Icon className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default HistoricalAnalysis;
