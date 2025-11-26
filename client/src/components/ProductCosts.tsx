import React, { useState, useEffect, useMemo } from 'react';
import { ShopifyProduct, DailyData, VariableCosts } from '@/lib/types';
import { formatCurrency, formatDecimal, formatPercentage } from '@/lib/formatting';
import { AlertTriangleIcon, ShopifyLogo, SpinnerIcon, ChevronLeftIcon, ChevronRightIcon } from './icons';
import DateFilter from './DateFilter';

interface ProductCostsProps {
    products: ShopifyProduct[];
    onCostChange: (productId: string, cost: number) => void;
    showToast: (message: string, type: 'success' | 'error') => void;
    dailyData: DailyData[];
    variableCosts: VariableCosts;
}

interface ProductWithSales extends ShopifyProduct {
    totalOrders: number;
    totalRevenue: number;
    realMargin: number;
    realMarginPercent: number;
}

export const ProductCosts: React.FC<ProductCostsProps> = ({
    products,
    onCostChange,
    showToast,
    dailyData,
    variableCosts
}) => {
    const [editingProductId, setEditingProductId] = useState<string | null>(null);
    const [tempCost, setTempCost] = useState<string>('');
    const [syncingProductId, setSyncingProductId] = useState<string | null>(null);
    const [isFullSyncing, setIsFullSyncing] = useState<boolean>(false);
    const [dateFilter, setDateFilter] = useState<string>('thisMonth');
    const [customDateRange, setCustomDateRange] = useState<{ start: Date; end: Date }>({
        start: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        end: new Date()
    });
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 5;

    // Calculate date range based on filter
    const getDateRange = () => {
        const now = new Date();
        let start: Date;
        let end: Date = now;

        switch (dateFilter) {
            case 'today':
                start = new Date(now.setHours(0, 0, 0, 0));
                break;
            case 'yesterday':
                start = new Date(now.setDate(now.getDate() - 1));
                start.setHours(0, 0, 0, 0);
                end = new Date(now.setHours(23, 59, 59, 999));
                break;
            case 'last7days':
                start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'last14days':
                start = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
                break;
            case 'thisMonth':
                start = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'lastMonth':
                start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                end = new Date(now.getFullYear(), now.getMonth(), 0);
                break;
            case 'custom':
                return customDateRange;
            default:
                start = new Date(now.getFullYear(), now.getMonth(), 1);
        }

        return { start, end };
    };

    // Calculate total variable costs per sale
    const calculateVariableCostsPerSale = (salePrice: number) => {
        if (!variableCosts) return 0;

        const paymentFee = (salePrice * (variableCosts.paymentFeePercentage || 0) / 100) + (variableCosts.paymentFeeFixed || 0);
        const tax = salePrice * (variableCosts.taxPercentage || 0) / 100;
        const shipping = variableCosts.subsidizedShipping || 0;
        const packaging = variableCosts.packagingCost || 0;
        const logistics = variableCosts.logisticsCost || 0;
        const returns = variableCosts.returnsCost || 0;
        const lossDamage = variableCosts.lossDamageCost || 0;

        // Other costs
        const otherFixed = (variableCosts.otherCosts || [])
            .filter(c => c.type === 'fixed')
            .reduce((sum, c) => sum + c.value, 0);
        const otherPercent = (variableCosts.otherCosts || [])
            .filter(c => c.type === 'percentage')
            .reduce((sum, c) => sum + (salePrice * c.value / 100), 0);

        return paymentFee + tax + shipping + packaging + logistics + returns + lossDamage + otherFixed + otherPercent;
    };

    // Calculate products with sales data
    const productsWithSales = useMemo<ProductWithSales[]>(() => {
        const { start, end } = getDateRange();
        const startStr = start.toISOString().split('T')[0];
        const endStr = end.toISOString().split('T')[0];

        const filteredData = dailyData.filter(d => d.date >= startStr && d.date <= endStr);

        return products.map(product => {
            let totalOrders = 0;
            let totalRevenue = 0;

            filteredData.forEach(day => {
                const productSale = day.products?.find(p => p.name === product.name);
                if (productSale) {
                    totalOrders += productSale.orders;
                    totalRevenue += productSale.revenue;
                }
            });

            // Calculate real margin (considering all variable costs)
            const variableCostsPerSale = calculateVariableCostsPerSale(product.salePrice);
            const productCost = product.cost || 0;
            const totalCostPerSale = productCost + variableCostsPerSale;
            const realMargin = product.salePrice - totalCostPerSale;
            const realMarginPercent = product.salePrice > 0 ? (realMargin / product.salePrice) * 100 : 0;

            return {
                ...product,
                totalOrders,
                totalRevenue,
                realMargin,
                realMarginPercent
            };
        });
    }, [products, dailyData, dateFilter, customDateRange, variableCosts]);

    // Get top 5 best selling products
    const topProducts = useMemo(() => {
        return [...productsWithSales]
            .sort((a, b) => b.totalOrders - a.totalOrders)
            .slice(0, 5);
    }, [productsWithSales]);

    const productsWithoutCost = products.filter(p => p.cost === null || p.cost <= 0);

    // Pagination logic
    const totalPages = Math.ceil(productsWithSales.length / ITEMS_PER_PAGE);
    const paginatedProducts = productsWithSales.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    const getMarginColor = (marginPercent: number) => {
        if (marginPercent < 10) return 'text-accent-red';
        if (marginPercent < 20) return 'text-accent-orange';
        return 'text-accent-green';
    };

    const handleEditClick = (product: ShopifyProduct) => {
        setEditingProductId(product.id);
        const initialValue = product.cost !== null ? product.cost : 0;
        setTempCost(initialValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    };

    const handleCancelClick = () => {
        setEditingProductId(null);
        setTempCost('');
    };

    const handleSaveClick = (productId: string) => {
        // Remove pontos de milhar e troca vírgula por ponto para converter
        const cleanValue = tempCost.replace(/\./g, '').replace(',', '.');
        const parsedValue = parseFloat(cleanValue);
        const finalCost = isNaN(parsedValue) ? 0 : parsedValue;

        setSyncingProductId(productId);

        setTimeout(() => {
            onCostChange(productId, finalCost);
            showToast('Custo sincronizado com a Shopify!', 'success');
            setEditingProductId(null);
            setSyncingProductId(null);
        }, 1500);
    };

    const handleCostInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let inputValue = e.target.value;

        // Remove tudo que não é dígito
        const digits = inputValue.replace(/\D/g, '');

        if (digits === '') {
            setTempCost('');
            return;
        }

        // Converte para número (considerando os últimos 2 dígitos como centavos)
        const numberValue = parseInt(digits) / 100;

        // Atualiza o valor exibido formatado
        setTempCost(numberValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    };

    const handleFullSync = () => {
        setIsFullSyncing(true);
        showToast('Sincronizando produtos com a Shopify...', 'success');
        setTimeout(() => {
            setIsFullSyncing(false);
            showToast('Produtos sincronizados com sucesso!', 'success');
        }, 2500);
    };

    const handleDateFilterChange = (filter: string, range?: { start: Date; end: Date }) => {
        setDateFilter(filter);
        if (filter === 'custom' && range) {
            setCustomDateRange(range);
        }
    };

    return (
        <div className="space-y-4">
            {/* Header with sync button and date filter */}
            <div className="bg-card p-4 rounded-lg border border-border">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h3 className="text-base font-bold text-foreground">Gestão de Custos de Produtos</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">Controle de ticket médio e margem real por produto</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <DateFilter
                            activeFilter={dateFilter}
                            onFilterChange={handleDateFilterChange}
                            initialDateRange={customDateRange}
                        />
                        <button
                            onClick={handleFullSync}
                            disabled={isFullSyncing}
                            className="flex items-center space-x-2 bg-primary text-primary-foreground font-semibold px-3 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-70 disabled:cursor-wait text-sm"
                        >
                            {isFullSyncing ? <SpinnerIcon className="w-4 h-4" /> : <ShopifyLogo className="w-4 h-4" />}
                            <span>{isFullSyncing ? 'Sincronizando...' : 'Sincronizar'}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Alert for products without cost */}
            {productsWithoutCost.length > 0 && (
                <div className="bg-accent-orange/10 border-l-4 border-accent-orange text-accent-orange p-3 rounded-r-lg flex items-start space-x-3">
                    <AlertTriangleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <div>
                        <h4 className="font-bold text-sm">Ação Necessária</h4>
                        <p className="text-xs">Você tem {productsWithoutCost.length} produto(s) sem custo definido.</p>
                    </div>
                </div>
            )}

            {/* Top 5 Products Panel */}
            <div className="bg-card p-4 rounded-lg border border-border">
                <h3 className="text-sm font-bold text-foreground mb-3">Top 5 Produtos Mais Vendidos</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-border">
                                <th className="py-2 px-2 text-left text-[10px] font-semibold uppercase text-muted-foreground">Produto</th>
                                <th className="py-2 px-2 text-right text-[10px] font-semibold uppercase text-muted-foreground">Pedidos</th>
                                <th className="py-2 px-2 text-right text-[10px] font-semibold uppercase text-muted-foreground">Receita</th>
                                <th className="py-2 px-2 text-right text-[10px] font-semibold uppercase text-muted-foreground">Preço Venda</th>
                                <th className="py-2 px-2 text-right text-[10px] font-semibold uppercase text-muted-foreground">Custo</th>
                                <th className="py-2 px-2 text-right text-[10px] font-semibold uppercase text-muted-foreground">Margem Real</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {topProducts.map((product, index) => (
                                <tr key={product.id} className="hover:bg-card-alt transition-colors">
                                    <td className="py-2 px-2">
                                        <div className="flex items-center space-x-2">
                                            <span className="text-muted-foreground font-bold">#{index + 1}</span>
                                            <img src={product.imageUrl} alt={product.name} className="w-8 h-8 rounded object-cover" />
                                            <span className="font-semibold text-foreground text-xs">{product.name}</span>
                                        </div>
                                    </td>
                                    <td className="py-2 px-2 text-right tabular-nums font-semibold text-foreground">{product.totalOrders}</td>
                                    <td className="py-2 px-2 text-right tabular-nums text-muted-foreground">{formatCurrency(product.totalRevenue)}</td>
                                    <td className="py-2 px-2 text-right tabular-nums text-muted-foreground">{formatCurrency(product.salePrice)}</td>
                                    <td className="py-2 px-2 text-right tabular-nums text-foreground">{product.cost ? formatCurrency(product.cost) : '-'}</td>
                                    <td className={`py-2 px-2 text-right tabular-nums font-bold ${getMarginColor(product.realMarginPercent)}`}>
                                        {formatPercentage(product.realMarginPercent)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* All Products Table */}
            <div className="bg-card p-4 rounded-lg border border-border">
                <h3 className="text-sm font-bold text-foreground mb-3">Todos os Produtos</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-border">
                                <th className="py-2 px-2 text-left text-[10px] font-semibold uppercase text-muted-foreground">Produto</th>
                                <th className="py-2 px-2 text-right text-[10px] font-semibold uppercase text-muted-foreground">Preço Venda</th>
                                <th className="py-2 px-2 text-right text-[10px] font-semibold uppercase text-muted-foreground">Custo (CMV)</th>
                                <th className="py-2 px-2 text-right text-[10px] font-semibold uppercase text-muted-foreground">Margem Real</th>
                                <th className="py-2 px-2 text-center text-[10px] font-semibold uppercase text-muted-foreground">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {paginatedProducts.map(product => {
                                const isEditing = editingProductId === product.id;
                                const isSyncing = syncingProductId === product.id;
                                const hasNoCost = product.cost === null || product.cost <= 0;

                                return (
                                    <tr key={product.id} className={`${hasNoCost ? 'bg-accent-orange/5' : 'hover:bg-card-alt'} transition-colors`}>
                                        <td className="py-2 px-2">
                                            <div className="flex items-center space-x-2">
                                                <img src={product.imageUrl} alt={product.name} className="w-8 h-8 rounded object-cover" />
                                                <span className="font-semibold text-foreground">{product.name}</span>
                                            </div>
                                        </td>
                                        <td className="py-2 px-2 text-right tabular-nums text-muted-foreground">{formatCurrency(product.salePrice)}</td>
                                        <td className="py-2 px-2 text-right tabular-nums">
                                            {isEditing ? (
                                                <div className="relative w-24 mx-auto ml-auto">
                                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2 text-muted-foreground text-[10px]">R$</span>
                                                    <input
                                                        type="text"
                                                        value={tempCost}
                                                        onChange={handleCostInputChange}
                                                        className="w-full bg-background p-1 pl-6 text-right rounded-md border border-primary outline-none text-xs"
                                                        autoFocus
                                                        inputMode="numeric"
                                                    />
                                                </div>
                                            ) : (
                                                <span className={`font-semibold ${hasNoCost ? 'text-accent-orange' : 'text-foreground'}`}>
                                                    {product.cost !== null ? formatCurrency(product.cost) : 'Não definido'}
                                                </span>
                                            )}
                                        </td>
                                        <td className={`py-2 px-2 text-right tabular-nums font-bold ${getMarginColor(product.realMarginPercent)}`}>
                                            {hasNoCost ? '-' : formatPercentage(product.realMarginPercent)}
                                        </td>
                                        <td className="py-2 px-2 text-center">
                                            {isEditing ? (
                                                <div className="flex items-center justify-center gap-2">
                                                    <button onClick={() => handleSaveClick(product.id)} className="px-2 py-1 rounded bg-primary-soft text-primary-soft-fg hover:opacity-80 text-[10px] font-semibold">
                                                        {isSyncing ? <SpinnerIcon className="w-3 h-3" /> : 'Salvar'}
                                                    </button>
                                                    <button onClick={handleCancelClick} className="px-2 py-1 rounded bg-card-alt text-muted-foreground hover:bg-border text-[10px] font-semibold">
                                                        Cancelar
                                                    </button>
                                                </div>
                                            ) : (
                                                <button onClick={() => handleEditClick(product)} className="text-primary font-semibold hover:underline text-[10px]">
                                                    Editar
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-4 border-t border-border pt-4">
                        <p className="text-xs text-muted-foreground">
                            Mostrando <span className="font-medium">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> a <span className="font-medium">{Math.min(currentPage * ITEMS_PER_PAGE, productsWithSales.length)}</span> de <span className="font-medium">{productsWithSales.length}</span> produtos
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="p-1 rounded-md hover:bg-card-alt disabled:opacity-50 disabled:cursor-not-allowed text-muted-foreground"
                            >
                                <ChevronLeftIcon className="w-5 h-5" />
                            </button>

                            <div className="flex items-center gap-1">
                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    // Logic to show pages around current page
                                    let pageNum = i + 1;
                                    if (totalPages > 5) {
                                        if (currentPage > 3) {
                                            pageNum = currentPage - 3 + i;
                                        }
                                        if (pageNum > totalPages) {
                                            pageNum = totalPages - (4 - i);
                                        }
                                    }

                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => handlePageChange(pageNum)}
                                            className={`w-7 h-7 rounded-md text-xs font-medium transition-colors ${currentPage === pageNum
                                                ? 'bg-primary text-primary-foreground'
                                                : 'text-muted-foreground hover:bg-card-alt'
                                                }`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="p-1 rounded-md hover:bg-card-alt disabled:opacity-50 disabled:cursor-not-allowed text-muted-foreground"
                            >
                                <ChevronRightIcon className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};