import React from 'react';
import {
    LayoutDashboard,
    LogOut,
    Settings,
    User,
    TrendingUp,
    Truck,
    Calendar,
    BarChart3
} from 'lucide-react';

const Profile = ({ adminName = "Administrateur" }) => {

    const handleLogout = () => {
        if(window.confirm("Voulez-vous vous déconnecter ?")) {
            // Logique de déconnexion Firebase à venir
            console.log("Déconnexion effectuée");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
            <div className="max-w-5xl mx-auto">

                {/* --- HEADER PROFIL --- */}
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm mb-8 flex flex-col md:row justify-between items-center gap-6 border border-gray-100">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 md:w-20 md:h-20 bg-red-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-red-200">
                            <User size={35} />
                        </div>
                        <div>
                            {/* Le nom sera passé en prop ou récupéré depuis Firebase */}
                            <h1 className="text-2xl font-black text-gray-800">{adminName}</h1>
                            <p className="text-gray-500 font-bold flex items-center gap-2 mt-1">
                                <LayoutDashboard size={18} className="text-red-500" />
                                SuperAdmin | Hôpital Sidi Ali Lebher
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-3 w-full md:w-auto">
                        <button className="flex-1 md:flex-none p-3 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors text-gray-600 flex justify-center">
                            <Settings size={22} />
                        </button>
                        <button
                            onClick={handleLogout}
                            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 text-white hover:bg-red-600 rounded-xl font-bold transition-all"
                        >
                            <LogOut size={20} /> Déconnexion
                        </button>
                    </div>
                </div>

                {/* --- SECTION STATISTIQUES --- */}
                <div className="space-y-6">
                    <h3 className="text-xl font-black text-gray-800 flex items-center gap-2 mb-4">
                        <BarChart3 className="text-red-600" /> Statistiques de Collecte
                    </h3>

                    {/* Cartes de Score */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center mb-4">
                                <TrendingUp size={20} />
                            </div>
                            <p className="text-gray-500 font-medium text-sm">Poches récoltées (Mois)</p>
                            <h4 className="text-3xl font-black text-gray-800 mt-1">1,240</h4>
                            <p className="text-xs text-green-500 font-bold mt-2">↑ 12% vs mois dernier</p>
                        </div>

                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                            <div className="w-10 h-10 bg-red-50 text-red-600 rounded-lg flex items-center justify-center mb-4">
                                <Truck size={20} />
                            </div>
                            <p className="text-gray-500 font-medium text-sm">Points de collecte actifs</p>
                            <h4 className="text-3xl font-black text-gray-800 mt-1">08</h4>
                            <p className="text-xs text-gray-400 mt-2">Unités mobiles sur Béjaïa</p>
                        </div>

                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                            <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center mb-4">
                                <Calendar size={20} />
                            </div>
                            <p className="text-gray-500 font-medium text-sm">Campagnes ce mois</p>
                            <h4 className="text-3xl font-black text-gray-800 mt-1">24</h4>
                            <p className="text-xs text-purple-500 font-bold mt-2">Objectif atteint à 80%</p>
                        </div>
                    </div>

                    {/* Graphique d'Activité Hebdomadaire */}
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                        <div className="flex justify-between items-center mb-8">
                            <p className="font-black text-gray-800 text-lg">Activité des collectes mobiles</p>
                            <span className="text-sm bg-gray-100 px-3 py-1 rounded-full text-gray-500 font-bold">7 derniers jours</span>
                        </div>

                        <div className="flex items-end gap-3 md:gap-6 h-48">
                            {[45, 75, 40, 95, 60, 85, 55].map((val, i) => (
                                <div key={i} className="flex-1 flex flex-col items-center gap-3 group">
                                    <div
                                        className="w-full bg-red-500 rounded-t-xl group-hover:bg-red-600 transition-all cursor-pointer relative"
                                        style={{ height: `${val}%` }}
                                    >
                                        <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                            {val}u
                                        </span>
                                    </div>
                                    <span className="text-[10px] md:text-xs font-bold text-gray-400 uppercase">
                                        {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'][i]}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Profile;