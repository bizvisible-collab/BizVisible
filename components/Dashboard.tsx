import React, { useState, useEffect, useMemo } from 'react';
import { DailyStats, FinancialGoal } from '../types';
import * as storage from '../services/storageService';
import { getDailyCoaching } from '../services/geminiService';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Edit2, Save, Sparkles, TrendingUp, BarChart3 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const Dashboard: React.FC = () => {
  const [financials, setFinancials] = useState<FinancialGoal | null>(null);
  const [stats, setStats] = useState<DailyStats | null>(null);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState('');
  const [transactionAmount, setTransactionAmount] = useState('');
  const [advice, setAdvice] = useState<string>('');
  const [loadingAdvice, setLoadingAdvice] = useState(false);

  useEffect(() => {
    const fin = storage.getFinancialData();
    setFinancials(fin);
    setTempGoal(fin.target.toString());
    
    const today = new Date().toISOString().split('T')[0];
    const s = storage.getDailyStats(today);
    setStats(s);
  }, []);

  // Calculate cumulative evolution data
  const evolutionData = useMemo(() => {
    if (!financials || financials.transactions.length === 0) return [];

    // Sort transactions by date (oldest to newest)
    const sorted = [...financials.transactions].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    let cumulative = 0;
    return sorted.map(t => {
      cumulative += t.amount;
      return {
        date: new Date(t.date).toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit' }),
        fullDate: t.date,
        amount: cumulative,
        singleAmount: t.amount
      };
    });
  }, [financials]);

  const handleUpdateGoal = () => {
    if (!financials) return;
    const newGoal = parseFloat(tempGoal);
    if (isNaN(newGoal)) return;
    
    const updated = { ...financials, target: newGoal };
    setFinancials(updated);
    storage.saveFinancialData(updated);
    setIsEditingGoal(false);
  };

  const handleAddTransaction = () => {
    if (!financials) return;
    const amount = parseFloat(transactionAmount);
    if (isNaN(amount) || amount <= 0) return;

    const newTx = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      amount,
      description: 'Fecho de Negócio'
    };

    const updated = {
      ...financials,
      earned: financials.earned + amount,
      transactions: [newTx, ...financials.transactions]
    };
    
    setFinancials(updated);
    storage.saveFinancialData(updated);
    setTransactionAmount('');
  };

  const fetchAdvice = async () => {
    if (!stats || !financials) return;
    setLoadingAdvice(true);
    // Fetch latest habits directly from storage to ensure we have the most up-to-date streak info
    const currentHabits = storage.getHabits();
    const text = await getDailyCoaching(stats, financials, currentHabits);
    setAdvice(text);
    setLoadingAdvice(false);
  };

  if (!financials || !stats) return <div className="p-8 text-center">A carregar...</div>;

  const remaining = Math.max(0, financials.target - financials.earned);
  const percent = Math.min(100, (financials.earned / financials.target) * 100);

  const chartData = [
    { name: 'Ganho', value: financials.earned },
    { name: 'Em Falta', value: remaining }
  ];
  const COLORS = ['#16a34a', '#e5e7eb']; // Green and Gray

  return (
    <div className="p-4 space-y-6 pb-20">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
           <h1 className="text-2xl font-bold text-gray-900">Olá, Consultor KW</h1>
           <p className="text-gray-500 text-sm">Vamos atingir os seus objetivos hoje.</p>
        </div>
      </div>

      {/* Financial Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-gray-700 flex items-center gap-2">
            <TrendingUp size={20} className="text-red-600"/> 
            Objetivo Anual
          </h2>
          {isEditingGoal ? (
            <div className="flex items-center gap-2">
              <input 
                type="number" 
                value={tempGoal} 
                onChange={(e) => setTempGoal(e.target.value)}
                className="w-24 p-1 border rounded text-right"
              />
              <button onClick={handleUpdateGoal} className="text-green-600"><Save size={18}/></button>
            </div>
          ) : (
            <button onClick={() => setIsEditingGoal(true)} className="text-gray-400 hover:text-gray-600">
              <Edit2 size={16}/>
            </button>
          )}
        </div>

        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="w-32 h-32 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={60}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `€${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center font-bold text-sm text-gray-600">
              {percent.toFixed(0)}%
            </div>
          </div>

          <div className="flex-1 w-full space-y-4">
             <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">Meta</span>
                <span className="font-bold text-lg">€{financials.target.toLocaleString()}</span>
             </div>
             <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">Ganho</span>
                <span className="font-bold text-lg text-green-600">€{financials.earned.toLocaleString()}</span>
             </div>
             <div className="flex justify-between">
                <span className="text-gray-500">Falta</span>
                <span className="font-bold text-lg text-gray-400">€{remaining.toLocaleString()}</span>
             </div>
          </div>
        </div>

        {/* Financial Evolution Chart */}
        {evolutionData.length > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-100">
             <h3 className="text-xs font-semibold text-gray-500 uppercase mb-4 flex items-center gap-2">
                <BarChart3 size={14} /> Evolução Financeira
             </h3>
             <div className="h-48 w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={evolutionData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#16a34a" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="date" 
                      tick={{fontSize: 10, fill: '#9ca3af'}} 
                      axisLine={false} 
                      tickLine={false} 
                      minTickGap={20}
                    />
                    <YAxis 
                      tick={{fontSize: 10, fill: '#9ca3af'}} 
                      axisLine={false} 
                      tickLine={false}
                      tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
                    />
                    <Tooltip 
                      formatter={(value: number) => [`€${value.toLocaleString()}`, 'Acumulado']}
                      labelFormatter={(label) => `Data: ${label}`}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="amount" 
                      stroke="#16a34a" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorAmount)" 
                    />
                  </AreaChart>
               </ResponsiveContainer>
             </div>
          </div>
        )}

        {/* Add Transaction */}
        <div className="mt-6 pt-6 border-t border-gray-100">
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Registar Negócio Fechado</label>
          <div className="flex gap-2">
            <input 
              type="number" 
              placeholder="Valor da comissão (€)"
              value={transactionAmount}
              onChange={(e) => setTransactionAmount(e.target.value)}
              className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
            />
            <button 
              onClick={handleAddTransaction}
              className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition"
            >
              Adicionar
            </button>
          </div>
        </div>
      </div>

      {/* AI Coach */}
      <div className="bg-gradient-to-br from-red-50 to-white rounded-xl shadow-sm border border-red-100 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-gray-800 flex items-center gap-2">
            <Sparkles className="text-yellow-500" />
            Coach Virtual
          </h2>
          <button 
            onClick={fetchAdvice}
            className="text-xs bg-white border border-gray-200 px-3 py-1 rounded-full shadow-sm hover:bg-gray-50 text-gray-600"
          >
            {loadingAdvice ? 'A pensar...' : (advice ? 'Nova Dica' : 'Pedir Conselho')}
          </button>
        </div>
        
        <div className="text-sm text-gray-700 leading-relaxed min-h-[100px]">
          {loadingAdvice ? (
            <div className="flex items-center justify-center h-24 text-gray-400 animate-pulse">
               A analisar os teus números...
            </div>
          ) : advice ? (
            <div className="prose prose-sm prose-red">
               <ReactMarkdown>{advice}</ReactMarkdown>
            </div>
          ) : (
            <p className="text-gray-500 italic">
              "O sucesso não é um acidente. É trabalho, perseverança, aprendizagem, estudo e sacrifício."
              <br/><br/>
              Toque em "Pedir Conselho" para receber o plano de ataque para hoje com base nos seus números.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;