import React, { useState, useEffect, useRef } from 'react';
import { Plus, Building2, MapPin, Edit, Trash2, X, Activity, Search, Navigation, Phone, Globe, CheckCircle2 } from 'lucide-react';
import { centerService } from '../api/centerService';
import { auth, db } from '../firebaseConfig.js';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useLanguage } from '../context/LanguageContext';

// --- LEAFLET ---
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Correction icône Leaflet
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function ChangeView({ center }) {
    const map = useMap();
    useEffect(() => {
        if (center && center[0] && center[1]) {
            map.setView(center, 13);
        }
    }, [center, map]);
    return null;
}

const TYPES = ["Hôpital", "Centre de Transfusion", "Unité Mobile"];

const CenterManagement = () => {
    const { language } = useLanguage();
    const [centers, setCenters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [mapCenter, setMapCenter] = useState([36.7538, 3.0588]); // Alger par défaut

    const [addressQuery, setAddressQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const searchTimeout = useRef(null);

    const [manualCoordsMode, setManualCoordsMode] = useState(false);
    const [manualCoordsInput, setManualCoordsInput] = useState("");

    const handleManualCoordsParse = (val) => {
        setManualCoordsInput(val);
        
        let lat = null, lng = null;

        const matchAt = val.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
        const matchQ = val.match(/[?&]q=(-?\d+\.\d+)[,\s]+(-?\d+\.\d+)/);
        const matchRaw = val.match(/([+-]?\d+\.\d+)[,\s]+([+-]?\d+\.\d+)/);

        if (matchAt) {
            lat = parseFloat(matchAt[1]);
            lng = parseFloat(matchAt[2]);
        } else if (matchQ) {
            lat = parseFloat(matchQ[1]);
            lng = parseFloat(matchQ[2]);
        } else if (matchRaw) {
            lat = parseFloat(matchRaw[1]);
            lng = parseFloat(matchRaw[2]);
        }

        if (lat !== null && !isNaN(lat) && lng !== null && !isNaN(lng)) {
            setFormData(prev => ({ ...prev, lat, lng }));
        }
    };

    const [formData, setFormData] = useState({
        name: "", type: TYPES[0], role: "CENTER", city: "", address: "",
        phone: "", status: "Actif", email: "", password: "",
        lat: 36.7538, lng: 3.0588
    });

    useEffect(() => {
        const userRole = localStorage.getItem('role');
        const currentUserId = localStorage.getItem('userId');

        const unsubscribe = centerService.subscribeToCenters((data) => {
            if (userRole === 'SUPERADMIN') {
                setCenters(data);
            } else if (currentUserId) {
                setCenters(data.filter(c => c.id === currentUserId));
            } else {
                setCenters([]);
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const searchAddress = (queryText) => {
        setAddressQuery(queryText);
        if (searchTimeout.current) clearTimeout(searchTimeout.current);
        if (queryText.length < 3) return setSuggestions([]);

        searchTimeout.current = setTimeout(async () => {
            try {
                const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(queryText)}&addressdetails=1&limit=5&countrycodes=dz&accept-language=fr`;
                const response = await fetch(url);
                const data = await response.json();
                setSuggestions(data);
            } catch (error) { console.error(error); }
        }, 600);
    };

    const handleSelectSuggestion = (s) => {
        const shortName = s.display_name.split(',')[0];
        setFormData({ ...formData, name: shortName, address: s.display_name, city: s.address.city || s.address.town || "", lat: parseFloat(s.lat), lng: parseFloat(s.lon) });
        setSuggestions([]);
        setAddressQuery('');
    };

    const handleOpenModal = (center = null) => {
        setManualCoordsMode(false);
        setManualCoordsInput('');
        if (center) {
            setEditingId(center.id);
            setFormData({ ...center, lat: center.lat || 36.7538, lng: center.lng || 3.0588 });
        } else {
            setEditingId(null);
            setFormData({ name: "", type: TYPES[0], role: "CENTER", city: "", address: "", phone: "", status: "Actif", email: "", password: "", lat: 36.7538, lng: 3.0588 });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (editingId) {
                await centerService.updateCenter(editingId, formData);
            } else {
                const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
                const uid = userCredential.user.uid;
                await setDoc(doc(db, "centers", uid), {
                    ...formData,
                    id: uid,
                    role: formData.role || "CENTER",
                    password: formData.password,
                    createdAt: new Date().toISOString()
                });
            }
            setShowModal(false);
        } catch (error) {
            console.error(error);
            alert("Erreur: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    const filteredCenters = centers.filter(c =>
        (c.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.city || "").toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="h-screen flex flex-col bg-gray-50 dark:bg-slate-950 overflow-hidden font-sans transition-colors duration-300">
            {/* --- HEADER --- */}
            <header className="bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800 px-8 py-5 flex items-center justify-between shadow-sm z-20">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-red-600 rounded-2xl text-white shadow-lg shadow-red-100 dark:shadow-none">
                        <Building2 size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                            {language === 'fr' ? 'Réseau des Centres' : 'Center Network'}
                        </h1>
                        <p className="text-xs text-gray-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                            {language === 'fr' ? 'Cartographie & Gestion des Établissements' : 'Mapping & Facility Management'}
                        </p>
                    </div>
                </div>
                
                <button 
                    onClick={() => handleOpenModal()} 
                    className="bg-gray-900 dark:bg-red-600 text-white px-6 py-3 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-black dark:hover:bg-red-700 transition-all shadow-xl active:scale-95"
                >
                    <Plus size={18} /> {language === 'fr' ? 'AJOUTER UN CENTRE' : 'ADD CENTER'}
                </button>
            </header>

            <div className="flex-1 flex overflow-hidden">
                {/* --- SIDEBAR LISTE --- */}
                <div className="w-1/3 min-w-[380px] bg-white dark:bg-slate-900 border-r border-gray-100 dark:border-slate-800 flex flex-col z-10">
                    <div className="p-6 border-b border-gray-50 dark:border-slate-800">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 dark:text-slate-600" size={18} />
                            <input
                                type="text" 
                                placeholder={language === 'fr' ? "Rechercher un établissement..." : "Search facilities..."}
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-slate-950 border-none rounded-2xl dark:text-white focus:ring-2 focus:ring-red-500 outline-none text-sm font-medium transition-all"
                                value={searchQuery} 
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center h-40">
                                <Activity className="text-red-600 animate-spin mb-2" />
                                <span className="text-xs font-bold text-gray-400">{language === 'fr' ? 'Chargement...' : 'Loading...'}</span>
                            </div>
                        ) : filteredCenters.map(center => (
                            <div
                                key={center.id}
                                onClick={() => setMapCenter([center.lat, center.lng])}
                                className={`p-4 rounded-3xl border transition-all cursor-pointer group relative overflow-hidden ${mapCenter[0] === center.lat && mapCenter[1] === center.lng ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/40 shadow-sm' : 'bg-gray-50/50 dark:bg-slate-800/40 border-transparent hover:border-gray-200 dark:hover:border-slate-700'}`}
                            >
                                <div className="flex justify-between items-start mb-2 relative z-10">
                                    <div className="flex flex-col">
                                        <h3 className="font-black text-gray-900 dark:text-white text-sm group-hover:text-red-600 transition-colors">{center.name}</h3>
                                        <span className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest">{center.type}</span>
                                    </div>
                                    <span className={`text-[9px] font-black px-2 py-1 rounded-lg uppercase tracking-tighter ${center.status === "Actif" ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400" : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"}`}>
                                        {center.status}
                                    </span>
                                </div>
                                
                                <div className="flex items-center gap-2 text-[11px] text-gray-500 dark:text-slate-400 mb-4 relative z-10">
                                    <MapPin size={14} className="text-red-400" />
                                    <span className="truncate font-medium">{center.address}</span>
                                </div>

                                <div className="flex justify-between items-center relative z-10">
                                    <div className="flex items-center gap-2">
                                        <div className="p-1.5 bg-white dark:bg-slate-900 rounded-lg shadow-sm">
                                            <Phone size={12} className="text-gray-400" />
                                        </div>
                                        <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400">{center.phone || "N/A"}</span>
                                    </div>
                                    <div className="flex gap-2 translate-y-8 group-hover:translate-y-0 transition-transform duration-300">
                                        <button onClick={(e) => {e.stopPropagation(); handleOpenModal(center)}} className="p-2 bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white rounded-xl shadow-sm transition-all border border-blue-50 dark:border-slate-800"><Edit size={14}/></button>
                                        <button onClick={(e) => {e.stopPropagation(); if(window.confirm("Supprimer ?")) centerService.deleteCenter(center.id)}} className="p-2 bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 hover:bg-red-600 hover:text-white rounded-xl shadow-sm transition-all border border-red-50 dark:border-slate-800"><Trash2 size={14}/></button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* --- CARTE --- */}
                <div className="flex-1 relative z-0">
                    <MapContainer center={mapCenter} zoom={12} style={{ height: '100%', width: '100%' }}>
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <ChangeView center={mapCenter} />
                        {centers.map(c => (
                            <Marker key={c.id} position={[c.lat || 0, c.lng || 0]}>
                                <Popup className="premium-popup">
                                    <div className="p-2 min-w-[150px]">
                                        <h4 className="font-black text-red-600 text-sm mb-1">{c.name}</h4>
                                        <div className="flex items-center gap-1.5 text-[10px] text-gray-500 font-bold mb-2 uppercase tracking-wider">
                                            <Building2 size={10} /> {c.type}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[10px] text-gray-700 dark:text-gray-300 font-medium">
                                            <Phone size={10} /> {c.phone}
                                        </div>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                    </MapContainer>
                </div>
            </div>

            {/* --- MODAL --- */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 z-[2000] flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-slate-900 rounded-[40px] shadow-2xl w-full max-w-lg p-8 overflow-y-auto max-h-[90vh] border border-white/20 dark:border-slate-800">
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{editingId ? "Modifier le centre" : "Nouvel Établissement"}</h2>
                                <p className="text-sm text-gray-400 font-medium mt-1">Configurez les accès et la localisation</p>
                            </div>
                            <button onClick={() => setShowModal(false)} className="w-10 h-10 flex items-center justify-center bg-gray-50 dark:bg-slate-800 text-gray-400 hover:text-red-600 rounded-full transition-all"><X size={24} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Recherche Localisation */}
                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <label className="text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        <Navigation size={12} /> Localiser sur la carte
                                    </label>
                                    <button type="button" onClick={() => { setManualCoordsMode(!manualCoordsMode); setAddressQuery(''); setManualCoordsInput(''); }} className="text-[9px] font-bold text-red-600 hover:text-red-700 underline underline-offset-2">
                                        {manualCoordsMode ? "Recherche par adresse" : "Coordonnées GPS directes"}
                                    </button>
                                </div>
                                
                                {manualCoordsMode ? (
                                    <div className="relative">
                                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-red-400" size={16} />
                                        <input type="text" className={`w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-slate-950 border ${formData.lat ? 'border-green-400 ring-2 ring-green-100' : 'border-transparent'} rounded-2xl text-sm font-medium dark:text-white focus:ring-2 focus:ring-red-500 outline-none transition-all`} placeholder="Coordonnées ou Lien Google Maps..." value={manualCoordsInput} onChange={(e) => handleManualCoordsParse(e.target.value)} />
                                        {(manualCoordsInput && formData.lat) && <CheckCircle2 className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500" size={16} />}
                                    </div>
                                ) : (
                                    <div className="relative">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                        <input 
                                            type="text" 
                                            className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-slate-950 border border-transparent focus:ring-2 focus:ring-red-500 rounded-2xl text-sm font-medium dark:text-white outline-none transition-all" 
                                            value={addressQuery} 
                                            onChange={(e) => searchAddress(e.target.value)} 
                                            placeholder="Ex: Hôpital Mustapha Pacha..." 
                                        />
                                        {suggestions.length > 0 && (
                                            <ul className="absolute z-[3000] w-full bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl shadow-2xl mt-2 max-h-48 overflow-auto animate-in slide-in-from-top-2">
                                                {suggestions.map((s, i) => (
                                                    <li key={i} onClick={() => handleSelectSuggestion(s)} className="p-3 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer text-[11px] font-bold text-gray-600 dark:text-slate-300 border-b last:border-0 border-gray-50 dark:border-slate-700">
                                                        {s.display_name}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Nom */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Nom Public</label>
                                <input type="text" required className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-950 border-none rounded-2xl text-sm font-medium dark:text-white focus:ring-2 focus:ring-red-500 outline-none" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                            </div>

                            {/* Identifiants (Section Mise en avant) */}
                            <div className="p-6 bg-red-50/50 dark:bg-red-900/5 rounded-3xl border border-red-100 dark:border-red-900/30 space-y-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <Globe size={16} className="text-red-600" />
                                    <h4 className="text-xs font-black text-red-600 uppercase tracking-wider">Accès Portail Admin</h4>
                                </div>
                                <div className="grid grid-cols-1 gap-4">
                                    <div className="space-y-2">
                                        <span className="text-[10px] font-bold text-red-400 uppercase">Niveau d'accès (Droits)</span>
                                        <select 
                                            className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-black dark:text-white focus:ring-2 focus:ring-red-500 outline-none text-red-600 dark:text-red-400"
                                            value={formData.role || "CENTER"} 
                                            onChange={e => setFormData({...formData, role: e.target.value})}
                                        >
                                            <option value="CENTER">Gestionnaire Local (Centre uniquement)</option>
                                            <option value="SUPERADMIN">Super Administrateur (Accès Total)</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-[10px] font-bold text-red-400 uppercase">Email de connexion</span>
                                        <input
                                            type="email"
                                            required
                                            pattern="^[a-zA-Z0-9._%+\\-]+@[a-zA-Z0-9.\\-]+\\.[a-zA-Z]{2,}$"
                                            title="Veuillez entrer une adresse email valide (ex: contact@domaine.com)"
                                            className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-medium dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
                                            value={formData.email}
                                            onChange={e => setFormData({...formData, email: e.target.value})}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-[10px] font-bold text-red-400 uppercase">Mot de passe temporaire</span>
                                        <input
                                            type="text"
                                            className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-medium dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
                                            value={formData.password || ""}
                                            onChange={e => setFormData({...formData, password: e.target.value})}
                                            placeholder={editingId ? "Nouveau mot de passe (optionnel)" : ""}
                                            required={!editingId}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Téléphone */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2"><Phone size={12} /> Contact</label>
                                <input 
                                    type="tel" 
                                    pattern="^(0)(5|6|7)[0-9]{8}$" 
                                    title="Veuillez entrer un numéro de téléphone algérien valide de 10 chiffres (ex: 0550123456)" 
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-950 border-none rounded-2xl text-sm font-medium dark:text-white focus:ring-2 focus:ring-red-500 outline-none" 
                                    value={formData.phone} 
                                    onChange={e => setFormData({...formData, phone: e.target.value})} 
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gray-900 dark:bg-red-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-black dark:hover:bg-red-700 transition-all shadow-xl active:scale-95 disabled:opacity-50"
                            >
                                {loading ? (
                                    <div className="flex items-center justify-center gap-3">
                                        <Activity className="animate-spin" size={20} />
                                        <span>TRAITEMENT...</span>
                                    </div>
                                ) : (editingId ? "METTRE À JOUR" : "CRÉER L'ÉTABLISSEMENT")}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CenterManagement;