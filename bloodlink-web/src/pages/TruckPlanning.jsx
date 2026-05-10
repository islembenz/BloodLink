import React, { useState, useEffect, useRef, useMemo } from 'react';
import { db, auth } from '../firebaseConfig';
import {
    collection,
    addDoc,
    onSnapshot,
    query,
    doc,
    deleteDoc,
    updateDoc,
    orderBy
} from "firebase/firestore";

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { centerService } from '../api/centerService';
import { useLanguage } from '../context/LanguageContext';
import {
    Truck, Calendar, Clock,
    Edit, Trash2, X, Search, Navigation,
    Building2, AlertCircle, MapPin, CheckCircle2
} from 'lucide-react';

// Correction de l'icône Leaflet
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
        if (center) {
            map.setView(center, 15, { animate: true });
        }
    }, [center, map]);
    return null;
}

const DAYS_OF_WEEK = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

const TruckPlanning = () => {
    const { language } = useLanguage();
    const role = localStorage.getItem('role') || 'CENTER';
    const [locations, setLocations] = useState([]);
    const [centers, setCenters] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        centerId: '',
        days: ['Lundi'],
        startTime: '08:00',
        endTime: '16:00'
    });
    const [addressQuery, setAddressQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [selectedCoords, setSelectedCoords] = useState(null);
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
            setSelectedCoords({ lat, lng });
        } else {
            setSelectedCoords(null);
        }
    };

    // Filter state
    const [selectedFilterDay, setSelectedFilterDay] = useState("Lundi");

    // Filter and sort locations
    const filteredLocations = useMemo(() => {
        let filtered = locations.filter(loc => (loc.day || loc.date) === selectedFilterDay);
        
        // Si le rôle n'est pas SUPERADMIN, filtrer uniquement les camions du centre actuel
        if (role !== 'SUPERADMIN') {
            const uid = auth.currentUser?.uid || localStorage.getItem('userId');
            if (uid) {
                filtered = filtered.filter(loc => loc.centerId === uid);
            }
        }
        
        return filtered.sort((a, b) => a.startTime.localeCompare(b.startTime));
    }, [locations, selectedFilterDay, role]);

    // 1. RECUPERATION DES CENTRES (ENTITES)
    useEffect(() => {
        const unsubscribe = centerService.subscribeToCenters((data) => {
            setCenters(data);
        });
        return () => unsubscribe();
    }, []);

    // 2. RECUPERATION DES POINTS DE CAMION (TEMPS RÉEL)
    useEffect(() => {
        const q = query(collection(db, "trucks"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
            setLocations(data);
            setLoading(false);
        }, (error) => {
            console.error("Erreur Firestore:", error);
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
                const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(queryText)}&addressdetails=1&limit=5&countrycodes=dz&accept-language=fr&cb=${Math.random()}`;
                const response = await fetch(url);
                const data = await response.json();
                setSuggestions(data);
            } catch (error) { console.error(error); }
        }, 800);
    };

    const handleSelectSuggestion = (sugg) => {
        const shortName = sugg.display_name.split(',')[0];
        setFormData({ ...formData, name: shortName });
        setSelectedCoords({ lat: parseFloat(sugg.lat), lng: parseFloat(sugg.lon) });
        setSuggestions([]);
        setAddressQuery('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedCoords && !editingId) {
            alert(language === 'fr' ? "Sélectionnez une adresse via la barre de recherche." : "Select an address via the search bar.");
            return;
        }

        if (!editingId && formData.days.length === 0) {
            alert(language === 'fr' ? "Sélectionnez au moins un jour." : "Select at least one day.");
            return;
        }

        try {
            const assignedCenterId = role === 'SUPERADMIN' ? formData.centerId : auth.currentUser?.uid;

            if (editingId) {
                const docRef = doc(db, "trucks", editingId);
                await updateDoc(docRef, {
                    name: formData.name,
                    centerId: assignedCenterId,
                    day: formData.days[0],
                    startTime: formData.startTime,
                    endTime: formData.endTime
                });
                setEditingId(null);
            } else {
                for (const day of formData.days) {
                    await addDoc(collection(db, "trucks"), {
                        name: formData.name,
                        centerId: assignedCenterId,
                        day: day,
                        startTime: formData.startTime,
                        endTime: formData.endTime,
                        lat: selectedCoords.lat,
                        lng: selectedCoords.lng,
                        createdAt: new Date()
                    });
                }
                if (formData.days.length > 0) {
                    setSelectedFilterDay(formData.days[0]);
                }
            }
            setFormData({
                name: '',
                centerId: '',
                days: ['Lundi'],
                startTime: '08:00',
                endTime: '16:00'
            });
            setSelectedCoords(null);
            setAddressQuery('');
            setManualCoordsInput('');
        } catch (error) { console.error(error); }
    };

    const handleDelete = async (id) => {
        if(window.confirm(language === 'fr' ? "Supprimer ce point ?" : "Delete this point?")) {
            await deleteDoc(doc(db, "trucks", id));
        }
    };

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-slate-950 font-sans transition-colors duration-300 overflow-hidden">

            {/* --- GAUCHE : GESTION --- */}
            <div className="w-full md:w-5/12 lg:w-1/3 min-w-[420px] bg-white dark:bg-slate-900 border-r border-gray-100 dark:border-slate-800 flex flex-col shadow-2xl z-20">

                <div className="p-8 border-b border-gray-50 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-30">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-red-600 rounded-2xl text-white shadow-lg shadow-red-200 dark:shadow-none">
                            <Truck size={24} />
                        </div>
                        <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                            {language === 'fr' ? 'Planning Camion' : 'Truck Planning'}
                        </h1>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 no-scrollbar space-y-8">
                    {/* Formulaire de saisie */}
                    <section className={`p-6 rounded-[32px] border transition-all shadow-sm ${editingId ? 'bg-blue-50/50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-900/40' : 'bg-gray-50/50 dark:bg-slate-950/50 border-gray-100 dark:border-slate-800'}`}>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {!editingId && (
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center">
                                        <label className="text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase flex items-center gap-2 tracking-widest"><Navigation size={12}/> Localiser le lieu</label>
                                        <button type="button" onClick={() => { setManualCoordsMode(!manualCoordsMode); setAddressQuery(''); setManualCoordsInput(''); setSelectedCoords(null); }} className="text-[9px] font-bold text-red-600 hover:text-red-700 underline underline-offset-2">
                                            {manualCoordsMode ? "Recherche par adresse" : "Coordonnées GPS directes"}
                                        </button>
                                    </div>
                                    
                                    {manualCoordsMode ? (
                                        <div className="relative">
                                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-red-400" size={16} />
                                            <input type="text" className={`w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border ${selectedCoords ? 'border-green-400 ring-2 ring-green-100' : 'border-gray-100 dark:border-slate-800'} rounded-2xl text-sm font-bold dark:text-white focus:ring-2 focus:ring-red-500 outline-none shadow-sm transition-all`} placeholder="Coordonnées ou Lien Google Maps..." value={manualCoordsInput} onChange={(e) => handleManualCoordsParse(e.target.value)} />
                                            {selectedCoords && <CheckCircle2 className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500" size={16} />}
                                        </div>
                                    ) : (
                                        <div className="relative">
                                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                            <input type="text" className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl text-sm font-bold dark:text-white focus:ring-2 focus:ring-red-500 outline-none shadow-sm transition-all" placeholder="Rechercher une adresse..." value={addressQuery} onChange={(e) => searchAddress(e.target.value)} />
                                            {suggestions.length > 0 && (
                                                <ul className="absolute z-[1000] w-full bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl shadow-2xl mt-2 max-h-48 overflow-auto divide-y divide-gray-50 dark:divide-slate-700/50">
                                                    {suggestions.map((s, i) => (
                                                        <li key={i} onClick={() => handleSelectSuggestion(s)} className="p-4 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer text-[11px] font-bold transition-colors">{s.display_name}</li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest">Nom de l'emplacement</label>
                                <input type="text" required className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl text-sm font-bold dark:text-white outline-none shadow-sm focus:ring-2 focus:ring-red-500 transition-all" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                            </div>

                            {role === 'SUPERADMIN' && (
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest">Entité Responsable</label>
                                    <select className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl text-sm font-bold dark:text-white outline-none shadow-sm focus:ring-2 focus:ring-red-500 transition-all" value={formData.centerId} onChange={(e) => setFormData({...formData, centerId: e.target.value})}>
                                        <option value="">-- {language === 'fr' ? 'Aucune entité' : 'No entity'} --</option>
                                        {centers.filter(c => c.status === "Actif").map(c => (<option key={c.id} value={c.id}>{c.name}</option>))}
                                    </select>
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm">
                                <div className="space-y-3">
                                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                                        {editingId ? "Modifier le jour" : "Sélectionner les jours d'arrêt"}
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {DAYS_OF_WEEK.map(day => {
                                            const isSelected = formData.days.includes(day);
                                            return (
                                                <button
                                                    type="button"
                                                    key={day}
                                                    onClick={() => {
                                                        if (editingId) {
                                                            setFormData({...formData, days: [day]});
                                                        } else {
                                                            setFormData(prev => ({
                                                                ...prev, 
                                                                days: isSelected 
                                                                    ? prev.days.filter(d => d !== day) 
                                                                    : [...prev.days, day]
                                                            }));
                                                        }
                                                    }}
                                                    className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${isSelected ? 'bg-red-600 border-red-600 text-white shadow-md shadow-red-200 dark:shadow-none' : 'bg-gray-50 border-gray-100 dark:bg-slate-950 dark:border-slate-800 text-gray-400 dark:text-slate-500 hover:bg-gray-100 dark:hover:bg-slate-800'}`}
                                                >
                                                    {day.substring(0, 3)}
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Heure Début</label>
                                        <input type="time" required className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-950 border-none rounded-xl text-xs font-bold dark:text-white outline-none focus:ring-2 focus:ring-red-100 transition-all" value={formData.startTime} onChange={(e) => setFormData({...formData, startTime: e.target.value})} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Heure Fin</label>
                                        <input type="time" required className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-950 border-none rounded-xl text-xs font-bold dark:text-white outline-none focus:ring-2 focus:ring-red-100 transition-all" value={formData.endTime} onChange={(e) => setFormData({...formData, endTime: e.target.value})} />
                                    </div>
                                </div>
                            </div>

                            <button type="submit" className={`w-full py-4 rounded-2xl font-black text-[11px] tracking-widest text-white shadow-xl hover:-translate-y-0.5 transition-all active:scale-95 flex items-center justify-center gap-2 uppercase ${editingId ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-200 dark:shadow-none' : 'bg-red-600 hover:bg-red-700 shadow-red-200 dark:shadow-none'}`}>
                                {editingId ? "Enregistrer les modifications" : "Ajouter à l'emploi du temps"}
                            </button>
                        </form>
                    </section>

                    {/* 3. AFFICHAGE DU PLANNING (TIMELINE) */}
                    <div className="space-y-6 pb-10">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                <Calendar size={14} /> Emploi du temps
                            </h3>
                        </div>

                        {/* Barre des jours */}
                        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-4 pt-1 snap-x">

                            {DAYS_OF_WEEK.map(day => {
                                const isSelected = selectedFilterDay === day;
                                return (
                                    <button 
                                        key={day}
                                        onClick={() => setSelectedFilterDay(day)}
                                        className={`snap-center flex-shrink-0 px-4 py-2 rounded-2xl flex flex-col items-center justify-center transition-all min-w-[85px] border relative ${isSelected ? 'bg-red-600 border-red-600 text-white shadow-xl shadow-red-200 dark:shadow-none scale-105' : 'bg-white dark:bg-slate-900 border-gray-100 dark:border-slate-800 text-gray-400 dark:text-slate-500 hover:bg-gray-50 dark:hover:bg-slate-800 hover:border-gray-200 dark:hover:border-slate-700'}`}
                                    >
                                        <span className={`text-[11px] font-black tracking-widest uppercase ${isSelected ? 'text-white' : ''}`}>{day}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Timeline */}
                        <div className="relative border-l-2 border-dashed border-gray-200 dark:border-slate-800 ml-4 pl-6 space-y-6 mt-4">
                            {filteredLocations.length === 0 ? (
                                <div className="text-center py-10 bg-gray-50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-gray-200 dark:border-slate-800">
                                    <Clock className="mx-auto text-gray-300 mb-2" size={24}/>
                                    <div className="text-gray-400 font-bold text-[11px] uppercase tracking-widest">Aucun arrêt prévu</div>
                                </div>
                            ) : (
                                filteredLocations.map((loc, idx) => {
                                    const assignedCenter = centers.find(c => c.id.toString() === loc.centerId?.toString());
                                    return (
                                        <div key={loc.id} className="relative group">
                                            {/* Point timeline */}
                                            <div className="absolute -left-[35px] top-6 w-5 h-5 rounded-full border-4 border-white dark:border-slate-950 bg-red-500 shadow-sm z-10 flex items-center justify-center transition-transform group-hover:scale-125"></div>
                                            
                                            <div className="w-full p-5 rounded-3xl border bg-white dark:bg-slate-800/40 border-gray-100 dark:border-slate-800 shadow-sm transition-all hover:shadow-xl hover:border-red-200 dark:hover:border-red-900/40">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div>
                                                        <h4 className="font-black text-gray-900 dark:text-white text-base leading-tight mb-1">{loc.name}</h4>
                                                        {assignedCenter && <span className="text-[9px] font-black text-red-600 uppercase tracking-widest bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-md">{assignedCenter.name}</span>}
                                                    </div>
                                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={() => { setEditingId(loc.id); setFormData({ name: loc.name, centerId: loc.centerId || '', days: [loc.day || loc.date], startTime: loc.startTime, endTime: loc.endTime }); setSelectedCoords({ lat: loc.lat, lng: loc.lng }); window.scrollTo({top:0, behavior:'smooth'}); }} className="p-2 text-blue-500 bg-blue-50 dark:bg-blue-900/20 rounded-xl hover:bg-blue-100 transition-colors"><Edit size={14}/></button>
                                                        <button onClick={() => handleDelete(loc.id)} className="p-2 text-red-500 bg-red-50 dark:bg-red-900/20 rounded-xl hover:bg-red-100 transition-colors"><Trash2 size={14}/></button>
                                                    </div>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-2 text-[10px] font-black text-gray-500 dark:text-slate-400 uppercase tracking-widest">
                                                    <div className="flex items-center gap-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 px-3 py-1.5 rounded-lg border border-red-100 dark:border-red-900/30"><Clock size={12}/> {loc.startTime} - {loc.endTime}</div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* --- DROITE : CARTE --- */}
            <div className="flex-1 relative z-0 bg-gray-100 dark:bg-slate-900">
                <MapContainer center={[36.7538, 3.0588]} zoom={12} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    {selectedCoords && <ChangeView center={[selectedCoords.lat, selectedCoords.lng]} />}
                    
                    {/* Auto-fit bounds logic could go here, but focusing on simple marker display for now */}

                    {/* 4. AFFICHAGE DES MARQUEURS SUR LA CARTE */}
                    {filteredLocations.map(loc => (
                        <Marker key={loc.id} position={[loc.lat, loc.lng]}>
                            <Popup className="premium-popup">
                                <div className="p-3 text-center min-w-[120px]">
                                    <strong className="text-red-600 font-black text-sm block mb-1">{loc.name}</strong>
                                    <div className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-widest">
                                        {loc.day || loc.date}<br/>
                                        {loc.startTime} - {loc.endTime}
                                    </div>
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
                
                {/* Visual Map Overlay / Controls */}
                <div className="absolute top-6 right-6 z-[400] flex flex-col gap-2 pointer-events-none">
                    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl pointer-events-auto border border-white/20">
                        <p className="text-[10px] font-black text-gray-900 dark:text-white uppercase tracking-widest mb-1">Affichage Carte</p>
                        <p className="text-xs font-bold text-red-600 flex items-center gap-2">
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                            </span>
                            {`Routine de ${selectedFilterDay}`}
                        </p>
                    </div>
                </div>
            </div>
            
            <style jsx global>{`
                .leaflet-popup-content-wrapper {
                    border-radius: 20px;
                    box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
                    border: 1px solid #f3f4f6;
                }
                .dark .leaflet-popup-content-wrapper {
                    background-color: #0f172a;
                    border-color: #1e293b;
                }
                .leaflet-popup-tip {
                    box-shadow: none;
                }
                .dark .leaflet-popup-tip {
                    background-color: #0f172a;
                }
            `}</style>
        </div>
    );
};

export default TruckPlanning;