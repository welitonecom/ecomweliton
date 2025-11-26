import { OperationalCosts, DefaultTaxes, PlanningInputs } from '@/lib/types';

// CENÁRIO: Loja de E-commerce de Moda Feminina
// Faturamento médio: R$ 50.000/mês
// Ticket médio: R$ 280
// Pedidos/mês: ~178
// Margem: ~35%

export const initialOperationalCosts: OperationalCosts = {
    fixedCosts: [
        { id: '1', name: 'Aluguel Escritório/Estoque', value: 3500 },
        { id: '2', name: 'Internet + Telefonia', value: 250 },
        { id: '3', name: 'Contabilidade', value: 1200 },
        { id: '4', name: 'Energia Elétrica', value: 450 },
        { id: '5', name: 'Água', value: 120 },
        { id: '6', name: 'Seguro Empresarial', value: 380 },
    ],
    team: [
        { id: '1', name: 'Ana Costa', role: 'Gerente E-commerce', salary: 6500, charges: 5200 },
        { id: '2', name: 'Carlos Mendes', role: 'Social Media', salary: 3500, charges: 2800 },
        { id: '3', name: 'Juliana Santos', role: 'Atendimento', salary: 2800, charges: 2240 },
        { id: '4', name: 'Pedro Lima', role: 'Logística', salary: 2500, charges: 2000 },
    ],
    tools: [
        { id: '1', name: 'Shopify Plus', period: 'mensal', value: 450 },
        { id: '2', name: 'Klaviyo (Email Marketing)', period: 'mensal', value: 380 },
        { id: '3', name: 'Zendesk (Atendimento)', period: 'mensal', value: 320 },
        { id: '4', name: 'Canva Pro', period: 'anual', value: 540 },
        { id: '5', name: 'Google Workspace', period: 'mensal', value: 150 },
        { id: '6', name: 'Bling ERP', period: 'mensal', value: 280 },
    ],
    infrastructure: [
        { id: '1', name: 'Hospedagem CDN', value: 180 },
        { id: '2', name: 'Backup Cloud', value: 95 },
    ],
    otherVariableCosts: [
        { id: '1', name: 'Material Embalagem', value: 450 },
        { id: '2', name: 'Material Escritório', value: 180 },
    ]
};

export const initialDefaultTaxes: DefaultTaxes = {
    taxRate: 6.0, // Simples Nacional - Comércio
    creditCardFee: 3.8, // Taxa média cartão crédito (Mercado Pago/PagSeguro)
    anticipationFee: 1.8, // Taxa antecipação de recebíveis
    platformFee: 2.2, // Taxa Shopify sobre vendas
    commissionFee: 0.0, // Sem comissão de vendas
    otherVariableFee: 0.8, // Taxas diversas (chargeback, etc)
    paymentGatewayFee: 4.99, // Gateway de pagamento
    checkoutFee: 2.5, // Taxa de checkout
};

export const initialPlanningInputs: PlanningInputs = {
    revenueGoal: 50000, // Meta mensal: R$ 50.000
    marketingSpendPercentage: 15, // 15% da receita em Ads (Meta + Google)
    avgTicket: 280, // Ticket médio: R$ 280 (2-3 peças por pedido)
    avgProductCost: 112, // CMV: R$ 112 (40% do ticket - roupas)
    taxRate: 6.0, // Simples Nacional
    checkoutFee: 2.5, // Taxa checkout
    paymentGatewayFee: 4.99, // Gateway
    conversionRate: 1.8, // Taxa de conversão: 1.8% (boa para moda)
};

