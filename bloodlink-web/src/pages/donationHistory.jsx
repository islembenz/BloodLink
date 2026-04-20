import React, { useState, useMemo } from 'react';

// ─── Données fictives (à remplacer par Firestore plus tard) ───────────────────
const MOCK_DONATIONS = [
  { id: 1,  donor: "Amine Test",      bloodType: "O+",  city: "Béjaïa",      hospital: "CHU Béjaïa",        date: "2026-01-12", status: "Validé",    phone: "0550123456" },
  { id: 2,  donor: "Samy Kader",      bloodType: "AB-", city: "Alger",        hospital: "CHU Mustapha",      date: "2026-04-05", status: "En attente",phone: "0661987654" },
  { id: 3,  donor: "Islem Benz",      bloodType: "B+",  city: "Oran",         hospital: "CHU Oran",          date: "2025-12-20", status: "Validé",    phone: "0770112233" },
  { id: 4,  donor: "Sara Hamdi",      bloodType: "A+",  city: "Constantine",  hospital: "CHU Constantine",   date: "2026-02-14", status: "Validé",    phone: "0561223344" },
  { id: 5,  donor: "Karim Djoudi",    bloodType: "O-",  city: "Alger",        hospital: "Clinique El Azhar", date: "2026-03-01", status: "Rejeté",    phone: "0790334455" },
  { id: 6,  donor: "Nadia Yousfi",    bloodType: "A-",  city: "Béjaïa",      hospital: "CHU Béjaïa",        date: "2026-01-30", status: "Validé",    phone: "0550556677" },
  { id: 7,  donor: "Riad Meziane",    bloodType: "B-",  city: "Tizi Ouzou",   hospital: "CHU Tizi Ouzou",    date: "2026-03-22", status: "Validé",    phone: "0662778899" },
  { id: 8,  donor: "Amina Bouras",    bloodType: "AB+", city: "Annaba",       hospital: "CHU Annaba",        date: "2026-04-10", status: "En attente",phone: "0771990011" },
  { id: 9,  donor: "Tarek Slimani",   bloodType: "O+",  city: "Sétif",        hospital: "CHU Sétif",         date: "2025-11-15", status: "Validé",    phone: "0562112233" },
  { id: 10, donor: "Meriem Aissaoui", bloodType: "A+",  city: "Oran",         hospital: "CHU Oran",          date: "2026-02-28", status: "Validé",    phone: "0793334455" },
  { id: 11, donor: "Youcef Brahimi",  bloodType: "B+",  city: "Alger",        hospital: "CHU Mustapha",      date: "2026-01-05", status: "Rejeté",    phone: "0554556677" },
  { id: 12, donor: "Lynda Kaci",      bloodType: "O-",  city: "Constantine",  hospital: "CHU Constantine",   date: "2026-03-18", status: "Validé",    phone: "0665778899" },
];

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const CITIES      = [...new Set(MOCK_DONATIONS.map(d => d.city))].sort();
const HOSPITALS   = [...new Set(MOCK_DONATIONS.map(d => d.hospital))].sort();

// ─── Badge Statut ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const styles = {
    "Validé":      "bg-green-100 text-green-700",
    "En attente":  "bg-yellow-100 text-yellow-700",
    "Rejeté":      "bg-red-100 text-red-700",
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${styles[status] || "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
};

// ─── Carte statistique ────────────────────────────────────────────────────────
const StatCard = ({ label, value, color, icon }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

// ─── Page principale ──────────────────────────────────────────────────────────
const DonationHistory = () => {
  const [search,        setSearch]        = useState("");
  const [filterBlood,   setFilterBlood]   = useState("");
  const [filterCity,    setFilterCity]    = useState("");
  const [filterHospital,setFilterHospital]= useState("");
  const [filterStatus,  setFilterStatus]  = useState("");
  const [filterDateFrom,setFilterDateFrom]= useState("");
  const [filterDateTo,  setFilterDateTo]  = useState("");
  const [sortField,     setSortField]     = useState("date");
  const [sortDir,       setSortDir]       = useState("desc");

  // ── Filtrage + tri ──────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let list = MOCK_DONATIONS.filter(d => {
      const term = search.toLowerCase();
      const matchSearch =
        !term ||
        d.donor.toLowerCase().includes(term) ||
        d.phone.includes(term) ||
        d.city.toLowerCase().includes(term) ||
        d.hospital.toLowerCase().includes(term);

      const matchBlood    = !filterBlood    || d.bloodType === filterBlood;
      const matchCity     = !filterCity     || d.city      === filterCity;
      const matchHospital = !filterHospital || d.hospital  === filterHospital;
      const matchStatus   = !filterStatus   || d.status    === filterStatus;
      const matchFrom     = !filterDateFrom || d.date >= filterDateFrom;
      const matchTo       = !filterDateTo   || d.date <= filterDateTo;

      return matchSearch && matchBlood && matchCity && matchHospital && matchStatus && matchFrom && matchTo;
    });

    list.sort((a, b) => {
      let va = a[sortField], vb = b[sortField];
      if (typeof va === "string") va = va.toLowerCase();
      if (typeof vb === "string") vb = vb.toLowerCase();
      if (va < vb) return sortDir === "asc" ? -1 :  1;
      if (va > vb) return sortDir === "asc" ?  1 : -1;
      return 0;
    });

    return list;
  }, [search, filterBlood, filterCity, filterHospital, filterStatus, filterDateFrom, filterDateTo, sortField, sortDir]);

  // ── Stats rapides ───────────────────────────────────────────────────────────
  const totalValidated  = filtered.filter(d => d.status === "Validé").length;
  const totalPending    = filtered.filter(d => d.status === "En attente").length;
  const totalRejected   = filtered.filter(d => d.status === "Rejeté").length;

  // ── Tri colonne ─────────────────────────────────────────────────────────────
  const handleSort = (field) => {
    if (sortField === field) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("desc"); }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <span className="ml-1 text-gray-300">↕</span>;
    return <span className="ml-1 text-red-500">{sortDir === "asc" ? "↑" : "↓"}</span>;
  };

  // ── Réinitialisation ────────────────────────────────────────────────────────
  const resetFilters = () => {
    setSearch(""); setFilterBlood(""); setFilterCity("");
    setFilterHospital(""); setFilterStatus("");
    setFilterDateFrom(""); setFilterDateTo("");
  };

  const hasActiveFilters = search || filterBlood || filterCity || filterHospital || filterStatus || filterDateFrom || filterDateTo;

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">

      {/* ── HEADER ──────────────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Historique des Dons</h1>
          <p className="text-gray-500 mt-1">Consultez et filtrez tous les dons enregistrés</p>
        </div>
        <div className="flex gap-3">
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="border border-gray-300 hover:bg-gray-100 text-gray-600 px-4 py-2.5 rounded-lg font-medium transition text-sm"
            >
              ✕ Réinitialiser les filtres
            </button>
          )}
          <button className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg font-semibold transition shadow-sm text-sm">
            📥 Exporter CSV
          </button>
        </div>
      </div>

      {/* ── STATS ───────────────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Dons affichés" value={filtered.length}  color="bg-blue-50"   icon="📋" />
        <StatCard label="Validés"       value={totalValidated}   color="bg-green-50"  icon="✅" />
        <StatCard label="En attente"    value={totalPending}     color="bg-yellow-50" icon="⏳" />
        <StatCard label="Rejetés"       value={totalRejected}    color="bg-red-50"    icon="❌" />
      </div>

      {/* ── FILTRES ─────────────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto bg-white p-5 rounded-xl shadow-sm border border-gray-100 mb-6">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Filtres de recherche</p>

        {/* Ligne 1 */}
        <div className="flex flex-wrap gap-4 mb-4">
          {/* Recherche libre */}
          <div className="flex-1 min-w-[260px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">🔍 Recherche libre</label>
            <input
              type="text"
              value={search}
              placeholder="Nom du donneur, téléphone, ville, hôpital..."
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* Groupe sanguin */}
          <div className="w-44">
            <label className="block text-sm font-medium text-gray-700 mb-1">🩸 Groupe sanguin</label>
            <select
              value={filterBlood}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
              onChange={e => setFilterBlood(e.target.value)}
            >
              <option value="">Tous</option>
              {BLOOD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          {/* Statut */}
          <div className="w-44">
            <label className="block text-sm font-medium text-gray-700 mb-1">📌 Statut</label>
            <select
              value={filterStatus}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
              onChange={e => setFilterStatus(e.target.value)}
            >
              <option value="">Tous</option>
              <option value="Validé">Validé</option>
              <option value="En attente">En attente</option>
              <option value="Rejeté">Rejeté</option>
            </select>
          </div>
        </div>

        {/* Ligne 2 */}
        <div className="flex flex-wrap gap-4">
          {/* Ville */}
          <div className="w-48">
            <label className="block text-sm font-medium text-gray-700 mb-1">📍 Ville</label>
            <select
              value={filterCity}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
              onChange={e => setFilterCity(e.target.value)}
            >
              <option value="">Toutes</option>
              {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Hôpital */}
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">🏥 Hôpital / Clinique</label>
            <select
              value={filterHospital}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
              onChange={e => setFilterHospital(e.target.value)}
            >
              <option value="">Tous</option>
              {HOSPITALS.map(h => <option key={h} value={h}>{h}</option>)}
            </select>
          </div>

          {/* Date de */}
          <div className="w-44">
            <label className="block text-sm font-medium text-gray-700 mb-1">📅 Date de</label>
            <input
              type="date"
              value={filterDateFrom}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
              onChange={e => setFilterDateFrom(e.target.value)}
            />
          </div>

          {/* Date à */}
          <div className="w-44">
            <label className="block text-sm font-medium text-gray-700 mb-1">📅 Date à</label>
            <input
              type="date"
              value={filterDateTo}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
              onChange={e => setFilterDateTo(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* ── TABLEAU ─────────────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <span className="text-sm text-gray-500">
            <span className="font-semibold text-gray-800">{filtered.length}</span> résultat{filtered.length !== 1 ? "s" : ""} trouvé{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {[
                  { key: "donor",     label: "DONNEUR"   },
                  { key: "bloodType", label: "GROUPE",   center: true },
                  { key: "city",      label: "VILLE"     },
                  { key: "hospital",  label: "HÔPITAL"   },
                  { key: "date",      label: "DATE"      },
                  { key: "status",    label: "STATUT"    },
                ].map(col => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key)}
                    className={`px-5 py-4 text-xs font-bold text-gray-500 cursor-pointer select-none hover:text-gray-800 transition ${col.center ? "text-center" : ""}`}
                  >
                    {col.label}<SortIcon field={col.key} />
                  </th>
                ))}
                <th className="px-5 py-4 text-xs font-bold text-gray-500 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(don => (
                <tr key={don.id} className="hover:bg-red-50/30 transition">
                  {/* Donneur */}
                  <td className="px-5 py-4">
                    <div className="font-semibold text-gray-900 text-sm">{don.donor}</div>
                    <div className="text-xs text-gray-400">{don.phone}</div>
                  </td>
                  {/* Groupe */}
                  <td className="px-5 py-4 text-center">
                    <span className="inline-block w-10 py-1 rounded bg-red-100 text-red-700 font-bold text-xs text-center">
                      {don.bloodType}
                    </span>
                  </td>
                  {/* Ville */}
                  <td className="px-5 py-4 text-sm text-gray-600">{don.city}</td>
                  {/* Hôpital */}
                  <td className="px-5 py-4 text-sm text-gray-600">{don.hospital}</td>
                  {/* Date */}
                  <td className="px-5 py-4 text-sm text-gray-600">
                    {new Date(don.date).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })}
                  </td>
                  {/* Statut */}
                  <td className="px-5 py-4">
                    <StatusBadge status={don.status} />
                  </td>
                  {/* Actions */}
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <button className="text-blue-600 hover:text-blue-800 font-medium text-sm mr-3 transition">
                      Détails
                    </button>
                    <button className="text-red-600 hover:text-red-800 font-medium text-sm transition">
                      Contacter
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Message vide */}
        {filtered.length === 0 && (
          <div className="p-16 text-center">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-gray-500 font-medium">Aucun don trouvé avec ces critères.</p>
            <button onClick={resetFilters} className="mt-4 text-red-600 hover:underline text-sm font-medium">
              Réinitialiser les filtres
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DonationHistory;
