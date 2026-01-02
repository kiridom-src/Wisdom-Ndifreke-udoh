
import React, { useState, useMemo, useEffect } from 'react';
import { Trade, TradeStats } from '../types';
import { StatCard } from './StatCard';
import { TradeForm } from './TradeForm';
import { LotSizeCalculator } from './LotSizeCalculator';
import { analyzeTrades } from '../services/geminiService';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area 
} from 'recharts';

export const Dashboard: React.FC = () => {
  const [trades, setTrades] = useState<Trade[]>(() => {
    const saved = localStorage.getItem('trades');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    localStorage.setItem('trades', JSON.stringify(trades));
  }, [trades]);

  const stats = useMemo((): TradeStats => {
    if (trades.length === 0) return { totalTrades: 0, winRate: 0, totalProfit: 0, averageProfit: 0, largestWin: 0, largestLoss: 0 };
    
    const wins = trades.filter(t => t.status === 'WIN').length;
    const totalProfit = trades.reduce((acc, t) => acc + t.profit, 0);
    const profits = trades.map(t => t.profit);
    
    return {
      totalTrades: trades.length,
      winRate: (wins / trades.length) * 100,
      totalProfit,
      averageProfit: totalProfit / trades.length,
      largestWin: Math.max(...profits, 0),
      largestLoss: Math.min(...profits, 0),
    };
  }, [trades]);

  const chartData = useMemo(() => {
    let cumulative = 0;
    // We sort by exitDate as that's when PnL is realized
    return [...trades].sort((a, b) => new Date(a.exitDate).getTime() - new Date(b.exitDate).getTime()).map(t => {
      cumulative += t.profit;
      return {
        date: t.exitDate,
        pnl: cumulative,
        tradePnl: t.profit
      };
    });
  }, [trades]);

  const handleAddTrade = (trade: Trade) => {
    setTrades([trade, ...trades]);
  };

  const handleGetAiAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const result = await analyzeTrades(trades);
      setAiAnalysis(result);
    } catch (e) {
      setAiAnalysis("Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const deleteTrade = (id: string) => {
    if (confirm('Delete this trade record?')) {
      setTrades(trades.filter(t => t.id !== id));
    }
  };

  const handleExportData = () => {
    if (trades.length === 0) {
      alert("No trades to export.");
      return;
    }

    const headers = ["Symbol", "Side", "Entry Price", "Exit Price", "Quantity", "Entry Date", "Exit Date", "Profit", "Status", "Rationale"];
    const csvContent = [
      headers.join(","),
      ...trades.map(t => [
        t.symbol,
        t.type,
        t.entryPrice,
        t.exitPrice,
        t.quantity,
        t.entryDate,
        t.exitDate,
        t.profit.toFixed(2),
        t.status,
        `"${t.rationale.replace(/"/g, '""')}"`
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `TradeTrack_Export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
            <span className="bg-emerald-500 w-2 h-8 rounded-full"></span>
            TradeTrack Pro
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400">Mastering the markets through discipline and data.</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <button 
            onClick={handleExportData}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-semibold py-2 px-6 rounded-lg transition-all border border-zinc-200 dark:border-zinc-700 shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
            Export CSV
          </button>
          <button 
            onClick={() => setIsCalcOpen(true)}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-semibold py-2 px-6 rounded-lg transition-all border border-zinc-200 dark:border-zinc-700 shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></svg>
            Calculator
          </button>
          <button 
            onClick={handleGetAiAnalysis}
            disabled={isAnalyzing || trades.length < 3}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 font-semibold py-2 px-6 rounded-lg transition-all border shadow-sm ${isAnalyzing ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500 cursor-wait' : 'bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white'}`}
          >
            {isAnalyzing ? (
              <>
                <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Coach...
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                AI Coach
              </>
            )}
          </button>
          <button 
            onClick={() => setIsFormOpen(true)}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white dark:text-zinc-950 font-bold py-2 px-6 rounded-lg transition-all shadow-lg shadow-emerald-500/20"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
            New Trade
          </button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <StatCard label="Total P/L" value={stats.totalProfit.toFixed(2)} prefix="$" trend={stats.totalProfit >= 0 ? 'up' : 'down'} />
        <StatCard label="Win Rate" value={stats.winRate.toFixed(1)} suffix="%" trend={stats.winRate >= 50 ? 'up' : 'down'} />
        <StatCard label="Total Trades" value={stats.totalTrades} />
        <StatCard label="Avg Profit" value={stats.averageProfit.toFixed(2)} prefix="$" trend={stats.averageProfit >= 0 ? 'up' : 'down'} />
        <StatCard label="Best Trade" value={stats.largestWin.toFixed(2)} prefix="$" trend="up" />
        <StatCard label="Worst Trade" value={stats.largestLoss.toFixed(2)} prefix="$" trend="down" />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Equity Curve Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm transition-colors duration-300">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-zinc-900 dark:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
            Equity Growth Curve
          </h3>
          <div className="h-[300px] w-full">
            {trades.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorPnl" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" dark:stroke="#27272a" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#71717a" 
                    fontSize={12} 
                    tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  />
                  <YAxis stroke="#71717a" fontSize={12} tickFormatter={(val) => `$${val}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--tw-colors-zinc-900)', border: '1px solid var(--tw-colors-zinc-800)', borderRadius: '8px', color: 'white' }}
                    itemStyle={{ color: '#10b981' }}
                    formatter={(value: any) => [`$${value.toFixed(2)}`, 'Cumulative P/L']}
                  />
                  <Area type="monotone" dataKey="pnl" stroke="#10b981" fillOpacity={1} fill="url(#colorPnl)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-500 bg-zinc-50 dark:bg-zinc-950/50 rounded-lg border border-zinc-200 dark:border-zinc-800 border-dashed">
                No data available. Add trades to see your performance.
              </div>
            )}
          </div>
        </div>

        {/* AI Insights Panel */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm transition-colors duration-300 flex flex-col">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-zinc-900 dark:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5Z"/><path d="M11 12h1v4h1"/><path d="M12 8h.01"/></svg>
            Coach Insights
          </h3>
          <div className="flex-1 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
            {aiAnalysis ? (
              <div className="text-zinc-700 dark:text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap bg-zinc-50 dark:bg-zinc-950 p-5 rounded-xl border border-emerald-500/20 shadow-inner transition-all animate-in fade-in slide-in-from-bottom-2">
                {aiAnalysis}
              </div>
            ) : (
              <div className="text-center py-12 px-6 h-full flex flex-col items-center justify-center">
                {isAnalyzing ? (
                  <div className="space-y-4">
                    <div className="flex justify-center space-x-1">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"></div>
                    </div>
                    <p className="text-emerald-500 font-medium text-sm animate-pulse">Running Deep Analysis...</p>
                  </div>
                ) : (
                  <>
                    <div className="bg-zinc-100 dark:bg-zinc-800/50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-zinc-400 dark:text-zinc-500 transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                    </div>
                    <h4 className="text-zinc-700 dark:text-zinc-300 font-semibold mb-1">Unlock AI Edge</h4>
                    <p className="text-zinc-500 text-xs text-balance">
                      {trades.length < 3 
                        ? "Log 3+ trades for advanced AI coaching." 
                        : "Click 'AI Coach' for a deep performance breakdown."}
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Trade History Table */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm transition-colors duration-300">
        <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Trade Log</h3>
          <span className="text-xs text-zinc-400 font-medium">Showing {trades.length} Records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-zinc-500 dark:text-zinc-500 text-xs font-semibold uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                <th className="px-6 py-4">Symbol</th>
                <th className="px-6 py-4">Open/Close</th>
                <th className="px-6 py-4">Prices</th>
                <th className="px-6 py-4">P/L</th>
                <th className="px-6 py-4">Rationale</th>
                <th className="px-6 py-4">Media</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {trades.length > 0 ? trades.map(trade => (
                <tr key={trade.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-zinc-900 dark:text-white">{trade.symbol}</div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-widest ${trade.type === 'LONG' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20'}`}>
                      {trade.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">In: {new Date(trade.entryDate).toLocaleDateString()}</div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">Out: {new Date(trade.exitDate).toLocaleDateString()}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">E: <span className="font-mono">${trade.entryPrice.toLocaleString()}</span></div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">X: <span className="font-mono">${trade.exitPrice.toLocaleString()}</span></div>
                  </td>
                  <td className={`px-6 py-4 font-mono font-bold ${trade.profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {trade.profit >= 0 ? '+' : ''}${Math.abs(trade.profit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-4 max-w-xs">
                    <p className="text-zinc-500 dark:text-zinc-400 text-xs line-clamp-2 leading-relaxed" title={trade.rationale}>
                      {trade.rationale}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {trade.screenshot ? (
                      <button 
                        onClick={() => setSelectedImage(trade.screenshot!)}
                        className="w-10 h-10 rounded border border-zinc-200 dark:border-zinc-700 overflow-hidden hover:border-emerald-500 transition-all group/img shadow-sm"
                      >
                        <img src={trade.screenshot} alt="Trade" className="w-full h-full object-cover group-hover/img:scale-110 transition-transform" />
                      </button>
                    ) : (
                      <span className="text-zinc-300 dark:text-zinc-700">None</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => deleteTrade(trade.id)}
                      className="text-zinc-400 hover:text-rose-500 transition-colors p-1"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-zinc-500">
                    Your trade log is empty. Click "New Trade" to start journaling.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {isFormOpen && (
        <TradeForm 
          onAddTrade={handleAddTrade} 
          onClose={() => setIsFormOpen(false)} 
        />
      )}

      {isCalcOpen && (
        <LotSizeCalculator 
          onClose={() => setIsCalcOpen(false)} 
        />
      )}

      {selectedImage && (
        <div 
          className="fixed inset-0 bg-black/95 z-[60] flex items-center justify-center p-4 md:p-12 cursor-zoom-out"
          onClick={() => setSelectedImage(null)}
        >
          <button className="absolute top-6 right-6 text-white bg-zinc-800 p-2 rounded-full hover:bg-zinc-700 transition-colors">
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
          <img 
            src={selectedImage} 
            alt="Trade Setup" 
            className="max-w-full max-h-full rounded-lg shadow-2xl animate-in zoom-in-95 duration-200"
          />
        </div>
      )}
    </div>
  );
};
