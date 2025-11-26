import React, { useState, useEffect, useMemo } from 'react';
import { PlanningInputs, PlanningResults } from '@/lib/types';
import InputGroup from './InputGroup';
import ResultsGrid from './ResultsGrid';
import BreakdownTable from './BreakdownTable';
import ScenarioSimulator from './ScenarioSimulator';
import { AlertTriangleIcon, CheckCircleIcon } from './icons';

interface PlanningDashboardProps {
    monthlyPlans: Record<number, PlanningInputs>;
    onSavePlan: (monthIndex: number, planInputs: PlanningInputs) => void;
    onDeletePlan: (monthIndex: number) => void;
    showToast: (message: string, type: 'success' | 'error') => void;
}

const safeDivide = (n: number, d: number) => (d === 0 || isNaN(d) || !isFinite(d)) ? 0 : n / d;

const PlanningDashboard: React.FC<PlanningDashboardProps> = ({ monthlyPlans, onSavePlan, onDeletePlan, showToast }) => {
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());

    const defaultInputs: PlanningInputs = {
        revenueGoal: 50000, conversionRate: 1.05, avgTicket: 164.14, avgProductCost: 35,
        checkoutFee: 1.00, paymentGatewayFee: 4.99, taxRate: 6.00, marketingSpendPercentage: 22.5,
    };

    const [currentInputs, setCurrentInputs] = useState<PlanningInputs>(monthlyPlans[selectedMonth] || defaultInputs);
    const hasSavedPlan = monthlyPlans[selectedMonth] !== undefined;
    const [showSimulator, setShowSimulator] = useState(false);

    useEffect(() => {
        setCurrentInputs(monthlyPlans[selectedMonth] || defaultInputs);
    }, [selectedMonth, monthlyPlans]);

    const handleInputChange = (name: keyof PlanningInputs, value: number) => {
        setCurrentInputs(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        onSavePlan(selectedMonth, currentInputs);
    };

    const handleDelete = () => {
        const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
        if (window.confirm(`Tem certeza que deseja excluir o planejamento de ${monthNames[selectedMonth]}?`)) {
            onDeletePlan(selectedMonth);
            showToast(`Planejamento de ${monthNames[selectedMonth]} excluído!`, 'success');
        }
    };

    const handleApplyScenario = (scenarioInputs: PlanningInputs) => {
        setCurrentInputs(scenarioInputs);
        setShowSimulator(false);
        showToast('Cenário aplicado com sucesso!', 'success');
    };

    const currentResults = useMemo<PlanningResults>(() => {
        const { revenueGoal, conversionRate, avgTicket, avgProductCost, checkoutFee, paymentGatewayFee, taxRate, marketingSpendPercentage } = currentInputs;
        if (avgTicket === 0) {
            return { revenue: revenueGoal, orders: 0, sessions: 0, adSpend: 0, cps: 0, roas: 0, idealCpa: 0, contributionMargin: 0, profitMargin: 0 };
        }
        const orders = safeDivide(revenueGoal, avgTicket);
        const sessions = safeDivide(orders, (conversionRate / 100));
        const adSpend = revenueGoal * (marketingSpendPercentage / 100);
        const totalVariableCostPerOrder =
            avgProductCost +
            (avgTicket * (checkoutFee / 100)) +
            (avgTicket * (paymentGatewayFee / 100)) +
            (avgTicket * (taxRate / 100));
        const mcPerOrder = avgTicket - totalVariableCostPerOrder;
        const totalMcBeforeAds = mcPerOrder * orders;
        const contributionMargin = totalMcBeforeAds - adSpend;
        return {
            revenue: revenueGoal, orders, sessions, adSpend,
            cps: safeDivide(adSpend, sessions),
            roas: safeDivide(revenueGoal, adSpend),
            idealCpa: mcPerOrder,
            contributionMargin,
            profitMargin: safeDivide(contributionMargin, revenueGoal) * 100,
        };
    }, [currentInputs]);

    const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
    const currentMonthName = monthNames[selectedMonth];

    return (
        <div className="flex flex-col h-full">
            <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-4 gap-3 pb-3 border-b-2 border-border flex-shrink-0">
                <div className="flex-1">
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-foreground tracking-tight">
                            Planejamento Mensal - {currentMonthName}
                        </h1>
                        {hasSavedPlan && (
                            <span className="px-3 py-1 bg-accent-green/20 text-accent-green text-sm font-semibold rounded">
                                Salvo
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">Crie um plano tático para um mês específico.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <select
                        value={selectedMonth}
                        onChange={e => setSelectedMonth(parseInt(e.target.value))}
                        className="bg-card border-2 border-border rounded-lg px-4 py-2.5 font-semibold text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                        {monthNames.map((month, index) => (
                            <option key={month} value={index}>{month}</option>
                        ))}
                    </select>
                    <button onClick={handleSave} className="px-4 py-2.5 bg-primary text-primary-foreground font-semibold text-sm rounded-lg hover:bg-primary/90 transition-colors">
                        Salvar Plano
                    </button>
                    {hasSavedPlan && (
                        <button onClick={handleDelete} className="px-4 py-2.5 bg-accent-red/10 text-accent-red border-2 border-accent-red/20 font-semibold text-sm rounded-lg hover:bg-accent-red/20 transition-colors">
                            Excluir
                        </button>
                    )}
                </div>
            </header>

            {/* Alertas de Viabilidade */}
            <div className="flex-shrink-0">
                {currentResults.profitMargin < 10 && (
                    <div className="bg-accent-red/10 border-l-4 border-accent-red text-accent-red p-4 rounded-r-lg mb-3">
                        <div className="flex items-start gap-3">
                            <AlertTriangleIcon className="w-6 h-6 flex-shrink-0 mt-0.5" />
                            <div>
                                <h4 className="font-bold text-base mb-1">⚠️ Margem Muito Baixa</h4>
                                <p className="text-sm">
                                    Margem em {currentResults.profitMargin.toFixed(1)}%, abaixo do recomendado (10%).
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {currentResults.roas < 2 && (
                    <div className="bg-accent-orange/10 border-l-4 border-accent-orange text-accent-orange p-4 rounded-r-lg mb-3">
                        <div className="flex items-start gap-3">
                            <AlertTriangleIcon className="w-6 h-6 flex-shrink-0 mt-0.5" />
                            <div>
                                <h4 className="font-bold text-base mb-1">⚠️ ROAS Abaixo do Ideal</h4>
                                <p className="text-sm">
                                    ROAS em {currentResults.roas.toFixed(2)}x, abaixo do recomendado (2x).
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {currentResults.profitMargin >= 20 && currentResults.roas >= 3 && (
                    <div className="bg-accent-green/10 border-l-4 border-accent-green text-accent-green p-4 rounded-r-lg mb-3">
                        <div className="flex items-start gap-3">
                            <CheckCircleIcon className="w-6 h-6 flex-shrink-0 mt-0.5" />
                            <div>
                                <h4 className="font-bold text-base mb-1">✅ Planejamento Saudável</h4>
                                <p className="text-sm">
                                    Margem de {currentResults.profitMargin.toFixed(1)}% e ROAS de {currentResults.roas.toFixed(2)}x.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Simulador de Cenários */}
            {/* TODO: Re-enable ScenarioSimulator after fixing props compatibility 
            {showSimulator && (
                <ScenarioSimulator
                    baseInputs={currentInputs}
                    baseResults={currentResults}
                    onApplyScenario={handleApplyScenario}
                />
            )}
            */}

            <div className="flex-1 min-h-0">
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 h-full">
                    <div className="xl:col-span-1 overflow-y-auto">
                        <InputGroup inputs={currentInputs} results={currentResults} handleInputChange={handleInputChange} />
                    </div>
                    <div className="xl:col-span-2 space-y-2 overflow-y-auto">
                        <BreakdownTable inputs={currentInputs} results={currentResults} />
                        <ResultsGrid results={currentResults} />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PlanningDashboard;