import React, { useState } from 'react';
import { Plus, MapPin, Droplet, Users, Heart, X } from 'lucide-react';

// ─── Données mockées ──────────────────────────────────────────────────────────
const INITIAL_REQUESTS = [
  {
    id: 1,
    title: "Urgence Accident de la Route",
    target: "CHU Mustapha",
    requiredPeople: 5,
    acceptedCount: 2,
    bloodType: ["O-", "O+"],
    description: "Besoin urgent de sang O- suite à un grave accident de la route. Les donneurs sont priés de se présenter au pavillon des urgences le plus vite possible.",
    status: "En attente",
    date: "2026-04-20"
  },
  {
    id: 2,
    title: "Campagne de don Ramadan",
    target: "Camion Place Audin",
    requiredPeople: "Illimité",
    acceptedCount: 45,
    bloodType: [],
    description: "Appel charitable pour remplir nos réserves pendant le mois sacré. Collation spéciale prévue après le don à la rupture du jeûne.",
    status: "En attente",
    date: "2026-04-18"
  },
  {
    id: 3,
    title: "Intervention Chirurgicale",
    target: "CHU Oran",
    requiredPeople: 2,
    acceptedCount: 2,
    bloodType: ["A+", "AB+"],
    description: "Besoin de donneurs A+ pour une intervention chirurgicale programmée demain. Merci aux donneurs !",
    status: "Clôturée",
    date: "2026-04-15"
  }
];

const TARGETS = [
  "CHU Mustapha", "CHU Oran", "CHU Béjaïa", "CHU Constantine", 
  "Camion Place Audin", "Camion Université Bab Ezzouar", "Camion Esplanade"
];
const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

const RequestsManagement = () => {
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [showModal, setShowModal] = useState(false);

  // État du formulaire
  const [newReq, setNewReq] = useState({
    title: "",
    target: TARGETS[0],
    isUnlimited: false,
    requiredPeople: "",
    bloodType: [], // Vide = Tous
    description: ""
  });

  const handleAddRequest = (e) => {
    e.preventDefault();
    const requestToAdd = {
      id: Date.now(),
      title: newReq.title,
      target: newReq.target,
      requiredPeople: newReq.isUnlimited ? "Illimité" : parseInt(newReq.requiredPeople, 10),
      acceptedCount: 0,
      bloodType: newReq.bloodType,
      description: newReq.description,
      status: "En attente",
      date: new Date().toISOString().split('T')[0]
    };
    
    setRequests([requestToAdd, ...requests]);
    setShowModal(false);
    setNewReq({
      title: "",
      target: TARGETS[0],
      isUnlimited: false,
      requiredPeople: "",
      bloodType: [],
      description: ""
    });
  };

  const closeRequest = (id) => {
    setRequests(requests.map(req => req.id === id ? { ...req, status: "Clôturée" } : req));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans relative">
      
      {/* ── HEADER ──────────────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mes Demandes</h1>
          <p className="text-gray-500 mt-1">Gérez les appels aux dons et les urgences</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg font-semibold transition shadow-sm text-sm flex items-center gap-2"
        >
          <Plus size={18} /> Nouvelle Demande
        </button>
      </div>

      {/* ── LISTE DES DEMANDES (CARTES) ─────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {requests.map(req => (
          <div key={req.id} className={`bg-white rounded-2xl shadow-sm border p-6 transition-all flex flex-col ${req.status === "Clôturée" ? "border-gray-200 opacity-75" : "border-red-100 hover:shadow-md"}`}>
            <div className="flex justify-between items-start mb-4">
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${req.status === "En attente" ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-600"}`}>
                {req.status}
              </span>
              <span className="text-xs text-gray-400 font-medium">{req.date}</span>
            </div>
            
            <h3 className="text-xl font-bold text-gray-900 mb-2">{req.title}</h3>
            <p className="text-sm text-gray-600 mb-4 whitespace-pre-line flex-grow">{req.description}</p>
            
            <div className="bg-gray-50 rounded-xl p-4 space-y-3 mb-4 mt-auto">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 flex items-center gap-1"><MapPin size={14} className="text-gray-400" /> Cible :</span>
                <span className="font-semibold text-gray-800">{req.target}</span>
              </div>
              <div className="flex justify-between items-start text-sm">
                <span className="text-gray-500 mt-1 flex items-center gap-1"><Droplet size={14} className="text-red-500" /> Groupe(s) :</span>
                <div className="flex flex-wrap gap-1 justify-end max-w-[60%]">
                  {req.bloodType.length === 0 ? (
                    <span className="font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">Tous</span>
                  ) : (
                    req.bloodType.map(bt => (
                      <span key={bt} className="font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">{bt}</span>
                    ))
                  )}
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-3 mt-3 flex justify-between items-center text-sm">
                <span className="text-gray-500 flex items-center gap-1"><Users size={14} className="text-blue-500" /> Progression :</span>
                <span className="font-semibold text-gray-800 flex items-center gap-1">
                  {req.acceptedCount} / {req.requiredPeople === "Illimité" ? <><Heart size={14} className="text-red-500" /> ∞ (Charité)</> : req.requiredPeople}
                </span>
              </div>
              
              {/* Barre de progression visuelle */}
              {req.requiredPeople !== "Illimité" && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${req.acceptedCount >= req.requiredPeople ? 'bg-green-500' : 'bg-red-500'}`} 
                    style={{ width: `${Math.min((req.acceptedCount / req.requiredPeople) * 100, 100)}%` }}
                  ></div>
                </div>
              )}
            </div>

            {req.status === "En attente" && (
              <button 
                onClick={() => closeRequest(req.id)}
                className="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-2 rounded-lg transition text-sm"
              >
                Clôturer la demande
              </button>
            )}
          </div>
        ))}
      </div>

      {/* ── MODAL AJOUT DEMANDE ─────────────────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden">
            <div className="bg-red-600 p-6 flex justify-between items-center text-white">
              <h2 className="text-xl font-bold flex items-center gap-2"><Plus size={20} /> Créer une nouvelle demande</h2>
              <button onClick={() => setShowModal(false)} className="text-white hover:text-red-200 text-2xl font-bold leading-none"><X size={24} /></button>
            </div>
            
            <form onSubmit={handleAddRequest} className="p-6">
              <div className="space-y-5">
                
                {/* Titre */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Titre de la demande *</label>
                  <input 
                    type="text" required
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                    placeholder="Ex: Urgence Bloc Opératoire"
                    value={newReq.title} onChange={e => setNewReq({...newReq, title: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Cible */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Hôpital ou Camion *</label>
                    <select 
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                      value={newReq.target} onChange={e => setNewReq({...newReq, target: e.target.value})}
                    >
                      {TARGETS.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>

                  {/* Groupe Sanguin */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Groupes Sanguins Requis (Laissez vide pour "Tous")</label>
                    <div className="flex flex-wrap gap-2">
                      {BLOOD_TYPES.map(t => {
                        const isSelected = newReq.bloodType.includes(t);
                        return (
                          <button
                            type="button"
                            key={t}
                            onClick={() => setNewReq(prev => ({
                              ...prev,
                              bloodType: isSelected ? prev.bloodType.filter(x => x !== t) : [...prev.bloodType, t]
                            }))}
                            className={`px-3 py-1.5 rounded text-sm font-bold border transition-colors ${
                              isSelected 
                                ? 'bg-red-100 text-red-700 border-red-300' 
                                : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                            }`}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Quantité */}
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <label className="block text-sm font-medium text-gray-700 mb-3">Nombre de donneurs nécessaires</label>
                  
                  <label className="flex items-center gap-2 mb-3 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 text-red-600 rounded focus:ring-red-500"
                      checked={newReq.isUnlimited}
                      onChange={e => setNewReq({...newReq, isUnlimited: e.target.checked, requiredPeople: ""})}
                    />
                    <span className="text-sm font-semibold text-gray-800 flex items-center gap-1"><Heart size={16} className="text-red-500" /> Illimité (Appel charitable / Collecte générale)</span>
                  </label>

                  {!newReq.isUnlimited && (
                    <input 
                      type="number" min="1" required
                      className="w-full md:w-1/2 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                      placeholder="Ex: 5"
                      value={newReq.requiredPeople} onChange={e => setNewReq({...newReq, requiredPeople: e.target.value})}
                    />
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description / Notes additionnelles</label>
                  <textarea 
                    rows="3" required
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none resize-none"
                    placeholder="Précisez le contexte de la demande..."
                    value={newReq.description} onChange={e => setNewReq({...newReq, description: e.target.value})}
                  ></textarea>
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
                  Publier la demande
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default RequestsManagement;
