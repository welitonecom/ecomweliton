import React, { useMemo, useState } from 'react';
import { DailyActuals } from '@/lib/types';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/formatting';
import { StarIcon, TrendingUpIcon, AlertTriangleIcon, HelpCircleIcon, TruckIcon } from './icons';

interface ProductAnalyticsDashboardProps {
    actuals: DailyActuals[];
}

type ProductClassification = 'STAR' | 'WORKHORSE' | 'LEMON' | 'QUESTION';

interface ProductMetrics {
    name: string;
    salesQty: number;
    revenue: number;
    unitMargin: number;
    marginPercent: number;
    turnover: number; // Giro médio
    stock: number;
    classification: ProductClassification;
    contributionToRevenue: number; // % da receita total
}

const ProductAnalyticsDashboard: React.FC<ProductAnalyticsDashboardProps> = ({ actuals }) => {
    const [sortBy, setSortBy] = useState<'revenue' | 'margin' | 'volume'>('revenue');
    const [filterBy, setFilterBy] = useState<ProductClassification | 'ALL'>('ALL');

    // Calcular métricas por produto
    const productMetrics = useMemo(() => {
        const productMap = new Map<string, ProductMetrics>();
        let totalRevenue = 0;

        // TODO: Integrar com dados reais de produtos quando disponível
        // Por enquanto, gerando dados simulados para demonstração
        const sampleProducts = [
            { name: 'Camiseta Premium', orders: 45, revenue: 5625, cost: 2250 },
            { name: 'Calça Jeans', orders: 28, revenue: 5880, cost: 2520 },
            { name: 'Tênis Esportivo', orders: 15, revenue: 5250, cost: 2250 },
            { name: 'Moletom', orders: 32, revenue: 4800, cost: 1920 },
            { name: 'Boné', orders: 60, revenue: 2400, cost: 900 }
        ];

        sampleProducts.forEach(product => {
            const revenue = product.revenue || 0;
            const cost = product.cost || 0;
            const orders = product.orders || 0;
            const unitPrice = orders > 0 ? revenue / orders : 0;
            const unitCost = orders > 0 ? cost / orders : 0;
            const unitMargin = unitPrice - unitCost;
            const marginPercent = unitPrice > 0 ? (unitMargin / unitPrice) * 100 : 0;

            totalRevenue += revenue;

            productMap.set(product.name, {
                name: product.name,
                salesQty: orders,
                revenue: revenue,
                unitMargin: unitMargin,
                marginPercent: marginPercent,
                turnover: Math.random() * 30 + 5,
                stock: Math.floor(Math.random() * 100),
                classification: 'STAR',
                contributionToRevenue: 0
            });
        });

        // Calcular contribuição para receita total
        const products = Array.from(productMap.values());
        products.forEach(product => {
            product.contributionToRevenue = (product.revenue / totalRevenue) * 100;
        });

        // Classificar produtos (Matriz BCG adaptada)
        const medianRevenue = products.sort((a, b) => a.revenue - b.revenue)[Math.floor(products.length / 2)]?.revenue || 0;
        const medianMargin = products.sort((a, b) => a.marginPercent - b.marginPercent)[Math.floor(products.length / 2)]?.marginPercent || 0;

        products.forEach(product => {
            const highVolume = product.revenue >= medianRevenue;
            const highMargin = product.marginPercent >= medianMargin;

            if (highVolume && highMargin) {
                product.classification = 'STAR'; // Estrela
            } else if (highVolume && !highMargin) {
                product.classification = 'WORKHORSE'; // Cavalo de batalha
            } else if (!highVolume && !highMargin) {
                product.classification = 'LEMON'; // Abacaxi
            } else {
                product.classification = 'QUESTION'; // Interrogação
            }
        });

        return products;
    }, [actuals]);

    // Filtrar e ordenar
    const sortedProducts = useMemo(() => {
        let filtered = productMetrics;

        if (filterBy !== 'ALL') {
            filtered = filtered.filter(p => p.classification === filterBy);
        }

        return [...filtered].sort((a, b) => {
            switch (sortBy) {
                case 'revenue': return b.revenue - a.revenue;
                case 'margin': return b.marginPercent - a.marginPercent;
                case 'volume': return b.salesQty - a.salesQty;
                default: return 0;
            }
        });
    }, [productMetrics, sortBy, filterBy]);

    // Estatísticas gerais
    const stats = useMemo(() => {
        const totalProducts = productMetrics.length;
        const stars = productMetrics.filter(p => p.classification === 'STAR').length;
        const workhorses = productMetrics.filter(p => p.classification === 'WORKHORSE').length;
        const lemons = productMetrics.filter(p => p.classification === 'LEMON').length;
        const questions = productMetrics.filter(p => p.classification === 'QUESTION').length;

        const totalRevenue = productMetrics.reduce((sum, p) => sum + p.revenue, 0);
        const avgMargin = productMetrics.reduce((sum, p) => sum + p.marginPercent, 0) / totalProducts;

        return {
            totalProducts,
            stars,
            workhorses,
            lemons,
            questions,
            totalRevenue,
            avgMargin
        };
    }, [productMetrics]);

    const getClassificationBadge = (classification: ProductClassification) => {
        const badges = {
            STAR: { label: 'Estrela', icon: <StarIcon className="w-4 h-4" />, className: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/30' },
            WORKHORSE: { label: 'Cavalo', icon: <TrendingUpIcon className="w-4 h-4" />, className: 'bg-blue-500/10 text-blue-600 border-blue-500/30' },
            LEMON: { label: 'Abacaxi', icon: <AlertTriangleIcon className="w-4 h-4" />, className: 'bg-red-500/10 text-red-600 border-red-500/30' },
            QUESTION: { label: 'Interrogação', icon: <HelpCircleIcon className="w-4 h-4" />, className: 'bg-purple-500/10 text-purple-600 border-purple-500/30' }
        };

        const badge = badges[classification];
        return (
            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold border ${badge.className}`}>
                {badge.icon}
                {badge.label}
            </span>
        );
    };

    const ClassificationCard: React.FC<{ type: ProductClassification; count: number; description: string }> = ({ type, count, description }) => {
        const isActive = filterBy === type;
        return (
            <button
                onClick={() => setFilterBy(isActive ? 'ALL' : type)}
                className={`p-4 rounded-xl border-2 transition-all text-left hover:shadow-md ${isActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                    }`}
            >
                <div className="flex items-center justify-between mb-2">
                    {getClassificationBadge(type)}
                    <span className="text-2xl font-bold text-foreground">{count}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
            </button>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-foreground tracking-tight">Análise de Produtos</h1>
                    <p className="text-sm text-muted-foreground mt-1">Entenda quais produtos são os heróis do seu negócio</p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-card p-4 rounded-xl border border-border">
                    <p className="text-xs text-muted-foreground mb-1">Total de Produtos</p>
                    <p className="text-2xl font-bold text-foreground">{stats.totalProducts}</p>
                </div>
                <div className="bg-card p-4 rounded-xl border border-border">
                    <p className="text-xs text-muted-foreground mb-1">Receita Total</p>
                    <p className="text-2xl font-bold text-foreground">{formatCurrency(stats.totalRevenue)}</p>
                </div>
                <div className="bg-card p-4 rounded-xl border border-border">
                    <p className="text-xs text-muted-foreground mb-1">Margem Média</p>
                    <p className="text-2xl font-bold text-foreground">{formatPercentage(stats.avgMargin)}</p>
                </div>
                <div className="bg-card p-4 rounded-xl border border-border">
                    <p className="text-xs text-muted-foreground mb-1">Produtos Estrela</p>
                    <p className="text-2xl font-bold text-yellow-600">{stats.stars}</p>
                </div>
            </div>

            {/* Classification Cards */}
            <div>
                <h3 className="text-lg font-bold text-foreground mb-4">Classificação de Produtos (Matriz BCG)</h3>
                <div className="grid md:grid-cols-4 gap-4">
                    <ClassificationCard
                        type="STAR"
                        count={stats.stars}
                        description="Alto volume + Alta margem. Foque neles!"
                    />
                    <ClassificationCard
                        type="WORKHORSE"
                        count={stats.workhorses}
                        description="Alto volume + Baixa margem. Tente aumentar margem."
                    />
                    <ClassificationCard
                        type="LEMON"
                        count={stats.lemons}
                        description="Baixo volume + Baixa margem. Considere eliminar."
                    />
                    <ClassificationCard
                        type="QUESTION"
                        count={stats.questions}
                        description="Baixo volume + Alta margem. Teste mais!"
                    />
                </div>
            </div>

            {/* Products Table */}
            <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
                <div className="px-6 py-4 border-b border-border bg-card-alt/30 flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-bold text-foreground">Lista de Produtos</h3>
                        <p className="text-xs text-muted-foreground mt-1">
                            {filterBy !== 'ALL' ? `Mostrando apenas: ${filterBy}` : 'Todos os produtos'}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setSortBy('revenue')}
                            className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${sortBy === 'revenue' ? 'bg-primary text-primary-foreground' : 'bg-card-alt text-foreground hover:bg-card-alt/80'
                                }`}
                        >
                            Receita
                        </button>
                        <button
                            onClick={() => setSortBy('margin')}
                            className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${sortBy === 'margin' ? 'bg-primary text-primary-foreground' : 'bg-card-alt text-foreground hover:bg-card-alt/80'
                                }`}
                        >
                            Margem
                        </button>
                        <button
                            onClick={() => setSortBy('volume')}
                            className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${sortBy === 'volume' ? 'bg-primary text-primary-foreground' : 'bg-card-alt text-foreground hover:bg-card-alt/80'
                                }`}
                        >
                            Volume
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-border bg-card-alt/10">
                                <th className="text-left py-3 px-6 text-sm font-semibold text-muted-foreground">Produto</th>
                                <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Vendas</th>
                                <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Receita</th>
                                <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Margem Unit.</th>
                                <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Margem %</th>
                                <th className="text-center py-3 px-4 text-sm font-semibold text-muted-foreground">Classificação</th>
                                <th className="text-right py-3 px-6 text-sm font-semibold text-muted-foreground">% Receita</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedProducts.map((product, index) => (
                                <tr key={product.name} className="border-b border-border hover:bg-card-alt/20 transition-colors">
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-blue-500/20 flex items-center justify-center text-primary font-bold">
                                                {index + 1}
                                            </div>
                                            <span className="font-semibold text-foreground">{product.name}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-4 text-right text-foreground font-medium">
                                        {formatNumber(product.salesQty, 0)}
                                    </td>
                                    <td className="py-4 px-4 text-right text-foreground font-bold">
                                        {formatCurrency(product.revenue)}
                                    </td>
                                    <td className="py-4 px-4 text-right text-foreground font-medium">
                                        {formatCurrency(product.unitMargin)}
                                    </td>
                                    <td className="py-4 px-4 text-right">
                                        <span className={`font-bold ${product.marginPercent >= 50 ? 'text-green-600' : product.marginPercent >= 30 ? 'text-yellow-600' : 'text-orange-600'}`}>
                                            {formatPercentage(product.marginPercent)}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 text-center">
                                        {getClassificationBadge(product.classification)}
                                    </td>
                                    <td className="py-4 px-6 text-right text-muted-foreground font-medium">
                                        {formatPercentage(product.contributionToRevenue)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Insights */}
            <div className="bg-gradient-to-br from-blue-500/5 to-blue-500/10 border-l-4 border-blue-500 rounded-r-xl p-6">
                <div className="flex items-start gap-3">
                    <TrendingUpIcon className="w-6 h-6 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div>
                        <h4 className="font-bold text-sm text-blue-600 mb-3">💡 Recomendações Estratégicas</h4>
                        <ul className="space-y-2 text-sm text-foreground">
                            <li className="flex items-start gap-2">
                                <span className="text-blue-600 mt-0.5">•</span>
                                <span><strong>Produtos Estrela:</strong> Priorize em marketing, garanta estoque sempre disponível.</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-blue-600 mt-0.5">•</span>
                                <span><strong>Cavalos de Batalha:</strong> Tente aumentar preço ou criar versão premium para melhorar margem.</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-blue-600 mt-0.5">•</span>
                                <span><strong>Abacaxis:</strong> Considere descontinuar ou fazer liquidação para liberar capital de giro.</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-blue-600 mt-0.5">•</span>
                                <span><strong>Interrogações:</strong> Invista em Ads para testar potencial ou descontinue se não converter.</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductAnalyticsDashboard;
