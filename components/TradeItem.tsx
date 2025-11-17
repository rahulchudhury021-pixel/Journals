
import React, { useState } from 'react';
import { Trade, TradeStatus, TradeDirection } from '../types';
import { ArrowUpIcon } from './icons/ArrowUpIcon';
import { ArrowDownIcon } from './icons/ArrowDownIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { getJournalReflection } from '../services/geminiService';

interface TradeItemProps {
  trade: Trade;
  updateTrade: (trade: Trade) => void;
  deleteTrade: (tradeId: string) => void;
  onEdit: (trade: Trade) => void;
  apiKey: string;
}

const TradeDetail: React.FC<{ label: string; value: string | number; className?: string }> = ({ label, value, className }) => (
    <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className={`text-sm font-medium ${className}`}>{value}</p>
    </div>
);

export const TradeItem: React.FC<TradeItemProps> = ({ trade, updateTrade, deleteTrade, onEdit, apiKey }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [exitPrice, setExitPrice] = useState('');
  const [isReflecting, setIsReflecting] = useState(false);

  const pnl = trade.status === TradeStatus.CLOSED && trade.exitPrice
    ? (trade.exitPrice - trade.entryPrice) * trade.quantity * (trade.direction === TradeDirection.SHORT ? -1 : 1)
    : null;

  const isProfit = pnl !== null && pnl >= 0;
  const pnlColor = pnl === null ? 'text-gray-400' : isProfit ? 'text-success' : 'text-danger';

  const handleCloseTrade = () => {
    if (!exitPrice) return;
    const closedTrade: Trade = {
      ...trade,
      status: TradeStatus.CLOSED,
      exitPrice: parseFloat(exitPrice),
      exitDate: new Date().toISOString(),
    };
    updateTrade(closedTrade);
    setIsClosing(false);
  };

  const handleGetReflection = async () => {
    if (!apiKey) {
      alert("Please set your API key in the AI Analysis panel first.");
      return;
    }
    setIsReflecting(true);
    const reflection = await getJournalReflection(apiKey, { ticker: trade.ticker, journal: trade.journal });
    updateTrade({ ...trade, aiReflection: reflection });
    setIsReflecting(false);
  };
  
  const formattedReflection = trade.aiReflection?.replace(/\n/g, '<br />');


  return (
    <div className="bg-gray-800 rounded-xl shadow-md transition-all duration-300">
      <div className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex items-center gap-4 flex-1">
          <div className={`p-2 rounded-full ${trade.direction === 'Long' ? 'bg-success/20' : 'bg-danger/20'}`}>
            {trade.direction === 'Long' ? <ArrowUpIcon className="text-success" /> : <ArrowDownIcon className="text-danger" />}
          </div>
          <div>
            <h4 className="font-bold text-lg text-white">{trade.ticker} <span className="text-sm font-normal text-gray-400">{trade.direction}</span></h4>
            <div className="flex flex-wrap gap-2 mt-1">
              {trade.tags.map(tag => <span key={tag} className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full capitalize">{tag}</span>)}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4 text-right w-full sm:w-auto items-center">
            <TradeDetail label="Entry Date" value={new Date(trade.entryDate).toLocaleDateString()} />
            <TradeDetail label="Entry Price" value={trade.entryPrice.toFixed(2)} />
            
            {trade.status === TradeStatus.CLOSED ? (
              <>
                <TradeDetail label="Exit Date" value={trade.exitDate ? new Date(trade.exitDate).toLocaleDateString() : 'N/A'} />
                <TradeDetail label="Exit Price" value={trade.exitPrice ? trade.exitPrice.toFixed(2) : 'N/A'} />
              </>
            ) : (
              <>
                <div className="hidden lg:block"></div>
                <div className="hidden lg:block"></div>
              </>
            )}
            
            <TradeDetail label="Quantity" value={trade.quantity} />
            <TradeDetail label="Status" value={trade.status} className={trade.status === 'Open' ? 'text-primary' : 'text-gray-400'}/>
            <TradeDetail label="P/L" value={pnl !== null ? pnl.toLocaleString('en-IN', {style:'currency', currency:'INR'}) : 'N/A'} className={pnlColor} />
        </div>
      </div>
      {isExpanded && (
        <div className="border-t border-gray-700 p-4 space-y-4">
          <div>
            <h5 className="text-sm font-semibold text-gray-300 mb-1">Journal Entry</h5>
            <p className="text-sm text-gray-400 bg-gray-700/50 p-3 rounded-md">{trade.journal || 'No journal entry.'}</p>
          </div>
          
          {trade.aiReflection && (
            <div>
              <h5 className="text-sm font-semibold text-gray-300 mb-1 flex items-center gap-2"><SparklesIcon className="text-primary"/> AI Reflection</h5>
              <div className="text-sm text-gray-400 bg-primary/10 p-3 rounded-md prose prose-invert prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: formattedReflection || '' }}/>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            {trade.status === 'Open' && !isClosing && (
              <button onClick={() => setIsClosing(true)} className="text-sm bg-yellow-500/80 hover:bg-yellow-500 text-white font-semibold py-1 px-3 rounded-md transition">Close Trade</button>
            )}
            <button onClick={() => onEdit(trade)} className="text-sm bg-blue-500/80 hover:bg-blue-500 text-white font-semibold py-1 px-3 rounded-md transition">Edit</button>
            {!trade.aiReflection && (
                <button onClick={handleGetReflection} disabled={isReflecting} className="text-sm bg-primary/80 hover:bg-primary text-white font-semibold py-1 px-3 rounded-md transition flex items-center gap-1 disabled:bg-gray-600">
                    {isReflecting ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <SparklesIcon />}
                    Get AI Reflection
                </button>
            )}
             <button onClick={() => deleteTrade(trade.id)} className="text-sm bg-danger/80 hover:bg-danger text-white font-semibold py-1 px-3 rounded-md transition">Delete</button>
          </div>
          
          {isClosing && (
            <div className="flex items-center gap-2 bg-gray-700 p-2 rounded-md">
              <input type="number" value={exitPrice} onChange={(e) => setExitPrice(e.target.value)} placeholder="Exit Price" className="bg-gray-600 text-white p-2 rounded-md w-32 focus:ring-primary focus:outline-none"/>
              <button onClick={handleCloseTrade} className="bg-success text-white px-3 py-2 rounded-md font-semibold text-sm">Confirm</button>
              <button onClick={() => setIsClosing(false)} className="bg-gray-500 text-white px-3 py-2 rounded-md font-semibold text-sm">Cancel</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
