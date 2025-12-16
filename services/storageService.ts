import { DailyStats, FinancialGoal, Habit, Transaction } from '../types';

const HABITS_KEY = 'kw_habits';
const FINANCIAL_KEY = 'kw_financials';
const STATS_KEY = 'kw_stats';

// --- Habits ---
export const getHabits = (): Habit[] => {
  const data = localStorage.getItem(HABITS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveHabits = (habits: Habit[]) => {
  localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
};

// --- Financials ---
export const getFinancialData = (): FinancialGoal => {
  const data = localStorage.getItem(FINANCIAL_KEY);
  return data ? JSON.parse(data) : { target: 100000, earned: 0, transactions: [] };
};

export const saveFinancialData = (data: FinancialGoal) => {
  localStorage.setItem(FINANCIAL_KEY, JSON.stringify(data));
};

// --- Daily Stats ---
export const getDailyStats = (date: string): DailyStats => {
  const allStats = JSON.parse(localStorage.getItem(STATS_KEY) || '{}');
  return allStats[date] || {
    date,
    contacts: 0,
    listings: 0,
    buyers: 0,
    timeTracking: { phone: 0, whatsapp: 0, sms: 0, social: 0 }
  };
};

export const saveDailyStats = (stats: DailyStats) => {
  const allStats = JSON.parse(localStorage.getItem(STATS_KEY) || '{}');
  allStats[stats.date] = stats;
  localStorage.setItem(STATS_KEY, JSON.stringify(allStats));
};

export const getAllStats = (): Record<string, DailyStats> => {
    return JSON.parse(localStorage.getItem(STATS_KEY) || '{}');
}