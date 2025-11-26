import React, { useState, useMemo, useEffect } from 'react';
// @google/genai-codelab-fix: Remove .ts extension from import
import { OperationalCosts, CostItem, TeamMember, Tool, PlanningInputs, DefaultTaxes } from '@/lib/types';
// @google/genai-codelab-fix: Remove .ts extension from import
import { formatCurrency, formatPercentage, formatNumber } from '@/lib/formatting';
// @google/genai-codelab-fix: Remove .tsx extension from import
import { PencilIcon, Trash2Icon, PlusCircleIcon, DollarSignIcon, UsersIcon, PiggyBankIcon, PercentageIcon, CheckIcon, CloseIcon, AlertTriangleIcon, PackageIcon } from './icons';

interface OperationalControlDashboardProps {
    initialCosts: OperationalCosts;
    initialTaxes: DefaultTaxes;
    planningInputs: PlanningInputs;
    onSave: (newCosts: OperationalCosts, newTaxes: DefaultTaxes) => void;
    showToast: (message: string, type: 'success' | 'error') => void;
}

const KpiCard: React.FC<{ title: string; value: string; icon: React.ReactNode; tooltip: string }> = ({ title, value, icon, tooltip }) => (
    <div className="bg-card p-4 rounded-xl border border-border relative group hover:shadow-md transition-all duration-200">
        <div className="flex items-start justify-between mb-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</p>
            <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
                {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { className: "w-4 h-4" }) : icon}
            </div>
        </div>
        <div className="flex items-center space-x-2">
            <p className="text-xl font-bold text-foreground">{value}</p>
        </div>
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 text-xs bg-popover text-popover-foreground px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg border border-border whitespace-nowrap z-50">
            {tooltip}
        </div>
    </div>
);

const SectionCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-border bg-card-alt/30">
            <h3 className="text-sm font-bold text-foreground">{title}</h3>
        </div>
        <div className="p-4">
            {children}
        </div>
    </div>
);

const CurrencyInput: React.FC<{
    value: number;
    onChange: (value: number) => void;
    className?: string;
    placeholder?: string;
}> = ({ value, onChange, className, placeholder }) => {
    // Formata o valor inicial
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

        // Remove tudo que não é dígito
        const digits = inputValue.replace(/\D/g, '');

        if (digits === '') {
            setDisplayValue('');
            onChange(0);
            return;
        }

        // Converte para número (considerando os últimos 2 dígitos como centavos)
        const numberValue = parseInt(digits) / 100;

        // Atualiza o valor exibido formatado
        setDisplayValue(numberValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

        // Propaga a mudança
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

const FeeInput: React.FC<{
    label: string;
    name: keyof DefaultTaxes;
    value: number;
    onChange: (name: keyof DefaultTaxes, value: number) => void;
}> = ({ label, name, value, onChange }) => {
    // Formata o valor inicial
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

        // Remove tudo que não é dígito
        const digits = inputValue.replace(/\D/g, '');

        if (digits === '') {
            setDisplayValue('');
            onChange(name, 0);
            return;
        }

        // Converte para número (considerando os últimos 2 dígitos como decimais)
        const numberValue = parseInt(digits) / 100;

        // Atualiza o valor exibido formatado
        setDisplayValue(numberValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

        // Propaga a mudança
        onChange(name, numberValue);
    };

    return (
        <div className="flex items-center justify-between py-3 border-b border-border last:border-b-0 hover:bg-card-alt/20 transition-colors px-2 rounded-lg">
            <label htmlFor={name} className="font-medium text-sm text-foreground">{label}</label>
            <div className="relative w-32">
                <input
                    type="text"
                    id={name}
                    name={name}
                    value={displayValue}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-border bg-background shadow-sm pr-8 pl-3 py-1.5 text-right font-semibold text-foreground text-sm transition-all focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    placeholder="0,00"
                    inputMode="numeric"
                />
                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground text-xs">%</span>
            </div>
        </div>
    );
};

const OperationalControlDashboard: React.FC<OperationalControlDashboardProps> = ({ initialCosts, initialTaxes, planningInputs, onSave, showToast }) => {
    const [costs, setCosts] = useState<OperationalCosts>(initialCosts);
    const [taxes, setTaxes] = useState<DefaultTaxes>(initialTaxes);
    const [activeTab, setActiveTab] = useState<'operacional' | 'variaveis'>('operacional');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingSection, setEditingSection] = useState<keyof OperationalCosts | null>(null);

    const totals = useMemo(() => {
        const totalTeam = costs.team.reduce((sum, item) => sum + item.salary + item.charges, 0);
        const totalTools = costs.tools.reduce((sum, item) => sum + (item.period === 'anual' ? item.value / 12 : item.value), 0);
        const totalMonthlyFixed =
            costs.fixedCosts.reduce((sum, item) => sum + item.value, 0) +
            totalTeam +
            totalTools +
            costs.infrastructure.reduce((sum, item) => sum + item.value, 0) +
            costs.otherVariableCosts.reduce((sum, item) => sum + item.value, 0);

        const totalAnnual = totalMonthlyFixed * 12;
        const plannedRevenue = planningInputs.revenueGoal;
        const orders = plannedRevenue > 0 && planningInputs.avgTicket > 0 ? plannedRevenue / planningInputs.avgTicket : 0;

        return {
            totalMonthlyFixed,
            totalAnnual,
            costPerOrder: orders > 0 ? totalMonthlyFixed / orders : 0,
            costPercentageOfRevenue: plannedRevenue > 0 ? (totalMonthlyFixed / plannedRevenue) * 100 : 0,
            teamCostPercentageOfTotal: totalMonthlyFixed > 0 ? (totalTeam / totalMonthlyFixed) * 100 : 0,
        };
    }, [costs, planningInputs]);

    const handleUpdate = <T extends { id: string }>(section: keyof OperationalCosts, id: string, field: keyof T, value: any) => {
        setCosts(prev => ({
            ...prev,
            [section]: prev[section].map(item => item.id === id ? { ...item, [field]: value } : item)
        }));
    };

    const handleTaxesChange = (name: keyof DefaultTaxes, value: number) => {
        setTaxes(prev => ({ ...prev, [name]: value }));
    };

    const handleAdd = (section: keyof OperationalCosts) => {
        const newItem: any = { id: Date.now().toString(), name: 'Novo Item', value: 0 };
        if (section === 'team') {
            newItem.role = 'Função';
            newItem.salary = 0;
            newItem.charges = 0;
        }
        if (section === 'tools') {
            newItem.period = 'mensal';
        }
        setCosts(prev => ({ ...prev, [section]: [...prev[section], newItem] }));
        setEditingId(newItem.id);
        setEditingSection(section);
    };

    const handleDelete = (section: keyof OperationalCosts, id: string) => {
        if (window.confirm('Tem certeza que deseja remover este item?')) {
            setCosts(prev => ({
                ...prev,
                [section]: prev[section].filter(item => item.id !== id)
            }));
        }
    };

    const handleSave = () => {
        onSave(costs, taxes);
        if (totals.costPercentageOfRevenue > 50) {
            showToast('Alerta: Seus custos fixos representam mais de 50% do faturamento planejado.', 'error');
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-foreground tracking-tight">Controle Operacional</h1>
                    <p className="text-sm text-muted-foreground mt-1">Gerencie todos os custos fixos e variáveis da sua operação.</p>
                </div>
                <button
                    onClick={handleSave}
                    className="px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-colors shadow-sm flex items-center gap-2"
                >
                    <CheckIcon className="w-5 h-5" />
                    Salvar Alterações
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                <KpiCard title="Custos Fixos Mensais" value={formatCurrency(totals.totalMonthlyFixed)} icon={<DollarSignIcon />} tooltip="Soma de todos os custos mensais" />
                <KpiCard title="Custos Fixos Anuais" value={formatCurrency(totals.totalAnnual)} icon={<PiggyBankIcon />} tooltip="Projeção anual dos custos" />
                <KpiCard title="Custo Fixo / Pedido" value={formatCurrency(totals.costPerOrder)} icon={<PackageIcon />} tooltip="Custo fixo médio por cada venda" />
                <KpiCard title="Custo Fixo / Receita" value={formatPercentage(totals.costPercentageOfRevenue)} icon={<PercentageIcon />} tooltip="Percentual da receita que paga os custos" />
                <KpiCard title="Custo Equipe / Total" value={formatPercentage(totals.teamCostPercentageOfTotal)} icon={<UsersIcon />} tooltip="Impacto da equipe nos custos totais" />
            </div>

            {totals.costPercentageOfRevenue > 50 && (
                <div className="bg-accent-orange/10 border-l-4 border-accent-orange p-4 rounded-r-lg flex items-start space-x-3 mb-6">
                    <AlertTriangleIcon className="w-5 h-5 text-accent-orange flex-shrink-0 mt-0.5" />
                    <div>
                        <h4 className="font-bold text-sm text-accent-orange">Alerta de Margem Comprometida</h4>
                        <p className="text-sm text-accent-orange/90 mt-1">Seu custo operacional representa mais de 50% do faturamento planejado. Isso pode comprometer severamente sua lucratividade.</p>
                    </div>
                </div>
            )}

            <div className="border-b border-border mb-6">
                <nav className="flex space-x-8" aria-label="Tabs">
                    <button
                        onClick={() => setActiveTab('operacional')}
                        className={`py-3 px-1 border-b-2 font-medium text-sm transition-all ${activeTab === 'operacional' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'}`}
                    >
                        Custos Operacionais
                    </button>
                    <button
                        onClick={() => setActiveTab('variaveis')}
                        className={`py-3 px-1 border-b-2 font-medium text-sm transition-all ${activeTab === 'variaveis' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'}`}
                    >
                        Custos Variáveis & Taxas
                    </button>
                </nav>
            </div>

            {activeTab === 'operacional' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
                    <div className="space-y-6">
                        <SectionCard title="Custos Fixos Mensais">
                            <div className="space-y-3">
                                {costs.fixedCosts.map(item => (
                                    <div key={item.id} className="flex items-center gap-3 group">
                                        <input type="text" value={item.name} onChange={e => handleUpdate<CostItem>('fixedCosts', item.id, 'name', e.target.value)} className="flex-grow bg-background border border-border p-2 rounded-lg text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="Nome do custo" />
                                        <div className="relative w-32">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">R$</span>
                                            <CurrencyInput
                                                value={item.value}
                                                onChange={(val) => handleUpdate<CostItem>('fixedCosts', item.id, 'value', val)}
                                                className="w-full bg-background border border-border p-2 pl-7 rounded-lg text-sm text-right focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                                placeholder="0,00"
                                            />
                                        </div>
                                        <button onClick={() => handleDelete('fixedCosts', item.id)} className="p-2 text-muted-foreground hover:text-accent-red hover:bg-accent-red/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"><Trash2Icon className="w-4 h-4" /></button>
                                    </div>
                                ))}
                            </div>
                            <button onClick={() => handleAdd('fixedCosts')} className="mt-4 w-full py-2 border-2 border-dashed border-border rounded-lg text-sm font-medium text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all flex items-center justify-center gap-2"><PlusCircleIcon className="w-4 h-4" /> Adicionar Custo Fixo</button>
                        </SectionCard>

                        <SectionCard title="Ferramentas / Software / Apps">
                            <div className="space-y-3">
                                {costs.tools.map(item => (
                                    <div key={item.id} className="flex items-center gap-3 group">
                                        <input type="text" value={item.name} onChange={e => handleUpdate<Tool>('tools', item.id, 'name', e.target.value)} className="flex-grow bg-background border border-border p-2 rounded-lg text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="Nome da ferramenta" />
                                        <select value={item.period} onChange={e => handleUpdate<Tool>('tools', item.id, 'period', e.target.value as 'mensal' | 'anual')} className="bg-background border border-border p-2 rounded-lg text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all w-24">
                                            <option value="mensal">Mensal</option>
                                            <option value="anual">Anual</option>
                                        </select>
                                        <div className="relative w-28">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">R$</span>
                                            <CurrencyInput
                                                value={item.value}
                                                onChange={(val) => handleUpdate<Tool>('tools', item.id, 'value', val)}
                                                className="w-full bg-background border border-border p-2 pl-7 rounded-lg text-sm text-right focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                                placeholder="0,00"
                                            />
                                        </div>
                                        <button onClick={() => handleDelete('tools', item.id)} className="p-2 text-muted-foreground hover:text-accent-red hover:bg-accent-red/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"><Trash2Icon className="w-4 h-4" /></button>
                                    </div>
                                ))}
                            </div>
                            <button onClick={() => handleAdd('tools')} className="mt-4 w-full py-2 border-2 border-dashed border-border rounded-lg text-sm font-medium text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all flex items-center justify-center gap-2"><PlusCircleIcon className="w-4 h-4" /> Adicionar Ferramenta</button>
                        </SectionCard>

                        <SectionCard title="Outros Custos Operacionais Variáveis">
                            <div className="space-y-3">
                                {costs.otherVariableCosts.map(item => (
                                    <div key={item.id} className="flex items-center gap-3 group">
                                        <input type="text" value={item.name} onChange={e => handleUpdate<CostItem>('otherVariableCosts', item.id, 'name', e.target.value)} className="flex-grow bg-background border border-border p-2 rounded-lg text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="Nome do custo" />
                                        <div className="relative w-32">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">R$</span>
                                            <CurrencyInput
                                                value={item.value}
                                                onChange={(val) => handleUpdate<CostItem>('otherVariableCosts', item.id, 'value', val)}
                                                className="w-full bg-background border border-border p-2 pl-7 rounded-lg text-sm text-right focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                                placeholder="0,00"
                                            />
                                        </div>
                                        <button onClick={() => handleDelete('otherVariableCosts', item.id)} className="p-2 text-muted-foreground hover:text-accent-red hover:bg-accent-red/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"><Trash2Icon className="w-4 h-4" /></button>
                                    </div>
                                ))}
                            </div>
                            <button onClick={() => handleAdd('otherVariableCosts')} className="mt-4 w-full py-2 border-2 border-dashed border-border rounded-lg text-sm font-medium text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all flex items-center justify-center gap-2"><PlusCircleIcon className="w-4 h-4" /> Adicionar Outro Custo</button>
                        </SectionCard>
                    </div>

                    <div className="space-y-6">
                        <SectionCard title="Equipe e Encargos">
                            <div className="space-y-4">
                                {costs.team.map(item => (
                                    <div key={item.id} className="p-3 border border-border rounded-lg bg-card-alt/10 hover:border-primary/30 transition-colors group">
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="p-2 bg-primary/10 rounded-full text-primary">
                                                <UsersIcon className="w-4 h-4" />
                                            </div>
                                            <input type="text" value={item.name} onChange={e => handleUpdate<TeamMember>('team', item.id, 'name', e.target.value)} className="flex-grow bg-transparent border-b border-transparent hover:border-border focus:border-primary outline-none font-semibold text-sm transition-all" placeholder="Nome do colaborador" />
                                            <input type="text" value={item.role} onChange={e => handleUpdate<TeamMember>('team', item.id, 'role', e.target.value)} className="w-32 bg-transparent border-b border-transparent hover:border-border focus:border-primary outline-none text-xs text-muted-foreground text-right" placeholder="Função" />
                                            <button onClick={() => handleDelete('team', item.id)} className="text-muted-foreground hover:text-accent-red opacity-0 group-hover:opacity-100 transition-opacity"><Trash2Icon className="w-4 h-4" /></button>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3 pl-11">
                                            <div>
                                                <label className="text-xs text-muted-foreground block mb-1">Salário</label>
                                                <div className="relative">
                                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">R$</span>
                                                    <CurrencyInput
                                                        value={item.salary}
                                                        onChange={(val) => handleUpdate<TeamMember>('team', item.id, 'salary', val)}
                                                        className="w-full bg-background border border-border p-1.5 pl-6 rounded text-sm text-right focus:border-primary outline-none"
                                                        placeholder="0,00"
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="text-xs text-muted-foreground block mb-1">Encargos</label>
                                                <div className="relative">
                                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">R$</span>
                                                    <CurrencyInput
                                                        value={item.charges}
                                                        onChange={(val) => handleUpdate<TeamMember>('team', item.id, 'charges', val)}
                                                        className="w-full bg-background border border-border p-1.5 pl-6 rounded text-sm text-right focus:border-primary outline-none"
                                                        placeholder="0,00"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-2 pt-2 border-t border-border/50 flex justify-end">
                                            <span className="text-xs font-bold text-foreground">Total: {formatCurrency(item.salary + item.charges)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button onClick={() => handleAdd('team')} className="mt-4 w-full py-2 border-2 border-dashed border-border rounded-lg text-sm font-medium text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all flex items-center justify-center gap-2"><PlusCircleIcon className="w-4 h-4" /> Adicionar Colaborador</button>
                        </SectionCard>

                        <SectionCard title="Infraestrutura">
                            <div className="space-y-3">
                                {costs.infrastructure.map(item => (
                                    <div key={item.id} className="flex items-center gap-3 group">
                                        <input type="text" value={item.name} onChange={e => handleUpdate<CostItem>('infrastructure', item.id, 'name', e.target.value)} className="flex-grow bg-background border border-border p-2 rounded-lg text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="Nome do custo" />
                                        <div className="relative w-32">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">R$</span>
                                            <CurrencyInput
                                                value={item.value}
                                                onChange={(val) => handleUpdate<CostItem>('infrastructure', item.id, 'value', val)}
                                                className="w-full bg-background border border-border p-2 pl-7 rounded-lg text-sm text-right focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                                placeholder="0,00"
                                            />
                                        </div>
                                        <button onClick={() => handleDelete('infrastructure', item.id)} className="p-2 text-muted-foreground hover:text-accent-red hover:bg-accent-red/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"><Trash2Icon className="w-4 h-4" /></button>
                                    </div>
                                ))}
                            </div>
                            <button onClick={() => handleAdd('infrastructure')} className="mt-4 w-full py-2 border-2 border-dashed border-border rounded-lg text-sm font-medium text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all flex items-center justify-center gap-2"><PlusCircleIcon className="w-4 h-4" /> Adicionar Custo de Infra</button>
                        </SectionCard>
                    </div>
                </div>
            )}

            {activeTab === 'variaveis' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
                    <SectionCard title="Taxas Padrão (% da Receita)">
                        <div className="space-y-1">
                            <FeeInput label="Imposto (Simples/Presumido)" name="taxRate" value={taxes.taxRate} onChange={handleTaxesChange} />
                            <FeeInput label="Taxa Cartão de Crédito" name="creditCardFee" value={taxes.creditCardFee} onChange={handleTaxesChange} />
                            <FeeInput label="Antecipação (se houver)" name="anticipationFee" value={taxes.anticipationFee} onChange={handleTaxesChange} />
                            <FeeInput label="Taxa da Plataforma (Shopify/Yampi)" name="platformFee" value={taxes.platformFee} onChange={handleTaxesChange} />
                            <FeeInput label="Comissão de Vendas" name="commissionFee" value={taxes.commissionFee} onChange={handleTaxesChange} />
                            <FeeInput label="Outras Taxas Variáveis" name="otherVariableFee" value={taxes.otherVariableFee} onChange={handleTaxesChange} />

                            <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
                                <span className="font-bold text-foreground">Total de Taxas</span>
                                <span className="font-bold text-lg text-primary">
                                    {formatPercentage(Object.values(taxes).reduce((a, b) => a + b, 0))}
                                </span>
                            </div>
                        </div>
                    </SectionCard>

                    <div className="bg-gradient-to-br from-primary/5 to-blue-500/5 rounded-xl border border-primary/10 p-6">
                        <h3 className="text-lg font-bold text-foreground mb-4">💡 Entendendo os Custos Variáveis</h3>
                        <div className="space-y-4 text-sm text-muted-foreground">
                            <p>
                                <strong className="text-foreground">Custos Variáveis</strong> são aqueles que acontecem apenas quando você realiza uma venda. Eles são calculados como uma porcentagem do valor da venda.
                            </p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>
                                    <strong className="text-foreground">Impostos:</strong> Variam de acordo com seu regime tributário e faturamento.
                                </li>
                                <li>
                                    <strong className="text-foreground">Taxas de Cartão:</strong> O custo para processar pagamentos. Lembre-se de incluir taxas de antecipação se você usa.
                                </li>
                                <li>
                                    <strong className="text-foreground">Plataforma:</strong> Taxas cobradas sobre o valor da venda (ex: 2% da Shopify).
                                </li>
                            </ul>
                            <p className="mt-4 p-3 bg-background/50 rounded-lg border border-border">
                                ℹ️ O <strong>CMV (Custo da Mercadoria Vendida)</strong> e o <strong>Marketing (Ads)</strong> também são custos variáveis, mas são gerenciados em outras seções (Planejamento e Controle de Metas).
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OperationalControlDashboard;