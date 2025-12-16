import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Check, Trash2, RotateCcw, Activity, CalendarCheck } from 'lucide-react';
import { Habit } from '../types';
import * as storage from '../services/storageService';

const HabitTracker: React.FC = () => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newHabitName, setNewHabitName] = useState('');

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const loaded = storage.getHabits();
    // Check for broken streaks
    const updated = loaded.map(h => {
      if (!h.lastCompletedDate) return h;
      
      const lastDate = new Date(h.lastCompletedDate);
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      // If last completed was before yesterday, streak resets (unless it's already today)
      if (h.lastCompletedDate !== today && h.lastCompletedDate !== yesterdayStr) {
         return { ...h, streak: 0 };
      }
      return h;
    });
    setHabits(updated);
    storage.saveHabits(updated);
  }, [today]);

  const stats = useMemo(() => {
    if (habits.length === 0) return { avgProgress: 0, weeklyCompletions: 0 };

    // Average Progress towards 90 days
    const totalStreak = habits.reduce((acc, h) => acc + h.streak, 0);
    const avgProgress = (totalStreak / (habits.length * 90)) * 100;

    // Weekly Completions (UTC based to match storage keys)
    const now = new Date();
    const dayOfWeek = now.getUTCDay(); // 0 (Sunday) to 6 (Saturday)
    const startOfWeek = new Date(now);
    startOfWeek.setUTCDate(now.getUTCDate() - dayOfWeek);
    startOfWeek.setUTCHours(0, 0, 0, 0);

    const weekDates: string[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setUTCDate(startOfWeek.getUTCDate() + i);
      weekDates.push(d.toISOString().split('T')[0]);
    }

    let weeklyCompletions = 0;
    habits.forEach(h => {
      weekDates.forEach(date => {
        if (h.history[date]) weeklyCompletions++;
      });
    });

    return { avgProgress: Math.min(100, avgProgress), weeklyCompletions };
  }, [habits]);

  const addHabit = () => {
    if (!newHabitName.trim()) return;
    const newHabit: Habit = {
      id: crypto.randomUUID(),
      name: newHabitName,
      streak: 0,
      lastCompletedDate: null,
      history: {}
    };
    const updated = [...habits, newHabit];
    setHabits(updated);
    storage.saveHabits(updated);
    setNewHabitName('');
  };

  const toggleHabit = (id: string) => {
    const updated = habits.map(h => {
      if (h.id !== id) return h;

      const isDoneToday = h.history[today];
      
      if (isDoneToday) {
        // Undo
        const newHistory = { ...h.history };
        delete newHistory[today];
        return {
            ...h,
            streak: Math.max(0, h.streak - 1),
            lastCompletedDate: Object.keys(newHistory).sort().pop() || null,
            history: newHistory
        };
      } else {
        // Complete
        return {
            ...h,
            streak: h.streak + 1,
            lastCompletedDate: today,
            history: { ...h.history, [today]: true }
        };
      }
    });
    setHabits(updated);
    storage.saveHabits(updated);
  };

  const deleteHabit = (id: string) => {
    const updated = habits.filter(h => h.id !== id);
    setHabits(updated);
    storage.saveHabits(updated);
  };

  return (
    <div className="p-4 space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-2">Desafio 90 Dias</h2>
        <p className="text-sm text-gray-500 mb-6">Construa a sua identidade. Se falhar um dia, volta ao zero.</p>
        
        {/* Visual Stats Summary */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex flex-col items-center justify-center text-center">
             <div className="bg-white p-2 rounded-full mb-2 text-blue-600 shadow-sm">
                <Activity size={20} />
             </div>
             <div className="text-2xl font-bold text-blue-700">{stats.avgProgress.toFixed(0)}%</div>
             <div className="text-[10px] text-blue-500 uppercase font-bold tracking-wide mt-1">Progresso Médio</div>
          </div>
          <div className="bg-green-50 p-4 rounded-xl border border-green-100 flex flex-col items-center justify-center text-center">
             <div className="bg-white p-2 rounded-full mb-2 text-green-600 shadow-sm">
                <CalendarCheck size={20} />
             </div>
             <div className="text-2xl font-bold text-green-700">{stats.weeklyCompletions}</div>
             <div className="text-[10px] text-green-500 uppercase font-bold tracking-wide mt-1">Conclusões na Semana</div>
          </div>
        </div>

        <div className="flex gap-2 mb-6">
          <input
            type="text"
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            placeholder="Novo hábito (ex: Ler 10 pág.)"
            className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none"
          />
          <button 
            onClick={addHabit}
            className="bg-red-600 text-white p-2 rounded-lg hover:bg-red-700 transition"
          >
            <Plus size={24} />
          </button>
        </div>

        <div className="space-y-4">
          {habits.map(habit => {
            const isDone = !!habit.history[today];
            const progress = (habit.streak / 90) * 100;
            
            return (
              <div key={habit.id} className="border border-gray-100 rounded-lg p-4 bg-gray-50">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleHabit(habit.id)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                        isDone ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400 hover:bg-gray-300'
                      }`}
                    >
                      <Check size={16} />
                    </button>
                    <span className={`font-medium ${isDone ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                      {habit.name}
                    </span>
                  </div>
                  <button onClick={() => deleteHabit(habit.id)} className="text-gray-400 hover:text-red-500">
                    <Trash2 size={16} />
                  </button>
                </div>
                
                <div className="pl-11">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Dia {habit.streak} de 90</span>
                    {habit.streak === 0 && <span className="text-red-500 flex items-center gap-1"><RotateCcw size={10}/> Resetado</span>}
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-red-600 h-2 rounded-full transition-all duration-500" 
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}
          
          {habits.length === 0 && (
            <div className="text-center text-gray-400 py-4">
              Sem hábitos definidos. Comece agora!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HabitTracker;