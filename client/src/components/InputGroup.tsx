import React, { useState, useEffect } from 'react';
import { PlanningInputs, PlanningResults } from '@/lib/types';
import { formatCurrency, formatPercentage } from '@/lib/formatting';
import FormattedValue from './FormattedValue';

interface InputGroupProps {
  inputs: PlanningInputs;
  results: PlanningResults;
  handleInputChange: (name: keyof PlanningInputs, value: number) => void;
}

const InputField: React.FC<{
  label: string;
  name: keyof PlanningInputs;
  value: number;
  onChange: (name: keyof PlanningInputs, value: number) => void;
  isPercentage?: boolean;
}> = ({ label, name, value, onChange, isPercentage }) => {

  // Formata o valor inicial
  const formatValue = (val: number) => {
    if (!val) return '';
    return val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const [displayValue, setDisplayValue] = useState(formatValue(value));

  useEffect(() => {
    setDisplayValue(formatValue(value));
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputValue = e.target.value;

    // Remove tudo que não é dígito
    const digits = inputValue.replace(/\D/g, '');

    if (digits === '') {
      setDisplayValue('');
      onChange(name, 0);
      return;
    }

    // Converte para número (considerando os últimos 2 dígitos como decimais)
    const numberValue = parseInt(digits) / 100;

    // Atualiza o valor exibido formatado
    setDisplayValue(numberValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

    // Propaga a mudança
    onChange(name, numberValue);
  };

  const prefix = !isPercentage ? 'R$' : null;
  const suffix = isPercentage ? '%' : null;

  return (
    <div>
      <label
        htmlFor={name}
        className="block text-xs font-medium text-muted-foreground mb-1.5"
      >
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground text-sm font-medium">
            {prefix}
          </span>
        )}
        <input
          type="text"
          id={name}
          name={name}
          value={displayValue}
          onChange={handleChange}
          className={`w-full rounded-lg border border-border bg-card-alt px-3 py-2 text-right text-sm font-bold text-foreground transition duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${prefix ? 'pl-9' : ''
            } ${suffix ? 'pr-8' : ''}`}
          placeholder="0,00"
          inputMode="numeric"
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground text-sm font-bold">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
};


const InputGroup: React.FC<InputGroupProps> = ({ inputs, results, handleInputChange }) => {
  return (
    <div className="bg-card p-3 sm:p-4 rounded-lg border border-border hover-zoom h-full flex flex-col">
      <h2 className="text-base sm:text-lg font-bold text-foreground mb-3 sm:mb-4">Definição de Metas</h2>
      <div className="space-y-3 sm:space-y-4 flex-1">
        <InputField label="Faturamento Alvo (Mês)" name="revenueGoal" value={inputs.revenueGoal} onChange={handleInputChange} />

        <div className="pt-2 sm:pt-3 border-t border-border">
          <h3 className="text-[10px] sm:text-xs font-bold text-foreground mb-2 uppercase tracking-wider">Investimento em Crescimento</h3>
          <div className="space-y-2 sm:space-y-3">
            <InputField label="% Marketing sobre Receita" name="marketingSpendPercentage" value={inputs.marketingSpendPercentage} onChange={handleInputChange} isPercentage />
          </div>
        </div>

        <div className="pt-2 sm:pt-3 border-t border-border">
          <h3 className="text-[10px] sm:text-xs font-bold text-foreground mb-2 uppercase tracking-wider">Premissas do Funil</h3>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <InputField label="Taxa Conversão Alvo" name="conversionRate" value={inputs.conversionRate} onChange={handleInputChange} isPercentage />
            <InputField label="Ticket Médio Alvo" name="avgTicket" value={inputs.avgTicket} onChange={handleInputChange} />
          </div>
        </div>

        <div className="pt-2 sm:pt-3 border-t border-border">
          <h3 className="text-[10px] sm:text-xs font-bold text-foreground mb-2 uppercase tracking-wider">Estrutura de Custos</h3>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <InputField label="Custo Produto (CMV)" name="avgProductCost" value={inputs.avgProductCost} onChange={handleInputChange} />
            <InputField label="Imposto" name="taxRate" value={inputs.taxRate} onChange={handleInputChange} isPercentage />
            <InputField label="Taxa Gateway" name="paymentGatewayFee" value={inputs.paymentGatewayFee} onChange={handleInputChange} isPercentage />
            <InputField label="Taxa Checkout" name="checkoutFee" value={inputs.checkoutFee} onChange={handleInputChange} isPercentage />
          </div>
        </div>

        <div className="mt-auto pt-3 sm:pt-4 border-t border-border flex justify-between items-center">
          <h3 className="font-semibold text-foreground text-xs sm:text-sm">Margem Contribuição Prevista</h3>
          <div className="text-right">
            <FormattedValue
              value={formatCurrency(results.contributionMargin)}
              integerClassName="text-lg sm:text-xl font-bold text-accent-green tabular-nums"
              fractionClassName="text-sm sm:text-base font-semibold text-accent-green/80 tabular-nums"
              symbolClassName="text-sm sm:text-base font-semibold text-accent-green mr-0.5"
            />
            <p className="text-[10px] sm:text-xs text-muted-foreground font-medium mt-0.5">{formatPercentage(results.profitMargin)} da receita</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InputGroup;