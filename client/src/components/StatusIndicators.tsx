import React from 'react';

interface StatusIndicatorProps {
    actual: number;
    expected: number;
    type?: 'revenue' | 'orders' | 'sessions' | 'default';
}

export const getStatusColor = (actual: number, expected: number): {
    color: string;
    emoji: string;
    status: 'excellent' | 'good' | 'warning' | 'critical';
} => {
    if (expected === 0) {
        return { color: 'text-muted-foreground', emoji: '⚪', status: 'good' };
    }

    const percentage = (actual / expected) * 100;

    if (percentage >= 110) {
        return { color: 'text-blue-500', emoji: '🔵', status: 'excellent' }; // Muito acima
    } else if (percentage >= 90) {
        return { color: 'text-accent-green', emoji: '🟢', status: 'good' }; // Dentro ou acima
    } else if (percentage >= 70) {
        return { color: 'text-yellow-500', emoji: '🟡', status: 'warning' }; // Próximo mas abaixo
    } else {
        return { color: 'text-accent-red', emoji: '🔴', status: 'critical' }; // Muito abaixo
    }
};

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ actual, expected, type = 'default' }) => {
    const { color, emoji, status } = getStatusColor(actual, expected);
    const percentage = expected > 0 ? ((actual / expected) * 100).toFixed(1) : '0.0';

    return (
        <div className="flex items-center gap-2">
            <span className="text-lg">{emoji}</span>
            <div className="flex flex-col">
                <span className={`font-bold ${color}`}>
                    {percentage}%
                </span>
                <span className="text-xs text-muted-foreground">
                    {status === 'excellent' && 'Excelente'}
                    {status === 'good' && 'No alvo'}
                    {status === 'warning' && 'Atenção'}
                    {status === 'critical' && 'Crítico'}
                </span>
            </div>
        </div>
    );
};

interface AggressorMetric {
    name: string;
    gap: number;
    gapPercentage: number;
    priority: number;
}

export const identifyAggressorMetrics = (
    actualRevenue: number,
    expectedRevenue: number,
    actualOrders: number,
    expectedOrders: number,
    actualSessions: number,
    expectedSessions: number,
    actualTicket: number,
    expectedTicket: number,
    actualConversion: number,
    expectedConversion: number
): AggressorMetric[] => {
    const metrics: AggressorMetric[] = [];

    // Calcular gaps
    const revenueGap = expectedRevenue > 0 ? ((actualRevenue - expectedRevenue) / expectedRevenue) * 100 : 0;
    const ordersGap = expectedOrders > 0 ? ((actualOrders - expectedOrders) / expectedOrders) * 100 : 0;
    const sessionsGap = expectedSessions > 0 ? ((actualSessions - expectedSessions) / expectedSessions) * 100 : 0;
    const ticketGap = expectedTicket > 0 ? ((actualTicket - expectedTicket) / expectedTicket) * 100 : 0;
    const conversionGap = expectedConversion > 0 ? ((actualConversion - expectedConversion) / expectedConversion) * 100 : 0;

    // Adicionar métricas com gap negativo (abaixo do esperado)
    if (revenueGap < -5) {
        metrics.push({
            name: 'Faturamento',
            gap: actualRevenue - expectedRevenue,
            gapPercentage: revenueGap,
            priority: 1
        });
    }

    if (sessionsGap < -5) {
        metrics.push({
            name: 'Sessões',
            gap: actualSessions - expectedSessions,
            gapPercentage: sessionsGap,
            priority: 2
        });
    }

    if (ticketGap < -5) {
        metrics.push({
            name: 'Ticket Médio',
            gap: actualTicket - expectedTicket,
            gapPercentage: ticketGap,
            priority: 3
        });
    }

    if (conversionGap < -5) {
        metrics.push({
            name: 'Taxa de Conversão',
            gap: actualConversion - expectedConversion,
            gapPercentage: conversionGap,
            priority: 4
        });
    }

    if (ordersGap < -5) {
        metrics.push({
            name: 'Pedidos',
            gap: actualOrders - expectedOrders,
            gapPercentage: ordersGap,
            priority: 5
        });
    }

    // Ordenar por gap percentual (mais negativo primeiro)
    return metrics.sort((a, b) => a.gapPercentage - b.gapPercentage);
};

export const generateSmartAlert = (
    aggressors: AggressorMetric[],
    revenueAchievement: number
): { type: 'success' | 'warning' | 'error'; message: string } | null => {
    if (revenueAchievement >= 110) {
        return {
            type: 'success',
            message: `🎉 Parabéns! Você está ${(revenueAchievement - 100).toFixed(1)}% acima da meta! Mantendo esse ritmo, você vai superar a meta mensal!`
        };
    }

    if (revenueAchievement >= 90) {
        return {
            type: 'success',
            message: `✅ Ótimo trabalho! Você está ${revenueAchievement.toFixed(1)}% da meta. Continue assim!`
        };
    }

    if (aggressors.length === 0) {
        return null;
    }

    const mainAggressor = aggressors[0];

    if (revenueAchievement < 70) {
        return {
            type: 'error',
            message: `🔴 Atenção! Você está ${(100 - revenueAchievement).toFixed(1)}% abaixo da meta. Métrica agressora: ${mainAggressor.name} (${mainAggressor.gapPercentage.toFixed(1)}% abaixo). Ação urgente necessária!`
        };
    }

    return {
        type: 'warning',
        message: `⚠️ Você está ${(100 - revenueAchievement).toFixed(1)}% abaixo da meta. Métrica agressora: ${mainAggressor.name} (${mainAggressor.gapPercentage.toFixed(1)}% abaixo). Considere ajustar sua estratégia.`
    };
};
