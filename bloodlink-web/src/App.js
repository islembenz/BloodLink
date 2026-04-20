import React, { useState } from 'react';
import { ClipboardList, Droplet, Truck, UserCircle, Building2 } from 'lucide-react';
import DonationHistory from './pages/donationHistory';

import TruckPlanning from './pages/TruckPlanning';


import RequestsManagement from './pages/requestsManagement';
import CenterManagement from './pages/CenterManagement';

// On crée des composants "vides" pour l'instant pour les autres pages
const ProfilePage = () => <div className="p-8 text-2xl font-bold">Interface Profil (En construction...)</div>;

function App() {
    const [activeTab, setActiveTab] = useState('history'); // L'onglet par défaut

    const menuItems = [
        { id: 'history', label: 'Gestion des Dons', icon: <ClipboardList size={20} /> },
        { id: 'requests', label: 'Mes Demandes', icon: <Droplet size={20} /> },
        { id: 'trucks', label: 'Planning Camions', icon: <Truck size={20} /> },
        { id: 'centers', label: 'Gestion des Centres', icon: <Building2 size={20} /> },
        { id: 'profile', label: 'Profile', icon: <UserCircle size={20} /> },
    ];

    return (
        <div className="flex min-h-screen bg-gray-100">
            {/* --- SIDEBAR --- */}
            <div className="w-64 bg-red-700 text-white shadow-xl print:hidden">
                <div className="p-6 text-2xl font-bold border-b border-red-800">
                    BloodLink <span className="text-sm font-light">Web</span>
                </div>
                <nav className="mt-6">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center px-6 py-4 transition-colors ${activeTab === item.id ? 'bg-red-900 border-l-4 border-white' : 'hover:bg-red-800'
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
                {activeTab === 'history' && <DonationHistory />}
                {activeTab === 'requests' && <RequestsManagement />}
                {activeTab === 'trucks' && <TruckPlanning />}
                {activeTab === 'centers' && <CenterManagement />}
                {activeTab === 'profile' && <ProfilePage />}
            </div>
        </div>
    );
}

export default App;
