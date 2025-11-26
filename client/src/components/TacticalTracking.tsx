import React, { useState, useEffect, useMemo, Fragment } from 'react';
import { PlanningInputs, PlanningResults, DailyActuals, AccumulatedResults } from '@/lib/types';
import { formatCurrency, formatNumber, formatPercentage, formatDate } from '@/lib/formatting';
import { SpinnerIcon, ShopifyLogo, MetaLogo, GoogleAdsLogo, ArchiveIcon, CaretDownIcon, AlertTriangleIcon, CheckCircleIcon } from './icons';
import { StatusIndicator, identifyAggressorMetrics, generateSmartAlert } from './StatusIndicators';

const safeDivide = (numerator: number, denominator: number): number => {
    if (denominator === 0 || isNaN(denominator) || !isFinite(denominator)) {
        return 0;
    }
    return numerator / denominator;
};



type IntegrationStatus = 'connected' | 'disconnected' | 'connecting';

interface TacticalTrackingProps {
    planningInputs: PlanningInputs;
    planningResults: PlanningResults;
    actuals: (DailyActuals & { date: string })[];
    accumulatedActuals: AccumulatedResults;
    handleActualsChange: (date: string, field: keyof DailyActuals, value: number | null) => void;
    integrations: { meta: IntegrationStatus; google: IntegrationStatus; shopify: IntegrationStatus; };
    isSyncing: { shopify: boolean; ads: boolean };
    handleSyncShopify: () => void;
    handleSyncAds: () => void;
    dateRange: { start: Date; end: Date };
    displayDate: Date;
    onMonthChange: (direction: 'prev' | 'next') => void;
    onArchive: () => void;
    archivedReportIds: string[];
}

const TacticalTracking: React.FC<TacticalTrackingProps> = ({
    planningInputs, planningResults, actuals, accumulatedActuals, handleActualsChange,
    integrations, isSyncing, handleSyncShopify, handleSyncAds, dateRange,
    displayDate, onMonthChange, onArchive, archivedReportIds
}) => {

    if (!planningResults) {
        return (
            <div className="flex items-center justify-center h-full p-8 text-muted-foreground">
                <div className="text-center">
                    <SpinnerIcon className="w-8 h-8 mx-auto mb-4 animate-spin" />
                    <p>Carregando dados de planejamento...</p>
                </div>
            </div>
        );
    }

    const plannedAvgTicket = safeDivide(planningResults.revenue || 0, planningResults.orders || 0);

    const dailyData = useMemo(() => {
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);

        const displayYear = displayDate.getUTCFullYear();
        const displayMonth = displayDate.getUTCMonth();

        const currentYear = today.getUTCFullYear();
        const currentMonth = today.getUTCMonth();

        const isViewingCurrentMonth = displayYear === currentYear && displayMonth === currentMonth;

        const daysInRange: Date[] = [];
        let currentDate = new Date(dateRange.start);

        // If dateRange is not for the display month, we need to generate days for the display month
        // This overrides the dateRange prop which might be coming from the global filter
        const startOfMonth = new Date(Date.UTC(displayYear, displayMonth, 1));
        const endOfMonth = new Date(Date.UTC(displayYear, displayMonth + 1, 0));

        currentDate = startOfMonth;
        const loopEndDate = isViewingCurrentMonth ? today : endOfMonth;

        while (currentDate <= loopEndDate) {
            daysInRange.push(new Date(currentDate));
            currentDate.setUTCDate(currentDate.getUTCDate() + 1);
        }

        const daysInMonth = endOfMonth.getDate();
        const divisor = daysInMonth || 30;

        const dailyPlanned = {
            sessions: safeDivide(planningResults.sessions || 0, divisor),
            orders: safeDivide(planningResults.orders || 0, divisor),
            revenue: safeDivide(planningResults.revenue || 0, divisor),
            conversionRate: planningInputs.conversionRate || 0,
            avgTicket: plannedAvgTicket,
            marketingSpend: safeDivide(planningResults.adSpend || 0, divisor),
            cps: planningResults.cps || 0
        };

        const actualsMap = new Map<string, (DailyActuals & { date: string })>(actuals.map(a => [a.date, a]));

        return daysInRange.map(date => {
            const dateStr = formatDate(date);
            const actualForDay: DailyActuals = actualsMap.get(dateStr) || { sessions: null, revenue: null, marketingSpend: null, newCustomers: null };

            const actualSessions = actualForDay.sessions ?? 0;
            const actualRevenue = actualForDay.revenue ?? 0;
            const actualOrders = safeDivide(actualRevenue, plannedAvgTicket);
            const actualConversionRate = safeDivide(actualOrders, actualSessions) * 100;
            const actualAvgTicket = safeDivide(actualRevenue, actualOrders);
            const actualMarketingSpend = actualForDay.marketingSpend ?? 0;
            const actualCps = safeDivide(actualMarketingSpend, actualSessions);

            return {
                date,
                dateStr,
                planned: dailyPlanned,
                actual: {
                    sessions: actualForDay.sessions,
                    orders: actualOrders,
                    revenue: actualForDay.revenue,
                    conversionRate: actualConversionRate,
                    avgTicket: actualAvgTicket,
                    marketingSpend: actualForDay.marketingSpend,
                    cps: actualCps,
                }
            }
        }).reverse();
    }, [actuals, planningResults, planningInputs, dateRange, plannedAvgTicket, displayDate]);

    const metrics = [
        { key: 'revenue', title: 'Faturamento', format: formatCurrency, isInput: false, isCurrency: true, higherIsBetter: true },
        { key: 'marketingSpend', title: 'Marketing (Ads)', format: formatCurrency, isInput: false, isCurrency: true, higherIsBetter: false },
        { key: 'sessions', title: 'Sessões', format: formatNumber, isInput: false, higherIsBetter: true },
        { key: 'orders', title: 'Pedidos (est.)', format: formatNumber, isInput: false, higherIsBetter: true },
        { key: 'conversionRate', title: 'Tx. Conversão', format: formatPercentage, isInput: false, higherIsBetter: true },
        { key: 'avgTicket', title: 'Ticket Médio', format: formatCurrency, isInput: false, higherIsBetter: true },
    ];

    const getPerformanceColor = (actual: number, planned: number, higherIsBetter: boolean): string => {
        if (actual === null || planned === null || actual === 0 || planned === 0 || !isFinite(actual) || !isFinite(planned)) return 'text-muted-foreground';
        const diff = (actual - planned) / planned;
        if (Math.abs(diff) < 0.02) return 'text-foreground';

        if (higherIsBetter) {
            return actual >= planned ? 'text-green-600 dark:text-green-400 font-bold' : 'text-red-600 dark:text-red-400 font-bold';
        } else {
            return actual <= planned ? 'text-green-600 dark:text-green-400 font-bold' : 'text-red-600 dark:text-red-400 font-bold';
        }
    };

    const isShopifySyncDisabled = integrations.shopify !== 'connected' || isSyncing.shopify || isSyncing.ads;
    const isAdsSyncDisabled = (integrations.meta !== 'connected' && integrations.google !== 'connected') || isSyncing.shopify || isSyncing.ads;

    const monthStr = displayDate.toLocaleString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    const isFutureMonth = new Date(displayDate.getUTCFullYear(), displayDate.getUTCMonth()) > new Date(new Date().getFullYear(), new Date().getMonth());

    const year = displayDate.getUTCFullYear();
    const month = displayDate.getUTCMonth();
    const reportId = `${year}-${String(month + 1).padStart(2, '0')}`;
    const isArchived = archivedReportIds.includes(reportId);

    const [selectedDateStr, setSelectedDateStr] = useState<string>(() => {
        const today = new Date();
        return formatDate(today);
    });

    // Update selected date if it's not in the current view
    useEffect(() => {
        const isSelectedInView = dailyData.some(d => d.dateStr === selectedDateStr);
        if (!isSelectedInView && dailyData.length > 0) {
            // Default to the last day (usually today or yesterday) if current selection is invalid
            setSelectedDateStr(dailyData[dailyData.length - 1].dateStr);
        }
    }, [dailyData, selectedDateStr]);

    const selectedDayData = useMemo(() => {
        return dailyData.find(d => d.dateStr === selectedDateStr) || dailyData[dailyData.length - 1];
    }, [dailyData, selectedDateStr]);

    const accumulatedToDate = useMemo(() => {
        if (!selectedDayData) return null;

        // Filter days from start of month up to selected date
        const daysUpToSelected = dailyData.filter(d => d.date <= selectedDayData.date);

        const acc = {
            revenue: 0,
            marketingSpend: 0,
            sessions: 0,
            orders: 0,
        };

        daysUpToSelected.forEach(day => {
            acc.revenue += day.actual.revenue || 0;
            acc.marketingSpend += day.actual.marketingSpend || 0;
            acc.sessions += day.actual.sessions || 0;
            acc.orders += day.actual.orders || 0;
        });

        return acc;
    }, [dailyData, selectedDayData]);

    const getProgressColor = (percent: number) => {
        if (percent >= 100) return 'bg-green-600 dark:bg-green-400';
        if (percent >= 80) return 'bg-blue-600 dark:bg-blue-400';
        if (percent >= 50) return 'bg-yellow-600 dark:bg-yellow-400';
        return 'bg-red-600 dark:bg-red-400';
    };

    // Calcular métricas agressoras e alertas inteligentes
    const { aggressorMetrics, smartAlert } = useMemo(() => {
        if (!accumulatedToDate || !selectedDayData) {
            return { aggressorMetrics: [], smartAlert: null };
        }

        const dayNumber = dailyData.findIndex(d => d.dateStr === selectedDateStr) + 1;
        const expectedRevenue = selectedDayData.planned.revenue * dayNumber;
        const expectedOrders = selectedDayData.planned.orders * dayNumber;
        const expectedSessions = selectedDayData.planned.sessions * dayNumber;

        const actualTicket = accumulatedToDate.orders > 0 ? accumulatedToDate.revenue / accumulatedToDate.orders : 0;
        const actualConversion = accumulatedToDate.sessions > 0 ? (accumulatedToDate.orders / accumulatedToDate.sessions) * 100 : 0;

        const aggressors = identifyAggressorMetrics(
            accumulatedToDate.revenue,
            expectedRevenue,
            accumulatedToDate.orders,
            expectedOrders,
            accumulatedToDate.sessions,
            expectedSessions,
            actualTicket,
            selectedDayData.planned.avgTicket,
            actualConversion,
            selectedDayData.planned.conversionRate
        );

        const revenueAchievement = expectedRevenue > 0 ? (accumulatedToDate.revenue / expectedRevenue) * 100 : 0;
        const alert = generateSmartAlert(aggressors, revenueAchievement);

        return { aggressorMetrics: aggressors, smartAlert: alert };
    }, [accumulatedToDate, selectedDayData, dailyData, selectedDateStr]);

    // Sistema de Insights Inteligentes
    const dailyInsights = useMemo(() => {
        if (!selectedDayData || !accumulatedToDate) return [];

        const insights: Array<{ type: 'success' | 'warning' | 'info' | 'danger'; message: string; icon: string }> = [];
        const now = new Date();
        const currentHour = now.getHours();
        const isToday = selectedDayData.dateStr === formatDate(now);

        // Encontrar dia anterior
        const selectedIndex = dailyData.findIndex(d => d.dateStr === selectedDateStr);
        const previousDay = selectedIndex < dailyData.length - 1 ? dailyData[selectedIndex + 1] : null;

        // 1. PROJEÇÃO DE META BASEADA NO HORÁRIO (apenas para hoje)
        if (isToday && selectedDayData.actual.revenue && selectedDayData.actual.revenue > 0) {
            const hoursElapsed = currentHour;
            const projectedRevenue = hoursElapsed > 0 ? (selectedDayData.actual.revenue / hoursElapsed) * 24 : 0;
            const metaDaily = selectedDayData.planned.revenue;
            const projectionPercent = metaDaily > 0 ? (projectedRevenue / metaDaily) * 100 : 0;

            if (currentHour >= 12) { // Só mostra após meio-dia
                if (projectionPercent >= 100) {
                    insights.push({
                        type: 'success',
                        icon: '🎯',
                        message: `Projeção para hoje: ${formatCurrency(projectedRevenue)} (${Math.round(projectionPercent)}% da meta). Você está no caminho certo para bater a meta!`
                    });
                } else if (projectionPercent >= 80) {
                    insights.push({
                        type: 'info',
                        icon: '📊',
                        message: `Projeção para hoje: ${formatCurrency(projectedRevenue)} (${Math.round(projectionPercent)}% da meta). Faltam ${formatCurrency(metaDaily - projectedRevenue)} para bater a meta.`
                    });
                } else {
                    insights.push({
                        type: 'warning',
                        icon: '⚠️',
                        message: `Projeção para hoje: ${formatCurrency(projectedRevenue)} (${Math.round(projectionPercent)}% da meta). Acelere! Você precisa de ${formatCurrency(metaDaily - projectedRevenue)} a mais.`
                    });
                }
            }
        }

        // 2. COMPARAÇÃO COM DIA ANTERIOR
        if (previousDay && previousDay.actual.revenue && previousDay.actual.revenue > 0 && selectedDayData.actual.revenue && selectedDayData.actual.revenue > 0) {
            const revenueDiff = selectedDayData.actual.revenue - previousDay.actual.revenue;
            const revenueChangePercent = (revenueDiff / previousDay.actual.revenue) * 100;

            if (Math.abs(revenueChangePercent) > 5) {
                if (revenueChangePercent > 0) {
                    insights.push({
                        type: 'success',
                        icon: '📈',
                        message: `Faturamento ${Math.round(revenueChangePercent)}% maior que ontem! Você faturou ${formatCurrency(revenueDiff)} a mais.`
                    });
                } else {
                    insights.push({
                        type: 'warning',
                        icon: '📉',
                        message: `Faturamento ${Math.round(Math.abs(revenueChangePercent))}% menor que ontem. Você faturou ${formatCurrency(Math.abs(revenueDiff))} a menos.`
                    });
                }
            }
        }

        // 3. ANÁLISE DE MARKETING
        if (previousDay && previousDay.actual.marketingSpend && previousDay.actual.marketingSpend > 0 && selectedDayData.actual.marketingSpend && selectedDayData.actual.marketingSpend > 0) {
            const marketingDiff = selectedDayData.actual.marketingSpend - previousDay.actual.marketingSpend;
            const marketingChangePercent = (marketingDiff / previousDay.actual.marketingSpend) * 100;

            if (Math.abs(marketingChangePercent) > 10) {
                const marketingPercent = selectedDayData.actual.revenue && selectedDayData.actual.revenue > 0
                    ? (selectedDayData.actual.marketingSpend / selectedDayData.actual.revenue) * 100
                    : 0;

                if (marketingChangePercent > 0) {
                    insights.push({
                        type: 'info',
                        icon: '💰',
                        message: `Investimento em Ads ${Math.round(marketingChangePercent)}% maior que ontem (${formatCurrency(selectedDayData.actual.marketingSpend)} vs ${formatCurrency(previousDay.actual.marketingSpend)}). Representa ${marketingPercent.toFixed(1)}% do faturamento.`
                    });
                } else {
                    insights.push({
                        type: 'info',
                        icon: '💸',
                        message: `Investimento em Ads ${Math.round(Math.abs(marketingChangePercent))}% menor que ontem (${formatCurrency(selectedDayData.actual.marketingSpend)} vs ${formatCurrency(previousDay.actual.marketingSpend)}).`
                    });
                }
            }
        }

        // 4. ALERTA DE CONVERSÃO
        if (selectedDayData.actual.conversionRate && selectedDayData.actual.conversionRate > 0) {
            const conversionDiff = selectedDayData.actual.conversionRate - selectedDayData.planned.conversionRate;
            const conversionChangePercent = (conversionDiff / selectedDayData.planned.conversionRate) * 100;

            if (conversionChangePercent < -20) {
                insights.push({
                    type: 'danger',
                    icon: '🚨',
                    message: `Taxa de conversão ${Math.round(Math.abs(conversionChangePercent))}% abaixo do esperado (${selectedDayData.actual.conversionRate.toFixed(2)}% vs ${selectedDayData.planned.conversionRate.toFixed(2)}%). Verifique o funil de vendas!`
                });
            } else if (conversionChangePercent > 20) {
                insights.push({
                    type: 'success',
                    icon: '🎉',
                    message: `Conversão ${Math.round(conversionChangePercent)}% acima do esperado! (${selectedDayData.actual.conversionRate.toFixed(2)}% vs ${selectedDayData.planned.conversionRate.toFixed(2)}%)`
                });
            }
        }

        // 5. ALERTA DE TICKET MÉDIO
        if (selectedDayData.actual.avgTicket && selectedDayData.actual.avgTicket > 0 && previousDay && previousDay.actual.avgTicket && previousDay.actual.avgTicket > 0) {
            const ticketDiff = selectedDayData.actual.avgTicket - previousDay.actual.avgTicket;
            const ticketChangePercent = (ticketDiff / previousDay.actual.avgTicket) * 100;

            if (Math.abs(ticketChangePercent) > 15) {
                if (ticketChangePercent > 0) {
                    insights.push({
                        type: 'success',
                        icon: '💎',
                        message: `Ticket médio ${Math.round(ticketChangePercent)}% maior que ontem! (${formatCurrency(selectedDayData.actual.avgTicket)} vs ${formatCurrency(previousDay.actual.avgTicket)})`
                    });
                } else {
                    insights.push({
                        type: 'warning',
                        icon: '⬇️',
                        message: `Ticket médio ${Math.round(Math.abs(ticketChangePercent))}% menor que ontem (${formatCurrency(selectedDayData.actual.avgTicket)} vs ${formatCurrency(previousDay.actual.avgTicket)}). Considere estratégias de upsell.`
                    });
                }
            }
        }

        // 6. PERFORMANCE GERAL DO DIA
        if (selectedDayData.actual.revenue && selectedDayData.actual.revenue > 0) {
            const performancePercent = (selectedDayData.actual.revenue / selectedDayData.planned.revenue) * 100;

            if (performancePercent >= 120) {
                insights.push({
                    type: 'success',
                    icon: '🔥',
                    message: `Dia excepcional! Você bateu ${Math.round(performancePercent)}% da meta diária!`
                });
            } else if (performancePercent < 50 && !isToday) {
                insights.push({
                    type: 'danger',
                    icon: '⚡',
                    message: `Dia abaixo do esperado (${Math.round(performancePercent)}% da meta). Analise o que pode ser melhorado.`
                });
            }
        }

        return insights.slice(0, 3); // Limitar a 3 insights mais relevantes
    }, [selectedDayData, accumulatedToDate, dailyData, selectedDateStr]);


    return (
        <>
            <header className="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-4 gap-3 pb-3 border-b border-border">
                <div className="flex-1">
                    <h1 className="text-xl font-bold text-foreground tracking-tight">
                        Acompanhamento Tático Diário
                    </h1>
                    <div className="flex items-center space-x-2 mt-1">
                        <button onClick={() => onMonthChange('prev')} className="p-1 rounded-md hover:bg-card-alt transition-colors">
                            <CaretDownIcon className="w-3.5 h-3.5 rotate-90" />
                        </button>
                        <span className="text-sm font-semibold text-foreground w-32 text-center capitalize">{monthStr}</span>
                        <button onClick={() => onMonthChange('next')} disabled={isFutureMonth} className="p-1 rounded-md hover:bg-card-alt transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                            <CaretDownIcon className="w-3.5 h-3.5 -rotate-90" />
                        </button>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                    <button
                        onClick={onArchive}
                        disabled={isArchived}
                        className="flex items-center justify-center space-x-1 bg-primary-soft text-primary-soft-fg font-semibold px-2 py-1 text-xs rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-soft/80"
                    >
                        <ArchiveIcon className="w-3 h-3" />
                        <span className="hidden sm:inline">{isArchived ? 'Arquivado' : 'Arquivar'}</span>
                    </button>
                    <button
                        onClick={handleSyncShopify}
                        disabled={isShopifySyncDisabled}
                        className="flex items-center justify-center space-x-1 bg-card-alt text-foreground font-semibold px-2 py-1 text-xs rounded-md border border-border transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:bg-border"
                    >
                        {isSyncing.shopify ? <SpinnerIcon className="w-3 h-3" /> : <ShopifyLogo className="w-3 h-3" />}
                        <span>{isSyncing.shopify ? 'Sinc...' : 'Shopify'}</span>
                    </button>
                    <button
                        onClick={handleSyncAds}
                        disabled={isAdsSyncDisabled}
                        className="flex items-center justify-center space-x-1 bg-card-alt text-foreground font-semibold px-2 py-1 text-xs rounded-md border border-border transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:bg-border"
                    >
                        {isSyncing.ads ? <SpinnerIcon className="w-3 h-3" /> : (
                            <div className="flex items-center -space-x-1">
                                <MetaLogo className="w-3 h-3" />
                                <GoogleAdsLogo className="w-3 h-3 rounded-full" />
                            </div>
                        )}
                        <span>{isSyncing.ads ? 'Sinc...' : 'Ads'}</span>
                    </button>
                </div>
            </header>

            {/* Alertas Inteligentes */}
            {smartAlert && (
                <div className={`p-4 mb-4 rounded-lg border-l-4 ${smartAlert.type === 'success' ? 'bg-accent-green/10 border-accent-green text-accent-green' :
                    smartAlert.type === 'warning' ? 'bg-yellow-500/10 border-yellow-500 text-yellow-600' :
                        'bg-accent-red/10 border-accent-red text-accent-red'
                    }`}>
                    <div className="flex items-start gap-3">
                        {smartAlert.type === 'success' ? (
                            <CheckCircleIcon className="w-6 h-6 flex-shrink-0 mt-0.5" />
                        ) : (
                            <AlertTriangleIcon className="w-6 h-6 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                            <p className="text-sm font-semibold">{smartAlert.message}</p>
                            {aggressorMetrics.length > 0 && smartAlert.type !== 'success' && (
                                <div className="mt-2 text-xs">
                                    <p className="font-semibold mb-1">Métricas que precisam de atenção:</p>
                                    <ul className="list-disc list-inside space-y-0.5">
                                        {aggressorMetrics.slice(0, 3).map((metric, idx) => (
                                            <li key={idx}>
                                                {metric.name}: {metric.gapPercentage.toFixed(1)}% abaixo do esperado
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Insights Inteligentes do Dia */}
            {dailyInsights.length > 0 && (
                <div className="mb-4">
                    <div className="bg-gradient-to-br from-card to-card-alt rounded-xl border border-border p-4 shadow-sm">
                        <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                            <span className="text-lg">💡</span>
                            Insights do Dia {selectedDayData?.date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                        </h3>
                        <div className="space-y-2">
                            {dailyInsights.map((insight, index) => {
                                const bgColor = insight.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' :
                                    insight.type === 'warning' ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800' :
                                        insight.type === 'danger' ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' :
                                            'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';

                                const textColor = insight.type === 'success' ? 'text-green-700 dark:text-green-300' :
                                    insight.type === 'warning' ? 'text-yellow-700 dark:text-yellow-300' :
                                        insight.type === 'danger' ? 'text-red-700 dark:text-red-300' :
                                            'text-blue-700 dark:text-blue-300';

                                return (
                                    <div key={index} className={`${bgColor} border rounded-lg p-3 flex items-start gap-2`}>
                                        <span className="text-lg flex-shrink-0">{insight.icon}</span>
                                        <p className={`text-xs font-medium ${textColor} flex-1`}>
                                            {insight.message}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}


            {/* Cards no Topo - Lado a Lado */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                {/* Card de Destaque do Dia */}
                {selectedDayData && (
                    <div className="bg-gradient-to-br from-card to-card-alt rounded-xl border-2 border-border p-4 shadow-md">
                        <h3 className="text-base font-bold text-foreground mb-3 flex items-center gap-2">
                            <span className="w-2 h-5 bg-primary rounded-full"></span>
                            Destaque: {selectedDayData.date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                            {metrics.slice(0, 4).map(m => {
                                const actual = selectedDayData.actual[m.key as keyof typeof selectedDayData.actual] as number;
                                const planned = selectedDayData.planned[m.key as keyof typeof selectedDayData.planned] as number;
                                const delta = actual && planned ? (actual - planned) / planned : 0;
                                const isGood = m.higherIsBetter ? delta > 0 : delta < 0;

                                return (
                                    <div key={m.key} className="bg-background p-3 rounded-lg border border-border">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-[11px] font-semibold text-muted-foreground uppercase">{m.title}</span>
                                            {actual !== null && actual !== 0 && (
                                                <span className={`text-xs font-bold ${isGood ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                                    {delta > 0 ? '+' : ''}{Math.round(delta * 100)}%
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-lg font-bold text-foreground">{actual ? m.format(actual) : '-'}</span>
                                            <span className="text-xs text-muted-foreground">Meta: {m.format(planned)}</span>
                                        </div>
                                        {/* Mini Progress Bar */}
                                        <div className="w-full h-1.5 bg-border rounded-full mt-2 overflow-hidden">
                                            <div
                                                className={`h-full rounded-full ${isGood ? 'bg-green-600 dark:bg-green-400' : 'bg-red-600 dark:bg-red-400'}`}
                                                style={{ width: `${planned > 0 ? Math.min(100, (actual / planned) * 100) : 0}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Card de Progresso Acumulado */}
                {accumulatedToDate && planningResults && (
                    <div className="bg-gradient-to-br from-card to-card-alt rounded-xl border-2 border-border p-4 shadow-md">
                        <h3 className="text-base font-bold text-foreground mb-3 flex items-center gap-2">
                            <span className="w-2 h-5 bg-accent-orange rounded-full"></span>
                            Progresso Acumulado
                        </h3>
                        <p className="text-xs text-muted-foreground mb-3">
                            Soma do dia 01 até {selectedDayData?.date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} vs Meta Mensal.
                        </p>

                        <div className="space-y-3">
                            {[
                                { label: 'Faturamento', value: accumulatedToDate.revenue, goal: planningResults.revenue || 0, format: formatCurrency },
                                { label: 'Investimento (Ads)', value: accumulatedToDate.marketingSpend, goal: planningResults.adSpend || 0, format: formatCurrency },
                                { label: 'Pedidos', value: accumulatedToDate.orders, goal: planningResults.orders || 0, format: formatNumber },
                            ].map((item) => {
                                const percent = item.goal > 0 ? (item.value / item.goal) * 100 : 0;
                                const percentColor = percent >= 100 ? 'text-green-600 dark:text-green-400' :
                                    percent >= 80 ? 'text-blue-600 dark:text-blue-400' :
                                        percent >= 50 ? 'text-yellow-600 dark:text-yellow-400' :
                                            'text-red-600 dark:text-red-400';
                                return (
                                    <div key={item.label}>
                                        <div className="flex justify-between items-end mb-1">
                                            <span className="text-sm font-semibold text-foreground">{item.label}</span>
                                            <span className={`text-xs font-bold ${percentColor}`}>{Math.round(percent)}% da Meta</span>
                                        </div>
                                        <div className="flex justify-between items-center text-xs text-muted-foreground mb-1.5">
                                            <span className="font-medium">{item.format(item.value)}</span>
                                            <span>Meta: {item.format(item.goal)}</span>
                                        </div>
                                        <div className="w-full h-2.5 bg-border rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all duration-500 ${getProgressColor(percent)}`}
                                                style={{ width: `${Math.min(100, percent)}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Tabela de Acompanhamento Diário - Largura Total */}
            <div className="bg-card rounded-xl border-2 border-border shadow-md overflow-hidden">
                <div className="p-4 border-b-2 border-border bg-gradient-to-r from-card to-card-alt">
                    <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                        <span className="w-2 h-6 bg-primary rounded-full"></span>
                        Acompanhamento Diário
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">Clique em um dia para ver os detalhes</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                        <thead className="bg-gradient-to-r from-card to-card-alt shadow-md">
                            <tr className="border-b-2 border-border">
                                <th className="sticky left-0 bg-card p-3 text-center font-bold uppercase text-foreground tracking-wider text-xs z-10 border-r-2 border-border w-16">Dia</th>
                                {metrics.map(m => (
                                    <th key={m.key} colSpan={2} className="p-2 text-center font-bold uppercase text-muted-foreground tracking-wider text-[10px] border-r-2 border-border">
                                        {m.title}
                                    </th>
                                ))}
                            </tr>
                            <tr className="border-b border-border bg-card-alt/30">
                                <th className="sticky left-0 bg-card-alt/30 p-2 text-center text-[9px] font-semibold text-muted-foreground uppercase z-10 border-r-2 border-border"></th>
                                {metrics.map(m => (
                                    <Fragment key={m.key}>
                                        <th className="p-1.5 text-center text-[9px] font-semibold text-muted-foreground uppercase border-r border-border/50">Previsto</th>
                                        <th className="p-1.5 text-center text-[9px] font-semibold text-muted-foreground uppercase border-r-2 border-border">Realizado</th>
                                    </Fragment>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {dailyData.map(({ date, dateStr, planned, actual }) => {
                                const isSelected = dateStr === selectedDateStr;
                                return (
                                    <tr
                                        key={dateStr}
                                        onClick={() => setSelectedDateStr(dateStr)}
                                        className={`transition-colors cursor-pointer group ${isSelected ? 'bg-primary/10 hover:bg-primary/20' : 'hover:bg-card-alt/30'}`}
                                    >
                                        <td className={`sticky left-0 p-2 text-center font-bold border-r-2 border-border text-sm ${isSelected ? 'bg-primary/5 text-primary border-l-4 border-l-primary' : 'bg-card text-foreground group-hover:bg-card-alt/30'}`}>
                                            {date.toLocaleDateString('pt-BR', { day: '2-digit' })}
                                        </td>
                                        {metrics.map(m => {
                                            const actualValue = actual[m.key as keyof typeof actual];
                                            const plannedValue = planned[m.key as keyof typeof planned];
                                            const delta = actualValue && plannedValue ? (actualValue - plannedValue) / plannedValue : 0;
                                            const isPositive = delta > 0;
                                            const isGood = m.higherIsBetter ? isPositive : !isPositive;

                                            return (
                                                <Fragment key={m.key}>
                                                    {/* Coluna Previsto */}
                                                    <td className="p-2 text-right border-r border-border/50 text-xs text-muted-foreground font-medium tabular-nums">
                                                        {m.format(plannedValue)}
                                                    </td>
                                                    {/* Coluna Realizado */}
                                                    <td className="p-2 text-right border-r-2 border-border">
                                                        <div className="flex flex-col items-end gap-0.5">
                                                            <span className="font-bold text-foreground text-xs tabular-nums">
                                                                {actualValue && actualValue > 0 ? m.format(actualValue as number) : '-'}
                                                            </span>
                                                            {actualValue !== null && actualValue !== 0 && Math.abs(delta) > 0.01 && (
                                                                <span className={`text-[9px] font-bold ${isGood ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                                                    {delta > 0 ? '+' : ''}{Math.round(delta * 100)}%
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>
                                                </Fragment>
                                            );
                                        })}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
};

export default TacticalTracking;