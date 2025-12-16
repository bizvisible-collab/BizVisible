import React, { useState } from 'react';
import { Home, MessageSquare, ListTodo, Timer } from 'lucide-react';
import Dashboard from './components/Dashboard';
import ScriptWizard from './components/ScriptWizard';
import HabitTracker from './components/HabitTracker';
import Accountability from './components/Accountability';

enum Tab {
  DASHBOARD = 'Dashboard',
  SCRIPTS = 'Scripts',
  HABITS = 'Hábitos',
  ACCOUNTABILITY = 'Atividade',
}

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);

  const renderContent = () => {
    switch (activeTab) {
      case Tab.DASHBOARD:
        return <Dashboard />;
      case Tab.SCRIPTS:
        return <ScriptWizard />;
      case Tab.HABITS:
        return <HabitTracker />;
      case Tab.ACCOUNTABILITY:
        return <Accountability />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans flex flex-col">
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto max-w-2xl mx-auto w-full border-x border-gray-100 bg-white shadow-lg sm:my-4 sm:rounded-2xl h-screen sm:h-[calc(100vh-2rem)]">
        {renderContent()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3 flex justify-around items-center z-50 sm:hidden">
        <NavButton 
          icon={<Home size={24} />} 
          label="Início" 
          isActive={activeTab === Tab.DASHBOARD} 
          onClick={() => setActiveTab(Tab.DASHBOARD)} 
        />
        <NavButton 
          icon={<MessageSquare size={24} />} 
          label="Scripts" 
          isActive={activeTab === Tab.SCRIPTS} 
          onClick={() => setActiveTab(Tab.SCRIPTS)} 
        />
        <NavButton 
          icon={<ListTodo size={24} />} 
          label="Hábitos" 
          isActive={activeTab === Tab.HABITS} 
          onClick={() => setActiveTab(Tab.HABITS)} 
        />
        <NavButton 
          icon={<Timer size={24} />} 
          label="Atividade" 
          isActive={activeTab === Tab.ACCOUNTABILITY} 
          onClick={() => setActiveTab(Tab.ACCOUNTABILITY)} 
        />
      </nav>

      {/* Desktop Navigation (Visible on larger screens only) */}
      <div className="hidden sm:flex fixed left-4 top-1/2 -translate-y-1/2 flex-col gap-4 bg-white p-4 rounded-xl shadow-md border border-gray-100">
         <NavButton 
          icon={<Home size={24} />} 
          label="Início" 
          isActive={activeTab === Tab.DASHBOARD} 
          onClick={() => setActiveTab(Tab.DASHBOARD)} 
        />
        <NavButton 
          icon={<MessageSquare size={24} />} 
          label="Scripts" 
          isActive={activeTab === Tab.SCRIPTS} 
          onClick={() => setActiveTab(Tab.SCRIPTS)} 
        />
        <NavButton 
          icon={<ListTodo size={24} />} 
          label="Hábitos" 
          isActive={activeTab === Tab.HABITS} 
          onClick={() => setActiveTab(Tab.HABITS)} 
        />
        <NavButton 
          icon={<Timer size={24} />} 
          label="Atividade" 
          isActive={activeTab === Tab.ACCOUNTABILITY} 
          onClick={() => setActiveTab(Tab.ACCOUNTABILITY)} 
        />
      </div>
    </div>
  );
};

const NavButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-colors ${
      isActive ? 'text-red-600' : 'text-gray-400 hover:text-gray-600'
    }`}
  >
    {icon}
    <span className="text-[10px] font-medium">{label}</span>
  </button>
);

export default App;