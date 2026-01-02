
import React, { useState, useEffect } from 'react';

export const LotSizeCalculator: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [balance, setBalance] = useState<string>('10000');
  const [riskPercent, setRiskPercent] = useState<string>('1');
  const [stopLossPips, setStopLossPips] = useState<string>('20');
  const [pipValue, setPipValue] = useState<string>('10'); // Standard lot pip value for USD quote pairs
  const [result, setResult] = useState<{ riskAmount: number; lotSize: number } | null>(null);

  useEffect(() => {
    const b = parseFloat(balance);
    const r = parseFloat(riskPercent);
    const sl = parseFloat(stopLossPips);
    const pv = parseFloat(pipValue);

    if (b > 0 && r > 0 && sl > 0 && pv > 0) {
      const riskAmount = b * (r / 100);
      const lotSize = riskAmount / (sl * pv);
      setResult({ riskAmount, lotSize });
    } else {
      setResult(null);
    }
  }, [balance, riskPercent, stopLossPips, pipValue]);

  return (
    <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-colors">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 transition-colors">
        <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
          <h2 className="text-xl font-bold flex items-center gap-2 text-zinc-900 dark:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></svg>
            Lot Size Calculator
          </h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-tighter">Account Balance ($)</label>
            <input 
              type="number" 
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-mono"
              value={balance}
              onChange={e => setBalance(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-tighter">Risk (%)</label>
              <input 
                type="number" 
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-mono"
                value={riskPercent}
                onChange={e => setRiskPercent(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-tighter">Stop Loss (Pips)</label>
              <input 
                type="number" 
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-mono"
                value={stopLossPips}
                onChange={e => setStopLossPips(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-tighter">Pip Value per Standard Lot ($)</label>
            <select 
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-mono"
              value={pipValue}
              onChange={e => setPipValue(e.target.value)}
            >
              <option value="10">Forex Major ($10)</option>
              <option value="1">Forex Mini ($1)</option>
              <option value="0.1">Forex Micro ($0.1)</option>
              <option value="100">Gold ($100)</option>
            </select>
          </div>

          {result && (
            <div className="mt-6 p-4 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/10 dark:border-emerald-500/20 rounded-xl space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-zinc-500 dark:text-zinc-400 text-sm">Amount at Risk:</span>
                <span className="text-rose-600 dark:text-rose-400 font-bold font-mono">${result.riskAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center border-t border-emerald-500/5 dark:border-emerald-500/10 pt-2">
                <span className="text-zinc-600 dark:text-zinc-400 text-sm font-semibold">Recommended Lots:</span>
                <span className="text-emerald-600 dark:text-emerald-400 text-2xl font-black font-mono">{result.lotSize.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
