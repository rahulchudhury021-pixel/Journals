
import React from 'react';

interface PnLCardProps {
  title: string;
  value: number;
  isCurrency?: boolean;
  suffix?: string;
}

export const PnLCard: React.FC<PnLCardProps> = ({ title, value, isCurrency = false, suffix = '' }) => {
  const isPositive = value >= 0;

  const getGradientClass = () => {
    if (isCurrency) {
      return isPositive 
        ? 'from-green-400 to-green-500' 
        : 'from-red-500 to-red-600';
    }
    return 'from-gray-200 to-gray-400';
  };
  
  const formattedValue = isCurrency 
    ? `${isPositive ? '+' : ''}${value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}`
    : `${value.toFixed(2)}${suffix}`;
    
  const valueClasses = `bg-gradient-to-r ${getGradientClass()} bg-clip-text text-transparent`;

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg transition-transform transform hover:-translate-y-1">
      <h3 className="text-gray-400 text-sm font-medium mb-2">{title}</h3>
      <p className="text-3xl font-bold">
        <span className={valueClasses}>
            {formattedValue}
        </span>
      </p>
    </div>
  );
};