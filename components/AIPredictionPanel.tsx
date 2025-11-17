
import React, { useState } from 'react';
import { getTradeAnalysis } from '../services/geminiService';
import { SparklesIcon } from './icons/SparklesIcon';

interface AIPredictionPanelProps {
  apiKey: string;
  onApiKeyChange: (key: string) => void;
}

export const AIPredictionPanel: React.FC<AIPredictionPanelProps> = ({ apiKey, onApiKeyChange }) => {
  const [prompt, setPrompt] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!prompt.trim() || !apiKey) return;
    setIsLoading(true);
    setError('');
    setAnalysis('');
    try {
      const result = await getTradeAnalysis(apiKey, prompt);
      setAnalysis(result);
    } catch (err) {
      setError('Failed to get analysis. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const formattedAnalysis = analysis.replace(/(\*\*|### |## |# )/g, (match) => {
    switch(match) {
        case '**': return '';
        case '# ': return '<h1 class="text-2xl font-bold mt-4 mb-2">';
        case '## ': return '<h2 class="text-xl font-bold mt-4 mb-2">';
        case '### ': return '<h3 class="text-lg font-semibold mt-3 mb-1">';
        default: return '';
    }
  }).replace(/\n/g, '<br />');

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg space-y-4">
      <div className="flex items-center gap-3">
        <SparklesIcon className="text-primary" />
        <h2 className="text-xl font-bold text-white">AI Trade Analysis</h2>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-400 mb-1">Your Gemini API Key</label>
        <input 
          type="password"
          value={apiKey}
          onChange={(e) => onApiKeyChange(e.target.value)}
          placeholder="Enter your API Key"
          className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-gray-200 focus:ring-2 focus:ring-primary focus:outline-none transition"
        />
      </div>
      
      <p className="text-sm text-gray-400">Enter a ticker or trade idea (e.g., "long NVDA on AI hype") to get an AI-powered analysis.</p>
      
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="e.g., Short TSLA due to increased competition"
        className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-gray-200 focus:ring-2 focus:ring-primary focus:outline-none transition"
        rows={3}
      />
      <button
        onClick={handleAnalyze}
        disabled={isLoading || !apiKey}
        className="w-full flex justify-center items-center gap-2 bg-primary hover:bg-blue-600 text-white font-bold py-2.5 px-4 rounded-lg transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            Analyzing...
          </>
        ) : (
          <>
            <SparklesIcon />
            Analyze
          </>
        )}
      </button>

      {!apiKey && <p className="text-yellow-400 text-xs text-center">An API key is required for AI analysis.</p>}
      {error && <p className="text-danger text-sm">{error}</p>}
      
      {analysis && (
         <div className="prose prose-invert prose-sm max-w-none text-gray-300 space-y-2 mt-4 border-t border-gray-700 pt-4" dangerouslySetInnerHTML={{ __html: analysis.replace(/\n/g, '<br />') }} />
      )}
    </div>
  );
};
