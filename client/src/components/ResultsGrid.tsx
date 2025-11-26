import React from 'react';
import { PlanningResults } from '@/lib/types';
import { formatCurrency, formatNumber, formatDecimal } from '@/lib/formatting';
import {
    ArrowDownIcon,
    ArrowUpIcon,
    TargetIcon,
    UsersIcon,
    TrendingUpIcon,
    DollarSignIcon,
    MousePointerIcon,
    PiggyBankIcon,
} from './icons';
import Tooltip from './Tooltip';

interface KpiCardProps {
    title: string;
    fullTitle: string; // Full title for tooltip
    value: string;
    icon: React.ReactNode;
    change?: number;
    changeColor?: 'green' | 'red';
    iconColor?: string;
}

const KpiCard: React.FC<KpiCardProps> = ({ title, fullTitle, value, icon, change, changeColor, iconColor }) => {
    const hasChange = typeof change === 'number';
    const finalChangeColor = changeColor || (hasChange && change >= 0 ? 'green' : 'red');
    const changeColorClass = finalChangeColor === 'red' ? 'text-accent-red' : 'text-accent-green';

    return (
        <Tooltip text={fullTitle}>
            <div className="bg-card border-r last:border-r-0 border-border hover:bg-card-alt transition-colors p-3 h-full flex flex-col items-center justify-center text-center">
                <div className="flex items-center justify-center gap-1 mb-1.5">
                    <div className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-white flex-shrink-0" style={{ backgroundColor: iconColor }}>
                        <div className="w-2 h-2">
                            {icon}
                        </div>
                    </div>
                    <p className="font-semibold text-muted-foreground text-[11px] leading-none">{title}</p>
                </div>
                <p className="text-lg font-bold text-foreground leading-none">{value}</p>
                {hasChange && (
                    <div className="flex items-center justify-center gap-0.5 mt-1.5">
                        {change >= 0 ? <ArrowUpIcon className={`${changeColorClass} w-2.5 h-2.5`} /> : <ArrowDownIcon className={`${changeColorClass} w-2.5 h-2.5`} />}
                        <span className={`${changeColorClass} text-[10px] leading-none`}>{formatDecimal(Math.abs(change))}%</span>
                    </div>
                )}
            </div>
        </Tooltip>
    );
};


const ResultsGrid: React.FC<{ results: PlanningResults }> = ({ results }) => {
    const { orders, sessions, adSpend, roas, cps, idealCpa, contributionMargin } = results;

    const kpis = [
        { title: "Pedidos", fullTitle: "Pedidos Esperados", value: formatNumber(orders), icon: <TargetIcon />, iconColor: 'hsl(var(--accent-blue))' },
        { title: "Sessões", fullTitle: "Sessões Necessárias", value: formatNumber(sessions), icon: <UsersIcon />, iconColor: 'hsl(var(--accent-blue))' },
        { title: "Ads", fullTitle: "Investimento em Ads", value: formatCurrency(adSpend), icon: <TrendingUpIcon />, iconColor: 'hsl(var(--accent-orange))' },
        { title: "ROAS", fullTitle: "ROAS Esperado", value: formatDecimal(roas), icon: <DollarSignIcon />, iconColor: 'hsl(var(--accent-green))' },
        { title: "CPS", fullTitle: "CPS (Custo por Sessão)", value: formatCurrency(cps), icon: <MousePointerIcon />, iconColor: 'hsl(var(--accent-blue))' },
        { title: "CPA", fullTitle: "CPA Ideal", value: formatCurrency(idealCpa), icon: <PiggyBankIcon />, iconColor: 'hsl(var(--accent-orange))' },
        { title: "M.Contribuição", fullTitle: "Margem de Contribuição", value: formatCurrency(contributionMargin), icon: <PiggyBankIcon />, iconColor: 'hsl(var(--accent-green))' },
    ];


    return (
        <div className="m-0">
            <h2 className="text-sm font-bold text-foreground mb-2 m-0">Resultados do Planejamento</h2>
            <div className="flex overflow-hidden rounded-lg border border-border">
                {kpis.map((kpi, index) => (
                    <div key={index} className="flex-1 min-w-0">
                        <KpiCard
                            title={kpi.title}
                            fullTitle={kpi.fullTitle}
                            value={kpi.value}
                            icon={kpi.icon}
                            iconColor={kpi.iconColor}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ResultsGrid;