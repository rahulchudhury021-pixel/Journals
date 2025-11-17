
import React, { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { AIPredictionPanel } from './components/AIPredictionPanel';
import { PlusIcon } from './components/icons/PlusIcon';
import { AddTradeModal } from './components/AddTradeModal';
import { useTrades } from './hooks/useTrades';
import { Trade } from './types';

const App: React.FC = () => {
    const { trades, addTrade, updateTrade, deleteTrade } = useTrades();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTrade, setEditingTrade] = useState<Trade | null>(null);
    const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini-api-key') || '');

    const handleApiKeyChange = (key: string) => {
        setApiKey(key);
        localStorage.setItem('gemini-api-key', key);
    };

    const handleOpenAddModal = () => {
        setEditingTrade(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (trade: Trade) => {
        setEditingTrade(trade);
        setIsModalOpen(true);
    };
    
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingTrade(null);
    };

    const handleSaveTrade = (tradeData: Trade | Omit<Trade, 'id'>) => {
        if ('id' in tradeData && tradeData.id) {
            updateTrade(tradeData as Trade);
        } else {
            addTrade(tradeData as Omit<Trade, 'id'>);
        }
        handleCloseModal();
    };


    return (
        <div className="min-h-screen bg-gray-900 text-gray-200">
            <main className="flex flex-col lg:flex-row p-4 sm:p-6 lg:p-8 gap-6">
                <div className="flex-grow lg:w-3/4 animate-fade-in">
                    <header className="flex justify-between items-center mb-6">
                        <div>
                            <h1 className="text-3xl font-bold text-white">Trade Dashboard</h1>
                            <p className="text-gray-400">Welcome back, analyze your performance.</p>
                        </div>
                        <button
                            onClick={handleOpenAddModal}
                            className="flex items-center gap-2 bg-primary hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105"
                        >
                            <PlusIcon />
                            New Trade
                        </button>
                    </header>
                    <Dashboard 
                        trades={trades} 
                        updateTrade={updateTrade} 
                        deleteTrade={deleteTrade}
                        onEditTrade={handleOpenEditModal}
                        apiKey={apiKey}
                    />
                </div>
                <aside className="lg:w-1/4 lg:sticky lg:top-8 self-start animate-fade-in" style={{ animationDelay: '0.2s' }}>
                    <AIPredictionPanel apiKey={apiKey} onApiKeyChange={handleApiKeyChange} />
                </aside>
            </main>
            
            {isModalOpen && (
                <AddTradeModal 
                    onClose={handleCloseModal} 
                    onSave={handleSaveTrade}
                    trade={editingTrade}
                />
            )}
        </div>
    );
};

export default App;