import React, { useState, useMemo, useEffect, useRef, forwardRef } from 'react';
import * as formatting from '@/lib/formatting.ts';
import { SparklesIcon, ArrowRightCircleIcon, PencilIcon, ChevronDownIcon, FileIcon, XCircleIcon } from './icons.tsx';

// --- Types ---
type Step =
    | 'get_profit_goal'
    | 'get_business_status'
    | 'get_avg_revenue'
    | 'get_avg_profit'
    | 'get_current_avg_ticket'
    | 'get_target_avg_ticket'
    | 'get_mc_product_cost'
    | 'get_mc_shipping_cost'
    | 'get_mc_payment_fee'
    | 'get_mc_tax_fee'
    | 'get_mc_packaging_cost'
    | 'get_fixed_costs'
    | 'get_prorated_salary'
    | 'get_marketing_details'
    | 'validation'
    | 'done';

interface ProfitPlanInputs {
    profitGoal: number | null;
    isExistingBusiness: boolean | null;
    avgMonthlyRevenue: number | null;
    targetAvgTicket: number | null;
    productCostPercent: number | null;
    shippingCostPerOrder: number | null;
    paymentFeePercent: number | null;
    taxPercent: number | null;
    packagingCostPerOrder: number | null;
    monthlyFixedCosts: number | null;
    monthlyProratedSalary: number | null;
    marketingSpendType: 'fixed' | 'percentage';
    monthlyMarketingSpendFixed: number | null;
    marketingSpendPercentage: number | null;
}

interface Message {
    id: number;
    role: 'assistant' | 'user';
    text: string | React.ReactNode;
}

interface AnnualPlanningDashboardProps {
    isPlanFinalized: boolean;
    onPlanFinalized: (isFinalized: boolean, results?: any) => void;
    showToast: (message: string, type: 'success' | 'error') => void;
}

const initialInputs: ProfitPlanInputs = {
    profitGoal: null,
    isExistingBusiness: null,
    avgMonthlyRevenue: null,
    targetAvgTicket: null,
    productCostPercent: 40,
    shippingCostPerOrder: 0,
    paymentFeePercent: 4.5,
    taxPercent: 6,
    packagingCostPerOrder: 2.50,
    monthlyFixedCosts: 0,
    monthlyProratedSalary: 0,
    marketingSpendType: 'percentage',
    monthlyMarketingSpendFixed: 0,
    marketingSpendPercentage: 15,
};

const initialMessages: Message[] = [
    { id: 1, role: 'assistant', text: <><p>Vamos planejar o <strong>SEU</strong> lucro de e-commerce.</p><p>Me diz uma coisa: <strong>você quer lucrar quanto em 2026?</strong></p><p className="text-xs text-muted-foreground">(Informe o lucro líquido desejado em REAIS, por exemplo: 1000000)</p></> }
];


// --- Helper & Sub-Components ---

const AssistantMessage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="flex justify-start animate-fade-in-up">
        <div className="max-w-md px-4 py-3 rounded-2xl bg-card-alt dark:bg-dark-card-alt text-foreground dark:text-dark-foreground rounded-bl-none">
            <div className="text-base leading-relaxed prose prose-sm dark:prose-invert max-w-none">{children}</div>
        </div>
    </div>
);

const UserMessage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="flex justify-end animate-fade-in">
        <div className="max-w-md px-4 py-3 rounded-2xl bg-primary dark:bg-dark-primary text-primary-foreground dark:text-dark-primary-foreground rounded-br-none">
            <p className="text-base">{children}</p>
        </div>
    </div>
);

const SummaryCard: React.FC<{ title: string; value: string; subValue?: string; onEdit?: () => void; isEditable?: boolean }> = ({ title, value, subValue, onEdit, isEditable = true }) => (
    <div className="bg-card dark:bg-dark-card p-4 rounded-xl border border-border dark:border-dark-border relative group">
        <p className="text-sm font-medium text-muted-foreground dark:text-dark-muted-foreground">{title}</p>
        <p className="text-3xl font-bold text-foreground dark:text-dark-foreground mt-1 truncate">{value}</p>
        {subValue && <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground mt-1 truncate">{subValue}</p>}
        {onEdit && isEditable && (
            <button onClick={onEdit} className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-card-alt dark:hover:bg-dark-card-alt">
                <PencilIcon className="w-4 h-4 text-primary dark:text-dark-primary"/>
            </button>
        )}
    </div>
);

type NumberInputProps = {
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    placeholder: string;
    prefix?: string;
    disabled?: boolean;
};

const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
    ({ value, onChange, onKeyDown, placeholder, prefix, disabled }, ref) => (
        <div className="relative">
            {prefix && <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">{prefix}</span>}
            <input
                ref={ref}
                type="text"
                value={value}
                onChange={onChange}
                onKeyDown={onKeyDown}
                placeholder={placeholder}
                disabled={disabled}
                className={`w-full bg-background dark:bg-dark-background border border-border dark:border-dark-border rounded-lg py-3 pr-12 text-foreground dark:text-dark-foreground placeholder:text-muted-foreground dark:placeholder:text-dark-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-dark-primary ${prefix ? 'pl-10' : 'pl-4'}`}
                inputMode="decimal"
            />
        </div>
    )
);


// --- Calculations ---
const calculateMc = (targetAvgTicket: number | null, mcInputs: Partial<ProfitPlanInputs>) => {
    if (!targetAvgTicket) return { mcReaisPerOrder: 0, mcPercent: 0 };
    const mcReaisPerOrder = (targetAvgTicket || 0)
        - ((targetAvgTicket || 0) * (mcInputs.productCostPercent ?? 0) / 100)
        - (mcInputs.shippingCostPerOrder ?? 0)
        - ((targetAvgTicket || 0) * (mcInputs.paymentFeePercent ?? 0) / 100)
        - ((targetAvgTicket || 0) * (mcInputs.taxPercent ?? 0) / 100)
        - (mcInputs.packagingCostPerOrder ?? 0);
    const mcPercent = (targetAvgTicket || 1) > 0 ? mcReaisPerOrder / (targetAvgTicket || 1) : 0;
    return { mcReaisPerOrder, mcPercent };
};

const calculateResults = (currentInputs: ProfitPlanInputs) => {
    const { profitGoal, targetAvgTicket, marketingSpendType, monthlyMarketingSpendFixed, marketingSpendPercentage } = currentInputs;
    if (!profitGoal || !targetAvgTicket) return null;

    const { mcReaisPerOrder, mcPercent } = calculateMc(targetAvgTicket, currentInputs);
    const fixedCostsAnual = ((currentInputs.monthlyFixedCosts || 0) + (currentInputs.monthlyProratedSalary || 0)) * 12;

    let revenueNeeded = 0;
    let marketingAnual = 0;
    if (marketingSpendType === 'fixed') {
        marketingAnual = (monthlyMarketingSpendFixed || 0) * 12;
        revenueNeeded = mcPercent > 0 ? (profitGoal + fixedCostsAnual + marketingAnual) / mcPercent : Infinity;
    } else { // percentage
        const marketingPercent = (marketingSpendPercentage || 0) / 100;
        const denominator = mcPercent - marketingPercent;
        revenueNeeded = denominator > 0 ? (profitGoal + fixedCostsAnual) / denominator : Infinity;
        marketingAnual = isFinite(revenueNeeded) ? revenueNeeded * marketingPercent : 0;
    }
    
    const revenueMonthly = isFinite(revenueNeeded) ? revenueNeeded / 12 : 0;
    const ordersMonthly = targetAvgTicket > 0 ? revenueMonthly / targetAvgTicket : 0;
    
    return { mcReaisPerOrder, mcPercent, fixedCostsAnual, marketingAnual, revenueNeeded, revenueMonthly, ordersMonthly, ordersDaily: ordersMonthly / 30 };
};


// --- Main Component ---
const AnnualPlanningDashboard: React.FC<AnnualPlanningDashboardProps> = ({ isPlanFinalized, onPlanFinalized, showToast }) => {
    const [step, setStep] = useState<Step>('get_profit_goal');
    const [inputs, setInputs] = useState<ProfitPlanInputs>(() => {
        if (isPlanFinalized) {
            const savedInputs = localStorage.getItem('annualPlanInputs');
            if (savedInputs) {
                try {
                    const parsed = JSON.parse(savedInputs);
                    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && parsed !== null && 'profitGoal' in parsed) {
                        return parsed;
                    }
                } catch (e) {
                    console.error("Failed to parse annualPlanInputs from localStorage", e);
                }
            }
        }
        return initialInputs;
    });
    const [inputValue, setInputValue] = useState('');
    const [messages, setMessages] = useState<Message[]>(initialMessages);
    const [isTyping, setIsTyping] = useState(false);
    const [editingField, setEditingField] = useState<keyof ProfitPlanInputs | null>(null);
    const [isDetailedPlanVisible, setIsDetailedPlanVisible] = useState(false);


    const chatEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);
    
    useEffect(() => {
        localStorage.setItem('annualPlanInputs', JSON.stringify(inputs));
    }, [inputs]);

    useEffect(() => {
      if (!isTyping) {
        inputRef.current?.focus();
      }
    }, [isTyping, step]);
    
    const handleReset = () => {
        setStep('get_profit_goal');
        setInputs(initialInputs);
        setMessages(initialMessages);
        setInputValue('');
        setIsDetailedPlanVisible(false);
        setEditingField(null);
        localStorage.removeItem('annualPlanInputs');
    };

    const parseInputValue = (val: string) => parseFloat(val.replace(/\./g, '').replace(',', '.')) || 0;

    const addMessage = (role: 'assistant' | 'user', text: React.ReactNode, delay = 0) => {
        return new Promise<void>(resolve => {
            setTimeout(() => {
                setMessages(prev => [...prev, { id: Date.now() + Math.random(), role, text }]);
                resolve();
            }, delay);
        });
    };

    const handleEditRequest = (field: keyof ProfitPlanInputs, question: string) => {
        setEditingField(field);
        setStep('get_profit_goal'); // Reuse numeric input step
        addMessage('assistant', question);
    };

    const processNextStep = async (nextStep: Step, userMessage?: string | React.ReactNode, assistantMessage?: string | React.ReactNode, delay = 500) => {
        if (userMessage) await addMessage('user', userMessage);
        setIsTyping(true);
        if (assistantMessage) await addMessage('assistant', assistantMessage, delay);
        setStep(nextStep);
        setInputValue('');
        setIsTyping(false);
    };

    const handleNumericSubmit = async () => {
        if (!inputValue.trim()) return;

        const numValue = parseInputValue(inputValue);
        
        if (editingField) {
            await addMessage('user', formatting.formatCurrency(numValue));
            setInputs(prev => ({ ...prev, [editingField]: numValue }));
            setIsTyping(true);
            await addMessage('assistant', 'Ok, valor atualizado!', 500);
            setEditingField(null);
            
            // Recalculate and confirm
            setIsTyping(true);
            await addMessage('assistant', "O plano foi recalculado com os novos valores.", 500);
            setStep('done'); // Go to done state to show final plan
            setIsTyping(false);
            setInputValue('');
            return;
        }

        switch (step) {
            case 'get_profit_goal':
                setInputs(prev => ({ ...prev, profitGoal: numValue }));
                await addMessage('user', formatting.formatCurrency(numValue));
                setIsTyping(true);
                await addMessage('assistant', `Perfeito. Você quer lucrar ${formatting.formatCurrency(numValue)} em 2026. Agora vamos planejar isso passo a passo.`, 1000);
                await processNextStep('get_business_status', undefined, 'Seu e-commerce já está rodando ou você vai começar do zero?', 500);
                break;
            
            case 'get_avg_revenue':
                setInputs(prev => ({...prev, avgMonthlyRevenue: numValue}));
                await processNextStep('get_avg_profit', formatting.formatCurrency(numValue), 'Hoje, qual é o seu LUCRO MÉDIO MENSAL? (se não souber, responda 0)');
                break;
            
            case 'get_avg_profit':
                 await processNextStep('get_current_avg_ticket', formatting.formatCurrency(numValue), 'Você sabe qual é o seu TICKET MÉDIO atual? (valor aproximado por pedido)');
                 break;

            case 'get_current_avg_ticket':
                await processNextStep('get_target_avg_ticket', formatting.formatCurrency(numValue), 'E qual ticket médio você quer trabalhar em 2026?');
                break;

            case 'get_target_avg_ticket':
                setInputs(prev => ({ ...prev, targetAvgTicket: numValue }));
                await addMessage('user', formatting.formatCurrency(numValue));
                setIsTyping(true);
                await addMessage('assistant', 'Agora vamos entender quanto sobra de cada venda para pagar custos fixos e gerar lucro. Isso se chama margem de contribuição.', 1000);
                await processNextStep('get_mc_product_cost', undefined, 'Em média, o custo do PRODUTO (custo de compra ou fabricação) representa quantos % do preço de venda?', 500);
                break;
            
            case 'get_mc_product_cost':
                setInputs(prev => ({ ...prev, productCostPercent: numValue }));
                await processNextStep('get_mc_shipping_cost', `${inputValue}%`, 'Em média, você banca quanto de FRETE por pedido? (em reais ou deixe 0 se o cliente sempre paga)');
                break;
            
            case 'get_mc_shipping_cost':
                setInputs(prev => ({ ...prev, shippingCostPerOrder: numValue }));
                await processNextStep('get_mc_payment_fee', formatting.formatCurrency(numValue), 'Taxas de pagamento (cartão, intermediador) ficam em quantos % do faturamento? (Ex: 4%, 5%)');
                break;
            
            case 'get_mc_payment_fee':
                setInputs(prev => ({ ...prev, paymentFeePercent: numValue }));
                await processNextStep('get_mc_tax_fee', `${inputValue}%`, 'Impostos sobre venda (Simples, ICMS, etc.): qual % médio sobre o faturamento você quer considerar?');
                break;
            
            case 'get_mc_tax_fee':
                 setInputs(prev => ({ ...prev, taxPercent: numValue }));
                 await processNextStep('get_mc_packaging_cost', `${inputValue}%`, 'Custo médio de embalagem por pedido (caixa, plástico bolha, etiqueta, etc.) em reais?');
                 break;
            
            case 'get_mc_packaging_cost':
                const newPackagingCost = numValue;
                setInputs(prev => ({ ...prev, packagingCostPerOrder: newPackagingCost }));
                await addMessage('user', formatting.formatCurrency(newPackagingCost));
                setIsTyping(true);
                const tempMcResults = calculateMc(inputs.targetAvgTicket, { ...inputs, packagingCostPerOrder: newPackagingCost });
                await addMessage('assistant', `Com esses números, sua margem de contribuição estimada é de ${formatting.formatPercentage(tempMcResults.mcPercent * 100)}, ou ${formatting.formatCurrency(tempMcResults.mcReaisPerOrder)} por pedido.`, 1000);
                await processNextStep('get_fixed_costs', undefined, 'Somando tudo (salários, aluguel, ferramentas, etc.), qual é o valor aproximado dos seus CUSTOS FIXOS MENSAIS hoje?');
                break;

            case 'get_fixed_costs':
                setInputs(prev => ({...prev, monthlyFixedCosts: numValue}));
                await processNextStep('get_prorated_salary', formatting.formatCurrency(numValue), 'Quanto você quer receber de pró-labore pessoal por mês em 2026? (seu ‘salário de dono’)');
                break;

            case 'get_prorated_salary':
                setInputs(prev => ({...prev, monthlyProratedSalary: numValue}));
                await addMessage('user', formatting.formatCurrency(numValue));
                setIsTyping(true);
                const totalFixed = (inputs.monthlyFixedCosts || 0) + numValue;
                await addMessage('assistant', `Seus custos fixos (empresa + seu pró-labore) ficam em ${formatting.formatCurrency(totalFixed)} por mês, ou ${formatting.formatCurrency(totalFixed * 12)} por ano.`, 1000);
                await processNextStep('get_marketing_details', undefined, 'Agora, sobre o marketing...', 500);
                break;
        }
        setInputValue('');
    };
    
    const handleBusinessStatusSelect = async (isExisting: boolean) => {
      setInputs(prev => ({...prev, isExistingBusiness: isExisting}));
      if (isExisting) {
          await processNextStep('get_avg_revenue', 'Já está rodando', 'Qual foi aproximadamente o seu FATURAMENTO MÉDIO MENSAL em 2024/2025? (em reais)');
      } else {
          await addMessage('user', 'Vou começar do zero');
          setIsTyping(true);
          await addMessage('assistant', 'Sem histórico, vamos trabalhar com projeções. Então, vou te perguntar o ticket médio que você pretende trabalhar e depois calculo o resto.', 1000);
          await processNextStep('get_target_avg_ticket', undefined, 'Qual ticket médio você quer trabalhar em 2026?', 500);
      }
    };
    
    const handleMarketingSubmit = async (mktInputs: any) => {
        const updatedInputs = { ...inputs, ...mktInputs };
        setInputs(updatedInputs);
        await addMessage('user', 'Dados de marketing preenchidos.');
        setIsTyping(true);
        await addMessage('assistant', 'Ótimo! Calculei tudo. Veja o resumo ao lado e a análise final abaixo.', 1000);
    
        const tempResults = calculateResults(updatedInputs);
    
        if (!tempResults) {
            await addMessage('assistant', 'Não foi possível calcular o plano com os dados fornecidos. Vamos tentar de novo.', 500);
            setStep('get_profit_goal');
            setIsTyping(false);
            return;
        }
    
        const growthMultiple = (updatedInputs.avgMonthlyRevenue && updatedInputs.avgMonthlyRevenue > 0)
            ? tempResults.revenueMonthly / updatedInputs.avgMonthlyRevenue
            : 0;
    
        if (updatedInputs.isExistingBusiness && growthMultiple > 10) {
            await addMessage('assistant', `Atenção: sua meta exige crescer de ${formatting.formatCurrency(updatedInputs.avgMonthlyRevenue || 0)}/mês para ${formatting.formatCurrency(tempResults.revenueMonthly)}/mês. Isso é um crescimento de ${formatting.formatNumber(growthMultiple)}x, o que é muito agressivo.`, 1500);
            setStep('validation');
            setIsTyping(false);
        } else {
            setStep('done');
            setIsTyping(false);
        }
    };
    
    const handleValidationChoice = (keepGoal: boolean) => {
        if (keepGoal) {
            processNextStep('done', "Manter essa meta ousada mesmo assim", "Entendido. Meta mantida. O plano está traçado!");
        } else {
            addMessage('user', "Ajustar meta de lucro").then(() => {
              handleEditRequest('profitGoal', 'Ok. Qual a nova meta de lucro líquido para 2026?');
            });
        }
    };

    const results = useMemo(() => calculateResults(inputs), [inputs]);

    const displayStep = useMemo(() => {
        if (['get_profit_goal', 'get_business_status', 'get_avg_revenue', 'get_avg_profit', 'get_current_avg_ticket'].includes(step)) return 1;
        if (step === 'get_target_avg_ticket') return 2;
        if (['get_mc_product_cost', 'get_mc_shipping_cost', 'get_mc_payment_fee', 'get_mc_tax_fee', 'get_mc_packaging_cost'].includes(step)) return 3;
        if (['get_fixed_costs', 'get_prorated_salary'].includes(step)) return 4;
        if (step === 'get_marketing_details') return 5;
        if (step === 'validation') return 6;
        if (step === 'done') return 7;
        return 1;
    }, [step]);

    // --- Render Functions ---
    const renderCurrentInput = () => {
        if (isTyping) return <div className="text-center text-muted-foreground text-sm p-3">Assistente está digitando...</div>;
        
        const numericInputSteps = [
            'get_profit_goal', 'get_avg_revenue', 'get_avg_profit', 'get_current_avg_ticket', 
            'get_target_avg_ticket', 'get_fixed_costs', 'get_prorated_salary',
            'get_mc_product_cost', 'get_mc_shipping_cost', 'get_mc_payment_fee',
            'get_mc_tax_fee', 'get_mc_packaging_cost'
        ];
        
        const percentSteps = ['get_mc_product_cost', 'get_mc_payment_fee', 'get_mc_tax_fee'];

        if (numericInputSteps.includes(step) || editingField) {
            const isPercent = percentSteps.includes(step);
            return (
                <div className="relative">
                    <NumberInput 
                        ref={inputRef}
                        value={inputValue} 
                        onChange={(e) => setInputValue(e.target.value)} 
                        onKeyDown={(e) => e.key === 'Enter' && handleNumericSubmit()} 
                        placeholder={isPercent ? "Digite o percentual..." : "Digite o valor..."}
                        prefix={isPercent ? '%' : 'R$'}
                    />
                    <button onClick={handleNumericSubmit} className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 disabled:bg-primary/50" disabled={!inputValue.trim()}><ArrowRightCircleIcon className="w-6 h-6" /></button>
                </div>
            );
        }

        switch (step) {
            case 'get_business_status':
                return (
                    <div className="flex gap-2 justify-center">
                        <button onClick={() => handleBusinessStatusSelect(true)} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90">Já está rodando</button>
                        <button onClick={() => handleBusinessStatusSelect(false)} className="px-4 py-2 rounded-lg bg-card-alt text-foreground font-semibold hover:bg-border">Vou começar do zero</button>
                    </div>
                );
            case 'get_marketing_details': return <MarketingForm inputs={inputs} onSubmit={handleMarketingSubmit} />;
            case 'validation':
                return (
                    <div className="flex gap-2 justify-center">
                        <button onClick={() => handleValidationChoice(true)} className="px-4 py-2 rounded-lg bg-card-alt text-foreground font-semibold hover:bg-border">Manter meta ousada</button>
                        <button onClick={() => handleValidationChoice(false)} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90">Ajustar meta</button>
                    </div>
                );
            case 'done': 
                return (
                    <div className="text-center p-3">
                        <button 
                            onClick={() => setIsDetailedPlanVisible(true)} 
                            className="w-full py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90"
                        >
                            Abrir Planejamento Anual 2026
                        </button>
                    </div>
                );
            default: return null;
        }
    };
    
    if (isPlanFinalized && results) {
        return <DetailedAnnualPlanView 
                    inputs={inputs} 
                    results={results}
                    mode="finalized"
                    onRedo={() => {
                        onPlanFinalized(false);
                        handleReset();
                        showToast('Planejamento reiniciado.', 'success');
                    }}
                />
    }
    
    if (isDetailedPlanVisible && results) {
        return <DetailedAnnualPlanView 
                    inputs={inputs} 
                    results={results}
                    mode="preview"
                    onSave={() => {
                        onPlanFinalized(true, results);
                        showToast('Plano anual salvo com sucesso!', 'success');
                    }}
                    onClose={() => setIsDetailedPlanVisible(false)} 
                    onEdit={() => {
                        setIsDetailedPlanVisible(false);
                        handleReset();
                        addMessage('assistant', 'Ok, vamos começar de novo. Qual a sua meta de lucro para 2026?');
                    }}
                />
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
            {/* Left Column: Assistant */}
            <div className="bg-card dark:bg-dark-card rounded-xl border border-border dark:border-dark-border flex flex-col p-4 h-[calc(100vh-12rem)]">
                <div className="flex-shrink-0 p-2">
                     <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">ETAPA {displayStep} DE 7</p>
                    <div className="w-full bg-card-alt dark:bg-dark-card-alt rounded-full h-1.5">
                        <div className="bg-primary dark:bg-dark-primary h-1.5 rounded-full transition-all duration-300" style={{ width: `${(displayStep / 7) * 100}%` }}></div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    {messages.map((msg) => msg.role === 'assistant' ? <AssistantMessage key={msg.id}>{msg.text}</AssistantMessage> : <UserMessage key={msg.id}>{msg.text}</UserMessage> )}
                    {isTyping && <AssistantMessage><div className="flex items-center space-x-2"><div className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse"></div><div className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:0.2s]"></div><div className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:0.4s]"></div></div></AssistantMessage>}
                    <div ref={chatEndRef} />
                </div>

                <div className="flex-shrink-0 p-2 border-t border-border dark:border-dark-border">
                    {renderCurrentInput()}
                </div>
            </div>

            {/* Right Column: Summary Panel */}
            <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                     <SummaryCard title="Meta de Lucro Anual" value={inputs.profitGoal ? formatting.formatCurrency(inputs.profitGoal) : '...'} onEdit={() => handleEditRequest('profitGoal', 'Qual a nova meta de lucro?')} />
                     <SummaryCard title="Ticket Médio Alvo" value={inputs.targetAvgTicket ? formatting.formatCurrency(inputs.targetAvgTicket) : '...'} onEdit={() => handleEditRequest('targetAvgTicket', 'Qual o novo ticket médio alvo?')} />
                </div>
                 <div className="bg-card dark:bg-dark-card p-6 rounded-xl border border-border dark:border-dark-border">
                    <h3 className="text-lg font-bold text-foreground dark:text-dark-foreground mb-4">Margem de Contribuição</h3>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between"><span className="text-muted-foreground">Custo Produto</span><span className="font-semibold">{formatting.formatPercentage(inputs.productCostPercent || 0)}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Frete Subsidiado</span><span className="font-semibold">{formatting.formatCurrency(inputs.shippingCostPerOrder || 0)}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Taxas Pagamento</span><span className="font-semibold">{formatting.formatPercentage(inputs.paymentFeePercent || 0)}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Impostos</span><span className="font-semibold">{formatting.formatPercentage(inputs.taxPercent || 0)}</span></div>
                         <div className="flex justify-between"><span className="text-muted-foreground">Embalagem</span><span className="font-semibold">{formatting.formatCurrency(inputs.packagingCostPerOrder || 0)}</span></div>
                        <div className="flex justify-between pt-2 border-t border-border dark:border-dark-border font-bold text-primary dark:text-dark-primary">
                            <span>= MC por Pedido</span>
                            <span>{results ? `${formatting.formatCurrency(results.mcReaisPerOrder)} (${formatting.formatPercentage(results.mcPercent * 100)})` : '...'}</span>
                        </div>
                    </div>
                </div>
                 <div className="bg-card dark:bg-dark-card p-6 rounded-xl border border-border dark:border-dark-border">
                    <h3 className="text-lg font-bold text-foreground dark:text-dark-foreground mb-4">Custos Fixos e Marketing</h3>
                    <div className="space-y-2 text-sm">
                         <div className="flex justify-between"><span className="text-muted-foreground">Custos Fixos Mensais</span><span className="font-semibold">{formatting.formatCurrency(inputs.monthlyFixedCosts || 0)}</span></div>
                         <div className="flex justify-between"><span className="text-muted-foreground">Pró-labore Mensal</span><span className="font-semibold">{formatting.formatCurrency(inputs.monthlyProratedSalary || 0)}</span></div>
                         <div className="flex justify-between border-t border-border dark:border-dark-border pt-2"><span className="text-muted-foreground">Marketing Anual</span><span className="font-semibold">{results ? formatting.formatCurrency(results.marketingAnual) : '...'}</span></div>
                        <div className="flex justify-between font-bold text-primary dark:text-dark-primary">
                            <span>= Custos Anuais Totais</span>
                            <span>{results ? formatting.formatCurrency(results.fixedCostsAnual + results.marketingAnual) : '...'}</span>
                        </div>
                    </div>
                </div>
                 <div className="bg-primary-soft dark:bg-dark-primary-soft p-6 rounded-xl border border-primary/20 dark:border-dark-primary/20">
                    <h3 className="text-lg font-bold text-primary-soft-fg dark:text-dark-primary-soft-fg mb-2">Meta de Faturamento Anual</h3>
                    <p className="text-5xl font-bold text-primary dark:text-dark-primary">{results ? formatting.formatCurrency(results.revenueNeeded) : '...'}</p>
                    <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                        <div><p className="text-xs text-primary-soft-fg dark:text-dark-primary-soft-fg">MENSAL</p><p className="font-bold text-primary-soft-fg dark:text-dark-primary-soft-fg">{results ? formatting.formatCurrency(results.revenueMonthly) : '...'}</p></div>
                        <div><p className="text-xs text-primary-soft-fg dark:text-dark-primary-soft-fg">PEDIDOS/MÊS</p><p className="font-bold text-primary-soft-fg dark:text-dark-primary-soft-fg">{results ? formatting.formatNumber(results.ordersMonthly) : '...'}</p></div>
                        <div><p className="text-xs text-primary-soft-fg dark:text-dark-primary-soft-fg">PEDIDOS/DIA</p><p className="font-bold text-primary-soft-fg dark:text-dark-primary-soft-fg">{results ? formatting.formatDecimal(results.ordersDaily) : '...'}</p></div>
                    </div>
                </div>
            </div>
        </div>
    );
};


const MarketingForm: React.FC<{ inputs: ProfitPlanInputs, onSubmit: (d: any) => void }> = ({ inputs, onSubmit }) => {
    const [type, setType] = useState(inputs.marketingSpendType);
    const [fixedValue, setFixedValue] = useState(inputs.monthlyMarketingSpendFixed || '');
    const [percentageValue, setPercentageValue] = useState(inputs.marketingSpendPercentage || '');
    
    const handleSubmit = () => {
        onSubmit({
            marketingSpendType: type,
            monthlyMarketingSpendFixed: type === 'fixed' ? parseFloat(String(fixedValue)) || 0 : null,
            marketingSpendPercentage: type === 'percentage' ? parseFloat(String(percentageValue)) || 0 : null
        });
    };
    
    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <button onClick={() => setType('percentage')} className={`flex-1 p-3 text-sm font-semibold rounded-lg border-2 ${type==='percentage' ? 'border-primary bg-primary-soft' : 'border-border bg-background'}`}>% da Receita</button>
                <button onClick={() => setType('fixed')} className={`flex-1 p-3 text-sm font-semibold rounded-lg border-2 ${type==='fixed' ? 'border-primary bg-primary-soft' : 'border-border bg-background'}`}>Valor Fixo Mensal</button>
            </div>
            {type === 'percentage' ? (
                <NumberInput value={String(percentageValue)} onChange={e => setPercentageValue(e.target.value)} onKeyDown={()=>{}} placeholder="Ex: 20" prefix="%" />
            ) : (
                <NumberInput value={String(fixedValue)} onChange={e => setFixedValue(e.target.value)} onKeyDown={()=>{}} placeholder="Ex: 5000" prefix="R$" />
            )}
            <button onClick={handleSubmit} className="w-full py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90">Calcular Plano Final</button>
        </div>
    );
};

const DetailedAnnualPlanView: React.FC<{
    inputs: ProfitPlanInputs,
    results: NonNullable<ReturnType<typeof calculateResults>>,
    mode: 'preview' | 'finalized',
    onClose?: () => void,
    onSave?: () => void,
    onRedo?: () => void,
    onEdit?: () => void
}> = ({ inputs, results, mode, onClose, onSave, onRedo, onEdit }) => {
    
    const seasonality = [0.07, 0.07, 0.08, 0.08, 0.09, 0.09, 0.08, 0.09, 0.09, 0.1, 0.1, 0.06]; // Example
    const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

    const monthlyBreakdown = months.map((month, i) => {
        const revenue = results.revenueNeeded * seasonality[i];
        const orders = results.ordersMonthly * (revenue / results.revenueMonthly);
        const marketing = results.marketingAnual * seasonality[i];
        const fixedCosts = results.fixedCostsAnual / 12;
        const mcTotal = revenue * results.mcPercent;
        const profit = mcTotal - marketing - fixedCosts;
        
        return { month, revenue, orders, marketing, profit };
    });

    return (
        <div className="bg-card dark:bg-dark-card rounded-xl border border-border dark:border-dark-border p-6 animate-fade-in-up">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-foreground dark:text-dark-foreground">Plano de Lucro Anual - 2026</h2>
                    <p className="text-muted-foreground dark:text-dark-muted-foreground">Projeção mensal para atingir a meta de <strong className="text-primary dark:text-dark-primary">{formatting.formatCurrency(inputs.profitGoal || 0)}</strong> de lucro líquido.</p>
                </div>
                <div className="flex items-center gap-2">
                     {mode === 'preview' && onClose && <button onClick={onClose} className="p-2 rounded-full hover:bg-card-alt"><XCircleIcon className="w-6 h-6 text-muted-foreground" /></button>}
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <SummaryCard title="Receita Anual" value={formatting.formatCurrency(results.revenueNeeded)} subValue="Faturamento Total" isEditable={false}/>
                <SummaryCard title="Marketing Anual" value={formatting.formatCurrency(results.marketingAnual)} subValue={`${formatting.formatPercentage(results.marketingAnual / results.revenueNeeded * 100)} da Receita`} isEditable={false}/>
                <SummaryCard title="Custos Fixos Anuais" value={formatting.formatCurrency(results.fixedCostsAnual)} isEditable={false}/>
                <SummaryCard title="Lucro Líquido Anual" value={formatting.formatCurrency(inputs.profitGoal || 0)} isEditable={false}/>
            </div>
            
             <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b-2 border-border dark:border-dark-border">
                            <th className="p-3 text-left font-semibold text-muted-foreground">Mês</th>
                            <th className="p-3 text-right font-semibold text-muted-foreground">Receita</th>
                            <th className="p-3 text-right font-semibold text-muted-foreground">Pedidos</th>
                            <th className="p-3 text-right font-semibold text-muted-foreground">Marketing</th>
                            <th className="p-3 text-right font-semibold text-muted-foreground">Lucro Líquido</th>
                        </tr>
                    </thead>
                    <tbody>
                        {monthlyBreakdown.map(item => (
                            <tr key={item.month} className="border-b border-border dark:border-dark-border last:border-none">
                                <td className="p-3 font-semibold text-foreground">{item.month}</td>
                                <td className="p-3 text-right tabular-nums text-muted-foreground">{formatting.formatCurrency(item.revenue)}</td>
                                <td className="p-3 text-right tabular-nums text-muted-foreground">{formatting.formatNumber(item.orders)}</td>
                                <td className="p-3 text-right tabular-nums text-muted-foreground">{formatting.formatCurrency(item.marketing)}</td>
                                <td className={`p-3 text-right tabular-nums font-bold ${item.profit < 0 ? 'text-accent-red' : 'text-accent-green'}`}>{formatting.formatCurrency(item.profit)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             </div>
             
             <div className="mt-6 pt-6 border-t border-border dark:border-dark-border flex justify-end gap-3">
                {mode === 'preview' && onEdit && (
                    <button onClick={onEdit} className="px-6 py-2 text-base font-semibold rounded-lg bg-card-alt dark:bg-dark-card-alt text-foreground dark:text-dark-foreground hover:bg-border dark:hover:bg-dark-border">
                        Refazer Planejamento
                    </button>
                )}
                {mode === 'preview' && onSave && (
                    <button onClick={onSave} className="px-6 py-2 text-base font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90">
                        Salvar Plano
                    </button>
                )}
                 {mode === 'finalized' && onRedo && (
                    <button onClick={onRedo} className="px-6 py-2 text-base font-semibold rounded-lg bg-card-alt text-foreground hover:bg-border">
                        Refazer Planejamento
                    </button>
                )}
             </div>
        </div>
    );
};

export default AnnualPlanningDashboard;