import React from 'react';
import { Routes, Route, useLocation, Link, Navigate } from 'react-router-dom';
import { ClipboardList, Droplet, Truck, UserCircle, Building2, Users, LogOut, LayoutDashboard } from 'lucide-react';

// Imports des pages
import DonationHistory from './pages/donationHistory';
import TruckPlanning from './pages/TruckPlanning';
import RequestsManagement from './pages/requestsManagement';
import CenterManagement from './pages/CenterManagement';
import UserManagement from './pages/UserManagement';
import Profile from './pages/Profile';
import Login from './pages/Login';

import { useLanguage } from './context/LanguageContext';

const Sidebar = () => {
    const { t } = useLanguage();
    const role = localStorage.getItem('role');
    const userName = localStorage.getItem('userName') || 'Utilisateur';
    const location = useLocation();

    let menuItems = [];

    menuItems.push({ path: '/requests', label: t('sidebar.requests'), icon: <Droplet size={20} /> })
    menuItems.push({ path: '/history', label: t('sidebar.history'), icon: <ClipboardList size={20} /> })

    // --- LOGIQUE SUPERADMIN : IL A TOUT ---
    if (role === 'SUPERADMIN') {
        menuItems = [
            { path: '/requests', label: t('sidebar.requests'), icon: <Droplet size={20} /> },
            { path: '/history', label: t('sidebar.history'), icon: <ClipboardList size={20} /> },
            { path: '/centers', label: t('sidebar.centers'), icon: <Building2 size={20}/> },
            { path: '/planning', label: t('sidebar.planning'), icon: <Truck size={20}/> },
            { path: '/users', label: t('sidebar.users'), icon: <Users size={20}/> },
        ];
    }
    // --- LOGIQUE CENTRE : GESTION LOCALE ---
    else if (role === 'CENTER') {
        menuItems = [
            { path: '/requests', label: t('sidebar.requests'), icon: <Droplet size={20} /> },
            { path: '/history', label: t('sidebar.history'), icon: <ClipboardList size={20} /> },
            { path: '/planning', label: t('sidebar.planning'), icon: <Truck size={20}/> },
        ];
    }

    // Le profil est accessible à tout le monde
    menuItems.push({ path: '/profile', label: t('sidebar.profile'), icon: <UserCircle size={20} /> });

    return (
        <aside className="w-64 h-screen bg-red-600 dark:bg-slate-900 border-r dark:border-slate-800 flex flex-col transition-colors duration-300 sticky top-0 print:hidden">
            <div className="p-6 flex items-center gap-3">
                <div className="bg-white dark:bg-red-600 p-2 rounded-xl shadow-inner">
                    <Droplet className="text-red-600 dark:text-white" size={24} fill="currentColor" />
                </div>
                <div className="flex flex-col">
                    <span className="text-white font-black text-xl tracking-tighter leading-none">BloodLink</span>
                    <span className="text-[10px] text-red-100 dark:text-slate-500 font-bold tracking-widest uppercase mt-1">
                        {role === 'SUPERADMIN' ? t('sidebar.admin') : t('sidebar.portal')}
                    </span>
                </div>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl font-bold text-sm transition-all duration-200
                                ${isActive
                                ? 'bg-white/20 dark:bg-red-600 text-white shadow-lg'
                                : 'text-red-100 dark:text-slate-400 hover:bg-white/10 dark:hover:bg-slate-800 hover:text-white'
                            }`}
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-red-500 dark:border-slate-800">
                <div className="mb-4 flex items-center gap-3 p-2 rounded-xl bg-red-700/30 dark:bg-slate-950/50">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white text-xs font-bold border border-white/10">
                        {role?.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="overflow-hidden">
                        <p className="text-xs font-bold text-white truncate">{userName}</p>
                        <p className="text-[10px] text-red-200 dark:text-slate-500 truncate capitalize">{role?.toLowerCase()}</p>
                    </div>
                </div>

                <button
                    onClick={() => { localStorage.clear(); window.location.href = '/'; }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-red-100 hover:text-white hover:bg-red-700 dark:hover:bg-slate-800 rounded-lg text-sm font-bold transition-all"
                >
                    <LogOut size={18} />
                    <span>{t('sidebar.logout')}</span>
                </button>
            </div>
        </aside>
    );
};

function App() {
    const location = useLocation();
    const role = localStorage.getItem('role');
    const isLoginPage = location.pathname === '/';

    return (
        <div className="flex min-h-screen bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
            {/* Sidebar : ne s'affiche pas sur le Login et si pas de rôle */}
            {!isLoginPage && role && <Sidebar />}

            <main className="flex-1 overflow-x-hidden">
                <Routes>
                    {/* Route publique */}
                    <Route path="/" element={<Login />} />

                    {/* Routes accessibles uniquement si connecté */}
                    {role ? (
                        <>
                            <Route path="/profile" element={<Profile />} />
                            <Route path="/history" element={<DonationHistory />} />
                            <Route path="/requests" element={<RequestsManagement />} />
                            <Route path="/planning" element={<TruckPlanning />} />
                            <Route path="/centers" element={<CenterManagement />} />
                            <Route path="/users" element={<UserManagement />} />

                            {/* Redirection automatique si une route n'existe pas */}
                            <Route path="*" element={<Navigate to="/profile" />} />
                        </>
                    ) : (
                        /* Redirection vers le login si non connecté */
                        <Route path="*" element={<Navigate to="/" />} />
                    )}
                </Routes>
            </main>
        </div>
    );
}

export default App;