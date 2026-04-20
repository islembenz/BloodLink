import React, { useState } from 'react';
import { Plus, Building2, Phone, MapPin, Edit, Trash2, X, Shield, Activity, Truck, Search } from 'lucide-react';

export const INITIAL_CENTERS = [
  {
    id: 1,
    name: "CHU Mustapha",
    type: "Hôpital",
    role: "Admin Hôpital/Centre",
    city: "Alger",
    address: "Place du 1er Mai",
    phone: "021 23 45 67",
    status: "Actif"
  },
  {
    id: 2,
    name: "Unité Mobile Audin",
    type: "Unité Mobile",
    role: "Admin Bus",
    city: "Alger",
    address: "Place Maurice Audin",
    phone: "0550 11 22 33",
    status: "Actif"
  },
  {
    id: 3,
    name: "Centre de Transfusion Oran",
    type: "Centre de Transfusion",
    role: "Super Admin",
    city: "Oran",
    address: "Quartier USTO",
    phone: "041 33 22 11",
    status: "Inactif"
  }
];

const ROLES = ["Admin Hôpital/Centre", "Admin Bus", "Super Admin"];
const TYPES = ["Hôpital", "Centre de Transfusion", "Unité Mobile"];

const CenterManagement = () => {
  const [centers, setCenters] = useState(INITIAL_CENTERS);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    type: TYPES[0],
    role: ROLES[0],
    city: "",
    address: "",
    phone: "",
    status: "Actif"
  });

  const handleOpenModal = (center = null) => {
    if (center) {
      setEditingId(center.id);
      setFormData(center);
    } else {
      setEditingId(null);
      setFormData({
        name: "",
        type: TYPES[0],
        role: ROLES[0],
        city: "",
        address: "",
        phone: "",
        status: "Actif"
      });
    }
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      setCenters(centers.map(c => c.id === editingId ? { ...formData, id: editingId } : c));
    } else {
      setCenters([{ ...formData, id: Date.now() }, ...centers]);
    }
    setShowModal(false);
  };

  const handleDelete = (id) => {
    if (window.confirm("Voulez-vous vraiment supprimer cet établissement/utilisateur ?")) {
      setCenters(centers.filter(c => c.id !== id));
    }
  };

  const getTypeIcon = (type) => {
    if (type === "Hôpital") return <Building2 size={24} className="text-blue-500" />;
    if (type === "Centre de Transfusion") return <Activity size={24} className="text-green-500" />;
    return <Truck size={24} className="text-yellow-500" />;
  };

  const getTypeColor = (type) => {
    if (type === "Hôpital") return "bg-blue-50 border-blue-100";
    if (type === "Centre de Transfusion") return "bg-green-50 border-green-100";
    return "bg-yellow-50 border-yellow-100";
  };

  // Stats
  const totalActifs = centers.filter(c => c.status === "Actif").length;
  const totalHopitaux = centers.filter(c => c.type === "Hôpital").length;
  const totalBus = centers.filter(c => c.type === "Unité Mobile").length;

  // Filtrage
  const filteredCenters = centers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans relative">
      
      {/* ── HEADER ──────────────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Centres</h1>
          <p className="text-gray-500 mt-1">Gérez les hôpitaux, centres de transfusion et unités mobiles</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg font-semibold transition shadow-sm text-sm flex items-center gap-2"
        >
          <Plus size={18} /> Ajouter un centre
        </button>
      </div>

      {/* ── STATS ───────────────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-50 text-gray-600">
            <Building2 size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Centres</p>
            <p className="text-2xl font-bold text-gray-900">{centers.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full flex items-center justify-center bg-green-50 text-green-600">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Centres Actifs</p>
            <p className="text-2xl font-bold text-gray-900">{totalActifs}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full flex items-center justify-center bg-blue-50 text-blue-600">
            <Building2 size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Hôpitaux</p>
            <p className="text-2xl font-bold text-gray-900">{totalHopitaux}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full flex items-center justify-center bg-yellow-50 text-yellow-600">
            <Truck size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Unités Mobiles</p>
            <p className="text-2xl font-bold text-gray-900">{totalBus}</p>
          </div>
        </div>
      </div>

      {/* ── BARRE DE RECHERCHE ────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto mb-6 flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Rechercher par nom, ville ou type..." 
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:bg-white transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="text-sm text-gray-500 font-medium">
          {filteredCenters.length} résultat(s) trouvé(s)
        </div>
      </div>

      {/* ── LISTE DES CENTRES ─────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCenters.map(center => (
          <div key={center.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all">
            <div className={`p-4 border-b flex justify-between items-start ${getTypeColor(center.type)}`}>
              <div className="flex items-center gap-3">
                <div className="bg-white p-2 rounded-lg shadow-sm">
                  {getTypeIcon(center.type)}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{center.name}</h3>
                  <span className="text-xs font-medium text-gray-600">{center.type}</span>
                </div>
              </div>
              <span className={`px-2 py-1 text-xs font-bold rounded-full ${center.status === "Actif" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                {center.status}
              </span>
            </div>
            
            <div className="p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Shield size={16} className="text-purple-500" />
                <span className="font-semibold text-gray-800">Rôle :</span> {center.role}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin size={16} className="text-gray-400" />
                <span className="truncate">{center.address}, {center.city}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone size={16} className="text-gray-400" />
                <span>{center.phone}</span>
              </div>
            </div>

            <div className="px-5 py-3 border-t border-gray-50 flex gap-2 justify-end bg-gray-50/50">
              <button 
                onClick={() => handleOpenModal(center)}
                className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800 px-3 py-1.5 rounded hover:bg-blue-50 transition"
              >
                <Edit size={14} /> Modifier
              </button>
              <button 
                onClick={() => handleDelete(center.id)}
                className="flex items-center gap-1 text-sm font-medium text-red-600 hover:text-red-800 px-3 py-1.5 rounded hover:bg-red-50 transition"
              >
                <Trash2 size={14} /> Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ── MODAL AJOUT/ÉDITION ─────────────────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden">
            <div className="bg-red-600 p-6 flex justify-between items-center text-white">
              <h2 className="text-xl font-bold flex items-center gap-2">
                {editingId ? <><Edit size={20} /> Modifier l'établissement</> : <><Plus size={20} /> Ajouter un établissement</>}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-white hover:text-red-200 transition">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* Nom */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom de l'établissement / Centre *</label>
                  <input 
                    type="text" required
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                    placeholder="Ex: CHU Mustapha Bacha"
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                {/* Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type d'entité *</label>
                  <select 
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                    value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}
                  >
                    {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                {/* Rôle */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rôle d'administration *</label>
                  <select 
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                    value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}
                  >
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>

                {/* Ville */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ville *</label>
                  <input 
                    type="text" required
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                    placeholder="Ex: Alger"
                    value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})}
                  />
                </div>

                {/* Téléphone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Numéro de Contact *</label>
                  <input 
                    type="text" required
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                    placeholder="Ex: 0550 00 00 00"
                    value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                  />
                </div>

                {/* Adresse */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Adresse complète</label>
                  <textarea 
                    rows="2" required
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none resize-none"
                    placeholder="Adresse détaillée..."
                    value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})}
                  ></textarea>
                </div>

                {/* Statut */}
                <div className="md:col-span-2 bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center gap-4">
                  <label className="text-sm font-semibold text-gray-800">Statut de l'établissement :</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="radio" 
                        name="status"
                        className="text-red-600 focus:ring-red-500"
                        checked={formData.status === "Actif"}
                        onChange={() => setFormData({...formData, status: "Actif"})}
                      />
                      <span className="text-sm font-medium">Actif</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="radio" 
                        name="status"
                        className="text-red-600 focus:ring-red-500"
                        checked={formData.status === "Inactif"}
                        onChange={() => setFormData({...formData, status: "Inactif"})}
                      />
                      <span className="text-sm font-medium">Inactif</span>
                    </label>
                  </div>
                </div>

              </div>

              <div className="mt-8 flex justify-end gap-3">
                <button 
                  type="button" onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-lg font-medium text-gray-600 hover:bg-gray-100 transition"
                >
                  Annuler
                </button>
                <button 
                  type="submit"
                  className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg font-semibold transition shadow-sm"
                >
                  {editingId ? "Enregistrer les modifications" : "Ajouter le centre"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default CenterManagement;
