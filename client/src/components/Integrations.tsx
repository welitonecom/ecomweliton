import React from 'react';
// @google/genai-codelab-fix: Remove .tsx extension from import
import { MetaLogo, GoogleAdsLogo, ShopifyLogo, SpinnerIcon } from './icons';


type IntegrationStatus = 'connected' | 'disconnected' | 'connecting';

interface Integrations {
    meta: IntegrationStatus;
    google: IntegrationStatus;
    shopify: IntegrationStatus;
}

interface IntegrationsProps {
    integrations: Integrations;
    handleIntegrationToggle: (integration: keyof Integrations) => void;
}

const IntegrationCard: React.FC<{
    icon: React.ReactNode;
    title: string;
    description: string;
    status: IntegrationStatus;
    onButtonClick: () => void;
}> = ({ icon, title, description, status, onButtonClick }) => {
    const isConnected = status === 'connected';
    const isConnecting = status === 'connecting';

    const getStatusText = () => {
        if (isConnecting) return 'Conectando';
        if (isConnected) return 'Conectado';
        return 'Não conectado';
    };

    const getStatusClass = () => {
        if (isConnecting) return 'bg-accent-orange/20 text-accent-orange dark:bg-dark-accent-orange/20 dark:text-dark-accent-orange';
        if (isConnected) return 'bg-primary-soft text-primary-soft-fg dark:bg-dark-primary-soft dark:text-dark-primary-soft-fg';
        return 'bg-card-alt text-muted-foreground dark:bg-dark-card-alt dark:text-dark-muted-foreground';
    };

    return (
        <div className="bg-card dark:bg-dark-card p-3 sm:p-4 rounded-lg border border-border dark:border-dark-border flex flex-col transition-shadow hover:shadow-sm">
            <div className="flex items-start sm:items-center space-x-2 sm:space-x-3">
                <div className="flex-shrink-0">{icon}</div>
                <div className="flex-1 min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-foreground dark:text-dark-foreground">{title}</h3>
                    <p className="text-[10px] sm:text-xs text-muted-foreground dark:text-dark-muted-foreground mt-0.5">{description}</p>
                </div>
            </div>
            <div className="mt-3 sm:mt-4 pt-3 border-t border-border dark:border-dark-border flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2">
                <div className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${getStatusClass()} w-fit`}>
                    {getStatusText()}
                </div>
                <button
                    onClick={onButtonClick}
                    disabled={isConnecting}
                    className={`flex items-center justify-center space-x-1.5 px-3 py-2 rounded-lg font-semibold text-xs sm:text-sm transition-colors disabled:opacity-70 disabled:cursor-wait min-w-[100px] min-h-[36px] ${isConnected ? 'bg-card-alt dark:bg-dark-card-alt hover:bg-border dark:hover:bg-dark-border text-foreground dark:text-dark-foreground' : 'bg-primary dark:bg-dark-primary text-primary-foreground dark:text-dark-primary-foreground hover:bg-primary/90 dark:hover:bg-dark-primary/90'}`}
                >
                    {isConnecting && <SpinnerIcon />}
                    <span>
                        {isConnecting ? 'Conectando...' : (isConnected ? 'Gerenciar' : 'Conectar')}
                    </span>
                </button>
            </div>
        </div>
    );
};


const Integrations: React.FC<IntegrationsProps> = ({ integrations, handleIntegrationToggle }) => {

    return (
        <>
            <header className="mb-4 sm:mb-6">
                <h1 className="text-xl sm:text-2xl font-bold text-foreground dark:text-dark-foreground tracking-tight">
                    Integrações
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground dark:text-dark-muted-foreground mt-1">
                    Conecte suas plataformas de vendas, marketing e logística para automatizar a coleta de dados.
                </p>
            </header>

            <div className="space-y-4 sm:space-y-6">
                <section>
                    <h2 className="text-base sm:text-lg font-bold text-foreground dark:text-dark-foreground mb-3">Plataformas</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
                        <IntegrationCard
                            icon={<MetaLogo />}
                            title="Meta Ads (Facebook)"
                            description="Sincronize seus custos de marketing e dados de campanha."
                            status={integrations.meta}
                            onButtonClick={() => handleIntegrationToggle('meta')}
                        />
                        <IntegrationCard
                            icon={<GoogleAdsLogo />}
                            title="Google Ads"
                            description="Importe dados de gastos e performance de suas campanhas."
                            status={integrations.google}
                            onButtonClick={() => handleIntegrationToggle('google')}
                        />
                        <IntegrationCard
                            icon={<ShopifyLogo />}
                            title="Shopify"
                            description="Importe dados de vendas, produtos e pedidos da sua loja."
                            status={integrations.shopify}
                            onButtonClick={() => handleIntegrationToggle('shopify')}
                        />
                    </div>
                </section>
            </div>
        </>
    );
};

export default Integrations;