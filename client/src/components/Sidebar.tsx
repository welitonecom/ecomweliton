import React, { useState } from 'react';
import {
  IntegrationsIcon,
  TargetIcon, DollarSignIcon, BarChartIcon, SettingsIcon, FileIcon,
  ChartIcon, CompassIcon, ClipboardListIcon, TruckIcon,
  ClipboardDocumentIcon, ClipboardDocumentCheckIcon, CalculatorIcon,
  ChartPieIcon, ComputerDesktopIcon, ClipboardCopyIcon, DatabaseIcon
} from './icons';

type ActiveTab = 'dashboard' | 'planning' | 'goal_control' | 'pricing' | 'tracking' | 'data' | 'operational_control' | 'break_even' | 'historical_analysis';

interface NavItemSpec {
  id: ActiveTab;
  label: string;
  icon: React.ReactNode;
}

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (isOpen: boolean) => void;
}

const NavItem: React.FC<{
  id: ActiveTab;
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: (id: ActiveTab) => void;
  isExpanded: boolean;
}> = ({ id, label, icon, isActive, onClick, isExpanded }) => (
  <button
    onClick={() => onClick(id)}
    className={`
      w-full flex items-center relative overflow-hidden
      ${isExpanded ? 'py-3.5 px-4' : 'py-3.5 px-3 justify-center'} 
      rounded-xl text-left transition-all duration-300 group
      ${isActive
        ? 'bg-gradient-to-r from-primary/20 to-primary/10 text-primary shadow-sm scale-[1.02]'
        : 'text-slate-600 dark:text-dark-muted-foreground hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-dark-foreground hover:scale-[1.01]'
      }
    `}
    aria-current={isActive ? 'page' : undefined}
    title={!isExpanded ? label : undefined}
  >
    {/* Active indicator bar */}
    {isActive && (
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full animate-slideIn" />
    )}

    {/* Icon */}
    <span className={`
      flex-shrink-0 transition-all duration-300
      ${isExpanded ? 'w-6 h-6' : 'w-7 h-7'}
      ${isActive
        ? 'text-primary scale-110'
        : 'text-slate-400 dark:text-dark-muted-foreground/70 group-hover:text-primary group-hover:scale-105'
      }
    `}>
      {icon}
    </span>

    {/* Label */}
    {isExpanded && (
      <span className={`
        whitespace-nowrap text-[15px] ml-3.5 transition-all duration-300
        ${isActive ? 'font-bold' : 'font-medium'}
      `}>
        {label}
      </span>
    )}

    {/* Hover glow effect */}
    <div className={`
      absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300
      ${isActive ? 'bg-primary/5' : 'bg-gradient-to-r from-transparent via-primary/5 to-transparent'}
    `} />
  </button>
);

const Sidebar: React.FC<SidebarProps> = ({
  activeTab, setActiveTab, isMobileOpen, setIsMobileOpen
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const isExpanded = isHovered;


  const navItems: NavItemSpec[] = [
    { id: 'dashboard', label: 'Financeiro', icon: <BarChartIcon /> },
  ];

  const planningItems: NavItemSpec[] = [
    { id: 'planning', label: 'Planejamento Mensal', icon: <ClipboardDocumentIcon /> },
    { id: 'break_even', label: 'Ponto de Equilíbrio', icon: <ClipboardCopyIcon /> },
    { id: 'tracking', label: 'Acompanhamento', icon: <ChartPieIcon /> },
    { id: 'goal_control', label: 'Controle de Metas', icon: <ClipboardDocumentCheckIcon /> },
    { id: 'pricing', label: 'Precificação', icon: <CalculatorIcon /> },
    { id: 'historical_analysis', label: 'Análise Histórica', icon: <DatabaseIcon /> },
    { id: 'operational_control', label: 'Controle Operacional', icon: <ComputerDesktopIcon /> },
  ];

  const dataItems: NavItemSpec[] = [
    { id: 'data', label: 'Integrações', icon: <IntegrationsIcon /> },
  ];

  const bottomNavItems: NavItemSpec[] = [];

  const handleNavClick = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (window.innerWidth < 1024) {
      setIsMobileOpen(false);
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 z-20 transition-opacity lg:hidden ${isMobileOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsMobileOpen(false)}
        aria-hidden="true"
      ></div>

      {/* Sidebar */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`
          fixed inset-y-0 left-0 bg-card dark:bg-dark-card flex flex-col z-30 
          transform transition-all duration-300 ease-in-out 
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} 
          lg:translate-x-0
          ${isExpanded ? 'w-64' : 'w-20'}
          border-r border-border dark:border-dark-border
          shadow-lg
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo/Header */}
          <div className={`${isExpanded ? 'p-7' : 'p-4'} border-b border-border dark:border-dark-border transition-all duration-300`}>
            <div className={`flex items-center ${isExpanded ? 'space-x-4' : 'justify-center'}`}>
              <div className={`${isExpanded ? 'w-12 h-12' : 'w-10 h-10'} bg-primary dark:bg-blue-500 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300`}>
                <ChartIcon className={`text-white ${isExpanded ? 'w-7 h-7' : 'w-6 h-6'} transition-all duration-300`} />
              </div>
              {isExpanded && (
                <div className="flex-1 min-w-0 animate-fadeIn">
                  <p className="font-headings font-bold text-xl text-foreground dark:text-dark-foreground leading-tight">EcomLytics</p>
                  <p className="text-sm font-medium text-muted-foreground dark:text-dark-muted-foreground">Financeiro Pro</p>
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className={`flex-1 ${isExpanded ? 'px-4' : 'px-2'} py-6 space-y-2 overflow-y-auto transition-all duration-300`}>
            {navItems.map((item) => (
              <NavItem key={item.id} {...item} isActive={activeTab === item.id} onClick={handleNavClick} isExpanded={isExpanded} />
            ))}

            {/* Section divider - Planejamento */}
            <div className={`!my-4 ${isExpanded ? 'mx-3' : 'mx-1'}`}>
              {isExpanded ? (
                <div className="relative pl-3 py-2 border-l-2 border-primary">
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
                    Planejamento
                  </span>
                </div>
              ) : (
                <div className="h-px bg-gradient-to-r from-transparent via-border/70 to-transparent dark:via-dark-border/70" />
              )}
            </div>

            {planningItems.map((item) => (
              <NavItem key={item.id} {...item} isActive={activeTab === item.id} onClick={handleNavClick} isExpanded={isExpanded} />
            ))}

            {/* Section divider - Dados */}
            <div className={`!my-4 ${isExpanded ? 'mx-3' : 'mx-1'}`}>
              {isExpanded ? (
                <div className="relative pl-3 py-2 border-l-2 border-primary">
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
                    Dados
                  </span>
                </div>
              ) : (
                <div className="h-px bg-gradient-to-r from-transparent via-border/70 to-transparent dark:via-dark-border/70" />
              )}
            </div>

            {dataItems.map((item) => (
              <NavItem key={item.id} {...item} isActive={activeTab === item.id} onClick={handleNavClick} isExpanded={isExpanded} />
            ))}
          </nav>

          {/* Bottom items */}
          {bottomNavItems.length > 0 && (
            <div className={`mt-auto ${isExpanded ? 'p-4' : 'p-2'} border-t border-border dark:border-dark-border space-y-2 transition-all duration-300`}>
              {bottomNavItems.map((item) => (
                <NavItem key={item.id} {...item} isActive={activeTab === item.id} onClick={handleNavClick} isExpanded={isExpanded} />
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Add animation styles */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes slideIn {
          from {
            height: 0;
            opacity: 0;
          }
          to {
            height: 2rem;
            opacity: 1;
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }
      `}</style>
    </>
  );
};

export default Sidebar;