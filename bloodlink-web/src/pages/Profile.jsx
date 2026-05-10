import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    User, LayoutDashboard, Settings, Key, Moon, Globe, X, 
    CheckCircle2, LogOut, BarChart3, TrendingUp, Truck, Calendar 
} from 'lucide-react';
import { auth, db } from '../firebaseConfig';
import { collection, onSnapshot } from 'firebase/firestore';
import { signOut, updatePassword } from 'firebase/auth';
import { useLanguage } from '../context/LanguageContext';
import { donationService } from '../api/donationService';

const Profile = ({ adminName = "Utilisateur" }) => {
    const { language, setLanguage, t } = useLanguage();
    const navigate = useNavigate();
    const [showSettings, setShowSettings] = useState(false);
    const role = localStorage.getItem('role');
    const userName = localStorage.getItem('userName') || "Utilisateur";

    // Récupération de l'email de l'utilisateur connecté pour l'affichage dynamique
    const userEmail = auth.currentUser?.email;

    // États pour les statistiques réelles
    const [statsData, setStatsData] = useState({
        donations: 0,
        centersCount: 0,
        requests: 0,
        chart: [0, 0, 0, 0, 0, 0, 0]
    });

    const [allTrucks, setAllTrucks] = useState([]);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    const activeTrucksCount = React.useMemo(() => {
        const days = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
        const currentDay = days[currentTime.getDay()];
        const currentHourStr = currentTime.getHours().toString().padStart(2, '0') + ":" + currentTime.getMinutes().toString().padStart(2, '0');

        return allTrucks.filter(t => {
            if (!t.day || !t.startTime || !t.endTime) return false;
            if (t.day !== currentDay) return false;
            return currentHourStr >= t.startTime && currentHourStr <= t.endTime;
        }).length;
    }, [allTrucks, currentTime]);

    // États pour le formulaire de mot de passe
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const unsubDonations = donationService.subscribeToDonations((data) => {
            const validated = data.filter(d => {
                const s = d.status;
                return s === "Validé" || s === "COMPLETED" || s === "ACCEPTED";
            });
            
            // Calculer les données du graphique (7 jours relatifs au don le plus récent)
            const counts = [0, 0, 0, 0, 0, 0, 0];
            let maxTime = 0;
            const validDates = [];
            
            validated.forEach(d => {
                let dateVal = null;
                if (d.rawDate && d.rawDate.seconds) {
                    dateVal = new Date(d.rawDate.seconds * 1000);
                } else if (d.rawDate && typeof d.rawDate.toDate === 'function') {
                    dateVal = d.rawDate.toDate();
                } else {
                    let dateStr = d.date;
                    if (dateStr && dateStr.includes('/')) {
                        const parts = dateStr.split('/');
                        if (parts.length === 3 && parts[0].length <= 2) {
                            dateStr = `${parts[2]}-${parts[1]}-${parts[0]}`;
                        }
                    }
                    if (dateStr && dateStr !== "N/A") {
                        dateVal = new Date(dateStr);
                    }
                }

                if (dateVal && !isNaN(dateVal.getTime())) {
                    validDates.push(dateVal);
                    if (dateVal.getTime() > maxTime) {
                        maxTime = dateVal.getTime();
                    }
                }
            });

            const anchorDate = maxTime > 0 ? new Date(maxTime) : new Date();
            anchorDate.setHours(23, 59, 59, 999);

            validDates.forEach(dateVal => {
                const diff = Math.floor((anchorDate.getTime() - dateVal.getTime()) / (1000 * 60 * 60 * 24));
                if (diff >= 0 && diff < 7) {
                    counts[6 - diff]++;
                }
            });

            setStatsData(prev => ({ ...prev, donations: validated.length, chart: counts, anchorDate: anchorDate }));
        });

        const unsubCenters = onSnapshot(collection(db, "centers"), (snap) => {
            const activeCenters = snap.docs.filter(d => d.data().status !== "Inactif").length;
            setStatsData(prev => ({ ...prev, centersCount: activeCenters }));
        });

        const unsubTrucks = onSnapshot(collection(db, "trucks"), (snap) => {
            setAllTrucks(snap.docs.map(d => d.data()));
        });

        const unsubRequests = onSnapshot(collection(db, "bloodRequests"), (snap) => {
            const active = snap.docs.filter(d => {
                const s = d.data().status;
                return s === "En attente" || s === "ACTIVE";
            }).length;
            setStatsData(prev => ({ ...prev, requests: active }));
        });

        return () => {
            unsubDonations();
            unsubCenters();
            unsubTrucks();
            unsubRequests();
        };
    }, []);

    const toggleDarkMode = () => {
        if (document.documentElement.classList.contains('dark')) {
            document.documentElement.classList.remove('dark');
            localStorage.theme = 'light';
        } else {
            document.documentElement.classList.add('dark');
            localStorage.theme = 'dark';
        }
    };

    // --- LOGIQUE DÉCONNEXION ---
    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/');
        } catch (error) {
            console.error("Erreur déconnexion:", error);
        }
    };

    // --- LOGIQUE VALIDATION ET CHANGEMENT MDP ---
    const handleSubmitPassword = async (e) => {
        e.preventDefault();
        setError('');

        if (newPassword.length < 6) {
            setError(t('profile.passwordLengthError') || 'Min 6 characters');
            return;
        }
        if (newPassword !== confirmPassword) {
            setError(t('profile.passwordMatchError') || 'Passwords do not match');
            return;
        }

        try {
            if (auth.currentUser) {
                await updatePassword(auth.currentUser, newPassword);
                alert(t('profile.passwordUpdated'));
                handleLogout();
            }
        } catch (err) {
            if (err.code === 'auth/requires-recent-login') {
                alert(t('profile.securityNotice'));
                handleLogout();
            } else {
                setError("Erreur : " + err.message);
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 p-4 md:p-8 font-sans transition-colors duration-300">
            <div className="max-w-5xl mx-auto">

                {/* --- HEADER PROFIL --- */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-sm mb-8 flex flex-col md:flex-row justify-between items-center gap-6 border border-gray-100 dark:border-slate-800">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 md:w-20 md:h-20 bg-red-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-red-200 dark:shadow-none">
                            <User size={35} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-gray-800 dark:text-white">
                                {userEmail === 'admin@bloodlink.dz' ? (language === 'fr' ? "Administrateur" : "Administrator") : (language === 'fr' ? "Responsable Collecte" : "Collection Manager")}
                            </h1>
                            <p className="text-gray-500 dark:text-gray-400 font-bold flex items-center gap-2 mt-1">
                                <LayoutDashboard size={18} className="text-red-500" />
                                {role === 'SUPERADMIN' ? (
                                    `SuperAdmin | ${userName}`
                                ) : role === 'CENTER' ? (
                                    `${language === 'fr' ? 'Hopital : Centre de Transfusion' : 'Hospital: Blood Center'} | ${userName}`
                                ) : (
                                    `${language === 'fr' ? 'Camion de Collecte' : 'Mobile Unit'} | ${userName}`
                                )}
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-3 w-full md:w-auto relative">
                        <div className="relative flex-1 md:flex-none">
                            <button
                                onClick={() => {
                                    setShowSettings(!showSettings);
                                    setIsChangingPassword(false);
                                }}
                                className={`w-full md:w-auto p-3 rounded-xl transition-all flex justify-center ${showSettings ? 'bg-gray-900 dark:bg-red-600 text-white shadow-lg' : 'bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300'}`}
                            >
                                <Settings size={22} className={showSettings ? "rotate-90 transition-transform duration-300" : ""} />
                            </button>

                            {showSettings && (
                                <div className="absolute right-0 mt-3 w-72 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-700 py-2 z-50 animate-in fade-in zoom-in duration-200">
                                    {!isChangingPassword ? (
                                        <>
                                            <p className="px-4 py-2 text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest border-b border-gray-50 dark:border-slate-700">{t('profile.settings')}</p>
                                            <button
                                                onClick={() => setIsChangingPassword(true)}
                                                className="w-full px-4 py-3 flex items-center gap-3 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-red-50 dark:hover:bg-slate-700 hover:text-red-600 transition-colors text-left"
                                            >
                                                <Key size={18} /> {t('profile.changePass')}
                                            </button>
                                            <button
                                                onClick={toggleDarkMode}
                                                className="w-full px-4 py-3 flex items-center gap-3 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-red-50 dark:hover:bg-slate-700 hover:text-red-600 transition-colors text-left"
                                            >
                                                <Moon size={18} /> {t('profile.darkMode')}
                                            </button>
                                            
                                            {/* SELECTEUR DE LANGUE */}
                                            <div className="px-4 py-3 flex items-center justify-between border-t border-gray-50 dark:border-slate-700">
                                                <div className="flex items-center gap-3 text-sm font-bold text-gray-700 dark:text-gray-200">
                                                    <Globe size={18} /> {t('profile.language')}
                                                </div>
                                                <div className="flex bg-gray-100 dark:bg-slate-900 rounded-lg p-1">
                                                    <button 
                                                        onClick={() => setLanguage('fr')}
                                                        className={`px-3 py-1 rounded-md text-[10px] font-black transition-all ${language === 'fr' ? 'bg-white dark:bg-red-600 shadow-sm text-red-600 dark:text-white' : 'text-gray-400'}`}
                                                    >FR</button>
                                                    <button 
                                                        onClick={() => setLanguage('en')}
                                                        className={`px-3 py-1 rounded-md text-[10px] font-black transition-all ${language === 'en' ? 'bg-white dark:bg-red-600 shadow-sm text-red-600 dark:text-white' : 'text-gray-400'}`}
                                                    >EN</button>
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="p-4">
                                            <div className="flex justify-between items-center mb-4">
                                                <h4 className="font-black text-gray-800 dark:text-white text-sm">{t('profile.changePass')}</h4>
                                                <button onClick={() => setIsChangingPassword(false)} className="text-gray-400 hover:text-red-500">
                                                    <X size={18} />
                                                </button>
                                            </div>
                                            <form onSubmit={handleSubmitPassword} className="space-y-3">
                                                <input
                                                    type="password"
                                                    placeholder={language === 'fr' ? "Nouveau mot de passe" : "New password"}
                                                    className="w-full p-2 bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-700 rounded-lg text-sm text-gray-800 dark:text-white focus:outline-none focus:border-red-500"
                                                    value={newPassword}
                                                    onChange={(e) => setNewPassword(e.target.value)}
                                                    required
                                                />
                                                <input
                                                    type="password"
                                                    placeholder="Confirmer"
                                                    className="w-full p-2 bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-700 rounded-lg text-sm text-gray-800 dark:text-white focus:outline-none focus:border-red-500"
                                                    value={confirmPassword}
                                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                                    required
                                                />
                                                {error && <p className="text-[10px] text-red-500 font-bold">{error}</p>}
                                                <button
                                                    type="submit"
                                                    className="w-full py-2 bg-red-600 text-white rounded-lg text-sm font-black hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                                                >
                                                    <CheckCircle2 size={16} /> {language === 'fr' ? "Valider" : "Submit"}
                                                </button>
                                            </form>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => { if(window.confirm(t('profile.logoutConfirm'))) handleLogout() }}
                            className="flex-[2] md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 dark:bg-red-600 text-white hover:bg-red-600 dark:hover:bg-red-700 rounded-xl font-bold transition-all shadow-lg"
                        >
                            <LogOut size={20} /> {t('sidebar.logout')}
                        </button>
                    </div>
                </div>

                {/* --- SECTION STATISTIQUES --- */}
                <div className="space-y-6">
                    <h3 className="text-xl font-black text-gray-800 dark:text-white flex items-center gap-2 mb-4">
                        <BarChart3 className="text-red-600" /> {t('profile.stats')}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800">
                            <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg flex items-center justify-center mb-4">
                                <TrendingUp size={20} />
                            </div>
                            <p className="text-gray-500 dark:text-slate-400 font-medium text-sm">{t('profile.harvested')}</p>
                            <h4 className="text-3xl font-black text-gray-800 dark:text-white mt-1">
                                {(statsData.donations * 0.45).toFixed(1)}L
                            </h4>
                            <p className="text-xs text-green-500 font-bold mt-2">↑ Basé sur {statsData.donations} dons</p>
                        </div>

                        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800">
                            <div className="w-10 h-10 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg flex items-center justify-center mb-4">
                                <Truck size={20} />
                            </div>
                            <p className="text-gray-500 dark:text-slate-400 font-medium text-sm">{t('profile.activePoints')}</p>
                            <h4 className="text-3xl font-black text-gray-800 dark:text-white mt-1">{String(statsData.centersCount + activeTrucksCount).padStart(2, '0')}</h4>
                            <p className="text-xs text-gray-400 dark:text-slate-500 mt-2">{language === 'fr' ? 'Centres enregistrés' : 'Registered centers'}</p>
                        </div>

                        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800">
                            <div className="w-10 h-10 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg flex items-center justify-center mb-4">
                                <Calendar size={20} />
                            </div>
                            <p className="text-gray-500 dark:text-slate-400 font-medium text-sm">{t('profile.campaigns')}</p>
                            <h4 className="text-3xl font-black text-gray-800 dark:text-white mt-1">{statsData.requests}</h4>
                            <p className="text-xs text-purple-500 font-bold mt-2">{language === 'fr' ? 'SOS en cours' : 'Active SOS'}</p>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-[40px] p-8 shadow-sm border border-gray-100 dark:border-slate-800">
                        <div className="flex justify-between items-center mb-8">
                            <p className="font-black text-gray-800 dark:text-white text-lg">{t('profile.mobileActivity')}</p>
                            <span className="text-sm bg-gray-100 dark:bg-slate-800 px-3 py-1 rounded-full text-gray-500 dark:text-slate-400 font-bold">{language === 'fr' ? '7 derniers jours' : 'Last 7 days'}</span>
                        </div>

                        <div className="space-y-4 mt-6">
                            {statsData.chart.map((val, i) => {
                                const max = Math.max(...statsData.chart, 1);
                                const percent = (val / max) * 100;
                                
                                const d = statsData.anchorDate ? new Date(statsData.anchorDate) : new Date();
                                d.setDate(d.getDate() - (6 - i));
                                const dayIndex = d.getDay();
                                const label = (language === 'fr' ? ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'] : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'])[dayIndex];
                                
                                return (
                                    <div key={i} className="flex items-center gap-4 group">
                                        <span className="w-24 text-right text-[10px] md:text-xs font-black text-gray-500 dark:text-slate-400 uppercase tracking-widest group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                                            {label}
                                        </span>
                                        <div className="flex-1 h-3 md:h-4 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden relative shadow-inner">
                                            <div 
                                                className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full transition-all duration-1000 ease-out relative overflow-hidden group-hover:from-red-500 group-hover:to-red-300"
                                                style={{ width: `${val > 0 ? Math.max(3, percent) : 0}%` }}
                                            >
                                                <div className="absolute inset-0 bg-white/20 w-full transform -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
                                            </div>
                                        </div>
                                        <span className="w-12 text-xs md:text-sm font-black text-gray-800 dark:text-white">
                                            {val} {language === 'fr' ? 'dons' : 'dons'}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;