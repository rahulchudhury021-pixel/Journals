
import React from 'react';
import { Trade } from '../types';
import { TradeItem } from './TradeItem';

interface TradeListProps {
  trades: Trade[];
  updateTrade: (trade: Trade) => void;
  deleteTrade: (tradeId: string) => void;
  onEditTrade: (trade: Trade) => void;
  apiKey: string;
}

export const TradeList: React.FC<TradeListProps> = ({ trades, updateTrade, deleteTrade, onEditTrade, apiKey }) => {
  if (trades.length === 0) {
    return (
      <div className="bg-gray-800 p-8 rounded-xl text-center text-gray-500">
        <h3 className="text-lg font-semibold">No Trades Found</h3>
        <p>Add a new trade to get started.</p>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {trades.map((trade, index) => (
        <div key={trade.id} className="animate-slide-up" style={{ animationDelay: `${index * 0.05}s` }}>
            <TradeItem 
              trade={trade} 
              updateTrade={updateTrade} 
              deleteTrade={deleteTrade}
              onEdit={onEditTrade}
              apiKey={apiKey}
            />
        </div>
      ))}
    </div>
  );
};
