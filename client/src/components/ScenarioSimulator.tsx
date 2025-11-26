import React, { useState, useMemo } from 'react';
import { PlanningInputs, OperationalCosts, DefaultTaxes } from '@/lib/types';
import { formatCurrency, formatPercentage, formatNumber } from '@/lib/formatting';
import { TrendingUpIcon, TrendingDownIcon, RefreshIcon } from './icons';

interface ScenarioSimulatorProps {
    planningInputs: PlanningInputs;
    operationalCosts: OperationalCosts;
    defaultTaxes: DefaultTaxes;
}

type ScenarioType = 'ticket' | 'ads' | 'cmv' | 'conversion' | 'team';

const ScenarioSimulator: React.FC<ScenarioSimulatorProps> = ({
    planningInputs,
    operationalCosts,
    defaultTaxes
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedScenario, setSelectedScenario] = useState<ScenarioType>('ticket');
    const [variation, setVariation] = useState(10); // % de variação

    // Cálculo do cenário base
    const baseScenario = useMemo(() => {
        const totalFixedCosts =
            operationalCosts.fixedCosts.reduce((sum, item) => sum + (item.value || 0), 0) +
            operationalCosts.team.reduce((sum, item) => sum + (item.salary || 0) + (item.charges || 0), 0) +
            operationalCosts.tools.reduce((sum, item) => sum + (item.period === 'anual' ? (item.value || 0) / 12 : (item.value || 0)), 0) +
            operationalCosts.infrastructure.reduce((sum, item) => sum + (item.value || 0), 0) +
            operationalCosts.otherVariableCosts.reduce((sum, item) => sum + (item.value || 0), 0);

        const revenue = planningInputs.revenueGoal;
        const orders = revenue / planningInputs.avgTicket;
        const cmv = orders * planningInputs.avgProductCost;
        const marketing = revenue * (planningInputs.marketingSpendPercentage / 100);
        const totalTaxes = Object.values(defaultTaxes).reduce((a, b) => a + b, 0);
        const taxes = revenue * (totalTaxes / 100);
        const totalVariableCosts = cmv + marketing + taxes;
        const grossProfit = revenue - totalVariableCosts;
        const netProfit = grossProfit - totalFixedCosts;
        const margin = (netProfit / revenue) * 100;

        return {
            revenue,
            orders,
            cmv,
            marketing,
            taxes,
            totalVariableCosts,
            totalFixedCosts,
            grossProfit,
            netProfit,
            margin
        };
    }, [planningInputs, operationalCosts, defaultTaxes]);

    // Cálculo do cenário simulado
    const simulatedScenario = useMemo(() => {
        let newInputs = { ...planningInputs };
        const factor = variation / 100;

        switch (selectedScenario) {
            case 'ticket':
                newInputs.avgTicket = planningInputs.avgTicket * (1 + factor);
                break;
            case 'ads':
                newInputs.marketingSpendPercentage = planningInputs.marketingSpendPercentage * (1 + factor);
                break;
            case 'cmv':
                newInputs.avgProductCost = planningInputs.avgProductCost * (1 + factor);
                break;
            case 'conversion':
                newInputs.conversionRate = planningInputs.conversionRate * (1 + factor);
                break;
            case 'team':
                // Simula adição/redução de pessoal
                const teamCostChange = 8000 * (variation / 100); // Assumindo ~R$ 8k por pessoa
                const newTeamCost = operationalCosts.team.reduce((sum, item) => sum + item.salary + item.charges, 0) + teamCostChange;
                break;
        }

        const totalFixedCosts =
            operationalCosts.fixedCosts.reduce((sum, item) => sum + (item.value || 0), 0) +
            operationalCosts.team.reduce((sum, item) => sum + (item.salary || 0) + (item.charges || 0), 0) +
            operationalCosts.tools.reduce((sum, item) => sum + (item.period === 'anual' ? (item.value || 0) / 12 : (item.value || 0)), 0) +
            operationalCosts.infrastructure.reduce((sum, item) => sum + (item.value || 0), 0) +
            operationalCosts.otherVariableCosts.reduce((sum, item) => sum + (item.value || 0), 0);

        const revenue = newInputs.revenueGoal;
        const orders = revenue / newInputs.avgTicket;
        const cmv = orders * newInputs.avgProductCost;
        const marketing = revenue * (newInputs.marketingSpendPercentage / 100);
        const totalTaxes = Object.values(defaultTaxes).reduce((a, b) => a + b, 0);
        const taxes = revenue * (totalTaxes / 100);
        const totalVariableCosts = cmv + marketing + taxes;
        const grossProfit = revenue - totalVariableCosts;
        const netProfit = grossProfit - totalFixedCosts;
        const margin = (netProfit / revenue) * 100;

        return {
            revenue,
            orders,
            cmv,
            marketing,
            taxes,
            totalVariableCosts,
            totalFixedCosts,
            grossProfit,
            netProfit,
            margin
        };
    }, [selectedScenario, variation, planningInputs, operationalCosts, defaultTaxes]);

    const scenarios = [
        { id: 'ticket' as ScenarioType, label: 'Ticket Médio', unit: 'R$' },
        { id: 'ads' as ScenarioType, label: 'Investimento em Ads', unit: '%' },
        { id: 'cmv' as ScenarioType, label: 'Custo do Produto (CMV)', unit: 'R$' },
        { id: 'conversion' as ScenarioType, label: 'Taxa de Conversão', unit: '%' },
        { id: 'team' as ScenarioType, label: 'Tamanho da Equipe', unit: 'pessoas' }
    ];

    const ComparisonRow: React.FC<{ label: string; base: number; simulated: number; isCurrency?: boolean }> = ({
        label,
        base,
        simulated,
        isCurrency = true
    }) => {
        const diff = simulated - base;
        const diffPercentage = base !== 0 ? (diff / base) * 100 : 0;
        const isPositive = diff > 0;

        return (
            <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
                <span className="text-sm text-muted-foreground">{label}</span>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-foreground font-medium">
                        {isCurrency ? formatCurrency(base) : formatNumber(base, 0)}
                    </span>
                    <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                    <span className={`text-sm font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                        {isCurrency ? formatCurrency(simulated) : formatNumber(simulated, 0)}
                    </span>
                    <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${isPositive ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'
                        }`}>
                        {isPositive ? <TrendingUpIcon className="w-3 h-3" /> : <TrendingDownIcon className="w-3 h-3" />}
                        {diffPercentage > 0 ? '+' : ''}{diffPercentage.toFixed(1)}%
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="px-6 py-3 bg-gradient-to-r from-primary to-blue-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center gap-2"
            >
                <RefreshIcon className="w-5 h-5" />
                Simular Cenários "E se..."
            </button>

            {isOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-card rounded-xl border border-border shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
                        {/* Header */}
                        <div className="p-6 border-b border-border bg-gradient-to-r from-card to-card-alt">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold text-foreground">Simulador de Cenários</h2>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Teste ideias antes de executar e veja o impacto nos seus resultados
                                    </p>
                                </div>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 hover:bg-card-alt rounded-lg transition-colors"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6">
                            {/* Scenario Selector */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-foreground mb-3">
                                    O que você quer testar?
                                </label>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {scenarios.map((scenario) => (
                                        <button
                                            key={scenario.id}
                                            onClick={() => setSelectedScenario(scenario.id)}
                                            className={`p-4 rounded-lg border-2 transition-all text-left ${selectedScenario === scenario.id
                                                    ? 'border-primary bg-primary/5'
                                                    : 'border-border hover:border-primary/50'
                                                }`}
                                        >
                                            <span className="text-sm font-semibold text-foreground block">
                                                {scenario.label}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Variation Slider */}
                            <div className="mb-6 p-4 bg-card-alt/30 rounded-lg border border-border">
                                <div className="flex items-center justify-between mb-3">
                                    <label className="text-sm font-medium text-foreground">
                                        Variação
                                    </label>
                                    <span className="text-2xl font-bold text-primary">
                                        {variation > 0 ? '+' : ''}{variation}%
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min="-50"
                                    max="50"
                                    value={variation}
                                    onChange={(e) => setVariation(Number(e.target.value))}
                                    className="w-full h-2 bg-border rounded-lg appearance-none cursor-pointer"
                                />
                                <div className="flex justify-between text-xs text-muted-foreground mt-2">
                                    <span>-50%</span>
                                    <span>0%</span>
                                    <span>+50%</span>
                                </div>
                            </div>

                            {/* Comparison */}
                            <div className="grid md:grid-cols-2 gap-6">
                                {/* Base Scenario */}
                                <div className="bg-card-alt/10 rounded-lg border border-border p-4">
                                    <h3 className="text-lg font-bold text-foreground mb-4">Cenário Atual</h3>
                                    <div className="space-y-2">
                                        <div className="flex justify-between py-2">
                                            <span className="text-sm text-muted-foreground">Receita</span>
                                            <span className="text-sm font-semibold text-foreground">{formatCurrency(baseScenario.revenue)}</span>
                                        </div>
                                        <div className="flex justify-between py-2">
                                            <span className="text-sm text-muted-foreground">Lucro Líquido</span>
                                            <span className="text-sm font-semibold text-foreground">{formatCurrency(baseScenario.netProfit)}</span>
                                        </div>
                                        <div className="flex justify-between py-2">
                                            <span className="text-sm text-muted-foreground">Margem</span>
                                            <span className="text-sm font-semibold text-foreground">{formatPercentage(baseScenario.margin)}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Simulated Scenario */}
                                <div className="bg-gradient-to-br from-primary/5 to-blue-500/5 rounded-lg border-2 border-primary/30 p-4">
                                    <h3 className="text-lg font-bold text-foreground mb-4">Cenário Simulado</h3>
                                    <div className="space-y-2">
                                        <div className="flex justify-between py-2">
                                            <span className="text-sm text-muted-foreground">Receita</span>
                                            <span className="text-sm font-semibold text-primary">{formatCurrency(simulatedScenario.revenue)}</span>
                                        </div>
                                        <div className="flex justify-between py-2">
                                            <span className="text-sm text-muted-foreground">Lucro Líquido</span>
                                            <span className="text-sm font-semibold text-primary">{formatCurrency(simulatedScenario.netProfit)}</span>
                                        </div>
                                        <div className="flex justify-between py-2">
                                            <span className="text-sm text-muted-foreground">Margem</span>
                                            <span className="text-sm font-semibold text-primary">{formatPercentage(simulatedScenario.margin)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Detailed Comparison */}
                            <div className="mt-6 p-5 bg-card rounded-lg border border-border">
                                <h3 className="text-lg font-bold text-foreground mb-4">Comparação Detalhada</h3>
                                <ComparisonRow label="Receita Total" base={baseScenario.revenue} simulated={simulatedScenario.revenue} />
                                <ComparisonRow label="Pedidos" base={baseScenario.orders} simulated={simulatedScenario.orders} isCurrency={false} />
                                <ComparisonRow label="CMV" base={baseScenario.cmv} simulated={simulatedScenario.cmv} />
                                <ComparisonRow label="Marketing" base={baseScenario.marketing} simulated={simulatedScenario.marketing} />
                                <ComparisonRow label="Lucro Bruto" base={baseScenario.grossProfit} simulated={simulatedScenario.grossProfit} />
                                <ComparisonRow label="Lucro Líquido" base={baseScenario.netProfit} simulated={simulatedScenario.netProfit} />
                            </div>

                            {/* Recommendation */}
                            {simulatedScenario.netProfit > baseScenario.netProfit && (
                                <div className="mt-6 p-4 bg-green-500/10 border-l-4 border-green-500 rounded-r-lg">
                                    <div className="flex items-start gap-3">
                                        <TrendingUpIcon className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <h4 className="font-bold text-sm text-green-600">Recomendação Positiva</h4>
                                            <p className="text-sm text-foreground mt-1">
                                                Este cenário pode aumentar seu lucro em {formatCurrency(simulatedScenario.netProfit - baseScenario.netProfit)}.
                                                Vale a pena testar essa estratégia!
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {simulatedScenario.netProfit < baseScenario.netProfit && (
                                <div className="mt-6 p-4 bg-red-500/10 border-l-4 border-red-500 rounded-r-lg">
                                    <div className="flex items-start gap-3">
                                        <TrendingDownIcon className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <h4 className="font-bold text-sm text-red-600">Atenção!</h4>
                                            <p className="text-sm text-foreground mt-1">
                                                Este cenário pode reduzir seu lucro em {formatCurrency(Math.abs(simulatedScenario.netProfit - baseScenario.netProfit))}.
                                                Considere alternativas antes de implementar.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ScenarioSimulator;
