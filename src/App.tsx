import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft, 
  PieChart as PieIcon, 
  LayoutDashboard, 
  History,
  Sparkles,
  ChevronRight,
  TrendingUp,
  X
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip 
} from 'recharts';
import { useTransactions } from './hooks/useTransactions';
import { getAutoCategory, getFinancialInsights } from './services/geminiService';
import { Transaction, CATEGORIES } from './types';

const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#64748b'];

export default function App() {
  const { transactions, addTransaction, getBalance, getExpensesByCategory } = useTransactions();
  const [isAdding, setIsAdding] = useState(false);
  const [insight, setInsight] = useState<string>("Analisando seus dados...");
  const [activeTab, setActiveTab] = useState<'dash' | 'history'>('dash');
  
  const [newDesc, setNewDesc] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchInsight = async () => {
      const res = await getFinancialInsights(transactions);
      setInsight(res);
    };
    fetchInsight();
  }, [transactions]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc || !newAmount || isSubmitting) return;

    setIsSubmitting(true);
    const category = await getAutoCategory(newDesc);
    
    addTransaction({
      id: Date.now().toString(),
      description: newDesc,
      amount: parseFloat(newAmount.replace(',', '.')),
      date: new Date().toISOString(),
      category: category,
      type: 'expense'
    });

    setNewDesc('');
    setNewAmount('');
    setIsAdding(false);
    setIsSubmitting(false);
  };

  const balance = getBalance();
  const categoryData = getExpensesByCategory();
  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans pb-24 flex items-center justify-center p-0 sm:p-4">
      {/* Mobile Wrapper like the design mockup */}
      <div className="w-full max-w-md bg-white min-h-screen sm:min-h-[812px] sm:max-h-[812px] sm:rounded-[48px] shadow-2xl border-0 sm:border-[12px] border-slate-900 overflow-hidden flex flex-col relative">
        
        {/* Header */}
        <header className="px-6 pt-8 pb-4 flex justify-between items-center bg-white sticky top-0 z-10">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Bom dia, cristina</p>
            <h1 className="text-xl font-bold">Resumo de Hoje</h1>
          </div>
          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
            <span className="text-indigo-600 font-bold">C</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-6 space-y-6 pb-32 pt-2 custom-scrollbar">
          {activeTab === 'dash' ? (
            <>
              {/* Main Balance Card */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-indigo-600 rounded-3xl p-6 text-white shadow-lg shadow-indigo-200"
              >
                <p className="text-sm opacity-80 mb-1 font-medium">Saldo disponível</p>
                <h2 className="text-3xl font-bold mb-4 tracking-tight">
                  R$ {balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </h2>
                <div className="flex justify-between items-center pt-4 border-t border-indigo-500/30">
                  <div>
                    <p className="text-[10px] opacity-70 uppercase tracking-tight font-bold">Gastos no mês</p>
                    <p className="font-semibold text-sm">R$ {totalExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] opacity-70 uppercase tracking-tight font-bold">Economia</p>
                    <p className="font-semibold text-sm text-emerald-300">+12%</p>
                  </div>
                </div>
              </motion.div>

              {/* AI Insight Card Section */}
              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex gap-3 shadow-sm shadow-amber-100/50">
                <div className="text-xl shrink-0">💡</div>
                <p className="text-sm text-slate-700 leading-tight font-medium">
                  {insight}
                </p>
              </div>

              {/* Top Categories - Progress List Style */}
              <section className="space-y-4">
                <div className="flex justify-between items-end mb-2">
                  <h3 className="font-bold text-slate-800 tracking-tight">Principais Categorias</h3>
                  <button className="text-xs text-indigo-600 font-bold hover:underline">Ver tudo</button>
                </div>
                
                {categoryData.length > 0 ? (
                  <div className="space-y-5 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                    {categoryData.slice(0, 4).map((category, index) => {
                      const icons: Record<string, string> = {
                        'Alimentação': '🍔',
                        'Transporte': '🚗',
                        'Lazer': '🎡',
                        'Saúde': '🏥',
                        'Educação': '📚',
                        'Moradia': '🏠',
                        'Outros': '📦'
                      };
                      const percentage = (category.value / Math.max(...categoryData.map(c => c.value))) * 100;
                      
                      return (
                        <div key={category.name} className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-lg border border-slate-100">
                            {icons[category.name] || '💰'}
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between mb-1.5 items-center">
                              <span className="text-sm font-bold text-slate-700">{category.name}</span>
                              <span className="text-xs font-bold text-slate-900 bg-white px-2 py-0.5 rounded-lg border border-slate-100">
                                R$ {category.value.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
                              </span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-200/50 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${percentage}%` }}
                                transition={{ duration: 1, ease: "easeOut" }}
                                className="h-full bg-indigo-500 rounded-full" 
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-12 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center text-slate-400 gap-2">
                    <div className="p-3 bg-slate-100 rounded-full">
                       <Plus size={24} className="opacity-40" />
                    </div>
                    <p className="text-xs font-bold uppercase tracking-widest leading-none">Sem categorias</p>
                  </div>
                )}
              </section>
            </>
          ) : (
            /* History Tab */
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
               <div className="flex justify-between items-center">
                 <h3 className="text-slate-800 font-bold tracking-tight">Histórico de Transações</h3>
                 <button className="p-2 bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                    <Plus size={16} />
                 </button>
               </div>
               
               {transactions.length === 0 ? (
                 <div className="py-20 text-center text-slate-400 border-2 border-dashed border-slate-100 rounded-3xl">
                   <History size={48} strokeWidth={1} className="mx-auto mb-4 opacity-10" />
                   <p className="text-sm font-medium">Nenhuma transação encontrada</p>
                 </div>
               ) : (
                 <div className="space-y-3 pb-10">
                   {transactions.map((t) => (
                     <motion.div 
                       layout
                       key={t.id}
                       className="bg-white p-4 rounded-3xl border border-slate-100 flex items-center justify-between shadow-sm active:bg-slate-50 transition-colors cursor-pointer group"
                     >
                       <div className="flex items-center gap-4">
                         <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-active:scale-90 ${t.type === 'expense' ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}>
                           {t.type === 'expense' ? <ArrowDownLeft size={22} strokeWidth={2.5} /> : <ArrowUpRight size={22} strokeWidth={2.5} />}
                         </div>
                         <div>
                           <p className="font-bold text-slate-800 text-sm mb-0.5">{t.description}</p>
                           <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{t.category} • {new Date(t.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</p>
                         </div>
                       </div>
                       <p className={`font-black text-sm ${t.type === 'expense' ? 'text-slate-900' : 'text-emerald-500'}`}>
                         {t.type === 'expense' ? '-' : '+'}R$ {t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                       </p>
                     </motion.div>
                   ))}
                 </div>
               )}
            </div>
          )}
        </main>

        {/* Quick Add Button */}
        <div className="absolute bottom-28 right-6 z-30">
          <button 
            onClick={() => setIsAdding(true)}
            className="w-14 h-14 bg-slate-900 text-white rounded-full flex items-center justify-center shadow-xl shadow-slate-300 hover:scale-110 active:scale-90 transition-all"
          >
            <Plus size={28} strokeWidth={3} />
          </button>
        </div>

        {/* Bottom Navigation */}
        <nav className="h-24 bg-white border-t border-slate-100 px-8 flex justify-around items-center sticky bottom-0 z-20 pb-4 shadow-[0_-1px_10px_rgba(0,0,0,0.02)]">
          <button 
            onClick={() => setActiveTab('dash')}
            className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'dash' ? 'text-indigo-600 scale-110' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <LayoutDashboard size={24} strokeWidth={activeTab === 'dash' ? 3 : 2} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Início</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'history' ? 'text-indigo-600 scale-110' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <History size={24} strokeWidth={activeTab === 'history' ? 3 : 2} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Histórico</span>
          </button>
        </nav>

        {/* Home Indicator */}
        <div className="h-1.5 w-32 bg-slate-200 rounded-full self-center mb-3 shrink-0 hidden sm:block"></div>
      </div>

      {/* Add Transaction Overlay */}
      <AnimatePresence>
        {isAdding && (
          <>
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setIsAdding(false)}
               className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-40"
            />
            <motion.div 
               initial={{ y: "100%" }}
               animate={{ y: 0 }}
               exit={{ y: "100%" }}
               transition={{ type: "spring", damping: 25, stiffness: 300 }}
               className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[48px] p-8 pb-12 z-50 max-w-md mx-auto shadow-2xl border-t border-slate-100"
            >
              <div className="w-12 h-1.5 bg-slate-100 rounded-full mx-auto mb-8"></div>
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black text-slate-800 tracking-tighter">Novo Gasto</h3>
                <button onClick={() => setIsAdding(false)} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:text-slate-900">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAdd} className="space-y-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">O que foi comprado?</label>
                  <input 
                    autoFocus
                    type="text" 
                    placeholder="Ex: Padaria, Uber, Vinho..."
                    className="w-full text-base font-bold p-5 bg-slate-50 border-2 border-transparent rounded-[24px] focus:border-indigo-500 focus:bg-white transition-all outline-none text-slate-900 placeholder:text-slate-300"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Qual o valor?</label>
                  <div className="relative group">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-slate-300 group-focus-within:text-indigo-500 transition-colors">R$</span>
                    <input 
                      type="text" 
                      inputMode="decimal"
                      placeholder="0,00"
                      className="w-full text-3xl font-black p-5 pl-16 bg-slate-50 border-2 border-transparent rounded-[24px] focus:border-indigo-500 focus:bg-white transition-all outline-none text-slate-900 placeholder:text-slate-200"
                      value={newAmount}
                      onChange={(e) => setNewAmount(e.target.value)}
                    />
                  </div>
                </div>

                <button 
                  disabled={isSubmitting}
                  type="submit"
                  className="w-full py-5 bg-slate-900 text-white rounded-[24px] font-black text-lg shadow-xl shadow-slate-200 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="h-6 w-6 border-4 border-slate-700 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Confirmar Registro <ChevronRight size={22} strokeWidth={3} /></>
                  )}
                </button>
                <div className="flex items-center justify-center gap-2 bg-indigo-50/50 py-3 rounded-xl px-4">
                  <Sparkles size={14} className="text-indigo-400" />
                  <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-widest text-center">
                    Classificação Automática via IA
                  </p>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}


