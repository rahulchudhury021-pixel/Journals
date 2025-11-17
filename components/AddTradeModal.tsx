
import React, { useState, FormEvent, useEffect } from 'react';
import { Trade, TradeDirection, TradeStatus } from '../types';
import { XIcon } from './icons/XIcon';
import { TagInput } from './TagInput';

interface AddTradeModalProps {
  onClose: () => void;
  onSave: (trade: Trade | Omit<Trade, 'id'>) => void;
  trade?: Trade | null;
}

const toInputDate = (isoDate?: string) => isoDate ? new Date(isoDate).toISOString().split('T')[0] : '';

export const AddTradeModal: React.FC<AddTradeModalProps> = ({ onClose, onSave, trade }) => {
  const [ticker, setTicker] = useState('');
  const [entryPrice, setEntryPrice] = useState('');
  const [exitPrice, setExitPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [direction, setDirection] = useState<TradeDirection>(TradeDirection.LONG);
  const [status, setStatus] = useState<TradeStatus>(TradeStatus.OPEN);
  const [entryDate, setEntryDate] = useState(toInputDate(new Date().toISOString()));
  const [exitDate, setExitDate] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [journal, setJournal] = useState('');

  const isEditMode = !!trade;

  useEffect(() => {
    if (trade) {
        setTicker(trade.ticker);
        setEntryPrice(String(trade.entryPrice));
        setExitPrice(trade.exitPrice ? String(trade.exitPrice) : '');
        setQuantity(String(trade.quantity));
        setDirection(trade.direction);
        setStatus(trade.status);
        setEntryDate(toInputDate(trade.entryDate));
        setExitDate(toInputDate(trade.exitDate));
        setTags(trade.tags);
        setJournal(trade.journal);
    }
  }, [trade]);

  useEffect(() => {
    if (status === TradeStatus.OPEN) {
        setExitPrice('');
        setExitDate('');
    }
  }, [status]);


  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!ticker || !entryPrice || !quantity || !entryDate) return;

    const tradeData = {
      ticker: ticker.toUpperCase(),
      entryPrice: parseFloat(entryPrice),
      exitPrice: exitPrice ? parseFloat(exitPrice) : undefined,
      quantity: parseFloat(quantity),
      direction,
      status,
      entryDate: new Date(entryDate).toISOString(),
      exitDate: exitDate ? new Date(exitDate).toISOString() : undefined,
      tags,
      journal,
    };

    if (isEditMode) {
        onSave({ ...trade, ...tradeData });
    } else {
        onSave(tradeData);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 animate-fade-in" onClick={onClose}>
      <div className="bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-2xl m-4 animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">{isEditMode ? 'Edit Trade' : 'Log New Trade'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <XIcon />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Ticker</label>
              <input type="text" value={ticker} onChange={e => setTicker(e.target.value)} required className="form-input" placeholder="e.g., AAPL" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Direction</label>
              <select value={direction} onChange={e => setDirection(e.target.value as TradeDirection)} className="form-input">
                <option value={TradeDirection.LONG}>Long</option>
                <option value={TradeDirection.SHORT}>Short</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Status</label>
              <select value={status} onChange={e => setStatus(e.target.value as TradeStatus)} className="form-input">
                <option value={TradeStatus.OPEN}>Open</option>
                <option value={TradeStatus.CLOSED}>Closed</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Entry Price</label>
              <input type="number" step="0.01" value={entryPrice} onChange={e => setEntryPrice(e.target.value)} required className="form-input" placeholder="150.25" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Quantity</label>
              <input type="number" step="any" value={quantity} onChange={e => setQuantity(e.target.value)} required className="form-input" placeholder="100" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Exit Price</label>
              <input type="number" step="0.01" value={exitPrice} onChange={e => setExitPrice(e.target.value)} className="form-input" placeholder="155.00" disabled={status === TradeStatus.OPEN} />
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Entry Date</label>
              <input type="date" value={entryDate} onChange={e => setEntryDate(e.target.value)} required className="form-input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Exit Date</label>
              <input type="date" value={exitDate} onChange={e => setExitDate(e.target.value)} className="form-input" disabled={status === TradeStatus.OPEN} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Tags</label>
            <TagInput tags={tags} setTags={setTags} />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Journal Entry</label>
            <textarea value={journal} onChange={e => setJournal(e.target.value)} className="form-input" rows={4} placeholder="Why did you take this trade? What's your plan?"></textarea>
          </div>

          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg bg-gray-600 hover:bg-gray-700 text-white font-semibold transition">Cancel</button>
            <button type="submit" className="px-6 py-2 rounded-lg bg-primary hover:bg-blue-600 text-white font-bold transition">Save Trade</button>
          </div>
        </form>
      </div>
      <style>{`
        .form-input {
          width: 100%;
          background-color: #2A2A2A;
          border: 1px solid #3A3A3A;
          border-radius: 0.5rem;
          padding: 0.75rem;
          color: #E5E7EB;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .form-input:disabled {
            background-color: #3A3A3A;
            cursor: not-allowed;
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
