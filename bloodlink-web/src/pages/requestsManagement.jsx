import React, { useState, useEffect } from 'react';
import { Plus, MapPin, Droplet, Users, Heart, X, Trash2, Search } from 'lucide-react';
import { requestService } from '../api/requestService';

import { centerService } from '../api/centerService';

// ─── Gestion des Demandes (Firestore) ──────────────────────────────────────────────────

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

const RequestsManagement = () => {
  const [requests, setRequests] = useState([]);
  const [centers, setCenters] = useState([]);
  const [activeTab, setActiveTab] = useState('HOSPITAL');
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Connexion à Firestore
  useEffect(() => {
    const unsubRequests = requestService.subscribeToRequests((data) => {
      setRequests(data);
      setLoading(false);
    });
    const unsubCenters = centerService.subscribeToCenters((data) => {
      setCenters(data.filter(c => c.status === "Actif"));
    });
    return () => {
      unsubRequests();
      unsubCenters();
    };
  }, []);

  // État du formulaire
  const [newReq, setNewReq] = useState({
    title: "",
    patientName: "",
    patientInfo: "",
    target: "",
    isUnlimited: false,
    requiredPeople: "",
    bloodType: [], // Vide = Tous
    description: ""
  });

  const handleAddRequest = async (e) => {
    e.preventDefault();
    try {
      const requestData = {
        title: newReq.title,
        patientName: newReq.patientName,
        patientInfo: newReq.patientInfo,
        target: newReq.target,
        requiredPeople: newReq.isUnlimited ? "Illimité" : parseInt(newReq.requiredPeople, 10),
        // Conversion de l'array en string pour le mobile
        bloodType: newReq.bloodType.length > 0 ? newReq.bloodType.join(", ") : "Tous",
        description: newReq.description,
      };
      
      await requestService.addRequest(requestData);
      setShowModal(false);
      setNewReq({
        title: "",
        patientName: "",
        patientInfo: "",
        target: centers[0]?.name || "",
        isUnlimited: false,
        requiredPeople: "",
        bloodType: [],
        description: ""
      });
    } catch (error) {
      console.error("Erreur lors de l'ajout:", error);
      alert("Une erreur est survenue lors de la publication.");
    }
  };

  const handleCloseRequest = async (id) => {
    if (window.confirm("Voulez-vous vraiment clôturer cette demande ?")) {
      try {
        await requestService.closeRequest(id);
      } catch (error) {
        console.error(error);
      }
    }
  };

  const handleDeleteRequest = async (id) => {
    if (window.confirm("❗ ATTENTION : Cette action est irréversible. Voulez-vous vraiment supprimer définitivement cette demande ?")) {
      try {
        await requestService.deleteRequest(id);
      } catch (error) {
        alert("Erreur lors de la suppression.");
      }
    }
  };

  return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-950 p-6 font-sans relative transition-colors duration-300">

          {/* ── HEADER ──────────────────────────────────────────────────────────── */}
          <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Mes Demandes</h1>
                  <p className="text-gray-500 dark:text-slate-400 mt-1">Gérez les appels aux dons et les urgences</p>
              </div>
              <button
                  onClick={() => setShowModal(true)}
                  className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg font-semibold transition shadow-sm text-sm flex items-center gap-2"
              >
                  <Plus size={18} /> Nouvelle demande
              </button>
          </div>

          {/* ── BARRE DE RECHERCHE & ONGLETS ──────────────────────────────────── */}
          <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row gap-6 items-center justify-between">
              <div className="flex border-b border-gray-200 dark:border-slate-800 w-full md:w-auto">
                  <button
                      onClick={() => setActiveTab('HOSPITAL')}
                      className={`px-6 py-3 font-bold text-sm transition-all border-b-2 ${activeTab === 'HOSPITAL' ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-300'}`}
                  >
                      🏥 Besoins Hospitaliers ({requests.filter(r => r.type === 'HOSPITAL_SOS').length})
                  </button>
                  <button
                      onClick={() => setActiveTab('CITIZEN')}
                      className={`px-6 py-3 font-bold text-sm transition-all border-b-2 ${activeTab === 'CITIZEN' ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-300'}`}
                  >
                      📢 SOS Citoyens ({requests.filter(r => r.type === 'CITIZEN_SOS').length})
                  </button>
              </div>

              <div className="relative w-full md:w-80">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                      type="text"
                      placeholder="Chercher un patient, titre, ville..."
                      className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                  />
              </div>
          </div>

          {loading ? (
              <div className="flex flex-col items-center justify-center min-h-[400px]">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mb-4"></div>
                  <p className="text-gray-500 dark:text-slate-400 font-medium">Chargement des annonces...</p>
              </div>
          ) : (() => {
              const filteredReqs = requests
                  .filter(r => activeTab === 'HOSPITAL' ? r.type === 'HOSPITAL_SOS' : r.type === 'CITIZEN_SOS')
                  .filter(r =>
                      r.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      r.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      r.target?.toLowerCase().includes(searchQuery.toLowerCase())
                  );
              
              return (
                  <>
                      <div className="flex justify-end mb-4 px-2 max-w-7xl mx-auto w-full">
                          <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 px-4 py-2 rounded-xl flex items-center gap-2 shadow-sm">
                              <Search size={16} className="text-red-600 dark:text-red-400" strokeWidth={2.5} />
                              <span className="text-xs md:text-sm font-black text-red-600 dark:text-red-400 tracking-wide">
                                  {filteredReqs.length} {filteredReqs.length > 1 ? 'REQUÊTES TROUVÉES' : 'REQUÊTE TROUVÉE'}
                              </span>
                          </div>
                      </div>
                      
                      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                          {filteredReqs.map(req => (
                              <div key={req.id} className={`bg-white dark:bg-slate-900 rounded-2xl shadow-sm border p-6 transition-all flex flex-col ${req.status === "Clôturée" ? "border-gray-200 dark:border-slate-800 opacity-75" : "border-red-100 dark:border-red-900/20 hover:shadow-md"}`}>
                                  <div className="flex justify-between items-start mb-4">
                                  <div className="flex flex-col gap-2">
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold w-fit ${
                req.status === "Clôturée" || (req.requiredPeople !== "Illimité" && (Number(req.acceptedCount) || 0) >= (Number(req.requiredPeople) || 1))
                    ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                    : req.status === "Annulée"
                        ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"
                        : req.status === "Acceptée"
                            ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400"
                            : "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400"
            }`}>
              {req.status === "En attente" && req.requiredPeople !== "Illimité" && (Number(req.acceptedCount) || 0) >= (Number(req.requiredPeople) || 1) ? "Complet" : req.status}
            </span>
                                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase w-fit ${req.type === 'CITIZEN_SOS' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'}`}>
              {req.type === 'CITIZEN_SOS' ? 'SOS Citoyen' : 'Hôpital'}
            </span>
                                  </div>
                                  <span className="text-xs text-gray-400 dark:text-slate-500 font-medium">{req.date}</span>
                              </div>

                              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{req.title}</h3>
                              {req.patientName && (
                                  <p className="text-xs font-bold text-red-600 dark:text-red-400 mb-2 uppercase tracking-tight">Patient : {req.patientName}</p>
                              )}
                              <p className="text-sm text-gray-600 dark:text-slate-400 mb-4 whitespace-pre-line flex-grow">{req.description}</p>

                              <div className="bg-gray-50 dark:bg-slate-800/50 rounded-xl p-4 space-y-3 mb-4 mt-auto">

                                  <div className="flex justify-between items-center text-sm">
                                      <span className="text-gray-500 dark:text-slate-400 flex items-center gap-1"><MapPin size={14} className="text-gray-400" /> Cible :</span>
                                      <span className="font-semibold text-gray-800 dark:text-slate-200">{req.target}</span>
                                  </div>
                                  <div className="flex justify-between items-start text-sm">
                                      <span className="text-gray-500 dark:text-slate-400 mt-1 flex items-center gap-1"><Droplet size={14} className="text-red-500" /> Groupe(s) :</span>
                                      <div className="flex flex-wrap gap-1 justify-end max-w-[60%]">
              <span className="font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 px-2 py-0.5 rounded">
                {req.bloodType}
              </span>
                                      </div>
                                  </div>

                                  <div className="border-t border-gray-200 dark:border-slate-700 pt-3 mt-3 flex justify-between items-center text-sm">
                                      <span className="text-gray-500 dark:text-slate-400 flex items-center gap-1"><Users size={14} className="text-blue-500" /> Progression :</span>
                                      <span className="font-semibold text-gray-800 dark:text-slate-200 flex items-center gap-1">
                                          {Number(req.acceptedCount) || 0} / {req.requiredPeople === "Illimité" ? (
                                              <span className="flex items-center gap-1 text-red-600 font-black">
                                                  <Heart size={12} fill="currentColor" /> Illimité
                                              </span>
                                          ) : (Number(req.requiredPeople) || 1)}
                                      </span>
                                  </div>

                                  {/* Barre de progression visuelle */}
                                  <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden border border-gray-100 dark:border-slate-800">
                                      <div
                                          className={`h-full rounded-full transition-all duration-500 ${
                                              req.requiredPeople === "Illimité" ? 'bg-blue-500' : 
                                              (Number(req.acceptedCount) || 0) >= (Number(req.requiredPeople) || 1) ? 'bg-green-500' : 'bg-red-500'
                                          }`}
                                          style={{ 
                                              width: req.requiredPeople === "Illimité" 
                                                  ? `${Math.min((Number(req.acceptedCount) || 0) * 10, 100)}%` 
                                                  : `${Math.max(2, Math.min(((Number(req.acceptedCount) || 0) / (Number(req.requiredPeople) || 1)) * 100, 100))}%` 
                                          }}
                                      ></div>
                                  </div>
                              </div>

                              <div className="flex gap-2 mt-4">
                                  {req.status === "En attente" && req.type === 'HOSPITAL_SOS' && (
                                      <button
                                          onClick={() => handleCloseRequest(req.id)}
                                          className="flex-1 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300 py-2.5 rounded-xl font-bold transition-all text-sm"
                                      >
                                          Clôturer
                                      </button>
                                  )}

                                  <button
                                      onClick={() => handleDeleteRequest(req.id)}
                                      className={`flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold transition-all text-sm border-2 
              ${(req.status === "En attente" && req.type === 'HOSPITAL_SOS')
                                          ? 'w-12 border-red-50 dark:border-red-900/20 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10'
                                          : 'flex-1 border-red-50 dark:border-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10'}`}
                                      title="Supprimer la demande"
                                  >
                                      <Trash2 size={16} />
                                      {(req.type === 'CITIZEN_SOS' || req.status === "Clôturée") && "Supprimer la demande"}
                                  </button>
                              </div>
                          </div>
                      ))}
                      </div>
                  </>
              );
          })()}

          {/* ── MODAL AJOUT DEMANDE ─────────────────────────────────────────────── */}
          {showModal && (
              <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                  <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden border dark:border-slate-800">
                      <div className="bg-red-600 p-6 flex justify-between items-center text-white">
                          <h2 className="text-xl font-bold flex items-center gap-2"><Plus size={20} /> Créer une nouvelle demande</h2>
                          <button onClick={() => setShowModal(false)} className="text-white hover:text-red-200 text-2xl font-bold leading-none"><X size={24} /></button>
                      </div>

                      <form onSubmit={handleAddRequest} className="p-6 overflow-y-auto max-h-[80vh]">
                          <div className="space-y-5">

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                      <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Titre de la demande *</label>
                                      <input
                                          type="text" required
                                          className="w-full bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none dark:text-white"
                                          placeholder="Ex: Urgence Bloc"
                                          value={newReq.title} onChange={e => setNewReq({...newReq, title: e.target.value})}
                                      />
                                  </div>
                                  <div>
                                      <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Nom du Patient (Optionnel)</label>
                                      <input
                                          type="text"
                                          className="w-full bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none dark:text-white"
                                          placeholder="Nom et Prénom"
                                          value={newReq.patientName} onChange={e => setNewReq({...newReq, patientName: e.target.value})}
                                      />
                                  </div>
                              </div>

                              <div>
                                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Détails sur le Patient / Urgence (Optionnel)</label>
                                  <input
                                      type="text"
                                      className="w-full bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none dark:text-white"
                                      placeholder="Ex: Polytraumatisé, Groupe rare, Besoin avant 18h..."
                                      value={newReq.patientInfo} onChange={e => setNewReq({...newReq, patientInfo: e.target.value})}
                                  />
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                  <div>
                                      <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Hôpital ou Camion *</label>
                                      <select
                                          className="w-full bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none dark:text-white"
                                          value={newReq.target} onChange={e => setNewReq({...newReq, target: e.target.value})}
                                      >
                                            <option value="">-- Sélectionner un établissement --</option>
                                            {centers.map(c => <option key={c.id} value={c.name}>{c.name} ({c.city})</option>)}
                                      </select>
                                  </div>

                                  <div className="md:col-span-2">
                                      <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">Groupes Sanguins Requis (Laissez vide pour "Tous")</label>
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
                                                              ? 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 border-red-300 dark:border-red-800'
                                                              : 'bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-slate-400 border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-700'
                                                      }`}
                                                  >
                                                      {t}
                                                  </button>
                                              );
                                          })}
                                      </div>
                                  </div>
                              </div>

                              <div className="bg-gray-50 dark:bg-slate-950 p-4 rounded-xl border border-gray-200 dark:border-slate-800">
                                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-3">Nombre de donneurs nécessaires</label>

                                  <label className="flex items-center gap-2 mb-3 cursor-pointer">
                                      <input
                                          type="checkbox"
                                          className="w-4 h-4 text-red-600 rounded focus:ring-red-500"
                                          checked={newReq.isUnlimited}
                                          onChange={e => setNewReq({...newReq, isUnlimited: e.target.checked, requiredPeople: ""})}
                                      />
                                      <span className="text-sm font-semibold text-gray-800 dark:text-slate-200 flex items-center gap-1"><Heart size={16} className="text-red-500" /> Illimité (Appel charitable / Collecte générale)</span>
                                  </label>

                                  {!newReq.isUnlimited && (
                                      <input
                                          type="number" min="1" required
                                          className="w-full md:w-1/2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none dark:text-white"
                                          placeholder="Ex: 5"
                                          value={newReq.requiredPeople} onChange={e => setNewReq({...newReq, requiredPeople: e.target.value})}
                                      />
                                  )}
                              </div>

                              <div>
                                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Description / Notes additionnelles</label>
                                  <textarea
                                      rows="3" required
                                      className="w-full bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none resize-none dark:text-white"
                                      placeholder="Précisez le contexte de la demande..."
                                      value={newReq.description} onChange={e => setNewReq({...newReq, description: e.target.value})}
                                  ></textarea>
                              </div>
                          </div>

                          <div className="mt-8 flex justify-end gap-3">
                              <button
                                  type="button" onClick={() => setShowModal(false)}
                                  className="px-5 py-2.5 rounded-lg font-medium text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition"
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
