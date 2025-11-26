import React, { useState, useMemo } from 'react';
import { PlanningResults, PlanningInputs, DailyActuals } from '@/lib/types';
import { TargetIcon, CheckCircleIcon, AlertTriangleIcon, Trash2Icon, ChevronLeftIcon, ChevronRightIcon } from './icons';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/formatting';

interface GoalControlDashboardProps {
    monthlyPlans: Record<number, PlanningInputs>;
    monthlyPlanResults: Record<number, PlanningResults>;
    actuals: DailyActuals[];
    onDeletePlan: (monthIndex: number) => void;
    showToast: (message: string, type: 'success' | 'error') => void;
}

const GoalControlDashboard: React.FC<GoalControlDashboardProps> = ({
    monthlyPlans,
    monthlyPlanResults,
    actuals,
    onDeletePlan,
    showToast
}) => {
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [showAnnualTable, setShowAnnualTable] = useState(false);

    const monthNames = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];

    const monthNamesShort = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

    // Verificar se existe plano para o mês selecionado
    const hasPlan = monthlyPlans[selectedMonth] !== undefined;
    const planInputs = monthlyPlans[selectedMonth];
    const planResults = monthlyPlanResults[selectedMonth];

    // Calcular resultados reais do mês
    const monthlyActuals = useMemo(() => {
        const currentDate = new Date();
        const targetMonth = selectedMonth;
        const targetYear = currentDate.getFullYear();

        // Filtrar dados do mês selecionado
        const monthData = actuals.filter((day: any) => {
            const dayDate = new Date(day.date);
            return dayDate.getMonth() === targetMonth && dayDate.getFullYear() === targetYear;
        });

        const totalRevenue = monthData.reduce((sum, day) => sum + (day.revenue || 0), 0);
        const totalOrders = monthData.reduce((sum, day) => sum + (day.orders || 0), 0);
        const totalSessions = monthData.reduce((sum, day) => sum + (day.sessions || 0), 0);
        const totalAdSpend = monthData.reduce((sum, day) => sum + (day.marketingSpend || 0), 0);
        const daysWithData = monthData.length;
        const daysInMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
        const currentDay = currentDate.getMonth() === targetMonth ? currentDate.getDate() : daysInMonth;

        return {
            revenue: totalRevenue,
            orders: totalOrders,
            sessions: totalSessions,
            adSpend: totalAdSpend,
            daysWithData,
            daysInMonth,
            currentDay,
            avgDailyRevenue: daysWithData > 0 ? totalRevenue / daysWithData : 0,
            cps: totalSessions > 0 ? totalAdSpend / totalSessions : 0
        };
    }, [actuals, selectedMonth]);

    // Calcular dados anuais
    const annualData = useMemo(() => {
        const currentYear = new Date().getFullYear();

        return monthNamesShort.map((monthName, monthIndex) => {
            const plan = monthlyPlanResults[monthIndex];

            // Calcular reais do mês
            const monthData = actuals.filter((day: any) => {
                const dayDate = new Date(day.date);
                return dayDate.getMonth() === monthIndex && dayDate.getFullYear() === currentYear;
            });

            const actualRevenue = monthData.reduce((sum, day) => sum + (day.revenue || 0), 0);
            const actualOrders = monthData.reduce((sum, day) => sum + (day.orders || 0), 0);
            const actualSessions = monthData.reduce((sum, day) => sum + (day.sessions || 0), 0);
            const actualAdSpend = monthData.reduce((sum, day) => sum + (day.marketingSpend || 0), 0);

            return {
                month: monthName,
                monthIndex,
                hasPlan: !!plan,
                planned: {
                    revenue: plan?.revenue || 0,
                    orders: plan?.orders || 0,
                    sessions: plan?.sessions || 0,
                    adSpend: plan?.adSpend || 0,
                    cps: plan?.cps || 0
                },
                actual: {
                    revenue: actualRevenue,
                    orders: actualOrders,
                    sessions: actualSessions,
                    adSpend: actualAdSpend,
                    cps: actualSessions > 0 ? actualAdSpend / actualSessions : 0
                }
            };
        });
    }, [monthlyPlanResults, actuals, monthNamesShort]);

    // Totais anuais
    const annualTotals = useMemo(() => {
        const planned = annualData.reduce((acc, month) => ({
            revenue: acc.revenue + month.planned.revenue,
            orders: acc.orders + month.planned.orders,
            sessions: acc.sessions + month.planned.sessions,
            adSpend: acc.adSpend + month.planned.adSpend
        }), { revenue: 0, orders: 0, sessions: 0, adSpend: 0 });

        const actual = annualData.reduce((acc, month) => ({
            revenue: acc.revenue + month.actual.revenue,
            orders: acc.orders + month.actual.orders,
            sessions: acc.sessions + month.actual.sessions,
            adSpend: acc.adSpend + month.actual.adSpend
        }), { revenue: 0, orders: 0, sessions: 0, adSpend: 0 });

        return {
            planned: {
                ...planned,
                cps: planned.sessions > 0 ? planned.adSpend / planned.sessions : 0
            },
            actual: {
                ...actual,
                cps: actual.sessions > 0 ? actual.adSpend / actual.sessions : 0
            }
        };
    }, [annualData]);

    // Calcular progresso e probabilidade
    const progress = useMemo(() => {
        if (!hasPlan || !planResults) {
            return {
                revenueProgress: 0,
                ordersProgress: 0,
                sessionsProgress: 0,
                adSpendProgress: 0,
                daysProgress: 0,
                projectedRevenue: 0,
                projectedOrders: 0,
                projectedSessions: 0,
                projectedAdSpend: 0,
                probability: 0,
                status: 'no_plan' as const
            };
        }

        const daysProgress = (monthlyActuals.currentDay / monthlyActuals.daysInMonth) * 100;
        const revenueProgress = (monthlyActuals.revenue / planResults.revenue) * 100;
        const ordersProgress = (monthlyActuals.orders / planResults.orders) * 100;
        const sessionsProgress = (monthlyActuals.sessions / planResults.sessions) * 100;
        const adSpendProgress = (monthlyActuals.adSpend / planResults.adSpend) * 100;

        // Projeções baseadas na média diária
        const projectedRevenue = monthlyActuals.avgDailyRevenue * monthlyActuals.daysInMonth;
        const projectedOrders = monthlyActuals.daysWithData > 0 ? (monthlyActuals.orders / monthlyActuals.daysWithData) * monthlyActuals.daysInMonth : 0;
        const projectedSessions = monthlyActuals.daysWithData > 0 ? (monthlyActuals.sessions / monthlyActuals.daysWithData) * monthlyActuals.daysInMonth : 0;
        const projectedAdSpend = monthlyActuals.daysWithData > 0 ? (monthlyActuals.adSpend / monthlyActuals.daysWithData) * monthlyActuals.daysInMonth : 0;

        // Calcular probabilidade de atingir a meta
        const expectedRevenueAtThisPoint = (planResults.revenue / monthlyActuals.daysInMonth) * monthlyActuals.currentDay;
        const performanceRatio = expectedRevenueAtThisPoint > 0 ? (monthlyActuals.revenue / expectedRevenueAtThisPoint) : 0;

        let probability = performanceRatio * 100;
        probability = Math.min(100, Math.max(0, probability));

        // Determinar status
        let status: 'on_track' | 'at_risk' | 'behind' | 'ahead' = 'on_track';
        if (revenueProgress > daysProgress + 10) status = 'ahead';
        else if (revenueProgress < daysProgress - 10) status = 'behind';
        else if (revenueProgress < daysProgress - 5) status = 'at_risk';

        return {
            revenueProgress,
            ordersProgress,
            sessionsProgress,
            adSpendProgress,
            daysProgress,
            projectedRevenue,
            projectedOrders,
            projectedSessions,
            projectedAdSpend,
            probability,
            status
        };
    }, [hasPlan, planResults, monthlyActuals]);

    const handlePreviousMonth = () => {
        setSelectedMonth(prev => (prev === 0 ? 11 : prev - 1));
    };

    const handleNextMonth = () => {
        setSelectedMonth(prev => (prev === 11 ? 0 : prev + 1));
    };

    const handleDeletePlan = () => {
        if (window.confirm(`Tem certeza que deseja excluir o planejamento de ${monthNames[selectedMonth]}?`)) {
            onDeletePlan(selectedMonth);
            showToast(`Planejamento de ${monthNames[selectedMonth]} excluído com sucesso!`, 'success');
        }
    };

    const getStatusColor = () => {
        switch (progress.status) {
            case 'ahead': return 'text-accent-green';
            case 'on_track': return 'text-primary';
            case 'at_risk': return 'text-accent-orange';
            case 'behind': return 'text-accent-red';
            default: return 'text-muted-foreground';
        }
    };

    const getStatusText = () => {
        switch (progress.status) {
            case 'ahead': return 'Acima da Meta';
            case 'on_track': return 'No Caminho Certo';
            case 'at_risk': return 'Em Risco';
            case 'behind': return 'Abaixo da Meta';
            default: return 'Sem Dados';
        }
    };

    const getPercentageColor = (percentage: number) => {
        if (percentage >= 100) return 'bg-accent-green text-white';
        if (percentage >= 80) return 'bg-yellow-500 text-white';
        return 'bg-accent-red text-white';
    };

    return (
        <div className="space-y-6">
            {/* Header com navegação de mês e toggle de tabela anual */}
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Controle de Metas</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Acompanhe o progresso do seu planejamento mensal
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowAnnualTable(!showAnnualTable)}
                        className={`px-4 py-2 rounded-lg font-semibold transition-colors ${showAnnualTable
                            ? 'bg-primary text-primary-foreground'
                            : 'border border-border hover:bg-card-alt'
                            }`}
                    >
                        {showAnnualTable ? 'Ver Mês' : 'Ver Anual'}
                    </button>
                    {!showAnnualTable && (
                        <>
                            <button
                                onClick={handlePreviousMonth}
                                className="p-2 rounded-lg border border-border hover:bg-card-alt transition-colors"
                            >
                                <ChevronLeftIcon className="w-5 h-5" />
                            </button>
                            <div className="text-center min-w-[140px]">
                                <div className="text-lg font-bold text-foreground">{monthNames[selectedMonth]}</div>
                                <div className="text-xs text-muted-foreground">{new Date().getFullYear()}</div>
                            </div>
                            <button
                                onClick={handleNextMonth}
                                className="p-2 rounded-lg border border-border hover:bg-card-alt transition-colors"
                            >
                                <ChevronRightIcon className="w-5 h-5" />
                            </button>
                        </>
                    )}
                </div>
            </header>

            {showAnnualTable ? (
                /* Tabela Anual */
                /* Tabela Anual */
                <div className="bg-card rounded-xl border border-border overflow-hidden">
                    <div className="p-6 border-b border-border bg-gradient-to-r from-card to-card-alt">
                        <h2 className="text-lg font-bold text-foreground">Visão Anual - {new Date().getFullYear()}</h2>
                        <p className="text-xs text-muted-foreground mt-1">Comparativo Planejado vs Realizado mês a mês</p>
                    </div>

                    <div className="overflow-x-auto max-h-[600px]">
                        <table className="w-full">
                            <thead className="sticky top-0 z-10">
                                <tr className="bg-background border-b-2 border-border shadow-sm">
                                    <th className="text-left py-4 px-4 font-bold text-xs uppercase tracking-wider text-foreground w-32">Mês</th>
                                    <th className="text-right py-4 px-4 font-bold text-xs uppercase tracking-wider text-muted-foreground bg-card-alt/30">Fat. Plan</th>
                                    <th className="text-right py-4 px-4 font-bold text-xs uppercase tracking-wider text-foreground">Fat. Real</th>
                                    <th className="text-right py-4 px-4 font-bold text-xs uppercase tracking-wider text-muted-foreground bg-card-alt/30">Ped. Plan</th>
                                    <th className="text-right py-4 px-4 font-bold text-xs uppercase tracking-wider text-foreground">Ped. Real</th>
                                    <th className="text-right py-4 px-4 font-bold text-xs uppercase tracking-wider text-muted-foreground bg-card-alt/30">Sess. Plan</th>
                                    <th className="text-right py-4 px-4 font-bold text-xs uppercase tracking-wider text-foreground">Sess. Real</th>
                                    <th className="text-right py-4 px-4 font-bold text-xs uppercase tracking-wider text-muted-foreground bg-card-alt/30">Ads Plan</th>
                                    <th className="text-right py-4 px-4 font-bold text-xs uppercase tracking-wider text-foreground">Ads Real</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {annualData.map((month, index) => {
                                    const isEven = index % 2 === 0;
                                    const isCurrentMonth = new Date().getMonth() === month.monthIndex;

                                    return (
                                        <tr
                                            key={month.monthIndex}
                                            className={`transition-all duration-150 hover:bg-primary/5 ${isCurrentMonth ? 'bg-primary/5 border-l-4 border-l-primary' :
                                                isEven ? 'bg-card' : 'bg-card-alt/30'
                                                }`}
                                        >
                                            <td className="py-4 px-4">
                                                <span className={`font-semibold ${isCurrentMonth ? 'text-primary' : 'text-foreground'}`}>
                                                    {month.month}
                                                </span>
                                                {isCurrentMonth && <span className="ml-2 text-[10px] bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full">Atual</span>}
                                            </td>
                                            <td className="text-right py-4 px-4 text-muted-foreground bg-card-alt/10 font-medium text-sm">
                                                {month.hasPlan ? formatCurrency(month.planned.revenue) : '-'}
                                            </td>
                                            <td className="text-right py-4 px-4 font-bold text-foreground text-sm">
                                                {month.actual.revenue > 0 ? (
                                                    <span className={month.actual.revenue >= month.planned.revenue ? 'text-accent-green' : 'text-foreground'}>
                                                        {formatCurrency(month.actual.revenue)}
                                                    </span>
                                                ) : '-'}
                                            </td>
                                            <td className="text-right py-4 px-4 text-muted-foreground bg-card-alt/10 font-medium text-sm">
                                                {month.hasPlan ? formatNumber(Math.ceil(month.planned.orders)) : '-'}
                                            </td>
                                            <td className="text-right py-4 px-4 font-semibold text-foreground text-sm">
                                                {month.actual.orders > 0 ? formatNumber(month.actual.orders) : '-'}
                                            </td>
                                            <td className="text-right py-4 px-4 text-muted-foreground bg-card-alt/10 font-medium text-sm">
                                                {month.hasPlan ? formatNumber(Math.ceil(month.planned.sessions)) : '-'}
                                            </td>
                                            <td className="text-right py-4 px-4 font-semibold text-foreground text-sm">
                                                {month.actual.sessions > 0 ? formatNumber(month.actual.sessions) : '-'}
                                            </td>
                                            <td className="text-right py-4 px-4 text-muted-foreground bg-card-alt/10 font-medium text-sm">
                                                {month.hasPlan ? formatCurrency(month.planned.adSpend) : '-'}
                                            </td>
                                            <td className="text-right py-4 px-4 font-semibold text-foreground text-sm">
                                                {month.actual.adSpend > 0 ? formatCurrency(month.actual.adSpend) : '-'}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                            <tfoot className="sticky bottom-0 z-10">
                                <tr className="bg-primary/90 text-primary-foreground font-bold shadow-lg">
                                    <td className="py-4 px-4">TOTAL ANUAL</td>
                                    <td className="text-right py-4 px-4 bg-black/10">{formatCurrency(annualTotals.planned.revenue)}</td>
                                    <td className="text-right py-4 px-4">{formatCurrency(annualTotals.actual.revenue)}</td>
                                    <td className="text-right py-4 px-4 bg-black/10">{formatNumber(Math.ceil(annualTotals.planned.orders))}</td>
                                    <td className="text-right py-4 px-4">{formatNumber(annualTotals.actual.orders)}</td>
                                    <td className="text-right py-4 px-4 bg-black/10">{formatNumber(Math.ceil(annualTotals.planned.sessions))}</td>
                                    <td className="text-right py-4 px-4">{formatNumber(annualTotals.actual.sessions)}</td>
                                    <td className="text-right py-4 px-4 bg-black/10">{formatCurrency(annualTotals.planned.adSpend)}</td>
                                    <td className="text-right py-4 px-4">{formatCurrency(annualTotals.actual.adSpend)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            ) : !hasPlan ? (
                /* Sem Planejamento */
                <div className="flex flex-col items-center justify-center text-center bg-card-alt p-8 rounded-lg border-2 border-dashed border-border">
                    <TargetIcon className="w-12 h-12 text-muted-foreground mb-3" />
                    <h2 className="text-xl font-bold text-foreground">Nenhum Planejamento</h2>
                    <p className="text-sm text-muted-foreground mt-2 max-w-md">
                        Não há planejamento salvo para {monthNames[selectedMonth]}.
                        Vá para "Planejamento Mensal" e salve um plano para este mês.
                    </p>
                </div>
            ) : (
                <>
                    {/* Itens de Controle - Baseado na imagem */}
                    <div className="bg-card rounded-xl border border-border p-4">
                        <h3 className="text-base font-bold text-foreground mb-3">Itens de Controle</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {/* 1. Meta Faturamento */}
                            <div className="border border-border rounded-lg overflow-hidden">
                                <div className="bg-background px-2 py-1.5 border-b border-border">
                                    <h4 className="font-bold text-xs text-foreground">1. Meta Faturamento</h4>
                                </div>
                                <div className="p-2 space-y-1">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">Meta:</span>
                                        <span className="font-bold text-sm text-foreground">{formatCurrency(planResults.revenue)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">%</span>
                                        <span className={`font-bold text-xs px-1.5 py-0.5 rounded ${getPercentageColor(progress.revenueProgress)}`}>
                                            {formatPercentage(progress.revenueProgress)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">Forecast:</span>
                                        <span className="font-bold text-sm text-foreground">{formatCurrency(progress.projectedRevenue)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* 2. Meta Sessões */}
                            <div className="border border-border rounded-lg overflow-hidden">
                                <div className="bg-background px-2 py-1.5 border-b border-border">
                                    <h4 className="font-bold text-xs text-foreground">2. Meta Sessões</h4>
                                </div>
                                <div className="p-2 space-y-1">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">Meta:</span>
                                        <span className="font-bold text-sm text-foreground">{formatNumber(Math.ceil(planResults.sessions))}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">%</span>
                                        <span className={`font-bold text-xs px-1.5 py-0.5 rounded ${getPercentageColor(progress.sessionsProgress)}`}>
                                            {formatPercentage(progress.sessionsProgress)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">Forecast:</span>
                                        <span className="font-bold text-sm text-foreground">{formatNumber(Math.ceil(progress.projectedSessions))}</span>
                                    </div>
                                </div>
                            </div>

                            {/* 2.1 Meta de Pedidos */}
                            <div className="border border-border rounded-lg overflow-hidden">
                                <div className="bg-background px-2 py-1.5 border-b border-border">
                                    <h4 className="font-bold text-xs text-foreground">2.1 Meta de Pedidos</h4>
                                </div>
                                <div className="p-2 space-y-1">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">Meta:</span>
                                        <span className="font-bold text-sm text-foreground">{formatNumber(Math.ceil(planResults.orders))}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">%</span>
                                        <span className={`font-bold text-xs px-1.5 py-0.5 rounded ${getPercentageColor(progress.ordersProgress)}`}>
                                            {formatPercentage(progress.ordersProgress)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">Forecast:</span>
                                        <span className="font-bold text-sm text-foreground">{formatNumber(Math.ceil(progress.projectedOrders))}</span>
                                    </div>
                                </div>
                            </div>

                            {/* 3. Meta Investimento Ads */}
                            <div className="border border-border rounded-lg overflow-hidden">
                                <div className="bg-background px-2 py-1.5 border-b border-border">
                                    <h4 className="font-bold text-xs text-foreground">3. Meta Investimento Ads</h4>
                                </div>
                                <div className="p-2 space-y-1">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">Meta:</span>
                                        <span className="font-bold text-sm text-foreground">{formatCurrency(planResults.adSpend)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">%</span>
                                        <span className={`font-bold text-xs px-1.5 py-0.5 rounded ${getPercentageColor(progress.adSpendProgress)}`}>
                                            {formatPercentage(progress.adSpendProgress)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">Forecast:</span>
                                        <span className="font-bold text-sm text-foreground">{formatCurrency(progress.projectedAdSpend)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* 4. Meta CPS */}
                            <div className="border border-border rounded-lg overflow-hidden">
                                <div className="bg-background px-2 py-1.5 border-b border-border">
                                    <h4 className="font-bold text-xs text-foreground">4. Meta CPS</h4>
                                </div>
                                <div className="p-2 space-y-1">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">Meta:</span>
                                        <span className="font-bold text-sm text-foreground">{formatCurrency(planResults.cps)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">%</span>
                                        <span className={`font-bold text-xs px-1.5 py-0.5 rounded ${monthlyActuals.cps <= planResults.cps ? 'bg-accent-green text-white' : 'bg-accent-red text-white'
                                            }`}>
                                            {planResults.cps > 0 ? formatPercentage((monthlyActuals.cps / planResults.cps) * 100) : '0%'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-muted-foreground">Forecast:</span>
                                        <span className="font-bold text-sm text-foreground">{formatCurrency(monthlyActuals.cps)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Barra de Probabilidade */}
                    <div className="bg-card rounded-xl border border-border p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="text-lg font-bold text-foreground">Probabilidade de Atingir a Meta</h3>
                                <p className="text-sm text-muted-foreground">Baseado no desempenho atual</p>
                            </div>
                            <div className="text-right">
                                <div className={`text-3xl font-bold ${getStatusColor()}`}>
                                    {formatPercentage(progress.probability)}
                                </div>
                                <div className={`text-sm font-semibold ${getStatusColor()}`}>
                                    {getStatusText()}
                                </div>
                            </div>
                        </div>

                        {/* Barra de Progresso */}
                        <div className="relative h-8 bg-background rounded-lg overflow-hidden">
                            <div
                                className={`absolute top-0 left-0 h-full transition-all duration-500 ${progress.status === 'ahead' ? 'bg-accent-green' :
                                    progress.status === 'on_track' ? 'bg-primary' :
                                        progress.status === 'at_risk' ? 'bg-accent-orange' :
                                            'bg-accent-red'
                                    }`}
                                style={{ width: `${Math.min(100, progress.probability)}%` }}
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-xs font-bold text-foreground mix-blend-difference">
                                    {formatPercentage(progress.probability)} de chance de atingir a meta
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Ações */}
                    <div className="bg-card rounded-lg border border-border p-4">
                        <button
                            onClick={handleDeletePlan}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-accent-red/10 text-accent-red border border-accent-red/20 rounded-lg hover:bg-accent-red/20 transition-colors"
                        >
                            <Trash2Icon className="w-4 h-4" />
                            Excluir Planejamento de {monthNames[selectedMonth]}
                        </button>
                    </div>

                    {/* Alertas */}
                    {progress.status === 'behind' && (
                        <div className="bg-accent-red/10 border-l-4 border-accent-red text-accent-red p-4 rounded-r-lg">
                            <div className="flex items-start gap-3">
                                <AlertTriangleIcon className="w-6 h-6 flex-shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="font-bold mb-1">Atenção: Abaixo da Meta</h4>
                                    <p className="text-sm">
                                        O desempenho atual está significativamente abaixo do esperado.
                                        Considere revisar sua estratégia de marketing e vendas.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {progress.status === 'ahead' && (
                        <div className="bg-accent-green/10 border-l-4 border-accent-green text-accent-green p-4 rounded-r-lg">
                            <div className="flex items-start gap-3">
                                <CheckCircleIcon className="w-6 h-6 flex-shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="font-bold mb-1">Parabéns: Acima da Meta!</h4>
                                    <p className="text-sm">
                                        Você está superando as expectativas! Continue com o bom trabalho.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default GoalControlDashboard;