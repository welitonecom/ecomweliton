import React from 'react';
import { FileIcon } from './icons';

interface ReportDashboardProps {
  dashboardData?: any;
  financeReport?: any;
}

const ReportDashboard: React.FC<ReportDashboardProps> = () => {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-foreground dark:text-dark-foreground tracking-tight">
          Relatórios
        </h1>
        <p className="text-base text-muted-foreground dark:text-dark-muted-foreground mt-1">
          Esta seção está vazia.
        </p>
      </header>

      <div className="flex flex-col items-center justify-center text-center bg-card-alt dark:bg-dark-card-alt p-12 rounded-xl border-2 border-dashed border-border dark:border-dark-border mt-6">
        <FileIcon className="w-16 h-16 text-muted-foreground dark:text-dark-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold text-foreground dark:text-dark-foreground">Seção Vazia</h2>
        <p className="text-muted-foreground dark:text-dark-muted-foreground mt-3 max-w-md">
          O conteúdo desta seção foi removido.
        </p>
      </div>
    </div>
  );
};

export default ReportDashboard;
