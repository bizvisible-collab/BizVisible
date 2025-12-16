import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Phone, MessageCircle, Mail, Globe, Save, Calendar, TrendingUp } from 'lucide-react';
import { DailyStats } from '../types';
import * as storage from '../services/storageService';

const Accountability: React.FC = () => {
  const [stats, setStats] = useState<DailyStats | null>(null);
  const [activeTimer, setActiveTimer] = useState<keyof DailyStats['timeTracking'] | null>(null);
  const [weeklyBase, setWeeklyBase] = useState<{
    time: { phone: number; whatsapp: number; sms: number; social: number };
    prod: { contacts: number; listings: number; buyers: number };
  } | null>(null);

  const timerIntervalRef = useRef<number | null>(null);
  const today = new Date().toISOString().split('T')[0];

  // Load Today's Stats
  useEffect(() => {
    const loaded = storage.getDailyStats(today);
    setStats(loaded);
  }, [today]);

  // Load Weekly Base Stats (Excluding Today for optimization)
  useEffect(() => {
    const allStats = storage.getAllStats();
    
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

    let time = { phone: 0, whatsapp: 0, sms: 0, social: 0 };
    let prod = { contacts: 0, listings: 0, buyers: 0 };

    weekDates.forEach(date => {
        if (date === today) return; // Skip today, we add it from state
        const dayStat = allStats[date];
        if (dayStat) {
            time.phone += dayStat.timeTracking.phone || 0;
            time.whatsapp += dayStat.timeTracking.whatsapp || 0;
            time.sms += dayStat.timeTracking.sms || 0;
            time.social += dayStat.timeTracking.social || 0;

            prod.contacts += dayStat.contacts || 0;
            prod.listings += dayStat.listings || 0;
            prod.buyers += dayStat.buyers || 0;
        }
    });
    setWeeklyBase({ time, prod });
  }, [today]);

  // Combine Base + Current State for Real-time Weekly Stats
  const weeklyStats = useMemo(() => {
    if (!weeklyBase || !stats) return null;
    return {
        time: {
            phone: weeklyBase.time.phone + stats.timeTracking.phone,
            whatsapp: weeklyBase.time.whatsapp + stats.timeTracking.whatsapp,
            sms: weeklyBase.time.sms + stats.timeTracking.sms,
            social: weeklyBase.time.social + stats.timeTracking.social,
        },
        prod: {
            contacts: weeklyBase.prod.contacts + stats.contacts,
            listings: weeklyBase.prod.listings + stats.listings,
            buyers: weeklyBase.prod.buyers + stats.buyers,
        }
    };
  }, [weeklyBase, stats]);

  // Timer Logic
  useEffect(() => {
    if (activeTimer) {
      timerIntervalRef.current = window.setInterval(() => {
        setStats(prev => {
          if (!prev) return null;
          return {
            ...prev,
            timeTracking: {
              ...prev.timeTracking,
              [activeTimer]: prev.timeTracking[activeTimer] + 1
            }
          };
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [activeTimer]);

  // Persist Stats
  useEffect(() => {
    if (stats) storage.saveDailyStats(stats);
  }, [stats]);

  if (!stats) return <div>A carregar...</div>;

  const toggleTimer = (type: keyof DailyStats['timeTracking']) => {
    if (activeTimer === type) {
      setActiveTimer(null);
    } else {
      setActiveTimer(type);
    }
  };

  const updateCount = (field: 'contacts' | 'listings' | 'buyers', delta: number) => {
    setStats(prev => {
      if (!prev) return null;
      return { ...prev, [field]: Math.max(0, prev[field] + delta) };
    });
  };

  const formatShortTime = (seconds: number) => {
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }

  const getTotalTime = (t: typeof weeklyStats.time) => t.phone + t.whatsapp + t.sms + t.social;

  return (
    <div className="p-4 space-y-6 pb-20">
      
      {/* Time Tracking Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Calendar className="text-red-600" size={20}/>
            Hoje
        </h2>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <TimerButton 
            icon={<Phone size={20} />} 
            label="Chamadas" 
            isActive={activeTimer === 'phone'} 
            time={stats.timeTracking.phone} 
            onClick={() => toggleTimer('phone')} 
          />
          <TimerButton 
            icon={<MessageCircle size={20} />} 
            label="WhatsApp" 
            isActive={activeTimer === 'whatsapp'} 
            time={stats.timeTracking.whatsapp} 
            onClick={() => toggleTimer('whatsapp')} 
          />
          <TimerButton 
            icon={<Mail size={20} />} 
            label="SMS" 
            isActive={activeTimer === 'sms'} 
            time={stats.timeTracking.sms} 
            onClick={() => toggleTimer('sms')} 
          />
          <TimerButton 
            icon={<Globe size={20} />} 
            label="Redes Sociais" 
            isActive={activeTimer === 'social'} 
            time={stats.timeTracking.social} 
            onClick={() => toggleTimer('social')} 
          />
        </div>

        <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Produção Diária</h3>
        <div className="space-y-4">
          <CounterRow 
            label="Contactos Feitos" 
            value={stats.contacts} 
            onIncrement={() => updateCount('contacts', 1)}
            onDecrement={() => updateCount('contacts', -1)}
          />
          <CounterRow 
            label="Angariações" 
            value={stats.listings} 
            onIncrement={() => updateCount('listings', 1)}
            onDecrement={() => updateCount('listings', -1)}
            color="text-red-600"
          />
          <CounterRow 
            label="Compradores" 
            value={stats.buyers} 
            onIncrement={() => updateCount('buyers', 1)}
            onDecrement={() => updateCount('buyers', -1)}
            color="text-blue-600"
          />
        </div>
      </div>

      {/* Weekly Summary Section */}
      {weeklyStats && (
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-xl shadow-lg text-white">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <TrendingUp className="text-yellow-400" size={20} />
                  Resumo da Semana
              </h2>

              <div className="grid grid-cols-3 gap-4 mb-8">
                  <div className="bg-white/10 p-3 rounded-lg text-center backdrop-blur-sm">
                      <div className="text-2xl font-bold">{weeklyStats.prod.contacts}</div>
                      <div className="text-[10px] uppercase tracking-wider opacity-70">Contactos</div>
                  </div>
                   <div className="bg-white/10 p-3 rounded-lg text-center backdrop-blur-sm">
                      <div className="text-2xl font-bold text-red-400">{weeklyStats.prod.listings}</div>
                      <div className="text-[10px] uppercase tracking-wider opacity-70">Angariações</div>
                  </div>
                   <div className="bg-white/10 p-3 rounded-lg text-center backdrop-blur-sm">
                      <div className="text-2xl font-bold text-blue-400">{weeklyStats.prod.buyers}</div>
                      <div className="text-[10px] uppercase tracking-wider opacity-70">Compradores</div>
                  </div>
              </div>

              <div className="space-y-4">
                  <h3 className="text-xs font-semibold uppercase opacity-50 mb-2">
                    Tempo Investido (Total: {formatShortTime(getTotalTime(weeklyStats.time))})
                  </h3>
                  
                  <TimeBar 
                    label="Chamadas" 
                    value={weeklyStats.time.phone} 
                    total={getTotalTime(weeklyStats.time)} 
                    icon={<Phone size={14} />}
                    color="bg-red-500"
                  />
                  <TimeBar 
                    label="WhatsApp" 
                    value={weeklyStats.time.whatsapp} 
                    total={getTotalTime(weeklyStats.time)} 
                    icon={<MessageCircle size={14} />}
                    color="bg-green-500"
                  />
                  <TimeBar 
                    label="SMS" 
                    value={weeklyStats.time.sms} 
                    total={getTotalTime(weeklyStats.time)} 
                    icon={<Mail size={14} />}
                    color="bg-yellow-500"
                  />
                   <TimeBar 
                    label="Social" 
                    value={weeklyStats.time.social} 
                    total={getTotalTime(weeklyStats.time)} 
                    icon={<Globe size={14} />}
                    color="bg-blue-500"
                  />
              </div>
          </div>
      )}
    </div>
  );
};

const TimerButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  time: number;
  onClick: () => void;
}> = ({ icon, label, isActive, time, onClick }) => {
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
  };

  return (
    <button
      onClick={onClick}
      className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
        isActive 
          ? 'bg-red-600 border-red-600 text-white shadow-lg scale-105' 
          : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
      }`}
    >
      <div className={isActive ? 'animate-pulse' : ''}>{icon}</div>
      <span className="font-medium text-sm">{label}</span>
      <span className="font-mono text-lg font-bold">{formatTime(time)}</span>
      <span className="text-xs opacity-80">{isActive ? 'PARAR' : 'INICIAR'}</span>
    </button>
  );
};

const CounterRow: React.FC<{
  label: string;
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  color?: string;
}> = ({ label, value, onIncrement, onDecrement, color = 'text-gray-800' }) => (
  <div className="flex justify-between items-center">
    <span className="font-medium text-gray-700">{label}</span>
    <div className="flex items-center gap-4 bg-gray-50 rounded-lg p-1 border border-gray-200">
      <button 
        onClick={onDecrement}
        className="w-8 h-8 flex items-center justify-center rounded-md bg-white shadow-sm text-gray-500 hover:text-red-600 font-bold text-lg"
      >
        -
      </button>
      <span className={`w-8 text-center font-bold text-xl ${color}`}>{value}</span>
      <button 
        onClick={onIncrement}
        className="w-8 h-8 flex items-center justify-center rounded-md bg-white shadow-sm text-gray-500 hover:text-green-600 font-bold text-lg"
      >
        +
      </button>
    </div>
  </div>
);

const TimeBar: React.FC<{
    label: string;
    value: number;
    total: number;
    icon: React.ReactNode;
    color: string;
}> = ({ label, value, total, icon, color }) => {
    const percentage = total > 0 ? (value / total) * 100 : 0;
    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        return h > 0 ? `${h}h ${m}m` : `${m}m`;
    }

    return (
        <div className="flex items-center gap-3 text-sm">
            <div className="w-24 flex items-center gap-2 opacity-80">
                {icon} {label}
            </div>
            <div className="flex-1 bg-white/10 rounded-full h-2">
                <div 
                    className={`h-2 rounded-full ${color}`} 
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>
            <div className="w-12 text-right text-xs opacity-70 font-mono">
                {formatTime(value)}
            </div>
        </div>
    );
}

export default Accountability;