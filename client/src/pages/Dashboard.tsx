import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import Sidebar from '@/components/Sidebar';
import PlanningDashboard from '@/components/PlanningDashboard';
// import AnnualPlanningDashboard from '@/components/AnnualPlanningDashboard'; // Removido: Planejamento Anual removido
import GoalControlDashboard from '@/components/GoalControlDashboard';
import PricingCalculator from '@/components/PricingCalculator';
import TacticalTracking from '@/components/TacticalTracking';
import MainDashboard from '@/components/MainDashboard';
import Integrations from '@/components/Integrations';

import ProductDetailsModal from '@/components/ProductDetailsModal';
import { MenuIcon, RefreshIcon, TruckIcon } from '@/components/icons';
import ThemeToggle from '@/components/ThemeToggle';
import OperationalControlDashboard from '@/components/OperationalControlDashboard';
import BreakEvenDashboard from '@/components/BreakEvenDashboard';
import HistoricalAnalysis from '@/components/HistoricalAnalysis';
import MediaPerformanceDashboard from '@/components/MediaPerformanceDashboard';
import ProductAnalyticsDashboard from '@/components/ProductAnalyticsDashboard';
import AlertCenter from '@/components/AlertCenter';
import DecisionsPanel from '@/components/DecisionsPanel';
import { useAuth } from '@/contexts/AuthContext';
import UserProfileMenu from '@/components/UserProfileMenu';
import {
    PlanningInputs, PlanningResults, PricingInputs, PricingResults,
    DailyActuals, AccumulatedResults, PaymentBreakdown,
    DashboardData, DailyProfit, ProductSale, DailyData,
    ShopifyProduct,
    ShipmentDetail, ShipmentStatus, DailyLogistics,
    FinanceReport, PaymentsReport, ComparisonReport, ComparisonRow,
    AnnualPlan, OpexCategory, AnnualPlanActuals, AnnualPlanScenario,
    AnnualPlanOpexCategoryDetail,
    GranularGoalData,
    OperationalCosts,
    DefaultTaxes,
    ProductPerformance,
    SalesChannel,
    VariableCosts,
    ChannelDailyData,
    ChannelPerformance
} from '@/lib/types';
import { formatDate, subDays, getDateRangeForPreset, formatTimeAgo, formatTime } from '@/lib/formatting';
import { ContentProtection } from '@/components/ContentProtection';
import '@/protection.css';
import { initialOperationalCosts, initialDefaultTaxes, initialPlanningInputs } from '@/data/initialData';

type IntegrationStatus = 'connected' | 'disconnected' | 'connecting';
type ToastMessage = { message: string; type: 'success' | 'error' };

// --- Initial Data Mocks ---

const initialAnnualPlan: AnnualPlan = {
    year: new Date().getFullYear(),
    activeScenario: 'Base',
    status: 'rascunho',
    version: 1,
    effective_from: `${new Date().getFullYear()}-01`,
    scenarios: {
        'Base': {
            opex: {
                aluguel: { subItems: [{ id: '1', name: 'Escritório', value: 18000 }], monthlyOverrides: Array(12).fill(null), seasonalWeights: Array(12).fill(1 / 12), owner: 'Financeiro' },
                internet: { subItems: [{ id: '1', name: 'Link Fibra', value: 1800 }], monthlyOverrides: Array(12).fill(null), seasonalWeights: Array(12).fill(1 / 12), owner: 'TI' },
                aplicativos: {
                    subItems: [
                        { id: '1', name: 'Shopify Plus', value: 2400 },
                        { id: '2', name: 'Klaviyo', value: 1800 },
                        { id: '3', name: 'Outros', value: 1800 },
                    ], monthlyOverrides: Array(12).fill(null), seasonalWeights: Array(12).fill(1 / 12), owner: 'TI'
                },
                funcionarios: { subItems: [{ id: '1', name: 'Salários + Encargos', value: 84000 }], monthlyOverrides: Array(12).fill(null), seasonalWeights: Array(12).fill(1 / 12), owner: 'RH' },
                outros: { subItems: [{ id: '1', name: 'Despesas Gerais', value: 3000 }], monthlyOverrides: Array(12).fill(null), seasonalWeights: Array(12).fill(1 / 12), owner: 'Financeiro' },
            },
            notes: 'Premissas iniciais para o plano base...',
            planPercentages: { tax: 6.0, checkout: 2.5, gateway: 4.99, platform: 1.5, iof: 0.38, shipping: 5.0 },
            assumptions: { projectedRevenue: 600000, projectedOrders: 1542, runwayMonths: 12, opexToRevenueTarget: 22 },
        },
        'Corte de Gastos': { opex: {} as Record<OpexCategory, AnnualPlanOpexCategoryDetail>, notes: '', planPercentages: {} as any, assumptions: {} as any },
        'Aposta de Crescimento': { opex: {} as Record<OpexCategory, AnnualPlanOpexCategoryDetail>, notes: '', planPercentages: {} as any, assumptions: {} as any }
    }
};

const App: React.FC = () => {
    type ActiveTab = 'dashboard' | 'planning' | 'goal_control' | 'pricing' | 'tracking' | 'data' | 'operational_control' | 'break_even' | 'historical_analysis';
    const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isTransitioningOut, setIsTransitioningOut] = useState(false);
    const mainContentRef = useRef<HTMLElement>(null);

    const [theme, setTheme] = useState<'light' | 'dark'>(() => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
        return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    });

    const [lastUpdated, setLastUpdated] = useState(() => {
        const d = new Date();
        d.setMinutes(d.getMinutes() - 37);
        return d;
    });
    const [currentTime, setCurrentTime] = useState(new Date());
    const isReprocessingRef = useRef(false);
    const [isReprocessingManual, setIsReprocessingManual] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000); // Update time every minute
        return () => clearInterval(timer);
    }, []);

    // Proteção adicional no App
    useEffect(() => {
        const style = document.createElement('style');
        style.textContent = `
            * { user-select: none !important; }
            input, textarea { user-select: text !important; }
        `;
        document.head.appendChild(style);
    }, []);

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToastMessage({ message, type });
    };

    const triggerReprocess = useCallback((isManual = false) => {
        if (isReprocessingRef.current) return;

        isReprocessingRef.current = true;
        if (isManual) {
            setIsReprocessingManual(true);
        }

        setTimeout(() => {
            setLastUpdated(new Date());
            isReprocessingRef.current = false;
            if (isManual) {
                setIsReprocessingManual(false);
                showToast('Dados reprocessados com sucesso!', 'success');
            }
        }, 2000);
    }, []);

    useEffect(() => {
        const autoRefresh = setInterval(() => {
            triggerReprocess(false);
        }, 60000); // Auto-refresh every 60 seconds

        return () => clearInterval(autoRefresh);
    }, [triggerReprocess]);

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove(theme === 'dark' ? 'light' : 'dark');
        root.classList.add(theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => setTheme(prev => (prev === 'light' ? 'dark' : 'light'));

    const [planningInputs, setPlanningInputs] = useState<PlanningInputs>(() => {
        const saved = localStorage.getItem('planningInputs');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error("Failed to parse planningInputs", e);
            }
        }
        return initialPlanningInputs;
    });

    const [annualPlan, setAnnualPlan] = useState<any>(() => {
        const saved = localStorage.getItem('annualPlan');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) && 'finalized' in parsed) {
                    return parsed;
                }
            } catch (e) {
                console.error("Failed to parse annualPlan from localStorage", e);
            }
        }
        return { finalized: false, results: null, inputs: null };
    });

    useEffect(() => {
        localStorage.setItem('annualPlan', JSON.stringify(annualPlan));
    }, [annualPlan]);

    const [monthlyPlans, setMonthlyPlans] = useState<Record<number, PlanningInputs>>(() => {
        const saved = localStorage.getItem('monthlyPlans');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                    const validatedPlans: Record<number, PlanningInputs> = {};
                    Object.keys(parsed).forEach(key => {
                        const monthIndex = parseInt(key, 10);
                        const planData = parsed[key];
                        // Deep validation for each plan entry to ensure data integrity
                        if (!isNaN(monthIndex) &&
                            planData &&
                            typeof planData === 'object' &&
                            !Array.isArray(planData) &&
                            'revenueGoal' in planData && typeof planData.revenueGoal === 'number' &&
                            'conversionRate' in planData && typeof planData.conversionRate === 'number' &&
                            'avgTicket' in planData && typeof planData.avgTicket === 'number' &&
                            'avgProductCost' in planData && typeof planData.avgProductCost === 'number' &&
                            'checkoutFee' in planData && typeof planData.checkoutFee === 'number' &&
                            'paymentGatewayFee' in planData && typeof planData.paymentGatewayFee === 'number' &&
                            'taxRate' in planData && typeof planData.taxRate === 'number' &&
                            'marketingSpendPercentage' in planData && typeof planData.marketingSpendPercentage === 'number'
                        ) {
                            validatedPlans[monthIndex] = planData;
                        }
                    });
                    return validatedPlans;
                }
            } catch (e) {
                console.error("Failed to parse monthlyPlans from localStorage, using defaults.", e);
            }
        }
        return {};
    });

    useEffect(() => {
        localStorage.setItem('monthlyPlans', JSON.stringify(monthlyPlans));
    }, [monthlyPlans]);

    const handleSaveMonthlyPlan = (monthIndex: number, planInputs: PlanningInputs) => {
        setMonthlyPlans(prev => ({
            ...prev,
            [monthIndex]: planInputs
        }));
        showToast(`Plano para o mês de ${new Date(0, monthIndex).toLocaleString('pt-BR', { month: 'long' })} salvo!`, 'success');
    };

    const handleDeleteMonthlyPlan = (monthIndex: number) => {
        setMonthlyPlans(prev => {
            const newPlans = { ...prev };
            delete newPlans[monthIndex];
            return newPlans;
        });
    };

    const handleFinalizePlan = (isFinalized: boolean, results?: any) => {
        if (isFinalized && results) {
            const newPlan = { finalized: true, results };
            setAnnualPlan(newPlan);
        } else {
            setAnnualPlan({ finalized: false, results: null });
        }
    };


    const [previousYearOpex] = useState({
        aluguel: 12000, internet: 1200, aplicativos: 3600, funcionarios: 60000, outros: 5000
    });

    const [annualPlanActuals, setAnnualPlanActuals] = useState<AnnualPlanActuals>(() => {
        const monthly: Partial<Record<OpexCategory, number[]>> = {};
        const categories: OpexCategory[] = ['aluguel', 'internet', 'aplicativos', 'funcionarios', 'outros'];
        const currentMonth = new Date().getMonth();
        categories.forEach(cat => {
            monthly[cat] = Array(12).fill(0).map((_, i) => {
                if (i > currentMonth) return 0;
                const baseAnnual = initialAnnualPlan.scenarios.Base.opex[cat].subItems.reduce((sum, item) => sum + item.value, 0);
                const base = baseAnnual / 12;
                return base * (0.8 + Math.random() * 0.4);
            });
        });
        return { year: new Date().getFullYear(), monthly };
    });

    const [pricingInputs, setPricingInputs] = useState<PricingInputs>({
        productName: 'Nome do Produto', baseProductCost: 170.00, sitePrice: 425.00, checkoutFee: 2.50,
        iofFee: 0.38, shopifyFee: 0.00, gatewayFee: 5.99, errorMarginFee: 5.00, taxFee: 6.00, marketingFee: 25.00,
    });

    const [actuals, setActuals] = useState<DailyData[]>(() => {
        const data: DailyData[] = [];
        // Produtos de Moda Feminina
        const productNames = [
            "Vestido Midi Floral",
            "Blusa Manga Longa",
            "Calça Wide Leg",
            "Conjunto Moletom",
            "Saia Plissada",
            "Blazer Alfaiataria",
            "Body Canelado",
            "Shorts Jeans"
        ];

        for (let i = 0; i < 90; i++) {
            const date = subDays(new Date(), i);
            const dayOfWeek = date.getDay(); // 0 = Domingo, 6 = Sábado

            // Variação realista por dia da semana
            // Segunda-feira: mais fraco
            // Terça-Sexta: normal
            // Sábado/Domingo: mais forte
            let dayMultiplier = 1.0;
            if (dayOfWeek === 0) dayMultiplier = 1.15; // Domingo
            else if (dayOfWeek === 6) dayMultiplier = 1.25; // Sábado
            else if (dayOfWeek === 1) dayMultiplier = 0.75; // Segunda
            else dayMultiplier = 0.95 + Math.random() * 0.15; // Terça-Sexta

            // Meta diária base: R$ 50.000/30 = R$ 1.666/dia
            // Com variação: R$ 1.200 - R$ 2.200
            const dailyRevenueGoal = (1666 * dayMultiplier) * (0.85 + Math.random() * 0.30);

            const products: ProductSale[] = [];
            let totalRevenue = 0, totalOrders = 0;
            const numProductsSold = Math.floor(Math.random() * 4) + 2; // 2-5 produtos vendidos por dia

            for (let j = 0; j < numProductsSold; j++) {
                const productName = productNames[(i + j) % productNames.length];
                const productRevenue = (dailyRevenueGoal / numProductsSold) * (0.7 + Math.random() * 0.6);
                // CMV: 40% do preço (roupas)
                const productCost = productRevenue * (0.38 + Math.random() * 0.04);
                // Ticket médio: R$ 280
                const productOrders = Math.max(1, Math.round(productRevenue / (280 * (0.85 + Math.random() * 0.30))));
                products.push({ name: productName, revenue: productRevenue, cost: productCost, orders: productOrders });
                totalRevenue += productRevenue;
                totalOrders += productOrders;
            }

            // Novos clientes: ~30% dos pedidos
            const newCustomers = Math.floor(totalOrders * (0.25 + Math.random() * 0.10));
            const returningCustomerRatio = 0.65 + Math.random() * 0.10; // 65-75% clientes recorrentes

            // Breakdown de pagamento realista para e-commerce
            const paymentBreakdown: PaymentBreakdown = {
                card: {
                    approved: { value: totalRevenue * 0.72, count: Math.floor(totalOrders * 0.72) },
                    in_analysis: { value: totalRevenue * 0.03, count: Math.floor(totalOrders * 0.03) },
                    other: { value: 0, count: 0 }
                },
                boleto: {
                    approved: { value: totalRevenue * 0.08, count: Math.floor(totalOrders * 0.08) },
                    pending: { value: totalRevenue * 0.02, count: Math.floor(totalOrders * 0.02) },
                    compensated: { value: 0, count: 0 }
                },
                pix: {
                    approved: { value: totalRevenue * 0.15, count: Math.floor(totalOrders * 0.15) },
                    pending: { value: 0, count: 0 },
                    cancelled: { value: 0, count: 0 }
                }
            };

            // Envios (aproximadamente 1 envio por pedido)
            const numShipments = Math.max(1, Math.floor(totalOrders * (0.9 + Math.random() * 0.15)));
            const shipments: ShipmentDetail[] = [];
            const statuses: ShipmentStatus[] = ['entregue', 'em_transito', 'em_transito', 'entregue', 'pendente'];

            for (let k = 0; k < numShipments; k++) {
                shipments.push({
                    orderId: `PED${Math.floor(10000 + Math.random() * 90000)}`,
                    status: statuses[Math.floor(Math.random() * statuses.length)],
                    origin: 'Brasil',
                    carrier: k % 3 === 0 ? 'Correios' : k % 3 === 1 ? 'Jadlog' : 'Total Express',
                    cost: 15 + Math.random() * 10, // Frete: R$ 15-25
                    creationDate: formatDate(date),
                    shippingDate: formatDate(date),
                    arrivalInBrazilDate: null,
                    customsEntryDate: null,
                    customsExitDate: null,
                    deliveryDate: null,
                    customsStatus: 'clear',
                    failureReason: null,
                    product: { name: productNames[k % productNames.length], quantity: 1, imageUrl: `https://picsum.photos/seed/${i + k}/150` },
                    customer: { name: `Cliente ${i}${k}`, address: 'Rua Fictícia, 123' }
                });
            }

            const channels: SalesChannel[] = ['google', 'meta', 'affiliate', 'organic', 'direct'];
            const channelData: Partial<Record<SalesChannel, ChannelDailyData>> = {};

            // Marketing: 15% da receita = ~R$ 250/dia
            const dailyMarketingSpend = totalRevenue * (0.14 + Math.random() * 0.02);

            // Sessões baseadas em conversão de 1.8%
            // Se temos ~6 pedidos/dia, precisamos de ~333 sessões (6/0.018)
            const dailySessions = Math.floor((totalOrders / 0.018) * (0.9 + Math.random() * 0.2));

            // Distribuição por canal (realista para moda)
            const channelRevenueDist = [0.35, 0.40, 0.05, 0.15, 0.05]; // Meta forte em moda
            const channelMarketingDist = [0.48, 0.50, 0.02, 0, 0]; // 98% em Meta e Google

            channels.forEach((ch, index) => {
                channelData[ch] = {
                    revenue: totalRevenue * channelRevenueDist[index],
                    orders: Math.round(totalOrders * channelRevenueDist[index]),
                    sessions: Math.floor(dailySessions * channelRevenueDist[index]),
                    marketingSpend: dailyMarketingSpend * channelMarketingDist[index],
                };
            });

            data.push({
                date: formatDate(date),
                sessions: dailySessions,
                revenue: totalRevenue,
                marketingSpend: dailyMarketingSpend,
                newCustomers,
                products,
                paymentBreakdown,
                returningCustomerRevenue: totalRevenue * returningCustomerRatio,
                returningCustomerOrders: Math.round(totalOrders * returningCustomerRatio),
                logistics: { shipments },
                channelData
            });
        }
        return data;
    });

    const [shopifyProducts, setShopifyProducts] = useState<ShopifyProduct[]>([]);
    useEffect(() => {
        if (actuals.length > 0 && shopifyProducts.length === 0) {
            const uniqueProducts = new Map<string, ShopifyProduct>();
            actuals.forEach(day => day.products.forEach(prod => {
                if (!uniqueProducts.has(prod.name)) {
                    uniqueProducts.set(prod.name, {
                        id: prod.name.toLowerCase().replace(/\s+/g, '-'), name: prod.name, imageUrl: `https://picsum.photos/seed/${prod.name}/150`,
                        salePrice: prod.orders > 0 ? prod.revenue / prod.orders : 0, cost: prod.orders > 0 ? prod.cost / prod.orders : 0
                    });
                }
            }));
            setShopifyProducts(Array.from(uniqueProducts.values()));
        }
    }, [actuals]);

    const [activeDateFilter, setActiveDateFilter] = useState('thisMonth');
    const [dateRange, setDateRange] = useState(getDateRangeForPreset('thisMonth'));
    const [integrations, setIntegrations] = useState({ meta: 'connected' as IntegrationStatus, google: 'disconnected' as IntegrationStatus, shopify: 'connected' as IntegrationStatus });
    const [defaultTaxes, setDefaultTaxes] = useState<DefaultTaxes>(() => {
        const saved = localStorage.getItem('defaultTaxes');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error("Failed to parse defaultTaxes", e);
            }
        }
        return initialDefaultTaxes;
    });
    const [toastMessage, setToastMessage] = useState<ToastMessage | null>(null);
    const [selectedProductForDetails, setSelectedProductForDetails] = useState<ShopifyProduct | null>(null);
    const [isProductDetailsModalOpen, setIsProductDetailsModalOpen] = useState(false);
    const [operationalCosts, setOperationalCosts] = useState<OperationalCosts>(() => {
        const saved = localStorage.getItem('operationalCosts');

        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                    // Helper to validate that each cost category is an array of objects
                    const validateArray = <T extends { id: string }>(arr: any, defaultArr: T[]): T[] => {
                        if (!Array.isArray(arr)) return defaultArr;
                        // Filter out any items that are not valid objects (e.g., null, undefined)
                        return arr.filter(item => item && typeof item === 'object');
                    };

                    const validatedCosts: OperationalCosts = {
                        fixedCosts: validateArray(parsed.fixedCosts, initialOperationalCosts.fixedCosts),
                        team: validateArray(parsed.team, initialOperationalCosts.team),
                        tools: validateArray(parsed.tools, initialOperationalCosts.tools),
                        infrastructure: validateArray(parsed.infrastructure, initialOperationalCosts.infrastructure),
                        otherVariableCosts: validateArray(parsed.otherVariableCosts, initialOperationalCosts.otherVariableCosts),
                    };
                    return validatedCosts;
                }
            } catch (e) {
                console.error("Failed to parse operationalCosts from localStorage, using defaults.", e);
            }
        }
        return initialOperationalCosts;
    });

    useEffect(() => {
        localStorage.setItem('operationalCosts', JSON.stringify(operationalCosts));
    }, [operationalCosts]);

    useEffect(() => {
        localStorage.setItem('planningInputs', JSON.stringify(planningInputs));
    }, [planningInputs]);

    useEffect(() => {
        localStorage.setItem('defaultTaxes', JSON.stringify(defaultTaxes));
    }, [defaultTaxes]);

    const handleSaveAllCosts = (newCosts: OperationalCosts, newTaxes: DefaultTaxes) => {
        setOperationalCosts(newCosts);
        setDefaultTaxes(newTaxes);
        showToast("Custos operacionais salvos e planejamento recalculado!", "success");
    };

    const handleDateFilterChange = (preset: string, customRange?: { start: Date; end: Date }) => {
        setActiveDateFilter(preset);
        setDateRange(getDateRangeForPreset(preset, customRange));
    };

    const handleTabChange = (tab: ActiveTab) => {
        if (tab !== activeTab) {
            setIsTransitioningOut(true);
            setTimeout(() => {
                setActiveTab(tab);
                setIsTransitioningOut(false);
                mainContentRef.current?.scrollTo(0, 0);
            }, 150);
        }
    };

    const handleActualsChange = useCallback((date: string, field: string | number | symbol, value: number | null) => {
        setActuals(prevActuals => {
            const index = prevActuals.findIndex(a => a.date === date);
            if (index >= 0) {
                const newActuals = [...prevActuals];
                newActuals[index] = { ...newActuals[index], [field]: value };
                return newActuals;
            }
            return prevActuals;
        });
    }, []);

    const handleProductCostChange = (productId: string, newCost: number) => setShopifyProducts(prev => prev.map(p => p.id === productId ? { ...p, cost: newCost } : p));
    const handleViewProductDetails = (product: ShopifyProduct) => {
        setSelectedProductForDetails(product);
        setIsProductDetailsModalOpen(true);
    };
    const safeDivide = (n: number, d: number) => (d === 0 || isNaN(d) || !isFinite(d)) ? 0 : n / d;

    const monthlyRevenues = useMemo(() => {
        const revenues = Array(12).fill(0);
        actuals.forEach(day => {
            const date = new Date(day.date + 'T00:00:00Z');
            const month = date.getUTCMonth();
            const b = day.paymentBreakdown;
            if (b && b.card?.approved && b.boleto?.approved && b.pix?.approved) {
                revenues[month] += (b.card.approved.value || 0) + (b.boleto.approved.value || 0) + (b.pix.approved.value || 0);
            }
        });
        return revenues;
    }, [actuals]);

    const granularGoalData = useMemo<GranularGoalData>(() => {
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const currentMonthIndex = today.getMonth();

            let monthlyGoal;
            const customPlanForCurrentMonth = monthlyPlans[currentMonthIndex];

            if (customPlanForCurrentMonth) {
                monthlyGoal = customPlanForCurrentMonth.revenueGoal;
            } else if (annualPlan.finalized && annualPlan.results) {
                const seasonality = [0.07, 0.07, 0.08, 0.08, 0.09, 0.09, 0.08, 0.09, 0.09, 0.1, 0.1, 0.06];
                monthlyGoal = (annualPlan.results.revenueNeeded || 0) * seasonality[currentMonthIndex];
            } else {
                monthlyGoal = planningInputs.revenueGoal; // Fallback
            }

            const weeklyGoal = monthlyGoal / 4;

            const daysInCurrentMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
            const dailyGoal = safeDivide(monthlyGoal, daysInCurrentMonth);

            const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
            const startOfMonthStr = formatDate(startOfMonth);

            const startOfWeek = new Date(today);
            startOfWeek.setDate(today.getDate() - today.getDay());
            const startOfWeekStr = formatDate(startOfWeek);

            const todayStr = formatDate(today);

            const calculateApprovedRevenue = (data: DailyData[]): number => {
                return data.reduce((sum, day) => {
                    const b = day.paymentBreakdown;
                    if (b && b.card?.approved && b.boleto?.approved && b.pix?.approved) {
                        const approvedDaily = (b.card.approved.value || 0) + (b.boleto.approved.value || 0) + (b.pix.approved.value || 0);
                        return sum + approvedDaily;
                    }
                    return sum;
                }, 0);
            };

            const monthlyActuals = actuals.filter(a => a.date >= startOfMonthStr && a.date <= todayStr);
            const monthlyAchieved = calculateApprovedRevenue(monthlyActuals);

            const weeklyActuals = actuals.filter(a => a.date >= startOfWeekStr && a.date <= todayStr);
            const weeklyAchieved = calculateApprovedRevenue(weeklyActuals);

            const dailyActuals = actuals.filter(a => a.date === todayStr);
            const dailyAchieved = calculateApprovedRevenue(dailyActuals);

            return {
                day: {
                    goal: dailyGoal,
                    achieved: dailyAchieved,
                    progress: safeDivide(dailyAchieved, dailyGoal) * 100,
                },
                week: {
                    goal: weeklyGoal,
                    achieved: weeklyAchieved,
                    progress: safeDivide(weeklyAchieved, weeklyGoal) * 100,
                },
                month: {
                    goal: monthlyGoal,
                    achieved: monthlyAchieved,
                    progress: safeDivide(monthlyAchieved, monthlyGoal) * 100,
                }
            };
        } catch (error) {
            console.error("Error calculating granularGoalData:", error);
            const safeGoal = { goal: 0, achieved: 0, progress: 0 };
            return { day: safeGoal, week: safeGoal, month: safeGoal };
        }
    }, [actuals, planningInputs.revenueGoal, monthlyPlans, annualPlan]);

    const { accumulatedActuals, dashboardData, generatedReports, dailyChartData, productPerformance, previousPeriodData, channelPerformance } = useMemo(() => {
        try {
            const startStr = formatDate(dateRange.start), endStr = formatDate(dateRange.end);
            const filteredActuals = actuals.filter(a => a.date >= startStr && a.date <= endStr);
            const prevEnd = subDays(dateRange.start, 1);
            const prevDuration = dateRange.end.getTime() - dateRange.start.getTime();
            const prevStart = new Date(prevEnd.getTime() - prevDuration);
            const prevFilteredActuals = actuals.filter(a => a.date >= formatDate(prevStart) && a.date <= formatDate(prevEnd));

            const calculateMetrics = (data: DailyData[]): DashboardData & { channelAggregates: Partial<Record<SalesChannel, { netRevenue: number; orders: number; marketingSpend: number; totalCogs: number; }>> } => {
                const base = data.reduce((acc, day) => {
                    const b = day.paymentBreakdown;

                    // Defensive check to prevent crash on malformed data
                    if (!b || !b.card || !b.card.approved || !b.boleto || !b.boleto.approved || !b.pix || !b.pix.approved) {
                        console.warn(`Skipping day ${day.date} due to malformed paymentBreakdown data.`);
                        return acc;
                    }

                    const netDaily = (b.card.approved.value || 0) + (b.boleto.approved.value || 0) + (b.pix.approved.value || 0);
                    const ordersDaily = (b.card.approved.count || 0) + (b.boleto.approved.count || 0) + (b.pix.approved.count || 0);
                    const totalDailyRevenue = day.revenue ?? 0;
                    const dayTotalCogs = day.products.reduce((s, p) => s + p.cost, 0);

                    const { checkoutFee, paymentGatewayFee, taxRate } = planningInputs;
                    const feesPercent = (checkoutFee / 100) + (paymentGatewayFee / 100) + (taxRate / 100);
                    const dailyFees = netDaily * feesPercent;

                    acc.netRevenue += netDaily;
                    acc.ordersCount += ordersDaily;
                    acc.totalCogs += totalDailyRevenue > 0 ? dayTotalCogs * (netDaily / totalDailyRevenue) : 0;
                    acc.totalMarketing += day.marketingSpend ?? 0;
                    acc.totalFees += dailyFees;
                    acc.sessions += day.sessions ?? 0;
                    acc.pendingOrdersValue += (b.boleto.pending.value || 0) + (b.pix.pending.value || 0);
                    acc.pendingOrdersCount += (b.boleto.pending.count || 0) + (b.pix.pending.count || 0);

                    if (day.channelData) {
                        for (const ch in day.channelData) {
                            const channel = ch as SalesChannel;
                            const channelInfo = day.channelData[channel];
                            if (channelInfo) {
                                const approvedRatio = safeDivide(netDaily, totalDailyRevenue);
                                const netChannelRevenue = channelInfo.revenue * approvedRatio;

                                acc.channelAggregates[channel] = acc.channelAggregates[channel] || { netRevenue: 0, orders: 0, marketingSpend: 0, totalCogs: 0 };
                                acc.channelAggregates[channel].netRevenue += netChannelRevenue;
                                acc.channelAggregates[channel].orders += channelInfo.orders * approvedRatio;
                                acc.channelAggregates[channel].marketingSpend += channelInfo.marketingSpend;

                                const channelRevenueShare = safeDivide(channelInfo.revenue, totalDailyRevenue);
                                acc.channelAggregates[channel].totalCogs += dayTotalCogs * channelRevenueShare * approvedRatio;
                            }
                        }
                    }

                    return acc;
                }, { netRevenue: 0, ordersCount: 0, totalCogs: 0, totalMarketing: 0, totalFees: 0, sessions: 0, pendingOrdersValue: 0, pendingOrdersCount: 0, channelAggregates: {} as Partial<Record<SalesChannel, { netRevenue: number; orders: number; marketingSpend: number; totalCogs: number; }>> });

                const contributionMargin = base.netRevenue - base.totalCogs - base.totalMarketing - base.totalFees;

                const totalMonthlyFixed = (
                    operationalCosts.fixedCosts.reduce((sum, item) => sum + (item.value || 0), 0) +
                    operationalCosts.team.reduce((sum, item) => sum + (item.salary || 0) + (item.charges || 0), 0) +
                    operationalCosts.tools.reduce((sum, item) => sum + (item.period === 'anual' ? (item.value || 0) / 12 : (item.value || 0)), 0) +
                    operationalCosts.infrastructure.reduce((sum, item) => sum + (item.value || 0), 0) +
                    operationalCosts.otherVariableCosts.reduce((sum, item) => sum + (item.value || 0), 0)
                );
                const fixedCosts = totalMonthlyFixed;

                const netProfit = contributionMargin - fixedCosts;

                const channelRevenue = Object.entries(base.channelAggregates).reduce((acc, [ch, data]) => {
                    acc[ch as SalesChannel] = data.netRevenue;
                    return acc;
                }, {} as Partial<Record<SalesChannel, number>>);

                return { ...base, contributionMargin, contributionMarginPercent: safeDivide(contributionMargin, base.netRevenue) * 100, fixedCosts, netProfit, netProfitMargin: safeDivide(netProfit, base.netRevenue) * 100, roas: safeDivide(base.netRevenue, base.totalMarketing), cpa: safeDivide(base.totalMarketing, base.ordersCount), avgTicket: safeDivide(base.netRevenue, base.ordersCount), revenueGoal: 50000, netProfitGoal: 0, netRevenueChange: 0, contributionMarginChange: 0, netProfitChange: 0, roasChange: 0, cpaChange: 0, avgTicketChange: 0, channelRevenue };
            };

            const currentMetrics = calculateMetrics(filteredActuals);
            const prevMetrics = calculateMetrics(prevFilteredActuals);
            const calculateChange = (c: number, p: number) => p === 0 ? (c > 0 ? 100 : 0) : ((c - p) / p) * 100;

            const aggregatedPayments = filteredActuals.reduce((acc, day) => {
                const b = day.paymentBreakdown;
                if (!b || !b.card || !b.boleto || !b.pix) return acc; // Safety check
                acc.card.approved.value += b.card.approved?.value || 0; acc.card.approved.count += b.card.approved?.count || 0;
                acc.card.pending.value += b.card.in_analysis?.value || 0; acc.card.pending.count += b.card.in_analysis?.count || 0;
                acc.card.rejected += b.card.other?.count || 0;
                acc.boleto.approved.value += b.boleto.approved?.value || 0; acc.boleto.approved.count += b.boleto.approved?.count || 0;
                acc.boleto.pending.value += b.boleto.pending?.value || 0; acc.boleto.pending.count += b.boleto.pending?.count || 0;
                acc.pix.approved.value += b.pix.approved?.value || 0; acc.pix.approved.count += b.pix.approved?.count || 0;
                acc.pix.pending.value += b.pix.pending?.value || 0; acc.pix.pending.count += b.pix.pending?.count || 0;
                acc.pix.rejected += b.pix.cancelled?.count || 0;
                return acc;
            }, {
                card: { approved: { value: 0, count: 0 }, pending: { value: 0, count: 0 }, rejected: 0 },
                boleto: { approved: { value: 0, count: 0 }, pending: { value: 0, count: 0 }, rejected: 0 },
                pix: { approved: { value: 0, count: 0 }, pending: { value: 0, count: 0 }, rejected: 0 },
            });

            const dynamicFinanceReport: FinanceReport = {
                period: activeDateFilter,
                goal: { metric: "faturamento", value: currentMetrics.revenueGoal, achieved: currentMetrics.netRevenue, progress_pct: safeDivide(currentMetrics.netRevenue, currentMetrics.revenueGoal) * 100 },
                waterfall: {
                    receita_liquida: currentMetrics.netRevenue,
                    cogs: currentMetrics.totalCogs,
                    marketing: currentMetrics.totalMarketing,
                    taxas: currentMetrics.totalFees,
                    frete_subsidiado: 0,
                    margem_contribuicao: currentMetrics.contributionMargin,
                    custos_fixos: currentMetrics.fixedCosts,
                    lucro_liquido: currentMetrics.netProfit,
                },
                percent_of_revenue: { cogs: safeDivide(currentMetrics.totalCogs, currentMetrics.netRevenue) * 100, marketing: safeDivide(currentMetrics.totalMarketing, currentMetrics.netRevenue) * 100, taxas: safeDivide(currentMetrics.totalFees, currentMetrics.netRevenue) * 100, frete_subsidiado: 0, margem_contribuicao: currentMetrics.contributionMarginPercent },
                top_movers: { sku: [], campaign: [] },
                burn_down: { line_expected: [], line_actual: [], remaining: Math.max(0, currentMetrics.revenueGoal - currentMetrics.netRevenue), status: "on_track" },
                ui: { title: "De Receita a Lucro", subtitle: "Análise de lucratividade", footer: "", badges: { updated: formatTimeAgo(lastUpdated, new Date()) } },
                flags: { partial: false, missing: [] }
            };

            // Calculate monthly metrics (always current month, regardless of filters)
            const now = new Date();
            const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
            const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
            const monthStartStr = formatDate(monthStart);
            const monthEndStr = formatDate(monthEnd);
            const monthlyActuals = actuals.filter(a => a.date >= monthStartStr && a.date <= monthEndStr);
            const monthlyMetrics = calculateMetrics(monthlyActuals);

            const monthlyFinanceReport: FinanceReport = {
                period: "month",
                goal: { metric: "faturamento", value: monthlyMetrics.revenueGoal, achieved: monthlyMetrics.netRevenue, progress_pct: safeDivide(monthlyMetrics.netRevenue, monthlyMetrics.revenueGoal) * 100 },
                waterfall: {
                    receita_liquida: monthlyMetrics.netRevenue,
                    cogs: monthlyMetrics.totalCogs,
                    marketing: monthlyMetrics.totalMarketing,
                    taxas: monthlyMetrics.totalFees,
                    frete_subsidiado: 0,
                    margem_contribuicao: monthlyMetrics.contributionMargin,
                    custos_fixos: monthlyMetrics.fixedCosts,
                    lucro_liquido: monthlyMetrics.netProfit,
                },
                percent_of_revenue: { cogs: safeDivide(monthlyMetrics.totalCogs, monthlyMetrics.netRevenue) * 100, marketing: safeDivide(monthlyMetrics.totalMarketing, monthlyMetrics.netRevenue) * 100, taxas: safeDivide(monthlyMetrics.totalFees, monthlyMetrics.netRevenue) * 100, frete_subsidiado: 0, margem_contribuicao: monthlyMetrics.contributionMarginPercent },
                top_movers: { sku: [], campaign: [] },
                burn_down: { line_expected: [], line_actual: [], remaining: Math.max(0, monthlyMetrics.revenueGoal - monthlyMetrics.netRevenue), status: "on_track" },
                ui: { title: "De Receita a Lucro", subtitle: "Análise de lucratividade", footer: "", badges: { updated: formatTimeAgo(lastUpdated, new Date()) } },
                flags: { partial: false, missing: [] }
            };

            const paymentsReport: PaymentsReport = {
                period: activeDateFilter,
                approval: {
                    cartao: { approved: aggregatedPayments.card.approved.count, pending: aggregatedPayments.card.pending.count, rejected: aggregatedPayments.card.rejected },
                    pix: { approved: aggregatedPayments.pix.approved.count, pending: aggregatedPayments.pix.pending.count, rejected: aggregatedPayments.pix.rejected },
                    boleto: { approved: aggregatedPayments.boleto.approved.count, pending: aggregatedPayments.boleto.pending.count, rejected: aggregatedPayments.boleto.rejected }
                },
                rates: {
                    cartao_approval_pct: safeDivide(aggregatedPayments.card.approved.count, aggregatedPayments.card.approved.count + aggregatedPayments.card.rejected) * 100,
                    pix_approval_pct: safeDivide(aggregatedPayments.pix.approved.count, aggregatedPayments.pix.approved.count + aggregatedPayments.pix.pending.count + aggregatedPayments.pix.rejected) * 100,
                    boleto_approval_pct: safeDivide(aggregatedPayments.boleto.approved.count, aggregatedPayments.boleto.approved.count + aggregatedPayments.boleto.pending.count + aggregatedPayments.boleto.rejected) * 100
                },
                fees_effective: { gateway_pct: 4.99, platform_pct: 1.0, iof_pct: 0.38 },
                reconciliation: { orders_approved: currentMetrics.ordersCount, payments_approved: currentMetrics.ordersCount, delta_pct: 0, alert: false },
                ui: { title: "", subtitle: "", notes: [] },
                flags: { partial: false, missing: [] }
            };

            const comparisonTable: ComparisonRow[] = [
                { kpi: 'Receita Líquida', period: activeDateFilter, plan: null, actual: currentMetrics.netRevenue, meta: prevMetrics.netRevenue, delta: calculateChange(currentMetrics.netRevenue, prevMetrics.netRevenue), status: calculateChange(currentMetrics.netRevenue, prevMetrics.netRevenue) >= 0 ? 'green' : 'red' },
                { kpi: 'Margem de Contribuição', period: activeDateFilter, plan: null, actual: currentMetrics.contributionMargin, meta: prevMetrics.contributionMargin, delta: calculateChange(currentMetrics.contributionMargin, prevMetrics.contributionMargin), status: calculateChange(currentMetrics.contributionMargin, prevMetrics.contributionMargin) >= 0 ? 'green' : 'red' },
                { kpi: 'Lucro Líquido', period: activeDateFilter, plan: null, actual: currentMetrics.netProfit, meta: prevMetrics.netProfit, delta: calculateChange(currentMetrics.netProfit, prevMetrics.netProfit), status: calculateChange(currentMetrics.netProfit, prevMetrics.netProfit) >= 0 ? 'green' : 'red' },
                { kpi: 'ROAS', period: activeDateFilter, plan: null, actual: currentMetrics.roas, meta: prevMetrics.roas, delta: calculateChange(currentMetrics.roas, prevMetrics.roas), status: calculateChange(currentMetrics.roas, prevMetrics.roas) >= 0 ? 'green' : 'red' },
                { kpi: 'CPA', period: activeDateFilter, plan: null, actual: currentMetrics.cpa, meta: prevMetrics.cpa, delta: calculateChange(currentMetrics.cpa, prevMetrics.cpa), status: calculateChange(currentMetrics.cpa, prevMetrics.cpa) <= 0 ? 'green' : 'red' },
                { kpi: 'Ticket Médio', period: activeDateFilter, plan: null, actual: currentMetrics.avgTicket, meta: prevMetrics.avgTicket, delta: calculateChange(currentMetrics.avgTicket, prevMetrics.avgTicket), status: calculateChange(currentMetrics.avgTicket, prevMetrics.avgTicket) >= 0 ? 'green' : 'red' },
            ];

            const comparisonReport: ComparisonReport = {
                periods: [activeDateFilter, 'Período Anterior'],
                table: comparisonTable,
                ui: { title: 'Comparativo de Períodos', subtitle: `Análise de ${activeDateFilter} vs. período anterior`, export: ['CSV', 'PNG'] },
                flags: { partial: false, missing: [] }
            };

            const accumulatedActualsForReturn: AccumulatedResults = {
                sessions: currentMetrics.sessions,
                orders: currentMetrics.ordersCount,
                revenue: currentMetrics.netRevenue,
                conversionRate: safeDivide(currentMetrics.ordersCount, currentMetrics.sessions) * 100,
                avgTicket: currentMetrics.avgTicket,
                marketingSpend: currentMetrics.totalMarketing,
                cps: safeDivide(currentMetrics.totalMarketing, currentMetrics.sessions),
            };

            const finalDashboardData: DashboardData = {
                ...currentMetrics,
                netRevenueChange: calculateChange(currentMetrics.netRevenue, prevMetrics.netRevenue),
                contributionMarginChange: calculateChange(currentMetrics.contributionMargin, prevMetrics.contributionMargin),
                netProfitChange: calculateChange(currentMetrics.netProfit, prevMetrics.netProfit),
                roasChange: calculateChange(currentMetrics.roas, prevMetrics.roas),
                cpaChange: calculateChange(currentMetrics.cpa, prevMetrics.cpa),
                avgTicketChange: calculateChange(currentMetrics.avgTicket, prevMetrics.avgTicket),
            };

            const dailyChartData = filteredActuals.map(day => {
                const { checkoutFee, paymentGatewayFee, taxRate } = planningInputs;
                const feesPercent = (checkoutFee / 100) + (paymentGatewayFee / 100) + (taxRate / 100);
                const b = day.paymentBreakdown;
                const approvedRevenue = (b?.card?.approved?.value || 0) + (b?.boleto?.approved?.value || 0) + (b?.pix?.approved?.value || 0);
                const dailyFees = approvedRevenue * feesPercent;
                const dayTotalCogs = day.products.reduce((s, p) => s + p.cost, 0);
                const margin = approvedRevenue - dayTotalCogs - (day.marketingSpend ?? 0) - dailyFees;
                return { date: day.date, Faturamento: approvedRevenue, Margem: margin };
            }).reverse();

            const productPerformanceMap = new Map<string, ProductPerformance>();
            filteredActuals.forEach(day => {
                day.products.forEach(p => {
                    const existing = productPerformanceMap.get(p.name) || { name: p.name, revenue: 0, cost: 0, profit: 0, orders: 0, avgTicket: 0, profitMargin: 0 };
                    const b = day.paymentBreakdown;
                    const approvedValue = (b?.card?.approved?.value || 0) + (b?.boleto?.approved?.value || 0) + (b?.pix?.approved?.value || 0);
                    const approvedRatio = safeDivide(approvedValue, day.revenue || 1);
                    existing.revenue += p.revenue * approvedRatio;
                    existing.cost += p.cost * approvedRatio;
                    existing.orders += p.orders * approvedRatio;
                    productPerformanceMap.set(p.name, existing);
                });
            });

            const channelPerformance: ChannelPerformance[] = Object.entries(currentMetrics.channelAggregates).map(([ch, data]) => {
                const channel = ch as SalesChannel;
                const { netRevenue, orders, marketingSpend, totalCogs } = data;
                const roas = safeDivide(netRevenue, marketingSpend);
                const cpa = safeDivide(marketingSpend, orders);
                const feesPercent = (planningInputs.checkoutFee / 100) + (planningInputs.paymentGatewayFee / 100) + (planningInputs.taxRate / 100);
                const channelFees = netRevenue * feesPercent;
                const netProfit = netRevenue - totalCogs - marketingSpend - channelFees;
                const netMargin = safeDivide(netProfit, netRevenue) * 100;
                return { channel, netRevenue, orders, marketingSpend, roas, cpa, netProfit, netMargin };
            }).sort((a, b) => b.netProfit - a.netProfit);


            const productPerformance = Array.from(productPerformanceMap.values()).map(p => {
                const profit = p.revenue - p.cost - (p.revenue * ((planningInputs.paymentGatewayFee + planningInputs.checkoutFee + planningInputs.taxRate) / 100));
                return { ...p, profit, avgTicket: safeDivide(p.revenue, p.orders), profitMargin: safeDivide(profit, p.revenue) * 100 };
            }).sort((a, b) => b.profit - a.profit);

            return {
                accumulatedActuals: accumulatedActualsForReturn,
                dashboardData: finalDashboardData,
                generatedReports: { financeReport: dynamicFinanceReport, monthlyFinanceReport, paymentsReport, comparisonReport },
                dailyChartData,
                productPerformance,
                previousPeriodData: prevMetrics,
                channelPerformance,
            };
        } catch (error) {
            console.error("Falha crítica ao calcular os dados do dashboard:", error);

            const zeroMetrics: DashboardData = {
                netRevenue: 0, contributionMargin: 0, contributionMarginPercent: 0, fixedCosts: 0, netProfit: 0, netProfitMargin: 0, totalCogs: 0,
                totalMarketing: 0, totalFees: 0, sessions: 0, roas: 0, cpa: 0, avgTicket: 0, ordersCount: 0, pendingOrdersValue: 0,
                pendingOrdersCount: 0, netRevenueChange: 0, contributionMarginChange: 0, netProfitChange: 0, roasChange: 0, cpaChange: 0,
                avgTicketChange: 0, revenueGoal: 0, netProfitGoal: 0, channelRevenue: {}
            };

            const safeFinanceReport: FinanceReport = {
                period: 'error', goal: { metric: "faturamento", value: 0, achieved: 0, progress_pct: 0 },
                waterfall: { receita_liquida: 0, cogs: 0, marketing: 0, taxas: 0, frete_subsidiado: 0, margem_contribuicao: 0, custos_fixos: 0, lucro_liquido: 0 },
                percent_of_revenue: { cogs: 0, marketing: 0, taxas: 0, frete_subsidiado: 0, margem_contribuicao: 0 },
                top_movers: { sku: [], campaign: [] }, burn_down: { line_expected: [], line_actual: [], remaining: 0, status: "behind" },
                ui: { title: "Erro", subtitle: "Erro ao carregar dados", footer: "", badges: { updated: "agora" } },
                flags: { partial: true, missing: ["all"] }
            };

            const safePaymentsReport: PaymentsReport = {
                period: 'error', approval: { cartao: { approved: 0, pending: 0, rejected: 0 }, pix: { approved: 0, pending: 0, rejected: 0 }, boleto: { approved: 0, pending: 0, rejected: 0 } },
                rates: { cartao_approval_pct: 0, pix_approval_pct: 0, boleto_approval_pct: 0 }, fees_effective: { gateway_pct: 0, platform_pct: 0, iof_pct: 0 },
                reconciliation: { orders_approved: 0, payments_approved: 0, delta_pct: 0, alert: false }, ui: { title: "Erro", subtitle: "", notes: [] },
                flags: { partial: true, missing: ["all"] }
            };

            const safeComparisonReport: ComparisonReport = {
                periods: ['error'], table: [], ui: { title: 'Erro', subtitle: '', export: [] }, flags: { partial: true, missing: ["all"] }
            };

            return {
                accumulatedActuals: { sessions: 0, orders: 0, revenue: 0, conversionRate: 0, avgTicket: 0, marketingSpend: 0, cps: 0 },
                dashboardData: zeroMetrics,
                generatedReports: { financeReport: safeFinanceReport, paymentsReport: safePaymentsReport, comparisonReport: safeComparisonReport },
                dailyChartData: [], productPerformance: [], previousPeriodData: zeroMetrics, channelPerformance: []
            };
        }
    }, [actuals, dateRange, operationalCosts, planningInputs, lastUpdated]);

    const planningResults = useMemo<PlanningResults>(() => {
        const { revenueGoal, conversionRate, avgTicket, avgProductCost, checkoutFee, paymentGatewayFee, taxRate, marketingSpendPercentage } = planningInputs;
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
            revenue: revenueGoal,
            orders,
            sessions,
            adSpend,
            cps: safeDivide(adSpend, sessions),
            roas: safeDivide(revenueGoal, adSpend),
            idealCpa: mcPerOrder,
            contributionMargin,
            profitMargin: safeDivide(contributionMargin, revenueGoal) * 100,
        };
    }, [planningInputs]);

    const monthlyPlanResults = useMemo<Record<number, PlanningResults>>(() => {
        const results: Record<number, PlanningResults> = {};
        for (const monthIndex in monthlyPlans) {
            const inputs = monthlyPlans[monthIndex];
            const { revenueGoal, conversionRate, avgTicket, avgProductCost, checkoutFee, paymentGatewayFee, taxRate, marketingSpendPercentage } = inputs;

            let monthPlanningResults: PlanningResults;
            if (avgTicket === 0) {
                monthPlanningResults = { revenue: revenueGoal, orders: 0, sessions: 0, adSpend: 0, cps: 0, roas: 0, idealCpa: 0, contributionMargin: 0, profitMargin: 0 };
            } else {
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
                monthPlanningResults = {
                    revenue: revenueGoal, orders, sessions, adSpend,
                    cps: safeDivide(adSpend, sessions),
                    roas: safeDivide(revenueGoal, adSpend),
                    idealCpa: mcPerOrder,
                    contributionMargin,
                    profitMargin: safeDivide(contributionMargin, revenueGoal) * 100,
                };
            }
            results[monthIndex] = monthPlanningResults;
        }
        return results;
    }, [monthlyPlans]);

    const pricingResults = useMemo<PricingResults>(() => {
        const { baseProductCost, sitePrice, checkoutFee, iofFee, shopifyFee, gatewayFee, errorMarginFee, taxFee, marketingFee } = pricingInputs;
        const fixedCostsPercentage = checkoutFee + iofFee + shopifyFee + gatewayFee + errorMarginFee + taxFee;
        const fixedCostsValue = sitePrice * (fixedCostsPercentage / 100);
        const marketingValue = sitePrice * (marketingFee / 100);
        const totalOperationalCost = baseProductCost + fixedCostsValue + marketingValue;
        const finalProfit = sitePrice - totalOperationalCost;
        return { fixedCostsPercentage, fixedCostsValue, marketingValue, totalOperationalCost, finalProfit, finalProfitPercentage: safeDivide(finalProfit, sitePrice) * 100, maxCpa: finalProfit, currentMarkup: safeDivide(sitePrice, baseProductCost), recommendedPrice: baseProductCost * 3 };
    }, [pricingInputs]);



    const totalMonthlyFixedCosts = useMemo(() => (
        operationalCosts.fixedCosts.reduce((sum, item) => sum + (item.value || 0), 0) +
        operationalCosts.team.reduce((sum, item) => sum + (item.salary || 0) + (item.charges || 0), 0) +
        operationalCosts.tools.reduce((sum, item) => sum + (item.period === 'anual' ? (item.value || 0) / 12 : (item.value || 0)), 0) +
        operationalCosts.infrastructure.reduce((sum, item) => sum + (item.value || 0), 0) +
        operationalCosts.otherVariableCosts.reduce((sum, item) => sum + (item.value || 0), 0)
    ), [operationalCosts]);

    const contributionMarginRatio = useMemo(() => {
        const { avgTicket } = planningInputs;
        if (avgTicket === 0) return 0;
        // idealCpa is the margin before ad spend
        return safeDivide(planningResults.idealCpa, avgTicket);
    }, [planningResults.idealCpa, planningInputs.avgTicket]);

    const headerTitleMap: Record<ActiveTab, string> = {
        dashboard: "Visão Geral Financeira",
        planning: "Planejamento Mensal",
        goal_control: "Controle de Metas",
        pricing: "Precificação",
        tracking: "Acompanhamento",
        data: "Integrações",
        operational_control: "Controle Operacional",
        break_even: "Ponto de Equilíbrio",
        historical_analysis: "Análise Histórica",
    };

    const [trackingDate, setTrackingDate] = useState(new Date());

    const handleTrackingMonthChange = (direction: 'prev' | 'next') => {
        setTrackingDate(prev => {
            const newDate = new Date(prev);
            if (direction === 'prev') {
                newDate.setMonth(newDate.getMonth() - 1);
            } else {
                newDate.setMonth(newDate.getMonth() + 1);
            }
            return newDate;
        });
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard': return <MainDashboard dashboardData={dashboardData} financeReport={generatedReports.financeReport} monthlyFinanceReport={generatedReports.monthlyFinanceReport} paymentsReport={generatedReports.paymentsReport} activeDateFilter={activeDateFilter} handleDateFilterChange={handleDateFilterChange} dateRange={dateRange} granularGoalData={granularGoalData} />;
            case 'planning': return <PlanningDashboard onSavePlan={handleSaveMonthlyPlan} onDeletePlan={handleDeleteMonthlyPlan} monthlyPlans={monthlyPlans} showToast={showToast} />;

            case 'goal_control': return (
                <GoalControlDashboard
                    monthlyPlans={monthlyPlans}
                    monthlyPlanResults={monthlyPlanResults}
                    actuals={actuals}
                    onDeletePlan={handleDeleteMonthlyPlan}
                    showToast={showToast}
                />
            );
            case 'pricing': return <PricingCalculator inputs={pricingInputs} results={pricingResults} handleInputChange={(n, v) => setPricingInputs(p => ({ ...p, [n]: v }))} shopifyProducts={shopifyProducts} onProductCostChange={handleProductCostChange} dailyData={actuals} showToast={showToast} />;
            case 'tracking': return <TacticalTracking planningInputs={planningInputs} planningResults={planningResults} actuals={actuals} accumulatedActuals={accumulatedActuals} handleActualsChange={handleActualsChange} integrations={integrations} isSyncing={{ shopify: false, ads: false }} handleSyncShopify={() => { }} handleSyncAds={() => { }} dateRange={dateRange} displayDate={trackingDate} onMonthChange={handleTrackingMonthChange} onArchive={() => { }} archivedReportIds={[]} />;
            case 'operational_control': return (
                <OperationalControlDashboard
                    initialCosts={operationalCosts}
                    initialTaxes={defaultTaxes}
                    planningInputs={planningInputs}
                    onSave={handleSaveAllCosts}
                    showToast={showToast}
                />
            );
            case 'break_even': return (
                <BreakEvenDashboard
                    operationalCosts={operationalCosts}
                    defaultTaxes={defaultTaxes}
                    planningInputs={planningInputs}
                    onNavigateToOperational={() => setActiveTab('operational_control')}
                />
            );
            case 'historical_analysis': return <HistoricalAnalysis showToast={showToast} />;
            case 'data': return <Integrations integrations={integrations} handleIntegrationToggle={() => { }} />;
            default: return null;
        }
    };

    return (
        <div className="flex h-screen bg-background dark:bg-dark-background text-foreground dark:text-dark-foreground font-sans">
            <ContentProtection />
            <Sidebar activeTab={activeTab} setActiveTab={handleTabChange} isMobileOpen={isSidebarOpen} setIsMobileOpen={setIsSidebarOpen} />

            {/* Main content area with margin for sidebar */}
            <div className="flex-1 flex flex-col overflow-hidden ml-0 lg:ml-20">
                <header className="h-16 flex-shrink-0 bg-card/80 dark:bg-dark-card/80 backdrop-blur-sm border-b border-border dark:border-dark-border flex items-center justify-between px-6 z-10">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setIsSidebarOpen(true)} className="text-muted-foreground dark:text-dark-muted-foreground lg:hidden"><MenuIcon /></button>
                        <h1 className="text-lg font-headings font-bold text-foreground dark:text-dark-foreground">{headerTitleMap[activeTab]}</h1>
                        <div className="hidden sm:flex items-center text-xs text-muted-foreground dark:text-dark-muted-foreground border-l border-border dark:border-dark-border ml-4 pl-4 space-x-3">
                            <div className="flex items-center space-x-1.5">
                                <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-dark-accent-green opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-dark-accent-green"></span></span>
                                <span>Dados atualizados às {formatTime(lastUpdated)}</span>
                            </div>
                            <button
                                onClick={() => triggerReprocess(true)}
                                disabled={isReprocessingManual}
                                className="flex items-center gap-1 text-primary dark:text-dark-primary hover:opacity-80 transition-opacity font-medium disabled:opacity-50 disabled:cursor-wait min-w-[120px] justify-center"
                            >
                                <RefreshIcon className={`w-3.5 h-3.5 ${isReprocessingManual ? 'animate-spin' : ''}`} />
                                {isReprocessingManual ? 'Processando...' : 'Reprocessar'}
                            </button>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* User Profile Menu - Includes stores, user info, and logout */}
                        <UserProfileMenu />

                        <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
                    </div>
                </header>

                <main ref={mainContentRef} className={`flex-1 overflow-x-hidden overflow-y-auto p-6 transition-opacity duration-150 ${isTransitioningOut ? 'opacity-0' : 'opacity-100'}`}>
                    {renderContent()}
                </main>
            </div>

            {isProductDetailsModalOpen && <ProductDetailsModal isOpen={isProductDetailsModalOpen} onClose={() => setIsProductDetailsModalOpen(false)} product={selectedProductForDetails} dailyData={actuals} />}
        </div>
    );
};

export default App;