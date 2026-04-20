import React, { useState } from 'react';
import DonorManagement from './pages/donorManagement';

import DonationHistory from './pages/donationHistory';

import TruckPlanning from './pages/TruckPlanning';


// On crée des composants "vides" pour l'instant pour les autres pages
const RequestsPage = () => <div className="p-8 text-2xl font-bold">Interface des Demandes (En construction...)</div>;
const ActivityPage = () => <div className="p-8 text-2xl font-bold">Interface d'Activités (En construction...)</div>;

function App() {
    const [activeTab, setActiveTab] = useState('search'); // L'onglet par défaut

    const menuItems = [

        { id: 'search',  label: 'Recherche Donneurs',  icon: '🔍' },
        { id: 'history', label: 'Historique des Dons',  icon: '📋' },
        { id: 'requests', label: 'Mes Demandes',        icon: '🩸' },
        { id: 'activity', label: 'Activités & Scans',   icon: '📊' },
        { id: 'trucks', label: 'Planning Camions', icon: '🚚' }

    ];

    return (
        <div className="flex min-h-screen bg-gray-100">
            {/* --- SIDEBAR --- */}
            <div className="w-64 bg-red-700 text-white shadow-xl">
                <div className="p-6 text-2xl font-bold border-b border-red-800">
                    BloodLink <span className="text-sm font-light">Web</span>
                </div>
                <nav className="mt-6">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center px-6 py-4 transition-colors ${
                                activeTab === item.id ? 'bg-red-900 border-l-4 border-white' : 'hover:bg-red-800'
                            }`}
                        >
                            <span className="mr-3">{item.icon}</span>
                            {item.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* --- CONTENU PRINCIPAL --- */}
            <div className="flex-1 overflow-auto">
                {activeTab === 'search'   && <DonorManagement />}
                {activeTab === 'history'  && <DonationHistory />}
                {activeTab === 'requests' && <RequestsPage />}
                {activeTab === 'trucks' && <TruckPlanning />}
                {activeTab === 'activity' && <ActivityPage />}
            </div>
        </div>
    );
}

export default App;
