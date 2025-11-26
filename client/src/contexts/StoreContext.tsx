import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

// Types
export interface Store {
    id: string;
    user_id: string;
    name: string;
    slug: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface StoreSettings {
    id: string;
    store_id: string;
    timezone: string;
    currency: string;
    language: string;
    date_format: string;
    fiscal_year_start: number;
    business_type?: string;
    company_name?: string;
    tax_id?: string;
}

export interface StoreIntegrations {
    id: string;
    store_id: string;
    shopify_access_token?: string;
    shopify_store_url?: string;
    shopify_connected_at?: string;
    meta_ads_account_id?: string;
    meta_ads_access_token?: string;
    meta_ads_connected_at?: string;
    ga4_property_id?: string;
    ga4_access_token?: string;
    ga4_connected_at?: string;
    google_ads_customer_id?: string;
    google_ads_access_token?: string;
    google_ads_connected_at?: string;
}

interface StoreContextType {
    currentStore: Store | null;
    currentStoreId: string | null;
    stores: Store[];
    isLoading: boolean;
    error: string | null;

    // Actions
    setCurrentStore: (storeId: string) => Promise<void>;
    createStore: (name: string) => Promise<Store>;
    deleteStore: (storeId: string) => Promise<void>;
    refreshStores: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const CURRENT_STORE_KEY = 'ecomlitycs_current_store_id';

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, isAuthenticated } = useAuth();
    const [currentStore, setCurrentStoreState] = useState<Store | null>(null);
    const [stores, setStores] = useState<Store[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch all stores for the current user
    const fetchStores = useCallback(async () => {
        if (!isAuthenticated || !user) {
            setStores([]);
            setCurrentStoreState(null);
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            setError(null);

            // TODO: Substituir por chamada real ao Supabase
            // const { data, error } = await supabase
            //   .from('stores')
            //   .select('*')
            //   .eq('user_id', user.id)
            //   .order('created_at', { ascending: true });

            // Mock data por enquanto
            const mockStores: Store[] = [
                {
                    id: '1',
                    user_id: user.id,
                    name: 'Loja Principal',
                    slug: 'loja-principal',
                    is_active: true,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                },
            ];

            setStores(mockStores);

            // Se não há loja atual selecionada, selecionar a primeira
            const savedStoreId = localStorage.getItem(CURRENT_STORE_KEY);
            const storeToSelect = mockStores.find(s => s.id === savedStoreId) || mockStores[0];

            if (storeToSelect) {
                setCurrentStoreState(storeToSelect);
                localStorage.setItem(CURRENT_STORE_KEY, storeToSelect.id);
            }

        } catch (err) {
            console.error('Error fetching stores:', err);
            setError('Erro ao carregar lojas');
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, user]);

    // Load stores when user authenticates
    useEffect(() => {
        fetchStores();
    }, [fetchStores]);

    // Set current store
    const setCurrentStore = async (storeId: string) => {
        const store = stores.find(s => s.id === storeId);
        if (!store) {
            throw new Error('Loja não encontrada');
        }

        setCurrentStoreState(store);
        localStorage.setItem(CURRENT_STORE_KEY, storeId);

        // Reload page data for new store
        window.location.reload();
    };

    // Create new store
    const createStore = async (name: string): Promise<Store> => {
        if (!user) {
            throw new Error('Usuário não autenticado');
        }

        try {
            // TODO: Substituir por chamada real ao Supabase
            // const { data, error } = await supabase
            //   .from('stores')
            //   .insert({
            //     user_id: user.id,
            //     name: name,
            //     slug: name.toLowerCase().replace(/\s+/g, '-'),
            //   })
            //   .select()
            //   .single();

            // Mock por enquanto
            const newStore: Store = {
                id: Math.random().toString(36).substring(7),
                user_id: user.id,
                name: name,
                slug: name.toLowerCase().replace(/\s+/g, '-'),
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            };

            // Atualizar lista de lojas
            const updatedStores = [...stores, newStore];
            setStores(updatedStores);

            // Definir como loja atual
            setCurrentStoreState(newStore);
            localStorage.setItem(CURRENT_STORE_KEY, newStore.id);

            // Recarregar página para nova loja
            setTimeout(() => {
                window.location.reload();
            }, 100);

            return newStore;
        } catch (err) {
            console.error('Error creating store:', err);
            throw new Error('Erro ao criar loja');
        }
    };

    // Delete store
    const deleteStore = async (storeId: string) => {
        if (stores.length === 1) {
            throw new Error('Você deve ter pelo menos uma loja');
        }

        try {
            // TODO: Substituir por chamada real ao Supabase
            // const { error } = await supabase
            //   .from('stores')
            //   .delete()
            //   .eq('id', storeId);

            setStores(prev => prev.filter(s => s.id !== storeId));

            // Se deletou a loja atual, selecionar outra
            if (currentStore?.id === storeId) {
                const remainingStores = stores.filter(s => s.id !== storeId);
                if (remainingStores.length > 0) {
                    await setCurrentStore(remainingStores[0].id);
                }
            }
        } catch (err) {
            console.error('Error deleting store:', err);
            throw new Error('Erro ao deletar loja');
        }
    };

    const value: StoreContextType = {
        currentStore,
        currentStoreId: currentStore?.id || null,
        stores,
        isLoading,
        error,
        setCurrentStore,
        createStore,
        deleteStore,
        refreshStores: fetchStores,
    };

    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export const useStore = () => {
    const context = useContext(StoreContext);
    if (context === undefined) {
        throw new Error('useStore must be used within a StoreProvider');
    }
    return context;
};
