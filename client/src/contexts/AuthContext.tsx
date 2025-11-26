import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
    id: string;
    email: string;
    name: string;
}

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signOut: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Verificar se há usuário salvo no localStorage ao carregar
    useEffect(() => {
        const savedUser = localStorage.getItem('ecomlitycs_user');
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (error) {
                console.error('Erro ao carregar usuário:', error);
                localStorage.removeItem('ecomlitycs_user');
            }
        }
        setIsLoading(false);
    }, []);

    const signIn = async (email: string, password: string) => {
        // Mock authentication - aceita qualquer email/senha
        // Simula um delay de API
        await new Promise(resolve => setTimeout(resolve, 800));

        // Cria um usuário mock
        const mockUser: User = {
            id: Math.random().toString(36).substring(7),
            email: email,
            name: email.split('@')[0], // Usa a parte antes do @ como nome
        };

        setUser(mockUser);
        localStorage.setItem('ecomlitycs_user', JSON.stringify(mockUser));
    };

    const signOut = () => {
        setUser(null);
        localStorage.removeItem('ecomlitycs_user');
    };

    const value: AuthContextType = {
        user,
        isLoading,
        signIn,
        signOut,
        isAuthenticated: !!user,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
