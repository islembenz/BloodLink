import React, { useState, useEffect, useMemo } from 'react';
import { 
  Droplet, 
  Users, 
  ClipboardCheck, 
  Activity, 
  TrendingUp, 
  Calendar,
  Heart,
  Download,
  MapPin
} from 'lucide-react';
import { donationService } from '../api/donationService';
import { db } from '../firebaseConfig';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { useLanguage } from '../context/LanguageContext';
import * as XLSX from 'xlsx';

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

const Dashboard = () => {
  const { t, language } = useLanguage();
  const [donations, setDonations] = useState([]);
  const [usersCount, setUsersCount] = useState(0);
  const [requestsCount, setRequestsCount] = useState(0);
  const [centersCount, setCentersCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('ALL'); // ALL, MONTH, YEAR

  useEffect(() => {
    const unsubDonations = donationService.subscribeToDonations((data) => {
      setDonations(data);
      setLoading(false);
    });

    const unsubUsers = onSnapshot(query(collection(db, "users")), (snap) => {
      setUsersCount(snap.size);
    });

    const unsubRequests = onSnapshot(collection(db, "requests"), (snap) => {
      setRequestsCount(snap.size);
    });

    const unsubCenters = onSnapshot(collection(db, "centers"), (snap) => {
      setCentersCount(snap.size);
    });

    return () => {
      unsubDonations();
      unsubUsers();
      unsubRequests();
      unsubCenters();
    };
  }, []);

  const stats = useMemo(() => {
    const now = new Date();
    const filteredDonations = donations.filter(d => {
      if (period === 'ALL') return true;
      const dDate = new Date(d.date);
      if (period === 'MONTH') return dDate.getMonth() === now.getMonth() && dDate.getFullYear() === now.getFullYear();
      if (period === 'YEAR') return dDate.getFullYear() === now.getFullYear();
      return true;
    });

    const validated = filteredDonations.filter(d => d.status === "Validé" || d.status === "COMPLETED");
    
    const byType = {};
    BLOOD_TYPES.forEach(t => byType[t] = 0);
    validated.forEach(d => {
      if (byType[d.bloodType] !== undefined) {
        byType[d.bloodType]++;
      }
    });

    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const mLabel = d.toLocaleString(language === 'fr' ? 'fr-FR' : 'en-US', { month: 'short' });
      const mKey = d.toISOString().slice(0, 7);
      const count = donations.filter(don => (don.status === "Validé" || don.status === "COMPLETED") && don.date.startsWith(mKey)).length;
      months.push({ label: mLabel, count });
    }

    const totalVolume = validated.length * 0.45;
    const livesSaved = validated.length * 3;

    const cityMap = {};
    validated.forEach(d => {
      cityMap[d.city] = (cityMap[d.city] || 0) + 1;
    });
    const topCities = Object.entries(cityMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      totalValidated: validated.length,
      totalVolume: totalVolume.toFixed(1),
      livesSaved,
      byType,
      months,
      topCities,
      totalRequests: filteredDonations.length
    };
  }, [donations, period, language]);

  const handleExportData = () => {
    const data = [
      [t('dashboard.title').toUpperCase()],
      [`${language === 'fr' ? 'Période' : 'Period'}: ${period}`],
      [`${language === 'fr' ? 'Date de génération' : 'Generation Date'}: ${new Date().toLocaleString()}`],
      [],
      [t('dashboard.bloodBreakdown').toUpperCase()],
      [language === 'fr' ? "Groupe Sanguin" : "Blood Type", language === 'fr' ? "Nombre de Dons" : "Donations Count"],
      ...BLOOD_TYPES.map(type => [type, stats.byType[type]]),
      [],
      [t('dashboard.geoAnalysis').toUpperCase()],
      [language === 'fr' ? "Ville" : "City", language === 'fr' ? "Nombre de Dons" : "Donations Count"],
      ...stats.topCities.map(([city, count]) => [city, count]),
      [],
      [t('dashboard.timeTrends').toUpperCase()],
      [language === 'fr' ? "Mois" : "Month", language === 'fr' ? "Nombre de Dons" : "Donations Count"],
      ...stats.months.map(m => [m.label, m.count])
    ];

    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "BloodLink_Report");
    XLSX.writeFile(wb, `BloodLink_Report_${period}_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  const maxTypeCount = Math.max(...Object.values(stats.byType), 1);
  const maxMonthCount = Math.max(...stats.months.map(m => m.count), 1);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
      <div className="p-8 bg-gray-50 dark:bg-slate-950 min-h-screen font-sans transition-colors duration-300">
          <div className="max-w-7xl mx-auto">
              <header className="mb-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                  <div>
                      <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">{t('dashboard.title')}</h1>
                      <p className="text-gray-500 dark:text-slate-400 mt-2 font-medium">{t('dashboard.subtitle')}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 bg-white dark:bg-slate-900 p-2 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800">
                      {['ALL', 'MONTH', 'YEAR'].map((p) => (
                          <button
                              key={p}
                              onClick={() => setPeriod(p)}
                              className={`px-6 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                                  period === p
                                      ? 'bg-red-600 text-white shadow-lg shadow-red-200 dark:shadow-none'
                                      : 'text-gray-400 dark:text-slate-500 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-300'
                              }`}
                          >
                              {p === 'ALL' ? t('dashboard.historyGlobal') : p === 'MONTH' ? t('dashboard.thisMonth') : t('dashboard.thisYear')}
                          </button>
                      ))}
                      <div className="w-px h-8 bg-gray-100 dark:bg-slate-800 mx-2 hidden md:block" />
                      <button
                          onClick={handleExportData}
                          className="flex items-center gap-2 px-6 py-2.5 rounded-2xl text-xs font-bold bg-gray-900 dark:bg-red-600 text-white hover:bg-black dark:hover:bg-red-700 transition-all shadow-lg active:scale-95"
                      >
                          <Download size={14} /> EXCEL (.xlsx)
                      </button>
                  </div>
              </header>

              {/* KPI Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
                  <KPICard
                      title={t('dashboard.validatedDonations')}
                      value={stats.totalValidated}
                      icon={<ClipboardCheck size={20} />}
                      color="text-green-600 dark:text-green-400"
                      bgColor="bg-green-50 dark:bg-green-900/20"
                      subtext={`${stats.totalValidated > 0 ? ((stats.totalValidated / stats.totalRequests) * 100).toFixed(0) : 0}% success`}
                  />
                  <KPICard
                      title={language === 'fr' ? "Besoins Actifs" : "Active Needs"}
                      value={requestsCount}
                      icon={<Activity size={20} />}
                      color="text-orange-600 dark:text-orange-400"
                      bgColor="bg-orange-50 dark:bg-orange-900/20"
                      subtext={language === 'fr' ? "SOS en cours" : "SOS ongoing"}
                  />
                  <KPICard
                      title={t('dashboard.harvestedVolume')}
                      value={`${stats.totalVolume}L`}
                      icon={<Droplet size={20} />}
                      color="text-red-600 dark:text-red-400"
                      bgColor="bg-red-50 dark:bg-red-900/20"
                      subtext="Est. 450ml/don"
                  />
                  <KPICard
                      title={language === 'fr' ? "Établissements" : "Facilities"}
                      value={centersCount}
                      icon={<MapPin size={20} />}
                      color="text-blue-600 dark:text-blue-400"
                      bgColor="bg-blue-50 dark:bg-blue-900/20"
                      subtext={language === 'fr' ? "Centres & Unités" : "Centers & Units"}
                  />
                  <KPICard
                      title={t('dashboard.donors')}
                      value={usersCount}
                      icon={<Users size={20} />}
                      color="text-purple-600 dark:text-purple-400"
                      bgColor="bg-purple-50 dark:bg-purple-900/20"
                      subtext="BloodLink Users"
                  />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white dark:bg-slate-900 rounded-[40px] shadow-sm border border-gray-100 dark:border-slate-800 p-10">
                      <div className="flex items-center justify-between mb-12">
                          <div>
                              <h2 className="text-2xl font-black text-gray-900 dark:text-white">{t('dashboard.bloodBreakdown')}</h2>
                              <p className="text-sm text-gray-400 dark:text-slate-500 mt-1 font-medium">{language === 'fr' ? 'Besoins et collectes par groupe' : 'Needs and collections by group'}</p>
                          </div>
                          <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-2xl">
                              <Activity className="text-red-500 dark:text-red-400" size={24} />
                          </div>
                      </div>

                      <div className="flex items-end justify-between h-64 gap-2">
                          {BLOOD_TYPES.map(type => {
                              const count = stats.byType[type];
                              const height = (count / maxTypeCount) * 100;
                              return (
                                  <div key={type} className="flex flex-col items-center group flex-1">
                                      <div className="relative w-full max-w-[40px] flex flex-col items-center justify-end h-52">
                                          <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-gray-900 dark:bg-slate-800 text-white text-[10px] py-1.5 px-3 rounded-full font-bold shadow-xl border dark:border-slate-700">
                                              {count}
                                          </div>
                                          <div
                                              className="w-full bg-red-500 dark:bg-red-600 rounded-t-2xl transition-all duration-700 ease-out group-hover:bg-red-600 dark:group-hover:bg-red-500 group-hover:shadow-lg dark:group-hover:shadow-red-900/40"
                                              style={{ height: `${height}%`, minHeight: count > 0 ? '6px' : '0px' }}
                                          />
                                      </div>
                                      <span className="mt-4 text-[11px] font-black text-gray-400 dark:text-slate-500 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">{type}</span>
                                  </div>
                              );
                          })}
                      </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-[40px] shadow-sm border border-gray-100 dark:border-slate-800 p-10">
                      <div className="flex items-center justify-between mb-12">
                          <div>
                              <h2 className="text-2xl font-black text-gray-900 dark:text-white">{t('dashboard.timeTrends')}</h2>
                              <p className="text-sm text-gray-400 dark:text-slate-500 mt-1 font-medium">{language === 'fr' ? 'Évolution de la collecte (6 mois)' : 'Collection trend (6 months)'}</p>
                          </div>
                          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-2xl">
                              <TrendingUp className="text-blue-500 dark:text-blue-400" size={24} />
                          </div>
                      </div>

                      <div className="flex items-end justify-between h-64 gap-4 px-4">
                          {stats.months.map((m, i) => {
                              const height = (m.count / maxMonthCount) * 100;
                              return (
                                  <div key={i} className="flex flex-col items-center group flex-1">
                                      <div className="relative w-full max-w-[48px] flex flex-col items-center justify-end h-52">
                                          <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-blue-900 dark:bg-slate-800 text-white text-[10px] py-1.5 px-3 rounded-full font-bold shadow-xl border dark:border-slate-700">
                                              {m.count}
                                          </div>
                                          <div
                                              className="w-full bg-blue-500 dark:bg-blue-600 rounded-t-2xl transition-all duration-700 ease-out group-hover:bg-blue-600 dark:group-hover:bg-blue-500 group-hover:shadow-lg dark:group-hover:shadow-blue-900/40"
                                              style={{ height: `${height}%`, minHeight: m.count > 0 ? '6px' : '0px' }}
                                          />
                                      </div>
                                      <span className="mt-4 text-[11px] font-black text-gray-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors uppercase tracking-widest">{m.label}</span>
                                  </div>
                              );
                          })}
                      </div>
                  </div>
              </div>

              <div className="mt-8 bg-white dark:bg-slate-900 rounded-[40px] shadow-sm border border-gray-100 dark:border-slate-800 p-10 transition-colors duration-300">
                  <div className="flex items-center gap-4 mb-8">
                      <MapPin className="text-gray-300 dark:text-slate-700" size={24} />
                      <h2 className="text-2xl font-black text-gray-900 dark:text-white">{t('dashboard.geoAnalysis')}</h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6">
                      {stats.topCities.map(([city, count], idx) => (
                          <div key={city} className="bg-gray-50/50 dark:bg-slate-950/50 rounded-[30px] p-6 border border-gray-100 dark:border-slate-800 hover:border-red-200 dark:hover:border-red-900/40 transition-colors group">
                              <div className="flex items-center justify-between mb-4">
                                  <span className="text-[10px] font-black text-gray-300 dark:text-slate-600 group-hover:text-red-300 transition-colors">CITY-0{idx+1}</span>
                                  <div className="w-2 h-2 rounded-full bg-red-400 dark:bg-red-500 shadow-[0_0_8px_rgba(248,113,113,0.4)]" />
                              </div>
                              <p className="text-sm font-black text-gray-800 dark:text-slate-200 mb-1 truncate">{city}</p>
                              <div className="flex items-baseline gap-1">
                                  <p className="text-2xl font-black text-gray-900 dark:text-white">{count}</p>
                                  <span className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase">{language === 'fr' ? 'dons' : 'donations'}</span>
                              </div>
                          </div>
                      ))}
                      {stats.topCities.length === 0 && (
                          <div className="col-span-full py-10 text-center text-gray-400 dark:text-slate-600 font-medium italic">
                              {language === 'fr' ? 'Aucune donnée géographique disponible.' : 'No geographic data available.'}
                          </div>
                      )}
                  </div>
              </div>
          </div>
      </div>
  );
};

const KPICard = ({ title, value, icon, color, bgColor, subtext }) => (
  <div className="bg-white dark:bg-slate-900 rounded-[32px] p-8 border border-gray-100 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 group">
    <div className="flex justify-between items-start mb-6">
      <div className={`p-4 rounded-2xl ${bgColor} ${color} transition-transform group-hover:scale-110`}>
        {icon}
      </div>
      <div className="flex flex-col items-end">
        <span className="text-[10px] font-black text-gray-300 dark:text-slate-600 uppercase tracking-widest">Analytics</span>
        <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1 animate-pulse" />
      </div>
    </div>
    <p className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-1">{title}</p>
    <p className="text-3xl font-black text-gray-900 dark:text-white mb-2">{value}</p>
    <p className="text-[10px] font-bold text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-800 px-2 py-1 rounded-lg w-fit">{subtext}</p>
  </div>
);

export default Dashboard;
