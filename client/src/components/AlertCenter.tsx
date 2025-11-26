import React, { useState } from 'react';
import { Alert, AlertType } from '@/lib/alerts';
import { BellIcon, XIcon, AlertTriangleIcon, InfoIcon, TrendingUpIcon, CheckCircleIcon } from './icons';

interface AlertCenterProps {
    alerts: Alert[];
    onDismiss: (alertId: string) => void;
}

const AlertCenter: React.FC<AlertCenterProps> = ({ alerts, onDismiss }) => {
    const [isOpen, setIsOpen] = useState(false);
    const activeAlerts = alerts.filter(a => !a.dismissed);
    const criticalCount = activeAlerts.filter(a => a.type === 'CRITICAL').length;

    const getAlertIcon = (type: AlertType) => {
        switch (type) {
            case 'CRITICAL': return <AlertTriangleIcon className="w-5 h-5" />;
            case 'WARNING': return <InfoIcon className="w-5 h-5" />;
            case 'OPPORTUNITY': return <TrendingUpIcon className="w-5 h-5" />;
            case 'INFO': return <CheckCircleIcon className="w-5 h-5" />;
        }
    };

    const getAlertColor = (type: AlertType) => {
        switch (type) {
            case 'CRITICAL': return 'bg-red-500/10 border-red-500 text-red-600';
            case 'WARNING': return 'bg-orange-500/10 border-orange-500 text-orange-600';
            case 'OPPORTUNITY': return 'bg-green-500/10 border-green-500 text-green-600';
            case 'INFO': return 'bg-blue-500/10 border-blue-500 text-blue-600';
        }
    };

    return (
        <div className="relative">
            {/* Bell Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-lg hover:bg-card-alt transition-colors"
            >
                <BellIcon className="w-6 h-6 text-foreground" />
                {activeAlerts.length > 0 && (
                    <span className={`absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${criticalCount > 0 ? 'bg-red-500 text-white' : 'bg-primary text-primary-foreground'
                        }`}>
                        {activeAlerts.length > 9 ? '9+' : activeAlerts.length}
                    </span>
                )}
            </button>

            {/* Dropdown */}
            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-0 mt-2 w-96 bg-card border border-border rounded-xl shadow-2xl z-50 max-h-[600px] overflow-hidden flex flex-col">
                        {/* Header */}
                        <div className="p-4 border-b border-border bg-card-alt/30">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-bold text-foreground">Central de Alertas</h3>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-1 hover:bg-card-alt rounded-lg transition-colors"
                                >
                                    <XIcon className="w-5 h-5" />
                                </button>
                            </div>
                            {activeAlerts.length > 0 && (
                                <p className="text-xs text-muted-foreground mt-1">
                                    {activeAlerts.length} {activeAlerts.length === 1 ? 'alerta ativo' : 'alertas ativos'}
                                </p>
                            )}
                        </div>

                        {/* Alerts List */}
                        <div className="flex-1 overflow-y-auto">
                            {activeAlerts.length === 0 ? (
                                <div className="p-8 text-center">
                                    <CheckCircleIcon className="w-12 h-12 text-green-500 mx-auto mb-3" />
                                    <p className="text-foreground font-medium">Tudo certo!</p>
                                    <p className="text-sm text-muted-foreground mt-1">Nenhum alerta no momento.</p>
                                </div>
                            ) : (
                                <div className="p-2">
                                    {activeAlerts.map((alert) => (
                                        <div
                                            key={alert.id}
                                            className={`mb-2 p-4 rounded-lg border-l-4 ${getAlertColor(alert.type)} transition-all hover:shadow-md`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className="flex-shrink-0 mt-0.5">
                                                    {getAlertIcon(alert.type)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <h4 className="font-bold text-sm text-foreground">{alert.title}</h4>
                                                        <button
                                                            onClick={() => onDismiss(alert.id)}
                                                            className="p-1 hover:bg-card-alt rounded transition-colors flex-shrink-0"
                                                        >
                                                            <XIcon className="w-4 h-4 text-muted-foreground" />
                                                        </button>
                                                    </div>
                                                    <p className="text-xs text-foreground/80 mt-1">{alert.description}</p>

                                                    <div className="flex items-center gap-2 mt-2">
                                                        <span className="text-xs px-2 py-0.5 rounded-full bg-card-alt text-muted-foreground font-medium">
                                                            {alert.urgency}
                                                        </span>
                                                        <span className="text-xs px-2 py-0.5 rounded-full bg-card-alt text-muted-foreground font-medium">
                                                            Impacto {alert.impact}
                                                        </span>
                                                    </div>

                                                    {alert.actions.length > 0 && (
                                                        <div className="flex gap-2 mt-3">
                                                            {alert.actions.map((action, idx) => (
                                                                <a
                                                                    key={idx}
                                                                    href={action.link}
                                                                    className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${action.type === 'primary'
                                                                            ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                                                                            : 'bg-card-alt text-foreground hover:bg-card-alt/80 border border-border'
                                                                        }`}
                                                                >
                                                                    {action.label}
                                                                </a>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default AlertCenter;
