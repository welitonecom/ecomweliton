import React, { useState, useEffect, useMemo } from 'react';
import { PricingInputs, PricingResults, MarkupScenario, ShopifyProduct, DailyData, VariableCosts } from '@/lib/types';
import { formatCurrency, formatPercentage, formatDecimal } from '@/lib/formatting';
import FormattedValue from './FormattedValue';
import { DollarSignIcon, PiggyBankIcon, PercentageIcon, TargetIcon, CheckIcon, TrendingUpIcon, CoinsIcon, WalletIcon } from './icons';
// @google/genai-codelab-fix: Changed to named import for ProductCosts
import { ProductCosts } from './ProductCosts';
import Tooltip from './Tooltip';

// --- Props Interface ---
interface PricingCalculatorProps {
    inputs: PricingInputs;
    results: PricingResults;
    handleInputChange: (name: keyof PricingInputs, value: number | string) => void;
    shopifyProducts: ShopifyProduct[];
    onProductCostChange: (productId: string, cost: number) => void;
    dailyData: DailyData[];
    variableCosts?: VariableCosts;
    showToast: (message: string, type: 'success' | 'error') => void;
}

// --- Re-usable UI Components ---
const PanelCard: React.FC<{ title: string, children: React.ReactNode, className?: string }> = ({ title, children, className }) => (
    <div className={`bg-card p-4 rounded-lg border-2 border-border hover:shadow-md transition-shadow ${className}`}>
        <h3 className="text-sm font-bold text-foreground mb-3">{title}</h3>
        {children}
    </div>
);

const NumericInput: React.FC<{
    label: string;
    name: keyof PricingInputs;
    value: number;
    onChange: (name: keyof PricingInputs, value: number) => void;
    isMainInput?: boolean;
}> = ({ label, name, value, onChange, isMainInput = false }) => {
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

        // Converte para número (considerando os últimos 2 dígitos como centavos)
        const numberValue = parseInt(digits) / 100;

        // Atualiza o valor exibido formatado
        setDisplayValue(numberValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

        // Propaga a mudança
        onChange(name, numberValue);
    };

    return (
        <div>
            <label htmlFor={name} className="block text-sm font-medium text-muted-foreground mb-1.5">{label}</label>
            <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-muted-foreground text-sm">R$</span>
                <input
                    type="text"
                    id={name}
                    name={name}
                    value={displayValue}
                    onChange={handleChange}
                    className={`w-full rounded-lg border-2 border-border bg-background px-4 py-2.5 text-right font-semibold text-foreground transition duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary pl-12 ${isMainInput ? 'text-lg' : 'text-base'}`}
                    placeholder="0,00"
                    inputMode="numeric"
                />
            </div>
        </div>
    );
};

const FeeInput: React.FC<{
    label: string;
    name: keyof PricingInputs;
    value: number;
    onChange: (name: keyof PricingInputs, value: number) => void;
    calculatedValue: number;
}> = ({ label, name, value, onChange, calculatedValue }) => {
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
        <div className="flex items-center justify-between py-2.5 border-b border-border last:border-b-0">
            <span className="text-muted-foreground text-sm font-medium">{label}</span>
            <div className="flex items-center space-x-3 w-3/5">
                <div className="relative w-1/2">
                    <input
                        type="text"
                        id={name}
                        name={name}
                        value={displayValue}
                        onChange={handleChange}
                        className="w-full rounded-md border-2 border-border bg-background shadow-sm pr-8 pl-3 py-2 text-right font-bold text-foreground transition duration-150 ease-in-out focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm"
                        placeholder="0,00"
                        inputMode="numeric"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground text-sm font-bold">%</span>
                </div>
                <div className="w-1/2 h-10 flex items-center justify-end px-3 bg-background rounded-md border border-border">
                    <span className="text-foreground font-bold text-sm tabular-nums">{formatCurrency(calculatedValue)}</span>
                </div>
            </div>
        </div>
    );
};

const ResultMetric: React.FC<{ icon: React.ReactNode; label: string; value: string; isHighlighted?: boolean }> = ({ icon, label, value, isHighlighted }) => (
    <div className={`flex items-center space-x-3 p-3 rounded-lg border-l-4 ${isHighlighted ? 'bg-primary-soft border-primary' : 'bg-background border-border'}`}>
        <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${isHighlighted ? 'bg-primary/20 text-primary' : 'bg-border text-muted-foreground'}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-muted-foreground mb-0.5">{label}</p>
            <FormattedValue
                value={value}
                integerClassName={`font-bold tabular-nums tracking-tight ${isHighlighted ? 'text-primary text-2xl' : 'text-foreground text-xl'}`}
                fractionClassName={`font-semibold tabular-nums ${isHighlighted ? 'text-primary/80 text-base' : 'text-muted-foreground text-base'}`}
                symbolClassName={`font-semibold ${isHighlighted ? 'text-primary/80 text-base' : 'text-muted-foreground text-base'}`}
            />
        </div>
    </div>
);


// --- Main Calculator Component ---
const PricingCalculator: React.FC<PricingCalculatorProps> = ({ inputs, results, handleInputChange, shopifyProducts, onProductCostChange, dailyData, variableCosts, showToast }) => {
    const [activeTab, setActiveTab] = useState<'calculator' | 'costs'>('calculator');

    const markupTableData = useMemo<MarkupScenario[]>(() => {
        const markupLevels = [1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 3.25, 3.5, 3.75, 4, 4.25, 4.5, 4.75, 5];
        const { baseProductCost, marketingFee } = inputs;
        const fixedCostsPercentage = results.fixedCostsPercentage;

        if (baseProductCost === 0) return [];

        return markupLevels.map(markup => {
            const finalPrice = baseProductCost * markup;
            const fixedCostsValue = finalPrice * (fixedCostsPercentage / 100);
            const marketingCost = finalPrice * (marketingFee / 100);
            const totalCost = baseProductCost + fixedCostsValue + marketingCost;
            const profit = finalPrice - totalCost;
            const profitPercentage = finalPrice > 0 ? (profit / finalPrice) * 100 : 0;
            const maxCpa = profit;

            return { markup, finalPrice, totalCost, marketingCost, maxCpa, profit, profitPercentage };
        });

    }, [inputs.baseProductCost, inputs.marketingFee, results.fixedCostsPercentage]);

    const TabButton: React.FC<{ tabId: 'calculator' | 'costs'; title: string; }> = ({ tabId, title }) => (
        <button
            onClick={() => setActiveTab(tabId)}
            className={`px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition-colors ${activeTab === tabId
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
        >
            {title}
        </button>
    );

    const applyRecommendedPrice = () => {
        handleInputChange('sitePrice', results.recommendedPrice);
        showToast(`Preço recomendado de ${formatCurrency(results.recommendedPrice)} aplicado!`, 'success');
    };

    return (
        <div className="flex flex-col h-full">
            <nav className="flex border-b border-border mb-2 flex-shrink-0">
                <TabButton tabId="calculator" title="Calculadora de Preço" />
                <TabButton tabId="costs" title="Custos de Produto" />
            </nav>

            {activeTab === 'calculator' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start flex-1 min-h-0 overflow-y-auto">
                    {/* Left Panel - Inputs & Results */}
                    <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                            <PanelCard title="Simulação de Produto">
                                <div className="space-y-2">
                                    <input
                                        type="text"
                                        value={inputs.productName}
                                        onChange={(e) => handleInputChange('productName', e.target.value)}
                                        className="w-full text-sm font-bold bg-background p-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:bg-card border border-transparent focus:border-primary text-foreground"
                                    />
                                    <NumericInput label="Custo (CMV)" name="baseProductCost" value={inputs.baseProductCost} onChange={handleInputChange} />
                                    <NumericInput label="Preço Venda" name="sitePrice" value={inputs.sitePrice} onChange={handleInputChange} isMainInput />
                                    <div className="grid grid-cols-2 gap-2 pt-1">
                                        <div className="bg-background p-2 rounded-lg text-center flex flex-col justify-center">
                                            <p className="text-[10px] text-muted-foreground font-medium">Markup Atual</p>
                                            <p className={`text-base font-bold ${results.currentMarkup < 2.5 ? 'text-accent-red' : (results.currentMarkup >= 3 ? 'text-accent-green' : 'text-accent-orange')}`}>{formatDecimal(results.currentMarkup)}x</p>
                                        </div>
                                        <button
                                            onClick={applyRecommendedPrice}
                                            className="bg-primary-soft p-2 rounded-lg text-center relative group cursor-pointer hover:bg-primary-soft/80 transition-colors flex flex-col items-center justify-center"
                                        >
                                            <p className="text-[10px] text-primary-soft-fg font-medium">Recomendado (3x)</p>
                                            <p className="text-base font-bold text-primary">{formatCurrency(results.recommendedPrice)}</p>
                                        </button>
                                    </div>
                                </div>
                            </PanelCard>

                            <PanelCard title="Resultado da Simulação">
                                <div className="space-y-2">
                                    <ResultMetric icon={<TrendingUpIcon />} label="Lucro Líquido" value={formatCurrency(results.finalProfit)} isHighlighted />
                                    <ResultMetric icon={<TargetIcon />} label="CPA Máximo" value={formatCurrency(results.maxCpa)} />
                                    <ResultMetric icon={<PercentageIcon />} label="Margem de Contribuição" value={formatPercentage(results.finalProfitPercentage)} />
                                    <ResultMetric icon={<WalletIcon />} label="Custo Total" value={formatCurrency(results.totalOperationalCost)} />
                                </div>
                            </PanelCard>
                        </div>

                        <PanelCard title="Custos Variáveis de Venda (%)">
                            <div>
                                <FeeInput label="Checkout" name="checkoutFee" value={inputs.checkoutFee} onChange={handleInputChange} calculatedValue={inputs.sitePrice * (inputs.checkoutFee / 100)} />
                                <FeeInput label="Gateway Pagamento" name="gatewayFee" value={inputs.gatewayFee} onChange={handleInputChange} calculatedValue={inputs.sitePrice * (inputs.gatewayFee / 100)} />
                                <FeeInput label="Imposto (Nota Fiscal)" name="taxFee" value={inputs.taxFee} onChange={handleInputChange} calculatedValue={inputs.sitePrice * (inputs.taxFee / 100)} />
                                <FeeInput label="Verba de Marketing" name="marketingFee" value={inputs.marketingFee} onChange={handleInputChange} calculatedValue={results.marketingValue} />
                                <FeeInput label="Outras Taxas (IOF/Erro)" name="errorMarginFee" value={inputs.errorMarginFee + inputs.iofFee + inputs.shopifyFee} onChange={(n, v) => handleInputChange('errorMarginFee', v - inputs.iofFee - inputs.shopifyFee)} calculatedValue={inputs.sitePrice * ((inputs.errorMarginFee + inputs.iofFee + inputs.shopifyFee) / 100)} />
                            </div>
                            <div className="!mt-2 flex justify-between items-center bg-background p-2 rounded-lg">
                                <span className="font-semibold text-foreground text-sm">Total Custos Variáveis</span>
                                <span className="font-bold text-base text-foreground">{formatCurrency(results.fixedCostsValue + results.marketingValue)}</span>
                            </div>
                        </PanelCard>
                    </div>

                    {/* Right Panel - Markup Table & Projections */}
                    <div className="space-y-3">
                        <div className="bg-card p-4 rounded-lg border-2 border-border hover:shadow-md transition-shadow">
                            <h2 className="text-base font-bold text-foreground mb-3">Cenários de Rentabilidade</h2>
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse">
                                    <thead>
                                        <tr className="border-b border-border">
                                            <th className="p-2.5 text-left text-xs font-bold uppercase text-muted-foreground tracking-wider bg-background">Markup</th>
                                            <th className="p-2.5 text-right text-xs font-bold uppercase text-muted-foreground tracking-wider bg-background">Preço</th>
                                            <th className="p-2.5 text-right text-xs font-bold uppercase text-muted-foreground tracking-wider bg-background">CPA Máx.</th>
                                            <th className="p-2.5 text-right text-xs font-bold uppercase text-muted-foreground tracking-wider bg-background">Lucro</th>
                                            <th className="p-2.5 text-right text-xs font-bold uppercase text-muted-foreground tracking-wider bg-background">Margem</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {markupTableData.map((row) => {
                                            const isHighlighted = Math.abs(row.finalPrice - inputs.sitePrice) < 1.00;
                                            return (
                                                <tr key={row.markup} className={`text-right border-b border-border last:border-b-0 transition-colors ${isHighlighted ? 'bg-primary-soft' : 'hover:bg-card-alt'}`}>
                                                    <td className={`p-2.5 text-left font-bold text-sm ${isHighlighted ? 'text-primary-soft-fg' : 'text-foreground'}`}>{formatDecimal(row.markup)}x</td>
                                                    <td className={`p-2.5 font-bold tabular-nums text-sm ${isHighlighted ? 'text-foreground' : 'text-foreground'}`}>{formatCurrency(row.finalPrice)}</td>
                                                    <td className="p-2.5 tabular-nums text-muted-foreground font-medium text-sm">{formatCurrency(row.maxCpa)}</td>
                                                    <td className={`p-2.5 font-bold tabular-nums text-sm ${row.profit < 0 ? 'text-accent-red' : 'text-accent-green'}`}>{formatCurrency(row.profit)}</td>
                                                    <td className={`p-2.5 font-bold tabular-nums text-sm ${row.profitPercentage < 10 ? 'text-accent-red' : (row.profitPercentage > 20 ? 'text-accent-green' : 'text-accent-orange')}`}>{formatPercentage(row.profitPercentage)}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="bg-card p-4 rounded-lg border-2 border-border hover:shadow-md transition-shadow">
                            <h2 className="text-base font-bold text-foreground mb-3">Projeções de Lucro</h2>
                            <div className="grid grid-cols-3 gap-3">
                                {[50, 100, 200].map((orders) => {
                                    const totalRevenue = orders * inputs.sitePrice;
                                    const totalProfit = orders * results.finalProfit;
                                    const roi = results.finalProfit > 0 ? ((totalProfit / (orders * inputs.baseProductCost)) * 100) : 0;

                                    return (
                                        <div key={orders} className="bg-background p-3 rounded-lg border border-border">
                                            <div className="flex items-center justify-center gap-1 mb-2">
                                                <p className="text-xs text-muted-foreground font-medium">{orders} Pedidos/Mês</p>
                                                <Tooltip text={`Projeção baseada em ${orders} vendas por mês com o preço atual`}>
                                                    <div className="w-4 h-4 rounded-full bg-muted-foreground/20 flex items-center justify-center cursor-help">
                                                        <span className="text-[10px] text-muted-foreground font-bold">?</span>
                                                    </div>
                                                </Tooltip>
                                            </div>

                                            <Tooltip text="Receita Total: Preço de venda × Quantidade de pedidos">
                                                <div className="flex items-center justify-between mb-1 cursor-help">
                                                    <span className="text-[10px] text-muted-foreground">Receita:</span>
                                                    <span className="text-xs font-semibold text-foreground">{formatCurrency(totalRevenue)}</span>
                                                </div>
                                            </Tooltip>

                                            <Tooltip text="Lucro Total: Lucro unitário × Quantidade de pedidos">
                                                <div className="flex items-center justify-between mb-1 cursor-help">
                                                    <span className="text-[10px] text-muted-foreground">Lucro:</span>
                                                    <span className={`text-sm font-bold ${totalProfit > 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                                                        {formatCurrency(totalProfit)}
                                                    </span>
                                                </div>
                                            </Tooltip>

                                            <Tooltip text="ROI: Retorno sobre o investimento em produtos">
                                                <div className="flex items-center justify-between cursor-help pt-1 border-t border-border mt-1">
                                                    <span className="text-[10px] text-muted-foreground">ROI:</span>
                                                    <span className={`text-xs font-bold ${roi > 100 ? 'text-accent-green' : 'text-accent-orange'}`}>
                                                        {formatPercentage(roi)}
                                                    </span>
                                                </div>
                                            </Tooltip>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'costs' && (
                <ProductCosts
                    products={shopifyProducts}
                    onCostChange={onProductCostChange}
                    showToast={showToast}
                    dailyData={dailyData}
                    variableCosts={variableCosts || { cogs: [], mainProductName: '', subsidizedShipping: 0, paymentFeePercentage: 0, paymentFeeFixed: 0, taxPercentage: 0, packagingCost: 0, logisticsCost: 0, returnsCost: 0, lossDamageCost: 0, otherCosts: [] }}
                />
            )}

        </div>
    );
};

export default PricingCalculator;