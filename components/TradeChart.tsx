import React, { useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Bar, Cell } from 'recharts';
import { Trade, TradeStatus, TradeDirection } from '../types';

interface TradeChartProps {
  trades: Trade[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const cumulativeData = payload.find(p => p.dataKey === 'pnl');
    const perTradeData = payload.find(p => p.dataKey === 'tradePnl');

    return (
      <div className="bg-gray-700 p-3 border border-gray-600 rounded-md shadow-lg text-sm">
        <p className="label text-gray-300 mb-2">{`Date: ${label}`}</p>
        {cumulativeData && (
            <p className="intro" style={{ color: cumulativeData.color }}>
                {`Cumulative P/L : ${cumulativeData.value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}`}
            </p>
        )}
        {perTradeData && (
             <p className="intro" style={{ color: perTradeData.payload.tradePnl >= 0 ? '#10B981' : '#EF4444' }}>
                {`Trade P/L : ${perTradeData.value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}`}
            </p>
        )}
      </div>
    );
  }

  return null;
};

export const TradeChart: React.FC<TradeChartProps> = ({ trades }) => {
  const [isPremiumView, setIsPremiumView] = useState(false);
  
  const chartData = useMemo(() => {
    const closedTrades = trades
      .filter(t => t.status === TradeStatus.CLOSED && t.exitDate)
      .sort((a, b) => new Date(a.exitDate!).getTime() - new Date(b.exitDate!).getTime());

    let cumulativePnL = 0;
    return closedTrades.map(trade => {
      const tradePnl = (trade.exitPrice! - trade.entryPrice) * trade.quantity * (trade.direction === TradeDirection.SHORT ? -1 : 1);
      cumulativePnL += tradePnl;
      return {
        date: new Date(trade.exitDate!).toLocaleDateString('en-CA'),
        pnl: cumulativePnL,
        tradePnl: tradePnl,
      };
    });
  }, [trades]);
  
  if (chartData.length < 2) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500">
        Not enough closed trades to display a chart.
      </div>
    );
  }

  const renderStandardChart = () => (
     <LineChart
        data={chartData}
        margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#3A3A3A" />
        <XAxis dataKey="date" stroke="#9CA3AF" tick={{ fontSize: 12 }} />
        <YAxis stroke="#9CA3AF" tick={{ fontSize: 12 }} tickFormatter={(value) => `₹${value.toLocaleString()}`} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: '14px' }}/>
        <Line type="monotone" dataKey="pnl" name="Cumulative P/L" stroke="#3B82F6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} />
      </LineChart>
  );

  const renderPremiumChart = () => (
      <LineChart
        data={chartData}
        margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#3A3A3A" />
        <XAxis dataKey="date" stroke="#9CA3AF" tick={{ fontSize: 12 }} />
        <YAxis stroke="#9CA3AF" tick={{ fontSize: 12 }} tickFormatter={(value) => `₹${value.toLocaleString()}`} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: '14px' }}/>
        <Line type="monotone" dataKey="pnl" name="Cumulative P/L" stroke="#3B82F6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} />
        <Bar dataKey="tradePnl" name="Per-Trade P/L">
            {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.tradePnl >= 0 ? '#10B981' : '#EF4444'} />
            ))}
        </Bar>
      </LineChart>
  );

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-white">P/L Over Time</h2>
        <div className="flex items-center gap-2">
            <span className={`text-sm font-medium ${!isPremiumView ? 'text-white' : 'text-gray-400'}`}>Standard</span>
            <button onClick={() => setIsPremiumView(!isPremiumView)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isPremiumView ? 'bg-primary' : 'bg-gray-600'}`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isPremiumView ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
            <span className={`text-sm font-medium ${isPremiumView ? 'text-white' : 'text-gray-400'}`}>Premium</span>
        </div>
      </div>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          {isPremiumView ? renderPremiumChart() : renderStandardChart()}
        </ResponsiveContainer>
      </div>
    </>
  );
};