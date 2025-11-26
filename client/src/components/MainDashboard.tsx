import React, { useMemo } from 'react';
import { DashboardData, FinanceReport, PaymentsReport, GranularGoalData } from '@/lib/types';
import { formatCurrency, formatPercentage, formatDecimal, formatNumber } from '@/lib/formatting';
import { InfoIcon, ArrowUpIcon, ArrowDownIcon, TrendingUpIcon, WalletIcon, DollarSignIcon, PackageIcon, CreditCardIcon, BarcodeIcon, PixIcon, CheckCircleIcon, ClockPendingIcon, CoinsStackIcon, PiggyBankIcon, TargetIcon } from './icons';
import DateFilter from './DateFilter';
import Tooltip from './Tooltip';
import RevenueChart from './charts/RevenueChart';
import CostDistributionChart from './charts/CostDistributionChart';

interface MainDashboardProps {
    dashboardData: DashboardData;
    financeReport: FinanceReport;
    monthlyFinanceReport?: FinanceReport; // Optional: always shows monthly data
    paymentsReport: PaymentsReport;
    activeDateFilter: string;
    handleDateFilterChange: (preset: string, customRange?: { start: Date; end: Date }) => void;
    dateRange: { start: Date; end: Date };
    granularGoalData: GranularGoalData;
}

const GoalBurnDownBanner: React.FC<{ goal: number; achieved: number; diasRestantes: number }> = ({ goal, achieved, diasRestantes }) => {
    const remaining = Math.max(0, goal - achieved);
    const dailyPace = diasRestantes > 0 ? remaining / diasRestantes : 0;
    const progressPercentage = goal > 0 ? (achieved / goal) * 100 : 0;

    const daysInMonth = 30;
    const daysPassed = daysInMonth - diasRestantes;
    const expectedProgressRevenue = (goal / daysInMonth) * daysPassed;
    const isOnTrack = achieved >= expectedProgressRevenue;

    return (
        <div className="bg-gradient-to-br from-primary/5 via-card to-card rounded-xl border border-primary/20 p-4 shadow-sm relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none"></div>

            <div className="relative z-10 space-y-3">
                {/* Header */}
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-primary/15 rounded-lg">
                            <TargetIcon className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wide">Meta do Mês</p>
                            <p className="text-xl font-bold text-foreground">
                                Faltam <span className="text-primary">{formatCurrency(remaining)}</span>
                            </p>
                        </div>
                    </div>

                    {/* Badge de status */}
                    <div className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase ${isOnTrack ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-orange/10 text-accent-orange'}`}>
                        {isOnTrack ? '✓ No Ritmo' : '⚡ Acelerar'}
                    </div>
                </div>

                {/* Grid de métricas */}
                <div className="grid grid-cols-4 gap-3">
                    {/* Meta */}
                    <div className="bg-background/60 rounded-lg p-3 border border-border/50">
                        <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Meta</p>
                        <p className="text-base font-bold text-foreground">{formatCurrency(goal)}</p>
                    </div>

                    {/* Realizado */}
                    <div className="bg-background/60 rounded-lg p-3 border border-border/50">
                        <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Realizado</p>
                        <p className="text-base font-bold text-accent-green">{formatCurrency(achieved)}</p>
                    </div>

                    {/* Dias restantes */}
                    <div className="bg-background/60 rounded-lg p-3 border border-border/50">
                        <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Dias Rest.</p>
                        <p className="text-base font-bold text-foreground">{diasRestantes} <span className="text-sm text-muted-foreground">dias</span></p>
                    </div>

                    {/* Ritmo diário */}
                    <div className="bg-primary/10 rounded-lg p-3 border border-primary/20">
                        <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Hoje</p>
                        <p className="text-base font-bold text-primary">{formatCurrency(dailyPace)}</p>
                    </div>
                </div>

                {/* Barra de progresso */}
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Progresso</span>
                        <span className="text-base font-bold text-primary">{formatPercentage(progressPercentage, 0)}</span>
                    </div>
                    <div className="relative h-3 bg-border/30 rounded-full overflow-hidden">
                        <div
                            style={{ width: `${Math.min(100, progressPercentage)}%` }}
                            className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-accent-blue rounded-full transition-all duration-1000 ease-out"
                        ></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const KpiCard: React.FC<{ title: string; value: string; change?: number; icon: React.ReactNode; isPositiveChangeGood: boolean; secondaryText?: string }> = ({ title, value, change, icon, isPositiveChangeGood, secondaryText }) => {
    const hasChange = typeof change === 'number' && isFinite(change);
    const isPositive = hasChange && change >= 0;
    // SEMPRE verde forte para cima, vermelho forte para baixo
    const colorClass = hasChange && change !== 0 ? (isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400') : 'text-muted-foreground';
    const bgClass = hasChange && change !== 0 ? (isPositive ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20') : 'bg-muted/10';

    // Determine icon background color based on title/context (simplified logic)
    const iconBgClass = title.includes('Receita') || title.includes('Lucro') ? 'bg-primary/10 text-primary' :
        title.includes('Custo') || title.includes('Despesa') ? 'bg-accent-orange/10 text-accent-orange' :
            'bg-card-alt text-muted-foreground';

    return (
        <div className="bg-card p-3 rounded-lg border border-border transition-all duration-200 hover:shadow-sm hover:border-primary/20 h-full flex flex-col justify-between group">
            <div className="flex justify-between items-start gap-2 mb-2">
                <div className={`p-2 rounded-lg ${iconBgClass} transition-colors`}>
                    {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { className: "w-4 h-4" }) : icon}
                </div>
                {secondaryText && <span className="text-[10px] font-medium px-1.5 py-0.5 bg-card-alt rounded-full text-muted-foreground whitespace-nowrap">{secondaryText}</span>}
            </div>

            <div>
                <p className="font-medium text-muted-foreground text-xs mb-1 truncate">{title}</p>
                <p className="text-xl font-bold text-foreground tracking-tight">{value}</p>
            </div>

            {hasChange && (
                <div className="flex items-center space-x-1 text-xs mt-2 pt-2 border-t border-border/50">
                    <div className={`flex items-center px-1.5 py-0.5 rounded ${bgClass}`}>
                        {change !== 0 ? (
                            <>
                                {isPositive ? <ArrowUpIcon className={`${colorClass} w-3 h-3 mr-0.5`} /> : <ArrowDownIcon className={`${colorClass} w-3 h-3 mr-0.5`} />}
                                <span className={`${colorClass} font-bold text-xs`}>{formatDecimal(Math.abs(change))}%</span>
                            </>
                        ) : (
                            <span className="text-muted-foreground text-xs">0,00%</span>
                        )}
                    </div>
                    <span className="text-muted-foreground text-[10px]">vs. anterior</span>
                </div>
            )}
        </div>
    );
};

const ProfitWaterfall: React.FC<{ data?: FinanceReport['waterfall'] }> = ({ data }) => {
    if (!data) {
        return (
            <div className="bg-card dark:bg-dark-card p-6 rounded-xl border border-border dark:border-dark-border h-full flex items-center justify-center">
                <p className="text-muted-foreground">Dados de resultado indisponíveis.</p>
            </div>
        );
    }

    const items = [
        { label: 'Receita Líquida', value: data.receita_liquida, type: 'positive' },
        { label: 'COGS (Custo Produtos)', value: -data.cogs, type: 'negative' },
        { label: 'Marketing (Ads)', value: -data.marketing, type: 'negative' },
        { label: 'Taxas (Gateway/Plat.)', value: -data.taxas, type: 'negative' },
        { label: 'Margem de Contribuição', value: data.margem_contribuicao, type: 'total' },
        { label: 'Custos Fixos (est.)', value: -data.custos_fixos, type: 'negative' },
        { label: 'Lucro Líquido', value: data.lucro_liquido, type: 'final' },
    ];

    const marginContribPercent = data.receita_liquida > 0 ? (data.margem_contribuicao / data.receita_liquida) * 100 : 0;
    const netProfitMargin = data.receita_liquida > 0 ? (data.lucro_liquido / data.receita_liquida) * 100 : 0;

    return (
        <div className="bg-card dark:bg-dark-card p-2 sm:p-3 rounded-lg border border-border dark:border-dark-border transition-shadow hover:shadow-sm h-full">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-0.5 sm:gap-0 mb-2">
                <div className="flex items-center gap-1">
                    <PiggyBankIcon className="w-3 h-3 text-primary dark:text-dark-primary" />
                    <h3 className="font-bold text-[10px] sm:text-xs text-foreground dark:text-dark-foreground">De Receita a Lucro Líquido</h3>
                </div>
                <span className="text-[9px] font-semibold bg-card-alt dark:bg-dark-card-alt px-1.5 py-0.5 rounded-full text-muted-foreground dark:text-dark-muted-foreground w-fit">Mês Atual</span>
            </div>
            <div className="space-y-1">
                {items.map((item, index) => {
                    const isFinal = item.type === 'final';
                    const isTotal = item.type === 'total';
                    const isPositive = item.type === 'positive';
                    const isNegative = item.type === 'negative';

                    let rowClasses = "p-1.5";
                    let valueColorClass = '';

                    if (isPositive || isTotal || isFinal) {
                        rowClasses += " rounded-lg";
                    }

                    if (isPositive) {
                        rowClasses += " bg-primary-soft/30 dark:bg-dark-primary-soft/20";
                        valueColorClass = 'text-green-600 dark:text-green-400 font-bold'; // Verde forte para receita
                    } else if (isTotal) {
                        rowClasses += " bg-card-alt dark:bg-dark-card-alt";
                        valueColorClass = item.value < 0 ? 'text-red-600 dark:text-red-400 font-bold' : 'text-blue-600 dark:text-blue-400 font-bold';
                    } else if (isFinal) {
                        if (item.value < 0) {
                            rowClasses += " bg-red-50 dark:bg-red-900/20 border-t-2 border-red-500";
                            valueColorClass = 'text-red-600 dark:text-red-400 font-bold'; // Vermelho forte para prejuízo
                        } else {
                            rowClasses += " bg-green-50 dark:bg-green-900/20";
                            valueColorClass = 'text-green-600 dark:text-green-400 font-bold'; // Verde forte para lucro
                        }
                    } else if (isNegative) {
                        // CUSTOS NEGATIVOS - VERMELHO FORTE
                        valueColorClass = 'text-red-600 dark:text-red-400 font-bold';
                    }

                    return (
                        <div key={index} className={rowClasses}>
                            <div className="flex justify-between items-center text-[10px] sm:text-xs">
                                <div className={`flex items-center space-x-2 ${(isTotal || isFinal) ? 'font-bold text-foreground dark:text-dark-foreground' : 'text-muted-foreground dark:text-dark-muted-foreground'}`}>
                                    <span>{item.label}</span>
                                    <Tooltip text="Informação sobre a métrica"><InfoIcon className="w-2.5 h-2.5" /></Tooltip>
                                </div>
                                <p className={`tabular-nums ${valueColorClass}`}>
                                    {(isTotal || isFinal) ? `= ${formatCurrency(item.value)}` : (item.value > 0 ? formatCurrency(item.value) : `-${formatCurrency(Math.abs(item.value))}`)}
                                </p>
                            </div>
                            {item.label === 'Margem de Contribuição' && <div className={`text-right text-[9px] font-semibold mt-0.5 ${item.value < 0 ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'}`}>Margem Contrib.: {formatPercentage(marginContribPercent)}</div>}
                            {item.label === 'Lucro Líquido' && <div className={`text-right text-[9px] font-semibold mt-0.5 ${data.lucro_liquido < 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>Margem Líquida: {formatPercentage(netProfitMargin)}</div>}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const DonutChart: React.FC<{ percentage: number; color: string; size?: number; strokeWidth?: number; }> = ({ percentage, color, size = 48, strokeWidth = 5 }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    // Calculate font size proportional to circle size (roughly 25% of size)
    const fontSize = Math.max(8, Math.round(size * 0.25));

    return (
        <div className="relative inline-flex" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
                <circle className="text-border dark:text-dark-border" stroke="currentColor" strokeWidth={strokeWidth} fill="transparent" r={radius} cx={size / 2} cy={size / 2} />
                <circle stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" fill="transparent" r={radius} cx={size / 2} cy={size / 2}
                    style={{ strokeDasharray: circumference, strokeDashoffset: offset, transition: 'stroke-dashoffset 0.8s ease-out' }} />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-bold text-foreground dark:text-dark-foreground leading-none" style={{ fontSize: `${fontSize}px` }}>{Math.round(percentage)}%</span>
            </div>
        </div>
    );
};

const PaymentMethodCard: React.FC<{ title: string; approved: number; pending: number; percentage: number; color: string; icon: React.ReactNode }> = ({ title, approved, pending, percentage, color, icon }) => {
    return (
        <div className="bg-card dark:bg-dark-card p-2 sm:p-3 rounded-lg border border-border dark:border-dark-border transition-shadow hover:shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div className="flex items-center space-x-1.5 sm:space-x-2 w-full sm:w-auto">
                <div className="text-muted-foreground dark:text-dark-muted-foreground flex-shrink-0">{icon}</div>
                <div className="flex-1 min-w-0">
                    <p className="font-bold text-[10px] sm:text-xs text-foreground dark:text-dark-foreground">{title}</p>
                    <div className="flex flex-wrap gap-x-1.5 sm:gap-x-2 gap-y-0 text-[9px] sm:text-[10px] mt-0">
                        <p className="text-muted-foreground dark:text-dark-muted-foreground whitespace-nowrap">Aprov: <span className="font-semibold text-foreground dark:text-dark-foreground">{approved}</span></p>
                        {pending > 0 && <p className="text-muted-foreground dark:text-dark-muted-foreground whitespace-nowrap">Pend: <span className="font-semibold text-foreground dark:text-dark-foreground">{pending}</span></p>}
                    </div>
                </div>
            </div>
            <div className="flex-shrink-0 self-center sm:self-auto">
                <DonutChart percentage={percentage} color={color} size={32} strokeWidth={3} />
            </div>
        </div>
    );
}

const MainDashboard: React.FC<MainDashboardProps> = ({ dashboardData, financeReport, monthlyFinanceReport, paymentsReport, activeDateFilter, handleDateFilterChange, dateRange, granularGoalData }) => {

    const diasRestantes = useMemo(() => {
        const today = new Date();
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        return Math.max(0, endOfMonth.getDate() - today.getDate());
    }, []);

    const { approval } = paymentsReport || {};
    const { cartao, boleto, pix } = approval || {};

    const cardApproved = cartao?.approved || 0;
    const cardPending = cartao?.pending || 0;
    const cardRejected = cartao?.rejected || 0;
    const cardTotal = cardApproved + cardPending + cardRejected;
    const cardPercentage = cardTotal > 0 ? (cardApproved / cardTotal) * 100 : 0;

    const boletoApproved = boleto?.approved || 0;
    const boletoPending = boleto?.pending || 0;
    const boletoRejected = boleto?.rejected || 0;
    const boletoTotal = boletoApproved + boletoPending + boletoRejected;
    const boletoPercentage = boletoTotal > 0 ? (boletoApproved / boletoTotal) * 100 : 0;

    const pixApproved = pix?.approved || 0;
    const pixPending = pix?.pending || 0;
    const pixRejected = pix?.rejected || 0;
    const pixTotal = pixApproved + pixPending + pixRejected;
    const pixPercentage = pixTotal > 0 ? (pixApproved / pixTotal) * 100 : 0;

    return (
        <div className="space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-1.5">
                <DateFilter activeFilter={activeDateFilter} onFilterChange={handleDateFilterChange} initialDateRange={dateRange} />
            </div>

            <GoalBurnDownBanner goal={granularGoalData.month.goal} achieved={granularGoalData.month.achieved} diasRestantes={diasRestantes} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
                <div className="space-y-2.5 flex flex-col">
                    <KpiCard
                        title="Receita Líquida (Aprovada)"
                        value={formatCurrency(dashboardData.netRevenue)}
                        change={dashboardData.netRevenueChange}
                        secondaryText={`${formatNumber(dashboardData.ordersCount)} pedidos`}
                        icon={<DollarSignIcon className="w-5 h-5" />}
                        isPositiveChangeGood={true}
                    />
                    <KpiCard
                        title="ROAS (Retorno sobre Ads)"
                        value={`${formatDecimal(dashboardData.roas)}x`}
                        change={dashboardData.roasChange}
                        icon={<TrendingUpIcon className="w-5 h-5" />}
                        isPositiveChangeGood={true}
                    />
                </div>
                <div className="lg:col-span-2 h-full">
                    <ProfitWaterfall data={(monthlyFinanceReport || financeReport)?.waterfall} />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <KpiCard
                    title="Valor Médio do Pedido"
                    value={formatCurrency(dashboardData.avgTicket)}
                    change={dashboardData.avgTicketChange}
                    icon={<WalletIcon className="w-5 h-5" />}
                    isPositiveChangeGood={true}
                />
                <KpiCard
                    title="CPA (Custo por Pedido)"
                    value={formatCurrency(dashboardData.cpa)}
                    change={dashboardData.cpaChange}
                    icon={<PackageIcon className="w-5 h-5" />}
                    isPositiveChangeGood={false}
                />
                <KpiCard
                    title="Pedidos Pendentes"
                    value={formatNumber(dashboardData.pendingOrdersCount)}
                    secondaryText={formatCurrency(dashboardData.pendingOrdersValue)}
                    change={0}
                    icon={<ClockPendingIcon className="w-5 h-5" />}
                    isPositiveChangeGood={false}
                />
                <KpiCard
                    title="Lucro Líquido Final"
                    value={formatCurrency(dashboardData.netProfit)}
                    change={dashboardData.netProfitChange}
                    icon={<CoinsStackIcon className="w-5 h-5" />}
                    isPositiveChangeGood={true}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                <PaymentMethodCard title="Cartão de Crédito (Mês)" approved={cardApproved} pending={cardPending} percentage={cardPercentage} color="#4f46e5" icon={<CreditCardIcon className="w-6 h-6" />} />
                <PaymentMethodCard title="Boletos (Mês)" approved={boletoApproved} pending={boletoPending} percentage={boletoPercentage} color="#f97316" icon={<BarcodeIcon className="w-6 h-6" />} />
                <PaymentMethodCard title="Pix (Mês)" approved={pixApproved} pending={pixPending} percentage={pixPercentage} color="#8b5cf6" icon={<PixIcon className="w-6 h-6" />} />
            </div>


        </div>
    );
};

export default MainDashboard;