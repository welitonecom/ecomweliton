import React from 'react';
import { DecisionCard } from '@/lib/alerts';
import { TrendingUpIcon, DollarSignIcon, UsersIcon } from './icons';

interface DecisionsPanelProps {
    decisions: DecisionCard[];
}

const DecisionsPanel: React.FC<DecisionsPanelProps> = ({ decisions }) => {
    if (decisions.length === 0) return null;

    const getDecisionIcon = (id: string) => {
        if (id.includes('ads')) return <TrendingUpIcon className="w-6 h-6" />;
        if (id.includes('sale')) return <DollarSignIcon className="w-6 h-6" />;
        if (id.includes('hiring')) return <UsersIcon className="w-6 h-6" />;
        return <TrendingUpIcon className="w-6 h-6" />;
    };

    return (
        <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h2 className="text-xl font-bold text-foreground">Decisões do Dia</h2>
                    <p className="text-sm text-muted-foreground mt-1">
                        {decisions.length} {decisions.length === 1 ? 'decisão importante' : 'decisões importantes'} aguardando sua análise
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {decisions.map((decision) => (
                    <div
                        key={decision.id}
                        className="bg-gradient-to-br from-card to-card-alt rounded-xl border border-border p-5 shadow-sm hover:shadow-md transition-all relative overflow-hidden group"
                    >
                        {/* Background decoration */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-2xl pointer-events-none" />

                        <div className="relative z-10">
                            {/* Icon & Urgency */}
                            <div className="flex items-start justify-between mb-3">
                                <div className="p-3 bg-primary/10 rounded-xl text-primary">
                                    {getDecisionIcon(decision.id)}
                                </div>
                                <span className="text-xs px-2 py-1 rounded-full bg-orange-500/10 text-orange-600 font-bold border border-orange-500/20">
                                    {decision.urgency}
                                </span>
                            </div>

                            {/* Question */}
                            <h3 className="text-base font-bold text-foreground mb-2 leading-tight">
                                {decision.question}
                            </h3>

                            {/* Context */}
                            <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                                {decision.context}
                            </p>

                            {/* Impact Badge */}
                            <div className="mb-4 p-2 bg-background/50 rounded-lg border border-border/50">
                                <p className="text-xs font-medium text-foreground">
                                    💡 <span className="text-primary">{decision.impact}</span>
                                </p>
                            </div>

                            {/* Options */}
                            <div className="space-y-2">
                                {decision.options.map((option, idx) => (
                                    <button
                                        key={idx}
                                        onClick={option.action}
                                        className="w-full p-3 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all text-left group/option"
                                    >
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-sm font-semibold text-foreground group-hover/option:text-primary transition-colors">
                                                {option.label}
                                            </span>
                                            <svg className="w-4 h-4 text-muted-foreground group-hover/option:text-primary group-hover/option:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </div>
                                        <p className="text-xs text-muted-foreground leading-relaxed">
                                            {option.outcome}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DecisionsPanel;
