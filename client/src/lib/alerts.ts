import { DailyActuals, PlanningInputs } from './types';

export type AlertType = 'CRITICAL' | 'WARNING' | 'OPPORTUNITY' | 'INFO';
export type AlertCategory = 'PERFORMANCE' | 'RISK' | 'OPPORTUNITY' | 'OPERATIONAL';

export interface Alert {
    id: string;
    type: AlertType;
    category: AlertCategory;
    title: string;
    description: string;
    impact: 'Alto' | 'Médio' | 'Baixo';
    urgency: 'Hoje' | 'Esta Semana' | 'Este Mês';
    actions: AlertAction[];
    timestamp: Date;
    dismissed: boolean;
}

export interface AlertAction {
    label: string;
    link?: string;
    onClick?: () => void;
    type: 'primary' | 'secondary';
}

export interface DecisionCard {
    id: string;
    question: string;
    context: string;
    options: DecisionOption[];
    impact: string;
    urgency: 'Hoje' | 'Esta Semana';
}

export interface DecisionOption {
    label: string;
    outcome: string;
    action: () => void;
}

// Motor de geração de alertas
export class AlertEngine {
    static generateAlerts(
        actuals: DailyActuals[],
        planningInputs: PlanningInputs,
        dateRange: { start: Date; end: Date }
    ): Alert[] {
        const alerts: Alert[] = [];
        const now = new Date();

        // Calcular métricas básicas
        const totalRevenue = actuals.reduce((sum, day) => sum + (day.revenue || 0), 0);
        const totalDays = actuals.length;
        const currentMonth = now.getMonth();
        const daysInMonth = new Date(now.getFullYear(), currentMonth + 1, 0).getDate();
        const daysPassed = now.getDate();
        const daysRemaining = daysInMonth - daysPassed;
        const progressPercentage = (daysPassed / daysInMonth) * 100;
        const revenuePercentage = (totalRevenue / planningInputs.revenueGoal) * 100;

        // ALERTA 1: Performance acima da meta
        if (revenuePercentage > progressPercentage + 10 && daysPassed >= 5) {
            alerts.push({
                id: 'perf-ahead',
                type: 'OPPORTUNITY',
                category: 'PERFORMANCE',
                title: 'Você está acima da meta! 🎉',
                description: `Você já fez ${revenuePercentage.toFixed(0)}% do faturamento com apenas ${progressPercentage.toFixed(0)}% do mês. Continue assim!`,
                impact: 'Alto',
                urgency: 'Hoje',
                actions: [
                    { label: 'Ver Performance', link: '/goal_control', type: 'primary' },
                    { label: 'Aumentar Meta', link: '/planning', type: 'secondary' }
                ],
                timestamp: now,
                dismissed: false
            });
        }

        // ALERTA 2: Risco de não bater meta
        if (revenuePercentage < progressPercentage - 15 && daysRemaining <= 10) {
            const remaining = planningInputs.revenueGoal - totalRevenue;
            const dailyNeeded = remaining / daysRemaining;

            alerts.push({
                id: 'risk-behind',
                type: 'CRITICAL',
                category: 'RISK',
                title: 'Alerta: Meta em risco! ⚠️',
                description: `Faltam R$ ${(remaining / 1000).toFixed(0)}k e só restam ${daysRemaining} dias úteis. Você precisa de R$ ${(dailyNeeded / 1000).toFixed(1)}k/dia.`,
                impact: 'Alto',
                urgency: 'Hoje',
                actions: [
                    { label: 'Criar Promoção', link: '/tactical', type: 'primary' },
                    { label: 'Aumentar Ads', link: '/integrations', type: 'secondary' }
                ],
                timestamp: now,
                dismissed: false
            });
        }

        // ALERTA 3: Ticket médio crescendo
        if (actuals.length >= 7) {
            const lastWeekActuals = actuals.slice(-7);
            const previousWeekActuals = actuals.slice(-14, -7);

            const lastWeekAvgTicket = lastWeekActuals.reduce((sum, day) => {
                const orders = day.orders || 0;
                return sum + (orders > 0 ? (day.revenue || 0) / orders : 0);
            }, 0) / 7;

            const prevWeekAvgTicket = previousWeekActuals.reduce((sum, day) => {
                const orders = day.orders || 0;
                return sum + (orders > 0 ? (day.revenue || 0) / orders : 0);
            }, 0) / 7;

            const ticketGrowth = ((lastWeekAvgTicket - prevWeekAvgTicket) / prevWeekAvgTicket) * 100;

            if (ticketGrowth > 15) {
                alerts.push({
                    id: 'ticket-up',
                    type: 'OPPORTUNITY',
                    category: 'OPPORTUNITY',
                    title: 'Ticket médio em alta! 📈',
                    description: `Seu ticket médio subiu ${ticketGrowth.toFixed(0)}% esta semana. Aproveite para testar produtos premium.`,
                    impact: 'Médio',
                    urgency: 'Esta Semana',
                    actions: [
                        { label: 'Ver Produtos', link: '/products', type: 'primary' },
                        { label: 'Criar Up-sell', link: '/pricing', type: 'secondary' }
                    ],
                    timestamp: now,
                    dismissed: false
                });
            }
        }

        // ALERTA 4: Custo de marketing alto
        const marketingSpent = totalRevenue * (planningInputs.marketingSpendPercentage / 100);
        const marketingROI = totalRevenue / marketingSpent;

        if (marketingROI < 3 && totalDays >= 7) {
            alerts.push({
                id: 'marketing-roi-low',
                type: 'WARNING',
                category: 'OPERATIONAL',
                title: 'ROAS abaixo do ideal',
                description: `Seu ROAS está em ${marketingROI.toFixed(1)}x (ideal: >3x). Revise suas campanhas ou reduza budget.`,
                impact: 'Alto',
                urgency: 'Hoje',
                actions: [
                    { label: 'Ver Campanhas', link: '/media-performance', type: 'primary' },
                    { label: 'Ajustar Budget', link: '/planning', type: 'secondary' }
                ],
                timestamp: now,
                dismissed: false
            });
        }

        // ALERTA 5: Ritmo de vendas lento (últimos 3 dias)
        if (actuals.length >= 3) {
            const last3Days = actuals.slice(-3);
            const avgRevenueLastDays = last3Days.reduce((sum, day) => sum + (day.revenue || 0), 0) / 3;
            const expectedDaily = planningInputs.revenueGoal / daysInMonth;

            if (avgRevenueLastDays < expectedDaily * 0.5 && daysRemaining > 5) {
                alerts.push({
                    id: 'slow-sales',
                    type: 'WARNING',
                    category: 'PERFORMANCE',
                    title: 'Vendas abaixo do esperado',
                    description: `Média dos últimos 3 dias: R$ ${(avgRevenueLastDays / 1000).toFixed(1)}k/dia (esperado: R$ ${(expectedDaily / 1000).toFixed(1)}k/dia)`,
                    impact: 'Médio',
                    urgency: 'Esta Semana',
                    actions: [
                        { label: 'Ver Análise', link: '/goal_control', type: 'primary' },
                        { label: 'Criar Ação', link: '/tactical', type: 'secondary' }
                    ],
                    timestamp: now,
                    dismissed: false
                });
            }
        }

        return alerts.sort((a, b) => {
            const urgencyOrder = { 'Hoje': 3, 'Esta Semana': 2, 'Este Mês': 1 };
            const impactOrder = { 'Alto': 3, 'Médio': 2, 'Baixo': 1 };

            if (urgencyOrder[a.urgency] !== urgencyOrder[b.urgency]) {
                return urgencyOrder[b.urgency] - urgencyOrder[a.urgency];
            }
            return impactOrder[b.impact] - impactOrder[a.impact];
        });
    }

    static generateDecisions(
        actuals: DailyActuals[],
        planningInputs: PlanningInputs
    ): DecisionCard[] {
        const decisions: DecisionCard[] = [];
        const now = new Date();
        const totalRevenue = actuals.reduce((sum, day) => sum + (day.revenue || 0), 0);
        const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        const daysPassed = now.getDate();
        const daysRemaining = daysInMonth - daysPassed;
        const remaining = planningInputs.revenueGoal - totalRevenue;

        // DECISÃO 1: Aumentar ou manter budget de Ads
        if (daysPassed >= 10) {
            const currentPerformance = totalRevenue / (daysPassed / daysInMonth);
            const projectedRevenue = currentPerformance;

            if (projectedRevenue < planningInputs.revenueGoal * 0.9) {
                decisions.push({
                    id: 'ads-budget',
                    question: 'Devo aumentar o investimento em Ads?',
                    context: `Você está ${((1 - projectedRevenue / planningInputs.revenueGoal) * 100).toFixed(0)}% abaixo da meta projetada.`,
                    options: [
                        {
                            label: 'Sim, aumentar 20%',
                            outcome: 'Potencial de +15% em vendas nos próximos 7 dias',
                            action: () => console.log('Aumentar budget')
                        },
                        {
                            label: 'Não, manter atual',
                            outcome: 'Economiza budget mas mantém performance atual',
                            action: () => console.log('Manter')
                        }
                    ],
                    impact: 'Pode gerar +R$ 15k em revenue',
                    urgency: 'Hoje'
                });
            }
        }

        // DECISÃO 2: Fazer promoção relâmpago
        if (daysRemaining <= 7 && remaining > planningInputs.revenueGoal * 0.2) {
            decisions.push({
                id: 'flash-sale',
                question: 'Devo fazer uma promoção relâmpago?',
                context: `Faltam R$ ${(remaining / 1000).toFixed(0)}k para a meta e restam apenas ${daysRemaining} dias.`,
                options: [
                    {
                        label: 'Sim, 20% OFF por 48h',
                        outcome: 'Pode acelerar vendas mas reduz margem',
                        action: () => console.log('Criar promoção')
                    },
                    {
                        label: 'Não, manter estratégia',
                        outcome: 'Mantém margem mas pode não bater meta',
                        action: () => console.log('Não fazer')
                    }
                ],
                impact: 'Potencial de +R$ 10-15k em 2 dias',
                urgency: 'Hoje'
            });
        }

        // DECISÃO 3: Contratar ou não
        const monthlyRevenue = totalRevenue / (daysPassed / daysInMonth);
        const canAffordHire = monthlyRevenue > 80000;

        if (canAffordHire && daysPassed >= 15) {
            decisions.push({
                id: 'hiring',
                question: 'Devo contratar mais 1 pessoa para a equipe?',
                context: `Seu faturamento mensal está em R$ ${(monthlyRevenue / 1000).toFixed(0)}k, permitindo investir em equipe.`,
                options: [
                    {
                        label: 'Sim, contratar',
                        outcome: 'Libera seu tempo mas aumenta custo fixo em ~R$ 8k/mês',
                        action: () => console.log('Contratar')
                    },
                    {
                        label: 'Não, terceirizar',
                        outcome: 'Mais flexível mas pode custar mais a longo prazo',
                        action: () => console.log('Terceirizar')
                    }
                ],
                impact: 'Pode liberar 20h/semana do seu tempo',
                urgency: 'Esta Semana'
            });
        }

        return decisions;
    }
}
