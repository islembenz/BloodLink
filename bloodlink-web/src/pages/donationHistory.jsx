import React, { useState, useMemo, useEffect } from 'react';
import {
  Activity, CheckCircle2, Clock, XCircle, FileText, Printer, ScanLine, XSquare,
  Search, MapPin, Building2, Calendar, Droplet, Download, FilterX, User, ArrowRight
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { donationService } from '../api/donationService';

// ─── Données mockées (Anciennes) ──────────────────────────────────────────────────────────
const MOCK_DONATIONS_OLD = [
  { id: 1, donor: "Amine Test", bloodType: "O+", city: "Béjaïa", hospital: "CHU Béjaïa", date: "2026-01-12", status: "Validé", phone: "0550123456" },
  { id: 2, donor: "Samy Kader", bloodType: "AB-", city: "Alger", hospital: "CHU Mustapha", date: "2026-04-05", status: "En attente", phone: "0661987654" },
  { id: 3, donor: "Islem Benz", bloodType: "B+", city: "Oran", hospital: "CHU Oran", date: "2025-12-20", status: "Validé", phone: "0770112233" },
  { id: 4, donor: "Sara Hamdi", bloodType: "A+", city: "Constantine", hospital: "CHU Constantine", date: "2026-02-14", status: "Validé", phone: "0561223344" },
  { id: 5, donor: "Karim Djoudi", bloodType: "O-", city: "Alger", hospital: "Clinique El Azhar", date: "2026-03-01", status: "Rejeté", phone: "0790334455" },
  { id: 6, donor: "Nadia Yousfi", bloodType: "A-", city: "Béjaïa", hospital: "CHU Béjaïa", date: "2026-01-30", status: "Validé", phone: "0550556677" },
  { id: 7, donor: "Riad Meziane", bloodType: "B-", city: "Tizi Ouzou", hospital: "CHU Tizi Ouzou", date: "2026-03-22", status: "Validé", phone: "0662778899" },
  { id: 8, donor: "Amina Bouras", bloodType: "AB+", city: "Annaba", hospital: "CHU Annaba", date: "2026-04-10", status: "En attente", phone: "0771990011" },
  { id: 9, donor: "Tarek Slimani", bloodType: "O+", city: "Sétif", hospital: "CHU Sétif", date: "2025-11-15", status: "Validé", phone: "0562112233" },
  { id: 10, donor: "Meriem Aissaoui", bloodType: "A+", city: "Oran", hospital: "CHU Oran", date: "2026-02-28", status: "Validé", phone: "0793334455" },
  { id: 11, donor: "Youcef Brahimi", bloodType: "B+", city: "Alger", hospital: "CHU Mustapha", date: "2026-01-05", status: "Rejeté", phone: "0554556677" },
  { id: 12, donor: "Lynda Kaci", bloodType: "O-", city: "Constantine", hospital: "CHU Constantine", date: "2026-03-18", status: "Validé", phone: "0665778899" },
];

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

// ─── Badge Statut ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const styles = {
    "Validé": "bg-green-100 text-green-700",
    "En attente": "bg-yellow-100 text-yellow-700",
    "Rejeté": "bg-red-100 text-red-700",
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${styles[status] || "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
};

// ─── Carte statistique ────────────────────────────────────────────────────────
const StatCard = ({ label, value, color, iconColor, icon: Icon }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${color} ${iconColor}`}>
      <Icon size={24} />
    </div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

// ─── Composant Détails du Don ──────────────────────────────────────────────────
const DonationDetails = ({ donation, onBack, updateStatus }) => {
  return (
    <>
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden print:hidden">
      {/* En-tête des détails */}
      <div className="bg-gray-50 border-b border-gray-100 p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="text-gray-500 hover:text-gray-800 transition flex items-center gap-2 font-medium"
          >
            ← Retour
          </button>
          <h2 className="text-xl font-bold text-gray-900 border-l border-gray-300 pl-4">
            Détails du Don #{donation.id}
          </h2>
        </div>
        <StatusBadge status={donation.status} />
      </div>

      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Informations Donneur */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <User size={20} className="text-gray-500" /> Informations du Donneur
            </h3>
            <div className="bg-gray-50 rounded-xl p-5 space-y-3">
              <div className="flex justify-between border-b border-gray-200 pb-2">
                <span className="text-gray-500">Nom Complet</span>
                <span className="font-semibold text-gray-900">{donation.donor}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-2">
                <span className="text-gray-500">Groupe Sanguin</span>
                <span className="inline-block px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold text-sm">
                  {donation.bloodType}
                </span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-2">
                <span className="text-gray-500">Téléphone</span>
                <span className="font-semibold text-gray-900">{donation.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Ville</span>
                <span className="font-semibold text-gray-900">{donation.city}</span>
              </div>
            </div>
          </div>

          {/* Informations Don */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Building2 size={20} className="text-gray-500" /> Informations du Don
            </h3>
            <div className="bg-gray-50 rounded-xl p-5 space-y-3">
              <div className="flex justify-between border-b border-gray-200 pb-2">
                <span className="text-gray-500">Date Prévue/Réalisée</span>
                <span className="font-semibold text-gray-900">
                  {new Date(donation.date).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}
                </span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-2">
                <span className="text-gray-500">Centre / Hôpital</span>
                <span className="font-semibold text-gray-900">{donation.hospital}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-2">
                <span className="text-gray-500">Identifiant Unique</span>
                <span className="font-mono text-sm text-gray-600">BL-DN-{donation.id.toString().padStart(5, '0')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Statut Actuel</span>
                <span className="font-semibold text-gray-900">{donation.status}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions Spécifiques pour "En attente" */}
        {donation.status === "En attente" && (
          <div className="mt-8 pt-6 border-t border-gray-100">
            <h3 className="text-md font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Activity size={20} className="text-yellow-600" /> Actions Requises
            </h3>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={async () => {
                  if(window.confirm("Confirmer la présence et valider ce don ?")) {
                    await updateStatus(donation.docPath, "Validé");
                    onBack();
                  }
                }}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-semibold transition shadow-sm"
              >
                <ScanLine size={18} /> Scanner & Valider le Don
              </button>
              <button
                onClick={async () => {
                  if(window.confirm("Confirmer le rejet de ce donneur ?")) {
                    await updateStatus(donation.docPath, "Rejeté");
                    onBack();
                  }
                }}
                className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-medium transition shadow-sm"
              >
                <XSquare size={18} /> Rejeter le donneur
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-4">
              * Le donneur doit présenter son code QR à la réception pour confirmer sa présence.
            </p>
          </div>
        )}

        {/* Actions Spécifiques pour "Validé" */}
        {donation.status === "Validé" && (
          <div className="mt-8 pt-6 border-t border-gray-100">
            <h3 className="text-md font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <FileText size={20} className="text-gray-500" /> Documents
            </h3>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-xl font-medium transition shadow-sm"
              >
                <Printer size={18} /> Imprimer le Bon de Don
              </button>
            </div>
          </div>
        )}
      </div>
    </div>

    {/* VERSION IMPRESSION - MODÈLE OFFICIEL PRÉDÉFINI */}
    <div className="hidden print:block p-12 font-serif bg-white min-h-screen text-black">
      
      {/* En-tête Administratif */}
      <div className="flex justify-between items-start mb-10 border-b pb-4 border-gray-300">
        <div className="text-[10px] uppercase leading-tight font-bold">
          <p>République Algérienne Démocratique et Populaire</p>
          <p>Ministère de la Santé</p>
          <p>Direction de la Santé et de la Population</p>
          <p className="mt-2 text-gray-700">{donation.hospital}</p>
        </div>
        <div className="text-right">
          <h1 className="text-3xl font-black text-red-700 tracking-tighter">BloodLink</h1>
          <p className="text-[9px] uppercase font-bold text-gray-400">Système National de Gestion de Sang</p>
        </div>
      </div>

      {/* Titre du Document */}
      <div className="text-center my-12">
        <h2 className="text-2xl font-bold uppercase underline decoration-double underline-offset-8">
          Attestation de Don de Sang
        </h2>
        <p className="mt-4 font-mono text-sm">Référence : BL-DN-{donation.id.toString().padStart(6, '0')}</p>
      </div>

      {/* Corps du Document */}
      <div className="mt-12 space-y-8 text-lg leading-relaxed">
        <p>
          Le responsable du centre de transfusion sanguine du <strong>{donation.hospital}</strong> certifie par la présente que :
        </p>

        <div className="bg-gray-50/50 border-y border-gray-200 py-8 px-6 my-6">
          <div className="grid grid-cols-1 gap-4 text-xl">
            <p>Monsieur / Madame : <span className="font-bold ml-2 uppercase italic">{donation.donor}</span></p>
            <p>Demeurant à : <span className="font-bold ml-2 uppercase italic">{donation.city}</span></p>
            <p>Numéro de téléphone : <span className="font-bold ml-2 italic">{donation.phone}</span></p>
          </div>
        </div>

        <p className="text-justify">
          S'est présenté(e) le <strong>{new Date(donation.date).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}</strong> pour effectuer un don de sang bénévole au profit du centre.
        </p>

        <p className="flex items-center gap-4">
          Groupe Sanguin identifié : 
          <span className="text-3xl font-black text-red-600 border-4 border-red-600 px-6 py-2 rounded">
            {donation.bloodType}
          </span>
        </p>

        <p className="italic text-gray-600 text-sm mt-12">
          En foi de quoi, cette attestation lui est délivrée pour servir et valoir ce que de droit.
        </p>
      </div>

      {/* Pied de page / Signatures */}
      <div className="mt-32 grid grid-cols-2 gap-12 text-center">
        <div>
          <p className="font-bold border-b border-black inline-block mb-12 px-4 uppercase text-sm">Signature de l'intéressé(e)</p>
          <div className="h-24"></div>
        </div>
        <div>
          <p className="text-sm italic mb-2">Fait à {donation.city}, le {new Date().toLocaleDateString("fr-FR")}</p>
          <p className="font-bold border-b border-black inline-block mb-12 px-4 uppercase text-sm">Cachet et Signature de l'Autorité</p>
          <div className="h-24"></div>
        </div>
      </div>

      {/* Bas de page discret */}
      <div className="absolute bottom-10 left-12 right-12 border-t pt-4 text-[10px] text-gray-400 flex justify-between uppercase">
        <span>Document généré par BloodLink Web Portal</span>
        <span>www.bloodlink.dz</span>
        <span>Page 1/1</span>
      </div>

    </div>
    </>
  );
};

// ─── Page principale ──────────────────────────────────────────────────────────
const DonationHistory = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterBlood, setFilterBlood] = useState([]);
  const [filterCity, setFilterCity] = useState("");
  const [filterHospital, setFilterHospital] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");
  const [sortField, setSortField] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [selectedDonation, setSelectedDonation] = useState(null);

  // Connexion Firestore
  useEffect(() => {
    const unsubscribe = donationService.subscribeToDonations((data) => {
      setDonations(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Listes dynamiques pour les filtres
  const CITIES = useMemo(() => [...new Set(donations.map(d => d.city))].sort(), [donations]);
  const HOSPITALS = useMemo(() => [...new Set(donations.map(d => d.hospital))].sort(), [donations]);

  // ── Filtrage + tri ──────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let list = donations.filter(d => {
      const term = search.toLowerCase();
      const matchSearch =
        !term ||
        d.donor.toLowerCase().includes(term) ||
        d.phone.includes(term) ||
        d.city.toLowerCase().includes(term) ||
        d.hospital.toLowerCase().includes(term);

      const matchBlood = filterBlood.length === 0 || filterBlood.includes(d.bloodType);
      const matchCity = !filterCity || d.city === filterCity;
      const matchHospital = !filterHospital || d.hospital === filterHospital;

      // Les "Rejetés" ne s'affichent que si on les filtre explicitement
      const matchStatus = filterStatus ? d.status === filterStatus : d.status !== "Rejeté";

      const matchFrom = !filterDateFrom || d.date >= filterDateFrom;
      const matchTo = !filterDateTo || d.date <= filterDateTo;

      return matchSearch && matchBlood && matchCity && matchHospital && matchStatus && matchFrom && matchTo;
    });

    list.sort((a, b) => {
      let va = a[sortField], vb = b[sortField];
      if (typeof va === "string") va = va.toLowerCase();
      if (typeof vb === "string") vb = vb.toLowerCase();
      if (va < vb) return sortDir === "asc" ? -1 : 1;
      if (va > vb) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return list;
  }, [search, filterBlood, filterCity, filterHospital, filterStatus, filterDateFrom, filterDateTo, sortField, sortDir]);

  // ── Stats rapides ────────
  const statsList = useMemo(() => {
    return donations.filter(d => {
      const term = search.toLowerCase();
      const matchSearch =
        !term ||
        d.donor.toLowerCase().includes(term) ||
        d.phone.includes(term) ||
        d.city.toLowerCase().includes(term) ||
        d.hospital.toLowerCase().includes(term);

      const matchBlood = filterBlood.length === 0 || filterBlood.includes(d.bloodType);
      const matchCity = !filterCity || d.city === filterCity;
      const matchHospital = !filterHospital || d.hospital === filterHospital;
      const matchFrom = !filterDateFrom || d.date >= filterDateFrom;
      const matchTo = !filterDateTo || d.date <= filterDateTo;

      // On compte tout ce qui matche les filtres globaux (ignorer le statut ici)
      return matchSearch && matchBlood && matchCity && matchHospital && matchFrom && matchTo;
    });
  }, [search, filterBlood, filterCity, filterHospital, filterDateFrom, filterDateTo]);

  const totalValidated = statsList.filter(d => d.status === "Validé").length;
  const totalPending = statsList.filter(d => d.status === "En attente").length;
  const totalRejected = statsList.filter(d => d.status === "Rejeté").length;
  const totalActive = totalValidated + totalPending;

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
    setSearch(""); setFilterBlood([]); setFilterCity("");
    setFilterHospital(""); setFilterStatus("");
    setFilterDateFrom(""); setFilterDateTo("");
  };

  const hasActiveFilters = search || filterBlood.length > 0 || filterCity || filterHospital || filterStatus || filterDateFrom || filterDateTo;

  // ── Fonction d'Exportation Excel (.xlsx) ────────────────────────────────────
  const handleExportExcel = () => {
    if (filtered.length === 0) return alert("Aucune donnée à exporter.");

    // Préparation des données formatées pour Excel
    const data = filtered.map(d => ({
      "Référence ID": `BL-DN-${d.id.toString().padStart(5, '0')}`,
      "Nom du Donneur": d.donor,
      "Groupe Sanguin": d.bloodType,
      "Ville": d.city,
      "Établissement / Hôpital": d.hospital,
      "Date du Don": d.date,
      "Statut": d.status,
      "Téléphone": d.phone
    }));

    // Création de la feuille et du classeur
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Historique des Dons");

    // Ajustement automatique de la largeur des colonnes
    const wscols = [
      { wch: 15 }, // ID
      { wch: 25 }, // Nom
      { wch: 15 }, // Groupe
      { wch: 15 }, // Ville
      { wch: 30 }, // Hôpital
      { wch: 12 }, // Date
      { wch: 12 }, // Statut
      { wch: 15 }  // Téléphone
    ];
    worksheet['!cols'] = wscols;

    // Génération du fichier et téléchargement
    XLSX.writeFile(workbook, `BloodLink_Export_Dons_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans print:bg-white print:p-0">

      {/* ── HEADER ──────────────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Dons</h1>
          <p className="text-gray-500 mt-1">Consultez et filtrez tous les dons enregistrés</p>
        </div>
        <div className="flex gap-3">
          {!selectedDonation && hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="flex items-center gap-2 border border-gray-300 hover:bg-gray-100 text-gray-600 px-4 py-2.5 rounded-lg font-medium transition text-sm"
            >
              <FilterX size={16} /> Réinitialiser
            </button>
          )}
          {!selectedDonation && (
            <button 
              onClick={handleExportExcel}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg font-semibold transition shadow-sm text-sm"
            >
              <Download size={16} /> Exporter Excel
            </button>
          )}
        </div>
      </div>

      {selectedDonation ? (
        <DonationDetails
          donation={selectedDonation}
          onBack={() => setSelectedDonation(null)}
          updateStatus={donationService.updateStatus}
        />
      ) : loading ? (
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mb-4"></div>
          <p className="text-gray-500 font-medium">Chargement des dons...</p>
        </div>
      ) : (
        <div className="print:hidden">
          {/* ── STATS ───────────────────────────────────────────────────────────── */}
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-6 mb-8">

            {/* Groupe Dons Actifs */}
            <div className="flex-1 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                Dons Actifs / En cours
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard label="Total Actifs" value={totalActive} color="bg-blue-50" iconColor="text-blue-500" icon={Activity} />
                <StatCard label="Validés" value={totalValidated} color="bg-green-50" iconColor="text-green-500" icon={CheckCircle2} />
                <StatCard label="En attente" value={totalPending} color="bg-yellow-50" iconColor="text-yellow-600" icon={Clock} />
              </div>
            </div>

            {/* Groupe Historique Rejets */}
            <div className="w-full md:w-1/3 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                Historique d'annulation
              </h3>
              <div className="grid grid-cols-1 gap-4">
                <StatCard label="Dons Rejetés" value={totalRejected} color="bg-red-50 opacity-80" iconColor="text-red-500" icon={XCircle} />
              </div>
            </div>

          </div>

          {/* ── FILTRES ─────────────────────────────────────────────────────────── */}
          <div className="max-w-7xl mx-auto bg-white p-5 rounded-xl shadow-sm border border-gray-100 mb-6">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Filtres de recherche</p>

            {/* Ligne 1 */}
            <div className="flex flex-wrap gap-4 mb-4">
              {/* Recherche libre */}
              <div className="flex-1 min-w-[260px]">
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                  <Search size={14} className="text-gray-400" /> Recherche libre
                </label>
                <input
                  type="text"
                  value={search}
                  placeholder="Nom du donneur, téléphone, ville, hôpital..."
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              {/* Statut */}
              <div className="w-44">
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                  <Activity size={14} className="text-gray-400" /> Statut
                </label>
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
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                  <MapPin size={14} className="text-gray-400" /> Ville
                </label>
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
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                  <Building2 size={14} className="text-gray-400" /> Hôpital / Clinique
                </label>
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
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                  <Calendar size={14} className="text-gray-400" /> Date de début
                </label>
                <input
                  type="date"
                  value={filterDateFrom}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                  onChange={e => setFilterDateFrom(e.target.value)}
                />
              </div>

              {/* Date à */}
              <div className="w-44">
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                  <Calendar size={14} className="text-gray-400" /> Date de fin
                </label>
                <input
                  type="date"
                  value={filterDateTo}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                  onChange={e => setFilterDateTo(e.target.value)}
                />
              </div>
            </div>

            {/* Ligne 3 : Groupes sanguins multiples */}
            <div className="mt-4 border-t border-gray-100 pt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                <Droplet size={14} className="text-red-500" /> Groupes sanguins (Multi-sélection)
              </label>
              <div className="flex flex-wrap gap-2">
                {BLOOD_TYPES.map(t => {
                  const isSelected = filterBlood.includes(t);
                  return (
                    <button
                      key={t}
                      onClick={() => setFilterBlood(prev => isSelected ? prev.filter(x => x !== t) : [...prev, t])}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-colors ${isSelected
                          ? 'bg-red-100 text-red-700 border-red-300 shadow-sm'
                          : 'bg-white text-gray-500 border-gray-300 hover:bg-gray-50'
                        }`}
                    >
                      {t}
                    </button>
                  );
                })}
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
                      { key: "donor", label: "DONNEUR" },
                      { key: "bloodType", label: "GROUPE", center: true },
                      { key: "city", label: "VILLE" },
                      { key: "hospital", label: "HÔPITAL" },
                      { key: "date", label: "DATE" },
                      { key: "status", label: "STATUT" },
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
                        <button
                          onClick={() => setSelectedDonation(don)}
                          className="inline-flex items-center gap-1 bg-white hover:bg-red-50 text-gray-700 hover:text-red-700 border border-gray-200 hover:border-red-200 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all shadow-sm group"
                        >
                          Voir détails <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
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
                <Search size={48} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 font-medium">Aucun don trouvé avec ces critères.</p>
                <button onClick={resetFilters} className="mt-4 text-red-600 hover:underline text-sm font-medium">
                  Réinitialiser les filtres
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DonationHistory;
