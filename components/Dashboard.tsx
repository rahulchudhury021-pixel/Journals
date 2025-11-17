
import React, { useMemo, useState } from 'react';
import { Trade, TradeStatus, TradeDirection } from '../types';
import { PnLCard } from './PnLCard';
import { TradeChart } from './TradeChart';
import { TradeList } from './TradeList';

interface DashboardProps {
  trades: Trade[];
  updateTrade: (trade: Trade) => void;
  deleteTrade: (tradeId: string) => void;
  onEditTrade: (trade: Trade) => void;
  apiKey: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ trades, updateTrade, deleteTrade, onEditTrade, apiKey }) => {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<TradeStatus | null>(null);
  const [directionFilter, setDirectionFilter] = useState<TradeDirection | null>(null);
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });

  const stats = useMemo(() => {
    const closedTrades = trades.filter(t => t.status === TradeStatus.CLOSED && t.exitPrice !== undefined);
    const totalPnL = closedTrades.reduce((acc, t) => {
      const pnl = (t.exitPrice! - t.entryPrice) * t.quantity * (t.direction === TradeDirection.SHORT ? -1 : 1);
      return acc + pnl;
    }, 0);
    
    const winningTrades = closedTrades.filter(t => {
      const pnl = (t.exitPrice! - t.entryPrice) * t.quantity * (t.direction === TradeDirection.SHORT ? -1 : 1);
      return pnl > 0;
    }).length;

    const winRate = closedTrades.length > 0 ? (winningTrades / closedTrades.length) * 100 : 0;
    const openPositions = trades.filter(t => t.status === TradeStatus.OPEN).length;

    return { totalPnL, winRate, closedTradesCount: closedTrades.length, openPositions };
  }, [trades]);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    trades.forEach(trade => trade.tags.forEach(tag => tags.add(tag)));
    return Array.from(tags);
  }, [trades]);

  const filteredTrades = useMemo(() => {
    return trades.filter(trade => {
        if (activeTag && !trade.tags.includes(activeTag)) {
            return false;
        }
        if (statusFilter && trade.status !== statusFilter) {
            return false;
        }
        if (directionFilter && trade.direction !== directionFilter) {
            return false;
        }
        const tradeEntryDate = new Date(trade.entryDate);
        if (dateRange.start) {
            const startDate = new Date(dateRange.start);
            startDate.setHours(0, 0, 0, 0);
            if (tradeEntryDate < startDate) {
                return false;
            }
        }
        if (dateRange.end) {
            const endDate = new Date(dateRange.end);
            endDate.setHours(23, 59, 59, 999); // Include trades on the end date
            if (tradeEntryDate > endDate) {
                return false;
            }
        }
        return true;
    });
  }, [trades, activeTag, statusFilter, directionFilter, dateRange]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDateRange(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-slide-up">
        <PnLCard title="Total P/L" value={stats.totalPnL} isCurrency={true} />
        <PnLCard title="Win Rate" value={stats.winRate} suffix="%" />
        <PnLCard title="Closed Trades" value={stats.closedTradesCount} />
        <PnLCard title="Open Positions" value={stats.openPositions} />
      </div>

      <div className="bg-gray-800 p-4 sm:p-6 rounded-xl shadow-lg animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <h2 className="text-xl font-semibold mb-4 text-white">P/L Over Time</h2>
        <TradeChart trades={trades} />
      </div>
      
      <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="bg-gray-800 p-4 rounded-xl shadow-lg mb-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-4 items-end">
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Status</label>
                    <div className="flex flex-wrap gap-2">
                        <button onClick={() => setStatusFilter(null)} className={`filter-btn ${!statusFilter ? 'active' : ''}`}>All</button>
                        <button onClick={() => setStatusFilter(TradeStatus.OPEN)} className={`filter-btn ${statusFilter === TradeStatus.OPEN ? 'active' : ''}`}>Open</button>
                        <button onClick={() => setStatusFilter(TradeStatus.CLOSED)} className={`filter-btn ${statusFilter === TradeStatus.CLOSED ? 'active' : ''}`}>Closed</button>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Direction</label>
                    <div className="flex flex-wrap gap-2">
                        <button onClick={() => setDirectionFilter(null)} className={`filter-btn ${!directionFilter ? 'active' : ''}`}>All</button>
                        <button onClick={() => setDirectionFilter(TradeDirection.LONG)} className={`filter-btn ${directionFilter === TradeDirection.LONG ? 'active' : ''}`}>Long</button>
                        <button onClick={() => setDirectionFilter(TradeDirection.SHORT)} className={`filter-btn ${directionFilter === TradeDirection.SHORT ? 'active' : ''}`}>Short</button>
                    </div>
                </div>
                <div className="sm:col-span-2 lg:col-span-1">
                    <label className="block text-sm font-medium text-gray-400 mb-2">Entry Date Range</label>
                    <div className="flex items-center gap-2">
                         <input type="date" name="start" value={dateRange.start} onChange={handleDateChange} className="form-input max-w-[160px]" />
                         <span className="text-gray-400 text-sm">to</span>
                         <input type="date" name="end" value={dateRange.end} onChange={handleDateChange} className="form-input max-w-[160px]" />
                    </div>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Tags</label>
                <div className="flex flex-wrap items-center gap-2">
                    <button onClick={() => setActiveTag(null)} className={`filter-btn capitalize ${!activeTag ? 'active' : ''}`}>All</button>
                    {allTags.map(tag => (
                        <button key={tag} onClick={() => setActiveTag(tag)} className={`filter-btn capitalize ${activeTag === tag ? 'active' : ''}`}>{tag}</button>
                    ))}
                </div>
            </div>
        </div>
        <TradeList 
          trades={filteredTrades} 
          updateTrade={updateTrade} 
          deleteTrade={deleteTrade}
          onEditTrade={onEditTrade}
          apiKey={apiKey}
        />
      </div>
       <style>{`
        .filter-btn {
            padding: 0.25rem 0.75rem;
            font-size: 0.875rem;
            border-radius: 9999px;
            transition: all 0.2s;
            background-color: #2A2A2A;
            color: #E5E7EB;
        }
        .filter-btn:hover {
            background-color: #3A3A3A;
        }
        .filter-btn.active {
            background-color: #3B82F6;
            color: white;
            font-weight: 600;
        }
        .form-input {
          width: 100%;
          background-color: #2A2A2A;
          border: 1px solid #3A3A3A;
          border-radius: 0.5rem;
          padding: 0.5rem;
          color: #E5E7EB;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .form-input:focus {
          outline: none;
          border-color: #3B82F6;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.5);
        }
        input[type="date"] {
            color-scheme: dark;
        }
      `}</style>
    </div>
  );
};
