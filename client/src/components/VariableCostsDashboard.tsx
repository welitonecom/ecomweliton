import React, { useState, useMemo } from 'react';
// @google/genai-codelab-fix: Remove .ts extension from import
import { VariableCosts, ProductCost, OtherVariableCost, PlanningInputs } from '@/lib/types';
// @google/genai-codelab-fix: Remove .ts extension from import
import { formatCurrency, formatPercentage, formatNumber, formatDecimal } from '@/lib/formatting';
// @google/genai-codelab-fix: Remove .tsx extension from import
import { PencilIcon, Trash2Icon, PlusCircleIcon, DollarSignIcon, PiggyBankIcon, PercentageIcon, AlertTriangleIcon, CheckIcon, PackageIcon } from './icons';

interface VariableCostsDashboardProps {
  initialCosts: VariableCosts;
  planningInputs: PlanningInputs;
  onSave: (newCosts: VariableCosts) => void;
  showToast: (message: string, type: 'success' | 'error') => void;
}

const KpiCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-card p-4 rounded-xl border border-border">
        <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary-soft text-primary">{icon}</div>
            <div>
                <p className="text-sm font-semibold text-muted-foreground">{title}</p>
                <p className="text-2xl font-bold text-foreground">{value}</p>
            </div>
        </div>
    </div>
);

const SectionCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-card p-6 rounded-xl border border-border">
        <h3 className="text-lg font-bold text-foreground mb-4">{title}</h3>
        {children}
    </div>
);

const VariableCostsDashboard: React.FC<VariableCostsDashboardProps> = ({ initialCosts, planningInputs, onSave, showToast }) => {
    const [costs, setCosts] = useState<VariableCosts>(initialCosts);

    const { summary, mc } = useMemo(() => {
        const ticketMedio = planningInputs.avgTicket;
        const mainProduct = costs.cogs.find(p => p.name === costs.mainProductName) || costs.cogs[0];
        const cogsCost = mainProduct ? mainProduct.cost : 0;

        const fixedVariableCosts = 
            (costs.subsidizedShipping || 0) +
            (costs.paymentFeeFixed || 0) +
            (costs.packagingCost || 0) +
            (costs.logisticsCost || 0) +
            (costs.returnsCost || 0) +
            (costs.lossDamageCost || 0) +
            costs.otherCosts.filter(c => c.type === 'fixed').reduce((sum, item) => sum + item.value, 0);

        const percentageVariableCosts = 
            ((costs.paymentFeePercentage || 0) / 100) +
            ((costs.taxPercentage || 0) / 100) +
            (costs.otherCosts.filter((c: any) => c.type === 'percentage').reduce((sum: number, item: any) => sum + item.value, 0) / 100);

        const totalVariableCost = cogsCost + fixedVariableCosts + (ticketMedio * percentageVariableCosts);
        
        const mcReais = ticketMedio - totalVariableCost;
        const mcPercent = ticketMedio > 0 ? (mcReais / ticketMedio) * 100 : 0;
        
        const ordersNeeded = (planningInputs.revenueGoal * 12) > 0 && mcReais > 0 ? ((planningInputs.revenueGoal * 12 * 0.2) / mcReais) : 0; // Simplified profit goal for demo

        return {
            summary: {
                totalVariableCost,
                ordersNeededMonthly: ordersNeeded / 12,
            },
            mc: {
                mcReais,
                mcPercent,
            }
        };
    }, [costs, planningInputs]);

    const handleUpdate = <T extends keyof VariableCosts>(field: T, value: VariableCosts[T]) => {
        setCosts((prev: any) => ({ ...prev, [field]: value }));
    };

    const handleSave = () => {
        onSave(costs);
    };

    return (
        <div className="space-y-8">
            <header className="mb-4">
                <h1 className="text-3xl font-bold text-foreground">Custos Variáveis por Pedido</h1>
                <p className="text-base text-muted-foreground mt-1">Gerencie todos os custos que incidem sobre cada venda para um cálculo preciso da Margem de Contribuição.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <KpiCard title="Custo Total / Pedido" value={formatCurrency(summary.totalVariableCost)} icon={<PackageIcon />} />
                <KpiCard title="Margem / Pedido (R$)" value={formatCurrency(mc.mcReais)} icon={<DollarSignIcon />} />
                <KpiCard title="Margem / Pedido (%)" value={formatPercentage(mc.mcPercent)} icon={<PercentageIcon />} />
                <KpiCard title="Lucro Líquido / Pedido" value={formatCurrency(0)} icon={<PiggyBankIcon />} />
                <KpiCard title="Pedidos / Mês (Meta)" value={formatNumber(summary.ordersNeededMonthly)} icon={<CheckIcon />} />
            </div>

            <SectionCard title="Resumo da Margem de Contribuição">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                    <div className="text-center p-4 bg-background rounded-lg">
                        <p className="text-sm text-muted-foreground">Ticket Médio</p>
                        <p className="text-2xl font-bold">{formatCurrency(planningInputs.avgTicket)}</p>
                    </div>
                    <div className="text-center text-2xl font-bold text-muted-foreground">-</div>
                    <div className="text-center p-4 bg-background rounded-lg">
                        <p className="text-sm text-muted-foreground">Custos Variáveis Totais</p>
                        <p className="text-2xl font-bold">{formatCurrency(summary.totalVariableCost)}</p>
                    </div>
                    <div className="text-center p-4 rounded-lg" style={{ backgroundColor: mc.mcPercent < 25 ? '#dc26261A' : '#16a34a1A' }}>
                        <p className="text-sm" style={{ color: mc.mcPercent < 25 ? '#dc2626' : '#16a34a' }}>Margem de Contribuição</p>
                        <p className="text-2xl font-bold" style={{ color: mc.mcPercent < 25 ? '#dc2626' : '#16a34a' }}>{formatCurrency(mc.mcReais)} ({formatPercentage(mc.mcPercent)})</p>
                    </div>
                </div>
                 <div className="text-center mt-4 text-sm text-muted-foreground">Esta é a quantia que SOBRA a cada pedido para pagar seu custo operacional e gerar lucro.</div>
                {mc.mcPercent < 25 && <div className="mt-4 p-3 bg-accent-red/10 text-accent-red rounded-lg text-center font-semibold text-sm flex items-center justify-center gap-2"><AlertTriangleIcon className="w-5 h-5" /> Sua margem está muito baixa e pode inviabilizar o lucro anual. Considere melhorar preço ou renegociar custos.</div>}
                {mc.mcPercent > 35 && <div className="mt-4 p-3 bg-accent-green/10 text-accent-green rounded-lg text-center font-semibold text-sm flex items-center justify-center gap-2"><CheckIcon className="w-5 h-5" /> Margem saudável para escalar.</div>}
            </SectionCard>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-8">
                    <SectionCard title="1. Custo do Produto (COGS)">
                        {costs.cogs.map((p: any) => (
                            <div key={p.id} className="flex items-center gap-2">
                                <input type="text" value={p.name} className="flex-grow bg-background p-2 rounded-md" />
                                <input type="number" value={p.cost} className="w-24 bg-background p-2 rounded-md text-right" />
                                <input type="number" value={p.salePrice} className="w-24 bg-background p-2 rounded-md text-right" />
                            </div>
                        ))}
                    </SectionCard>
                    <SectionCard title="2. Frete Subsidiado">
                         <div className="flex items-center justify-between">
                            <span>Valor médio pago por pedido (R$)</span>
                            <input type="number" value={costs.subsidizedShipping} onChange={e => handleUpdate('subsidizedShipping', parseFloat(e.target.value) || 0)} className="w-28 text-right bg-background p-2 rounded-md" />
                        </div>
                    </SectionCard>
                    <SectionCard title="3. Taxas do Pagamento">
                         <div className="flex items-center justify-between mb-2">
                            <span>Taxa percentual do gateway (%)</span>
                            <input type="number" value={costs.paymentFeePercentage} onChange={e => handleUpdate('paymentFeePercentage', parseFloat(e.target.value) || 0)} className="w-28 text-right bg-background p-2 rounded-md" />
                        </div>
                         <div className="flex items-center justify-between">
                            <span>Taxa fixa por transação (R$)</span>
                            <input type="number" value={costs.paymentFeeFixed} onChange={e => handleUpdate('paymentFeeFixed', parseFloat(e.target.value) || 0)} className="w-28 text-right bg-background p-2 rounded-md" />
                        </div>
                    </SectionCard>
                </div>
                 <div className="space-y-8">
                    <SectionCard title="4. Impostos por Pedido">
                         <div className="flex items-center justify-between">
                            <span>Percentual de impostos sobre faturamento (%)</span>
                            <input type="number" value={costs.taxPercentage} onChange={e => handleUpdate('taxPercentage', parseFloat(e.target.value) || 0)} className="w-28 text-right bg-background p-2 rounded-md" />
                        </div>
                    </SectionCard>
                    <SectionCard title="5. Embalagem e Logística">
                        <div className="space-y-2">
                             <div className="flex items-center justify-between"><span>Embalagem por pedido (caixa, fita, etc)</span><input type="number" value={costs.packagingCost} onChange={e => handleUpdate('packagingCost', parseFloat(e.target.value) || 0)} className="w-28 text-right bg-background p-2 rounded-md" /></div>
                             <div className="flex items-center justify-between"><span>Picking/Packing (fulfillment)</span><input type="number" value={costs.logisticsCost} onChange={e => handleUpdate('logisticsCost', parseFloat(e.target.value) || 0)} className="w-28 text-right bg-background p-2 rounded-md" /></div>
                             <div className="flex items-center justify-between"><span>Custo médio com devoluções/trocas</span><input type="number" value={costs.returnsCost} onChange={e => handleUpdate('returnsCost', parseFloat(e.target.value) || 0)} className="w-28 text-right bg-background p-2 rounded-md" /></div>
                             <div className="flex items-center justify-between"><span>Custo médio de perda/dano</span><input type="number" value={costs.lossDamageCost} onChange={e => handleUpdate('lossDamageCost', parseFloat(e.target.value) || 0)} className="w-28 text-right bg-background p-2 rounded-md" /></div>
                        </div>
                    </SectionCard>
                    <SectionCard title="6. Outros Custos Variáveis">
                        {/* Placeholder for other costs */}
                         <button className="mt-4 flex items-center gap-2 text-sm font-semibold text-primary"><PlusCircleIcon className="w-5 h-5" /> Adicionar Outro Custo Variável</button>
                    </SectionCard>
                </div>
            </div>
            
            <div className="flex justify-end items-center gap-4 mt-8 pt-6 border-t border-border">
                <button onClick={handleSave} className="px-8 py-3 text-base font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90">Salvar Alterações e Recalcular</button>
            </div>
        </div>
    );
};

export default VariableCostsDashboard;