import React, { useMemo, useState } from 'react';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/formatting';
import {
    ClipboardCopyIcon,
    AlertTriangleIcon,
    CheckCircleIcon,
    DollarSignIcon,
    ClipboardListIcon,
    ChartIcon,
    CalculatorIcon
} from '@/components/icons';
import { OperationalCosts, DefaultTaxes, PlanningInputs } from '@/lib/types';

interface BreakEvenProps {
    operationalCosts: OperationalCosts;
    defaultTaxes: DefaultTaxes;
    planningInputs: PlanningInputs;
    onNavigateToOperational: () => void;
}

const BreakEvenDashboard: React.FC<BreakEvenProps> = ({
    operationalCosts,
    defaultTaxes,
    planningInputs,
    onNavigateToOperational
}) => {
    const [showCalculation, setShowCalculation] = useState(false);

    // Calcular custos fixos mensais
    const fixedCostsMonthly = useMemo(() => {
        const totalTeam = operationalCosts.team.reduce((sum, item) => sum + item.salary + item.charges, 0);
        const totalTools = operationalCosts.tools.reduce((sum, item) => sum + (item.period === 'anual' ? item.value / 12 : item.value), 0);
        const totalFixed =
            operationalCosts.fixedCosts.reduce((sum, item) => sum + item.value, 0) +
            totalTeam +
            totalTools +
            operationalCosts.infrastructure.reduce((sum, item) => sum + item.value, 0) +
            operationalCosts.otherVariableCosts.reduce((sum, item) => sum + item.value, 0);

        return totalFixed;
    }, [operationalCosts]);

    // Calcular custos variáveis (% da receita)
    const variableCostsPercentage = useMemo(() => {
        // CMV (Custo do Produto) - baseado no avgProductCost do planejamento
        const cmvPercent = planningInputs.avgProductCost > 0 && planningInputs.avgTicket > 0
            ? (planningInputs.avgProductCost / planningInputs.avgTicket) * 100
            : 0;

        // Marketing - baseado no marketingSpendPercentage do planejamento
        const marketingPercent = planningInputs.marketingSpendPercentage || 0;

        // Taxas e Impostos - soma das taxas padrão
        const taxesPercent = Object.values(defaultTaxes).reduce((sum, tax) => sum + tax, 0);

        return {
            cmv: cmvPercent,
            marketing: marketingPercent,
            taxes: taxesPercent,
            total: cmvPercent + marketingPercent + taxesPercent
        };
    }, [planningInputs, defaultTaxes]);

    // Verificar se todos os dados necessários estão preenchidos
    const hasAllData = useMemo(() => {
        const hasFixedCosts = fixedCostsMonthly > 0;
        const hasCMV = variableCostsPercentage.cmv > 0;
        const hasMarketing = variableCostsPercentage.marketing > 0;
        const hasTaxes = variableCostsPercentage.taxes > 0;
        const hasAvgTicket = planningInputs.avgTicket > 0;

        return hasFixedCosts && hasCMV && hasMarketing && hasTaxes && hasAvgTicket;
    }, [fixedCostsMonthly, variableCostsPercentage, planningInputs.avgTicket]);

    // Calcular Ponto de Equilíbrio
    const breakEvenCalculation = useMemo(() => {
        if (!hasAllData) {
            return {
                revenueNeeded: 0,
                ordersNeeded: 0,
                safetyMargin: 0,
                contributionMargin: 0
            };
        }

        // Margem de Contribuição = 100% - Custos Variáveis %
        const contributionMarginPercent = 100 - variableCostsPercentage.total;

        // Ponto de Equilíbrio em Faturamento = Custos Fixos / (Margem de Contribuição %)
        const revenueNeeded = contributionMarginPercent > 0
            ? (fixedCostsMonthly / (contributionMarginPercent / 100))
            : 0;

        // Ponto de Equilíbrio em Pedidos = Faturamento Necessário / Ticket Médio
        const ordersNeeded = planningInputs.avgTicket > 0
            ? revenueNeeded / planningInputs.avgTicket
            : 0;

        // Margem de Segurança = ((Faturamento Atual - Ponto de Equilíbrio) / Faturamento Atual) * 100
        const safetyMargin = planningInputs.revenueGoal > 0
            ? ((planningInputs.revenueGoal - revenueNeeded) / planningInputs.revenueGoal) * 100
            : 0;

        return {
            revenueNeeded,
            ordersNeeded,
            safetyMargin,
            contributionMargin: contributionMarginPercent
        };
    }, [hasAllData, fixedCostsMonthly, variableCostsPercentage.total, planningInputs]);

    // Dados faltantes
    const missingData = useMemo(() => {
        const missing: string[] = [];
        if (fixedCostsMonthly === 0) missing.push('Custos Fixos Mensais');
        if (variableCostsPercentage.cmv === 0) missing.push('CMV (Custo do Produto)');
        if (variableCostsPercentage.marketing === 0) missing.push('Marketing');
        if (variableCostsPercentage.taxes === 0) missing.push('Taxas e Impostos');
        if (planningInputs.avgTicket === 0) missing.push('Ticket Médio');
        return missing;
    }, [fixedCostsMonthly, variableCostsPercentage, planningInputs.avgTicket]);

    return (
        <div className="p-6 space-y-6">
            <div className="bg-card rounded-xl border border-border p-6">
                <div className="flex items-center gap-3 mb-2">
                    <ClipboardCopyIcon className="w-8 h-8 text-primary" />
                    <h2 className="text-2xl font-bold text-foreground">Ponto de Equilíbrio</h2>
                </div>
                <p className="text-sm text-muted-foreground mb-6">
                    Análise do ponto de equilíbrio financeiro do seu negócio
                </p>

                {/* Verificação de Dados */}
                {!hasAllData && (
                    <div className="bg-accent-orange/10 border-l-4 border-accent-orange text-accent-orange p-4 rounded-r-lg mb-6">
                        <div className="flex items-start gap-3">
                            <AlertTriangleIcon className="w-6 h-6 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                                <h4 className="font-bold mb-2">Dados Incompletos</h4>
                                <p className="text-sm mb-3">
                                    Para calcular o ponto de equilíbrio, você precisa preencher os seguintes dados no Controle Operacional:
                                </p>
                                <ul className="list-disc list-inside text-sm space-y-1 mb-4">
                                    {missingData.map((item, index) => (
                                        <li key={index}>{item}</li>
                                    ))}
                                </ul>
                                <button
                                    onClick={onNavigateToOperational}
                                    className="bg-accent-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-accent-orange/90 transition-colors"
                                >
                                    Ir para Controle Operacional
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Cards de Resultados */}
                {hasAllData && showCalculation && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        {/* Card: Ponto de Equilíbrio em Faturamento */}
                        <div className="bg-gradient-to-br from-background to-card-alt rounded-xl border border-border p-5 shadow-sm relative overflow-hidden group hover:border-primary/50 transition-colors">
                            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                                <DollarSignIcon className="w-16 h-16 text-primary" />
                            </div>
                            <div className="flex items-center justify-between mb-3 relative z-10">
                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Faturamento Necessário</span>
                                <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
                                    <DollarSignIcon className="w-4 h-4" />
                                </div>
                            </div>
                            <div className="text-3xl font-bold text-foreground mb-1 relative z-10">
                                {formatCurrency(breakEvenCalculation.revenueNeeded)}
                            </div>
                            <p className="text-xs text-muted-foreground relative z-10">Para cobrir todos os custos</p>
                        </div>

                        {/* Card: Ponto de Equilíbrio em Pedidos */}
                        <div className="bg-gradient-to-br from-background to-card-alt rounded-xl border border-border p-5 shadow-sm relative overflow-hidden group hover:border-blue-500/50 transition-colors">
                            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                                <ClipboardListIcon className="w-16 h-16 text-blue-500" />
                            </div>
                            <div className="flex items-center justify-between mb-3 relative z-10">
                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Pedidos Necessários</span>
                                <div className="p-1.5 bg-blue-500/10 rounded-lg text-blue-500">
                                    <ClipboardListIcon className="w-4 h-4" />
                                </div>
                            </div>
                            <div className="text-3xl font-bold text-foreground mb-1 relative z-10">
                                {formatNumber(Math.ceil(breakEvenCalculation.ordersNeeded))}
                            </div>
                            <p className="text-xs text-muted-foreground relative z-10">Quantidade mínima de vendas</p>
                        </div>

                        {/* Card: Margem de Segurança */}
                        <div className={`bg-gradient-to-br from-background to-card-alt rounded-xl border p-5 shadow-sm relative overflow-hidden group transition-colors ${breakEvenCalculation.safetyMargin > 0 ? 'border-accent-green/30 hover:border-accent-green' : 'border-accent-red/30 hover:border-accent-red'
                            }`}>
                            <div className={`absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity ${breakEvenCalculation.safetyMargin > 0 ? 'text-accent-green' : 'text-accent-red'
                                }`}>
                                <ChartIcon className="w-16 h-16" />
                            </div>
                            <div className="flex items-center justify-between mb-3 relative z-10">
                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Margem de Segurança</span>
                                <div className={`p-1.5 rounded-lg ${breakEvenCalculation.safetyMargin > 0 ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-red/10 text-accent-red'
                                    }`}>
                                    <ChartIcon className="w-4 h-4" />
                                </div>
                            </div>
                            <div className={`text-3xl font-bold mb-1 relative z-10 ${breakEvenCalculation.safetyMargin > 0 ? 'text-accent-green' : 'text-accent-red'
                                }`}>
                                {formatPercentage(breakEvenCalculation.safetyMargin)}
                            </div>
                            <p className="text-xs text-muted-foreground relative z-10">Distância do ponto de equilíbrio</p>
                        </div>
                    </div>
                )}

                {/* Seção de Custos */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    {/* Custos Fixos */}
                    <div className="bg-card rounded-xl border border-border overflow-hidden">
                        <div className="px-4 py-3 border-b border-border bg-card-alt/30 flex justify-between items-center">
                            <h3 className="text-sm font-bold text-foreground">Custos Fixos Mensais</h3>
                            <span className="text-xs font-medium px-2 py-1 bg-background rounded border border-border text-muted-foreground">Recorrente</span>
                        </div>
                        <div className="p-4 space-y-3">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-muted-foreground">Equipe e Salários</span>
                                <span className="font-medium text-foreground">
                                    {formatCurrency(operationalCosts.team.reduce((sum, item) => sum + item.salary + item.charges, 0))}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-muted-foreground">Ferramentas</span>
                                <span className="font-medium text-foreground">
                                    {formatCurrency(operationalCosts.tools.reduce((sum, item) => sum + (item.period === 'anual' ? item.value / 12 : item.value), 0))}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-muted-foreground">Infraestrutura</span>
                                <span className="font-medium text-foreground">
                                    {formatCurrency(operationalCosts.infrastructure.reduce((sum, item) => sum + item.value, 0))}
                                </span>
                            </div>
                            <div className="pt-3 mt-1 border-t border-border flex justify-between items-center">
                                <span className="font-bold text-foreground">Total Fixo</span>
                                <span className="font-bold text-lg text-foreground">{formatCurrency(fixedCostsMonthly)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Custos Variáveis */}
                    <div className="bg-card rounded-xl border border-border overflow-hidden">
                        <div className="px-4 py-3 border-b border-border bg-card-alt/30 flex justify-between items-center">
                            <h3 className="text-sm font-bold text-foreground">Custos Variáveis (% Receita)</h3>
                            <span className="text-xs font-medium px-2 py-1 bg-background rounded border border-border text-muted-foreground">Por Venda</span>
                        </div>
                        <div className="p-4 space-y-3">
                            <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">CMV (Custo do Produto)</span>
                                    <span className="font-medium text-foreground">{formatPercentage(variableCostsPercentage.cmv)}</span>
                                </div>
                                <div className="h-1.5 w-full bg-card-alt rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.min(100, variableCostsPercentage.cmv)}%` }}></div>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Marketing e Ads</span>
                                    <span className="font-medium text-foreground">{formatPercentage(variableCostsPercentage.marketing)}</span>
                                </div>
                                <div className="h-1.5 w-full bg-card-alt rounded-full overflow-hidden">
                                    <div className="h-full bg-purple-500 rounded-full" style={{ width: `${Math.min(100, variableCostsPercentage.marketing)}%` }}></div>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Taxas e Impostos</span>
                                    <span className="font-medium text-foreground">{formatPercentage(variableCostsPercentage.taxes)}</span>
                                </div>
                                <div className="h-1.5 w-full bg-card-alt rounded-full overflow-hidden">
                                    <div className="h-full bg-orange-500 rounded-full" style={{ width: `${Math.min(100, variableCostsPercentage.taxes)}%` }}></div>
                                </div>
                            </div>

                            <div className="pt-3 mt-1 border-t border-border flex justify-between items-center">
                                <span className="font-bold text-foreground">Total Variável</span>
                                <span className="font-bold text-lg text-foreground">{formatPercentage(variableCostsPercentage.total)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Botão de Calcular */}
                <div className="flex justify-center mb-6">
                    <button
                        onClick={() => setShowCalculation(true)}
                        disabled={!hasAllData}
                        className={`px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-lg ${hasAllData
                            ? 'bg-gradient-to-r from-primary to-blue-600 text-white hover:shadow-primary/25'
                            : 'bg-card-alt border border-border text-muted-foreground cursor-not-allowed'
                            }`}
                    >
                        {hasAllData ? (
                            <span className="flex items-center gap-2">
                                <CalculatorIcon className="w-6 h-6" />
                                Calcular Ponto de Equilíbrio
                            </span>
                        ) : 'Preencha todos os dados para calcular'}
                    </button>
                </div>

                {/* Análise e Recomendações */}
                {hasAllData && showCalculation && (
                    <div className="bg-gradient-to-r from-primary/10 to-blue-500/10 rounded-xl border border-primary/20 p-6">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-primary/20 rounded-full text-primary">
                                <CheckCircleIcon className="w-8 h-8" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-foreground mb-2">Análise Financeira</h3>
                                <p className="text-sm text-foreground/80 mb-4 leading-relaxed">
                                    O ponto de equilíbrio é o momento em que sua receita cobre todos os custos (fixos e variáveis).
                                    Acima deste ponto, você começa a ter lucro. Abaixo, está operando com prejuízo.
                                </p>
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-background/50 rounded-lg border border-primary/20">
                                    <span className="text-sm font-medium text-muted-foreground">Margem de Contribuição:</span>
                                    <span className="text-lg font-bold text-primary">{formatPercentage(breakEvenCalculation.contributionMargin)}</span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-2">
                                    Este é o percentual de cada venda que sobra para pagar os custos fixos e gerar lucro.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BreakEvenDashboard;
