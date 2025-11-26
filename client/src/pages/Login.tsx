import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ChartIcon, SpinnerIcon } from '@/components/icons';

const Login: React.FC = () => {
    const { signIn } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validação básica
        if (!email || !password) {
            setError('Por favor, preencha todos os campos');
            return;
        }

        if (!email.includes('@')) {
            setError('Por favor, insira um email válido');
            return;
        }

        setIsLoading(true);

        try {
            await signIn(email, password);
            // Após login bem-sucedido, o usuário será redirecionado automaticamente
        } catch (err) {
            setError('Erro ao fazer login. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 px-4">
            <div className="w-full max-w-md">
                {/* Logo e Título */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary dark:bg-blue-500 rounded-2xl mb-4 shadow-lg">
                        <ChartIcon className="text-white w-9 h-9" />
                    </div>
                    <h1 className="text-3xl font-bold text-foreground dark:text-dark-foreground mb-2">
                        Bem-vindo ao EcomLytics
                    </h1>
                    <p className="text-muted-foreground dark:text-dark-muted-foreground">
                        Faça login para acessar sua conta
                    </p>
                </div>

                {/* Card de Login */}
                <div className="bg-card dark:bg-dark-card rounded-2xl shadow-xl border border-border dark:border-dark-border p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Email */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-foreground dark:text-dark-foreground mb-2">
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="seu@email.com"
                                disabled={isLoading}
                                className="w-full px-4 py-3 rounded-lg border border-border dark:border-dark-border bg-background dark:bg-dark-background text-foreground dark:text-dark-foreground placeholder:text-muted-foreground dark:placeholder:text-dark-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-dark-primary focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            />
                        </div>

                        {/* Senha */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-semibold text-foreground dark:text-dark-foreground mb-2">
                                Senha
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                disabled={isLoading}
                                className="w-full px-4 py-3 rounded-lg border border-border dark:border-dark-border bg-background dark:bg-dark-background text-foreground dark:text-dark-foreground placeholder:text-muted-foreground dark:placeholder:text-dark-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-dark-primary focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            />
                        </div>

                        {/* Mensagem de Erro */}
                        {error && (
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                            </div>
                        )}

                        {/* Botão de Login */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-primary dark:bg-blue-500 text-white font-semibold py-3 px-4 rounded-lg hover:bg-primary/90 dark:hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-blue-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <SpinnerIcon className="w-5 h-5" />
                                    Entrando...
                                </>
                            ) : (
                                'Entrar'
                            )}
                        </button>
                    </form>
                </div>

                {/* Footer */}
                <p className="text-center text-sm text-muted-foreground dark:text-dark-muted-foreground mt-6">
                    EcomLytics © 2024 - Financeiro Pro
                </p>
            </div>
        </div>
    );
};

export default Login;
