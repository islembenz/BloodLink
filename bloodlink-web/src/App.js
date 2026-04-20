<<<<<<< Updated upstream
import React, { useState } from 'react';
import { ClipboardList, Droplet, Truck, UserCircle, Building2 } from 'lucide-react';
=======
import React from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import { ClipboardList, Droplet, Truck, UserCircle } from 'lucide-react';

// Imports de tes pages
>>>>>>> Stashed changes
import DonationHistory from './pages/donationHistory';
import TruckPlanning from './pages/TruckPlanning';
import RequestsManagement from './pages/requestsManagement';
<<<<<<< Updated upstream
import CenterManagement from './pages/CenterManagement';
=======
import Profile from './pages/Profile';
import Login from './pages/Login';
>>>>>>> Stashed changes

const Sidebar = () => {
    const role = localStorage.getItem('role');
    const location = useLocation();

    // Menu de base accessible à tout le monde (Truck, Hospital, Admin)
    const menuItems = [
        { path: '/profile', label: 'Mon Profil', icon: <UserCircle size={20} /> },
        { path: '/history', label: 'Gestion des Dons', icon: <ClipboardList size={20} /> },
        { path: '/requests', label: 'Mes Demandes', icon: <Droplet size={20} /> },
    ];

    // On ajoute l'accès au Planning UNIQUEMENT si c'est le SuperAdmin
    if (role === 'SUPERADMIN') {
        menuItems.push({ path: '/planning', label: 'Planning Camions', icon: <Truck size={20} /> });
    }

    return (
        <div className="w-64 bg-red-700 text-white shadow-xl min-h-screen flex flex-col">
            <div className="p-6 text-2xl font-bold border-b border-red-800 tracking-tighter">
                BloodLink <span className="text-xs font-light bg-white/20 px-2 py-1 rounded">ADMIN</span>
            </div>

            <nav className="mt-6 flex-1">
                {menuItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`w-full flex items-center px-6 py-4 transition-all duration-200 ${
                            location.pathname === item.path
                                ? 'bg-red-900 border-l-4 border-white shadow-inner'
                                : 'hover:bg-red-800 hover:pl-8'
                        }`}
                    >
                        <span className="mr-3">{item.icon}</span>
                        <span className="font-medium text-sm tracking-wide">{item.label}</span>
                    </Link>
                ))}
            </nav>

            <div className="p-4 border-t border-red-800">
                <button
                    onClick={() => { localStorage.clear(); window.location.href = '/'; }}
                    className="w-full text-left px-6 py-3 text-red-200 hover:text-white text-sm transition-colors"
                >
                    Déconnexion
                </button>
            </div>
        </div>
    );
};

function App() {
<<<<<<< Updated upstream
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
=======
    const location = useLocation();
    const isLoginPage = location.pathname === '/';

    return (
        <div className="flex min-h-screen bg-gray-100">
            {/* La Sidebar ne s'affiche pas sur le Login */}
            {!isLoginPage && <Sidebar />}
>>>>>>> Stashed changes

            <div className="flex-1 overflow-auto">
<<<<<<< Updated upstream
                {activeTab === 'history' && <DonationHistory />}
                {activeTab === 'requests' && <RequestsManagement />}
                {activeTab === 'trucks' && <TruckPlanning />}
                {activeTab === 'centers' && <CenterManagement />}
                {activeTab === 'profile' && <ProfilePage />}
=======
                <Routes>
                    <Route path="/" element={<Login />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/history" element={<DonationHistory />} />
                    <Route path="/requests" element={<RequestsManagement />} />
                    <Route path="/planning" element={<TruckPlanning />} />
                </Routes>
>>>>>>> Stashed changes
            </div>
        </div>
    );
}

export default App;