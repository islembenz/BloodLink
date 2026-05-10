import React, { useState, useEffect, useMemo } from 'react';
import { 
    Users, Search, Mail, Droplet, Award, 
    Heart, Download, Phone, X, Activity, Calendar, Trash2
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { userService } from '../api/userService';
import { donationService } from '../api/donationService';
import { useLanguage } from '../context/LanguageContext';

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

const normalizeStatus = (raw) => {
    if (!raw) return "En attente";
    const clean = String(raw).trim().toUpperCase();
    if (["VALIDÉ", "VALIDE", "COMPLETED", "VALIDATED", "ACCEPTED"].includes(clean)) return "Validé";
    return "Autre";
};

const UserManagement = () => {
    const { language } = useLanguage();
    const [users, setUsers] = useState([]);
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filter States
    const [filterType, setFilterType] = useState('ALL'); 
    const [bloodFilter, setBloodFilter] = useState([]);
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("name");

    useEffect(() => {
        let isMounted = true;
        const unsubUsers = userService.subscribeToUsers((data) => {
            if (isMounted) { setUsers(data); setLoading(false); }
        });
        const unsubDonations = donationService.subscribeToDonations((data) => {
            if (isMounted) setDonations(data);
        });
        return () => { isMounted = false; unsubUsers(); unsubDonations(); };
    }, []);

    const usersWithStats = useMemo(() => {
        return users.map(u => {
            const uid = u.id || u.uid || u.userId;
            const userDonations = donations.filter(d => d.donorId === uid && (normalizeStatus(d.status) === "Validé"));
            const score = u.score || u.points || 0;
            const actualDonationCount = userDonations.length;
            let regTime = 0;
            if (u.createdAt) {
                if (u.createdAt.seconds) regTime = u.createdAt.seconds * 1000;
                else regTime = new Date(u.createdAt).getTime();
            }
            return {
                ...u,
                id: uid,
                donationCount: actualDonationCount,
                score: score,
                registrationDate: regTime || 0,
                searchString: `${u.fullName || ''} ${u.displayName || ''} ${u.email || ''} ${u.phone || u.phoneNumber || ''} ${u.city || ''}`.toLowerCase()
            };
        });
    }, [users, donations]);

    const stats = useMemo(() => {
        const total = usersWithStats.length;
        const donors = usersWithStats.filter(u => u.donationCount > 0).length;
        const now = new Date();
        const newThisMonth = usersWithStats.filter(u => {
            if (!u.registrationDate) return false;
            const d = new Date(u.registrationDate);
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        }).length;
        return { total, donors, newThisMonth };
    }, [usersWithStats]);

    const filteredAndSortedUsers = useMemo(() => {
        const query = search.toLowerCase().trim();
        let result = usersWithStats.filter(u => {
            if (filterType === 'DONORS' && u.donationCount === 0) return false;
            if (filterType === 'NEW' && u.donationCount > 0) return false;
            if (bloodFilter.length > 0 && (!u.bloodType || !bloodFilter.includes(u.bloodType))) return false;
            if (query && !u.searchString.includes(query)) return false;
            return true;
        });
        return [...result].sort((a, b) => {
            if (sortBy === "name") return (a.fullName || "").localeCompare(b.fullName || "");
            if (sortBy === "donations") return b.donationCount - a.donationCount;
            if (sortBy === "score") return (b.score || 0) - (a.score || 0);
            if (sortBy === "date") return b.registrationDate - a.registrationDate;
            return 0;
        });
    }, [usersWithStats, search, filterType, bloodFilter, sortBy]);

    const handleDelete = async (userId, userName) => {
        if (!window.confirm(`Supprimer définitivement "${userName}" ? Cette action est irréversible.`)) return;
        try {
            await userService.deleteUser(userId);
        } catch (e) {
            alert("Erreur lors de la suppression : " + e.message);
        }
    };

    if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div></div>;

    return (
        <div className="p-4 md:p-6 bg-gray-50 dark:bg-slate-950 min-h-screen font-sans transition-all duration-300">
            <div className="max-w-6xl mx-auto">
                
                {/* Header Affiné */}
                <header className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
                            <Users size={22} className="text-red-600" />
                            {language === 'fr' ? 'Communauté' : 'Community'}
                        </h1>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Gestion des donneurs et membres</p>
                    </div>
                    <button onClick={() => {
                        const dataToExport = filteredAndSortedUsers.map(u => ({
                            "Nom complet": u.fullName || u.displayName || "N/A",
                            "Email": u.email || "N/A",
                            "Téléphone": u.phone || u.phoneNumber || "N/A",
                            "Groupe Sanguin": u.bloodType || "N/A",
                            "Ville": u.city || "N/A",
                            "Nombre de dons": u.donationCount || 0,
                            "Points (Score)": u.score || 0,
                            "Date d'inscription": u.registrationDate ? new Date(u.registrationDate).toLocaleDateString('fr-FR') : "N/A"
                        }));
                        const ws = XLSX.utils.json_to_sheet(dataToExport);
                        const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Donneurs");
                        XLSX.writeFile(wb, "Communauté.xlsx");
                    }} className="flex items-center gap-2 bg-gray-900 dark:bg-slate-800 text-white px-5 py-2.5 rounded-xl text-[10px] font-black hover:bg-black dark:hover:bg-slate-700 transition-all shadow-lg dark:shadow-none">
                        <Download size={14} /> EXPORTER
                    </button>
                </header>

                {/* Stats Affinées */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                    <StatCard icon={<Users size={16} />} label="Membres" value={stats.total} color="blue" />
                    <StatCard icon={<Heart size={16} />} label="Donneurs" value={stats.donors} color="red" subtext={`${((stats.donors / (stats.total || 1)) * 100).toFixed(0)}%`} />
                </div>

                {/* Filtres Affinés */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-gray-100 dark:border-slate-800/50 mb-6 shadow-sm space-y-6">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                            <input type="text" placeholder="Chercher un nom, ville, email..." className="w-full pl-12 pr-4 py-3 rounded-2xl bg-gray-50 dark:bg-slate-950 border-none outline-none dark:text-white font-bold text-sm shadow-inner" value={search} onChange={(e) => setSearch(e.target.value)} />
                        </div>
                        <div className="flex bg-gray-50 dark:bg-slate-950 p-1 rounded-xl border border-gray-100 dark:border-slate-800">
                            {['ALL', 'DONORS', 'NEW'].map(id => (
                                <button key={id} onClick={() => setFilterType(id)} className={`px-5 py-2 rounded-lg text-[10px] font-black transition-all ${filterType === id ? 'bg-white dark:bg-red-600 text-red-600 dark:text-white shadow-md' : 'text-gray-400'}`}>
                                    {id === 'ALL' ? 'TOUS' : id === 'DONORS' ? 'DONNEURS' : 'INSCRITS'}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row justify-between gap-6 pt-4 border-t border-gray-50 dark:border-slate-800">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mr-2">Groupe :</span>
                            {BLOOD_TYPES.map(type => (
                                <button key={type} onClick={() => setBloodFilter(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type])} className={`w-8 h-8 rounded-lg text-[9px] font-black transition-all border ${bloodFilter.includes(type) ? 'bg-red-600 border-red-600 text-white shadow-md shadow-red-600/20' : 'bg-white dark:bg-slate-800 text-gray-400 border-gray-100 dark:border-slate-700 hover:border-red-200 dark:hover:border-red-900/50'}`}>
                                    {type}
                                </button>
                            ))}
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Tri :</span>
                            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="bg-gray-50 dark:bg-slate-950 border-none rounded-lg px-3 py-2 text-[10px] font-bold outline-none dark:text-white cursor-pointer">
                                <option value="name">Nom</option>
                                <option value="donations">Dons</option>
                                <option value="score">Score</option>
                                <option value="date">Inscription</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end mb-4 px-2">
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 px-4 py-2 rounded-xl flex items-center gap-2 shadow-sm">
                        <Search size={16} className="text-red-600 dark:text-red-400" strokeWidth={2.5} />
                        <span className="text-xs md:text-sm font-black text-red-600 dark:text-red-400 tracking-wide">
                            {filteredAndSortedUsers.length} {filteredAndSortedUsers.length > 1 ? 'MEMBRES TROUVÉS' : 'MEMBRE TROUVÉ'}
                        </span>
                    </div>
                </div>

                <div key={`${search}-${filterType}-${bloodFilter.join('')}-${sortBy}`} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredAndSortedUsers.map(user => (
                        <UserCard key={user.id} user={user} language={language} onDelete={() => handleDelete(user.id, user.fullName || 'cet utilisateur')} />
                    ))}
                </div>
                
                {filteredAndSortedUsers.length === 0 && (
                    <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-gray-200 dark:border-slate-800">
                        <p className="text-gray-400 font-bold text-xs">Aucun membre trouvé.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const StatCard = ({ icon, label, value, color, subtext }) => {
    const colors = { blue: "bg-blue-50 text-blue-600", red: "bg-red-50 text-red-600", green: "bg-green-50 text-green-600" };
    return (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
            <div className={`w-8 h-8 ${colors[color]} rounded-xl flex items-center justify-center mb-3`}>{icon}</div>
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{label}</p>
            <div className="flex items-baseline gap-2 mt-1">
                <h4 className="text-xl font-black text-gray-900 dark:text-white">{value}</h4>
                {subtext && <span className="text-[9px] font-bold text-gray-400">{subtext}</span>}
            </div>
        </div>
    );
};

const UserCard = ({ user, language, onDelete }) => {
    const initials = (user.fullName || user.displayName || "?")[0].toUpperCase();
    const isDonor = user.donationCount > 0;
    return (
        <div className="group bg-white dark:bg-slate-900 rounded-2xl p-5 border border-gray-100 dark:border-slate-800 hover:border-red-500/30 transition-all shadow-sm hover:shadow-lg relative overflow-hidden">
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shadow-md ${isDonor ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-400'}`}>{initials}</div>
                    <div>
                        <h3 className="font-bold text-gray-900 dark:text-white text-xs truncate max-w-[120px]">{user.fullName || "Membres"}</h3>
                        <div className="mt-1">
                            {isDonor ? <span className="bg-green-50 text-green-600 text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">Donneur</span> : <span className="bg-purple-50 text-purple-600 text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">Membre</span>}
                        </div>
                    </div>
                </div>
                {user.bloodType && (
                    <div className="flex flex-col items-center bg-red-50 p-2 rounded-xl border border-red-100">
                        <Droplet size={12} className="text-red-600" fill="currentColor" />
                        <span className="text-xs font-black text-red-600">{user.bloodType}</span>
                    </div>
                )}
            </div>
            <div className="space-y-2 mb-4">
                <div className="flex items-center gap-3 text-[11px] font-bold text-gray-500"><Mail size={12} className="text-gray-300" /><span className="truncate">{user.email || "—"}</span></div>
                <div className="flex items-center gap-3 text-[11px] font-bold text-gray-500"><Phone size={12} className="text-gray-300" /><span>{user.phone || user.phoneNumber || "—"}</span></div>
                {user.registrationDate > 0 && (
                    <div className="flex items-center gap-3 text-[11px] font-bold text-gray-500">
                        <Calendar size={12} className="text-gray-300" />
                        <span>Inscrit le {new Date(user.registrationDate).toLocaleDateString('fr-FR')}</span>
                    </div>
                )}
            </div>
            <div className="pt-4 border-t border-gray-50 dark:border-slate-800 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <Heart size={14} className="text-red-500" fill="currentColor" />
                    <span className="text-[11px] font-black text-gray-900 dark:text-white">{user.donationCount} {user.donationCount > 1 ? 'dons' : 'don'}</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 px-3 py-1 rounded-lg text-[9px] font-black text-yellow-700 dark:text-yellow-500 flex items-center gap-1">
                        <Award size={10} />
                        {user.score || 0} pts
                    </div>
                    <button
                        onClick={onDelete}
                        className="w-7 h-7 flex items-center justify-center rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 text-red-500 transition-colors"
                        title="Supprimer ce membre"
                    >
                        <Trash2 size={13} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UserManagement;
