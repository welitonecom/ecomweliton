import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { ChevronDownIcon, StoreIcon, CheckIcon } from './icons';

interface UserProfileMenuProps {
    className?: string;
}

const UserProfileMenu: React.FC<UserProfileMenuProps> = ({ className = '' }) => {
    const { user, signOut } = useAuth();
    const { currentStore, stores, setCurrentStore, isLoading } = useStore();
    const [isOpen, setIsOpen] = useState(false);
    const [isCreatingStore, setIsCreatingStore] = useState(false);

    const handleStoreChange = async (storeId: string) => {
        if (storeId !== currentStore?.id) {
            await setCurrentStore(storeId);
        }
    };

    if (isLoading || !currentStore || !user) {
        return (
            <div className={`flex items-center gap-2 px-3 py-2 bg-card-alt dark:bg-dark-card-alt rounded-lg border border-border dark:border-dark-border ${className}`}>
                <div className="w-5 h-5 border-2 border-primary dark:border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <>
            <div className={`relative ${className}`}>
                {/* Trigger Button - Avatar + Nome */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center gap-2 px-3 py-2 bg-card-alt dark:bg-dark-card-alt rounded-lg border border-border dark:border-dark-border hover:bg-card dark:hover:bg-dark-card transition-colors"
                >
                    {/* Avatar */}
                    <div className="w-8 h-8 rounded-full bg-primary dark:bg-blue-500 flex items-center justify-center text-white text-sm font-bold">
                        {user.email?.charAt(0).toUpperCase()}
                    </div>

                    {/* User Info - Hidden on mobile */}
                    <div className="hidden md:flex flex-col items-start">
                        <span className="text-sm font-medium text-foreground dark:text-dark-foreground leading-tight">
                            {user.email?.split('@')[0]}
                        </span>
                        <span className="text-xs text-muted-foreground dark:text-dark-muted-foreground leading-tight">
                            {currentStore.name}
                        </span>
                    </div>

                    <ChevronDownIcon className={`w-4 h-4 text-muted-foreground dark:text-dark-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <div
                            className="fixed inset-0 z-10"
                            onClick={() => setIsOpen(false)}
                        />

                        {/* Menu */}
                        <div className="absolute top-full right-0 mt-2 w-72 bg-card dark:bg-dark-card rounded-lg border border-border dark:border-dark-border shadow-xl z-20 overflow-hidden">
                            {/* User Info Section */}
                            <div className="px-4 py-3 border-b border-border dark:border-dark-border bg-card-alt dark:bg-dark-card-alt">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-primary dark:bg-blue-500 flex items-center justify-center text-white font-bold">
                                        {user.email?.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-foreground dark:text-dark-foreground truncate">
                                            {user.email?.split('@')[0]}
                                        </p>
                                        <p className="text-xs text-muted-foreground dark:text-dark-muted-foreground truncate">
                                            {user.email}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Stores Section */}
                            <div className="py-2">
                                <div className="px-4 py-2">
                                    <p className="text-xs font-semibold text-muted-foreground dark:text-dark-muted-foreground uppercase tracking-wide">
                                        Minhas Lojas
                                    </p>
                                </div>

                                <div className="max-h-[200px] overflow-y-auto">
                                    {stores.map((store) => (
                                        <button
                                            key={store.id}
                                            onClick={() => handleStoreChange(store.id)}
                                            className="w-full flex items-center gap-3 px-4 py-2 hover:bg-card-alt dark:hover:bg-dark-card-alt transition-colors text-left"
                                        >
                                            <StoreIcon className="w-4 h-4 text-muted-foreground dark:text-dark-muted-foreground flex-shrink-0" />
                                            <span className="text-sm font-medium text-foreground dark:text-dark-foreground flex-1 truncate">
                                                {store.name}
                                            </span>
                                            {store.id === currentStore.id && (
                                                <CheckIcon className="w-4 h-4 text-primary dark:text-blue-400 flex-shrink-0" />
                                            )}
                                        </button>
                                    ))}
                                </div>

                                {/* Add Store Button */}
                                <button
                                    onClick={() => {
                                        setIsOpen(false);
                                        setIsCreatingStore(true);
                                    }}
                                    className="w-full flex items-center gap-2 px-4 py-2 hover:bg-card-alt dark:hover:bg-dark-card-alt transition-colors text-left border-t border-border dark:border-dark-border mt-1"
                                >
                                    <div className="w-4 h-4 flex items-center justify-center text-primary dark:text-blue-400 font-bold">
                                        +
                                    </div>
                                    <span className="text-sm font-medium text-primary dark:text-blue-400">
                                        Adicionar nova loja
                                    </span>
                                </button>
                            </div>

                            {/* Actions Section */}
                            <div className="border-t border-border dark:border-dark-border">
                                <button
                                    onClick={() => {
                                        setIsOpen(false);
                                        signOut();
                                    }}
                                    className="w-full px-4 py-2.5 text-left text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                >
                                    Sair da conta
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Create Store Modal */}
            {isCreatingStore && (
                <CreateStoreModal
                    onClose={() => setIsCreatingStore(false)}
                />
            )}
        </>
    );
};

// Modal para criar nova loja
interface CreateStoreModalProps {
    onClose: () => void;
}

const CreateStoreModal: React.FC<CreateStoreModalProps> = ({ onClose }) => {
    const { createStore } = useStore();
    const [storeName, setStoreName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!storeName.trim()) {
            setError('Por favor, insira um nome para a loja');
            return;
        }

        setIsLoading(true);

        try {
            await createStore(storeName.trim());
            onClose();
        } catch (err) {
            setError('Erro ao criar loja. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-card dark:bg-dark-card rounded-2xl shadow-2xl border border-border dark:border-dark-border w-full max-w-md">
                {/* Header */}
                <div className="px-6 py-4 border-b border-border dark:border-dark-border">
                    <h2 className="text-xl font-bold text-foreground dark:text-dark-foreground">
                        Criar Nova Loja
                    </h2>
                    <p className="text-sm text-muted-foreground dark:text-dark-muted-foreground mt-1">
                        Adicione uma nova loja à sua conta
                    </p>
                </div>

                {/* Body */}
                <form onSubmit={handleSubmit} className="px-6 py-4">
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="storeName" className="block text-sm font-semibold text-foreground dark:text-dark-foreground mb-2">
                                Nome da Loja
                            </label>
                            <input
                                id="storeName"
                                type="text"
                                value={storeName}
                                onChange={(e) => setStoreName(e.target.value)}
                                placeholder="Ex: Minha Loja Online"
                                disabled={isLoading}
                                autoFocus
                                className="w-full px-4 py-3 rounded-lg border border-border dark:border-dark-border bg-background dark:bg-dark-background text-foreground dark:text-dark-foreground placeholder:text-muted-foreground dark:placeholder:text-dark-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-dark-primary focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            />
                        </div>

                        {error && (
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex gap-3 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="flex-1 px-4 py-2.5 rounded-lg border border-border dark:border-dark-border text-foreground dark:text-dark-foreground hover:bg-card-alt dark:hover:bg-dark-card-alt transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading || !storeName.trim()}
                            className="flex-1 px-4 py-2.5 rounded-lg bg-primary dark:bg-blue-500 text-white hover:bg-primary/90 dark:hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                        >
                            {isLoading ? 'Criando...' : 'Criar Loja'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UserProfileMenu;
