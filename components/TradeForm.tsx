
import React, { useState, useEffect, useRef } from 'react';
import { Trade, TradeType, TradeStatus } from '../types';

interface TradeFormProps {
  onAddTrade: (trade: Trade) => void;
  onClose: () => void;
}

export const TradeForm: React.FC<TradeFormProps> = ({ onAddTrade, onClose }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [screenshot, setScreenshot] = useState<string | undefined>(undefined);
  const [formData, setFormData] = useState({
    symbol: '',
    type: 'LONG' as TradeType,
    entryPrice: '',
    exitPrice: '',
    quantity: '',
    entryDate: new Date().toISOString().split('T')[0],
    exitDate: new Date().toISOString().split('T')[0],
    rationale: '',
    tags: '',
  });

  const [pnl, setPnl] = useState(0);

  useEffect(() => {
    const entry = parseFloat(formData.entryPrice);
    const exit = parseFloat(formData.exitPrice);
    const qty = parseFloat(formData.quantity);

    if (entry && exit && qty) {
      const diff = formData.type === 'LONG' ? exit - entry : entry - exit;
      setPnl(diff * qty);
    } else {
      setPnl(0);
    }
  }, [formData.entryPrice, formData.exitPrice, formData.quantity, formData.type]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const entry = parseFloat(formData.entryPrice);
    const exit = parseFloat(formData.exitPrice);
    const qty = parseFloat(formData.quantity);
    
    let status: TradeStatus = 'BREAKEVEN';
    if (pnl > 0) status = 'WIN';
    if (pnl < 0) status = 'LOSS';

    const newTrade: Trade = {
      id: crypto.randomUUID(),
      symbol: formData.symbol.toUpperCase(),
      type: formData.type,
      entryPrice: entry,
      exitPrice: exit,
      quantity: qty,
      entryDate: formData.entryDate,
      exitDate: formData.exitDate,
      rationale: formData.rationale,
      profit: pnl,
      status: status,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
      screenshot: screenshot,
    };

    onAddTrade(newTrade);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-xl shadow-2xl my-8 overflow-hidden animate-in fade-in zoom-in duration-200 transition-colors">
        <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Log New Trade</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase">Symbol</label>
              <input 
                required
                type="text" 
                placeholder="BTC/USD"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-mono"
                value={formData.symbol}
                onChange={e => setFormData({...formData, symbol: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase">Side</label>
              <div className="flex bg-zinc-50 dark:bg-zinc-950 p-1 border border-zinc-200 dark:border-zinc-800 rounded-lg">
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, type: 'LONG'})}
                  className={`flex-1 py-1 px-3 rounded-md text-sm font-medium transition-all ${formData.type === 'LONG' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : 'text-zinc-400 hover:text-zinc-900 dark:hover:text-white'}`}
                >
                  Long
                </button>
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, type: 'SHORT'})}
                  className={`flex-1 py-1 px-3 rounded-md text-sm font-medium transition-all ${formData.type === 'SHORT' ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20' : 'text-zinc-400 hover:text-zinc-900 dark:hover:text-white'}`}
                >
                  Short
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase">Entry Price</label>
              <input 
                required
                type="number" step="any"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-mono"
                value={formData.entryPrice}
                onChange={e => setFormData({...formData, entryPrice: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase">Exit Price</label>
              <input 
                required
                type="number" step="any"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-mono"
                value={formData.exitPrice}
                onChange={e => setFormData({...formData, exitPrice: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase">Quantity</label>
              <input 
                required
                type="number" step="any"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-mono"
                value={formData.quantity}
                onChange={e => setFormData({...formData, quantity: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase">Entry Date</label>
              <input 
                required
                type="date"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                value={formData.entryDate}
                onChange={e => setFormData({...formData, entryDate: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase">Exit Date</label>
              <input 
                required
                type="date"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                value={formData.exitDate}
                onChange={e => setFormData({...formData, exitDate: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-500 uppercase">Screenshot (Optional)</label>
            <div className="flex flex-col gap-2">
              <input 
                type="file" 
                ref={fileInputRef}
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 w-full bg-zinc-50 dark:bg-zinc-950 border border-dashed border-zinc-300 dark:border-zinc-700 hover:border-emerald-500/50 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-lg py-3 text-zinc-400 hover:text-emerald-500 transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                {screenshot ? 'Change Screenshot' : 'Upload Setup Screenshot'}
              </button>
              {screenshot && (
                <div className="relative w-full aspect-video bg-zinc-50 dark:bg-zinc-950 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800">
                  <img src={screenshot} alt="Preview" className="w-full h-full object-contain" />
                  <button 
                    type="button"
                    onClick={() => setScreenshot(undefined)}
                    className="absolute top-2 right-2 bg-black/60 p-1.5 rounded-full text-white hover:bg-rose-500 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-500 uppercase">Trade Rationale</label>
            <textarea 
              required
              rows={2}
              placeholder="e.g., Bullish divergence on 4H..."
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all resize-none"
              value={formData.rationale}
              onChange={e => setFormData({...formData, rationale: e.target.value})}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-500 uppercase">Estimated P/L</label>
            <div className={`w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-4 py-2 font-mono font-bold transition-colors ${pnl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              ${pnl.toFixed(2)}
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white dark:text-zinc-950 font-bold py-3 rounded-lg transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
          >
            Save Trade Record
          </button>
        </form>
      </div>
    </div>
  );
};
