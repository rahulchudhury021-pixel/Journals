
import { useState, useEffect, useCallback } from 'react';
import { Trade, TradeStatus, TradeDirection } from '../types';

const initialTrades: Trade[] = [
    {
        id: '1',
        ticker: 'AAPL',
        entryPrice: 150.00,
        exitPrice: 155.00,
        quantity: 10,
        status: TradeStatus.CLOSED,
        direction: TradeDirection.LONG,
        entryDate: new Date(Date.now() - 86400000 * 5).toISOString(),
        exitDate: new Date(Date.now() - 86400000 * 3).toISOString(),
        tags: ['earnings', 'tech'],
        journal: 'Bought on positive earnings report. Strong volume confirmation.',
        aiReflection: 'This trade demonstrates a clear strategy based on fundamental analysis. The use of volume as a confirmation indicator is a positive sign of a disciplined approach.'
    },
    {
        id: '2',
        ticker: 'TSLA',
        entryPrice: 900.00,
        exitPrice: 850.00,
        quantity: 5,
        status: TradeStatus.CLOSED,
        direction: TradeDirection.SHORT,
        entryDate: new Date(Date.now() - 86400000 * 10).toISOString(),
        exitDate: new Date(Date.now() - 86400000 * 8).toISOString(),
        tags: ['volatility', 'short'],
        journal: 'Shorted on technical breakdown below 200 DMA. Market sentiment was bearish.'
    },
    {
        id: '3',
        ticker: 'NVDA',
        entryPrice: 280.00,
        quantity: 15,
        status: TradeStatus.OPEN,
        direction: TradeDirection.LONG,
        entryDate: new Date(Date.now() - 86400000).toISOString(),
        tags: ['ai-chip', 'growth'],
        journal: 'Entering a position based on the AI sector hype. Setting a stop loss at 260.'
    },
];

export const useTrades = () => {
    const [trades, setTrades] = useState<Trade[]>([]);

    useEffect(() => {
        try {
            const storedTrades = localStorage.getItem('trades');
            if (storedTrades) {
                setTrades(JSON.parse(storedTrades));
            } else {
                setTrades(initialTrades);
            }
        } catch (error) {
            console.error("Failed to parse trades from localStorage", error);
            setTrades(initialTrades);
        }
    }, []);

    useEffect(() => {
        if (trades.length > 0) {
            localStorage.setItem('trades', JSON.stringify(trades));
        }
    }, [trades]);

    const addTrade = useCallback((newTrade: Omit<Trade, 'id'>) => {
        const trade: Trade = {
            ...newTrade,
            id: new Date().toISOString() + Math.random(),
        };
        setTrades(prev => [trade, ...prev]);
    }, []);
    
    const updateTrade = useCallback((updatedTrade: Trade) => {
        setTrades(prev => prev.map(t => t.id === updatedTrade.id ? updatedTrade : t));
    }, []);

    const deleteTrade = useCallback((tradeId: string) => {
        setTrades(prev => prev.filter(t => t.id !== tradeId));
    }, []);

    return { trades, addTrade, updateTrade, deleteTrade };
};
