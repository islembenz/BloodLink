import React, { useState, useEffect, useRef } from 'react';
import { db } from '../firebaseConfig';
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
import { INITIAL_CENTERS } from './CenterManagement';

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
        if (center) map.setView(center, 15);
    }, [center, map]);
    return null;
}

const TruckPlanning = () => {
    const [locations, setLocations] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ name: '', centerId: '', day: 'Lundi', hours: '' });

    // États pour l'autocomplétion
    const [addressQuery, setAddressQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [selectedCoords, setSelectedCoords] = useState(null);
    const searchTimeout = useRef(null); // Pour le délai de recherche

    // 1. ÉCOUTER FIREBASE EN TEMPS RÉEL
    useEffect(() => {
        const q = query(collection(db, "trucks"), orderBy("day"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
            setLocations(data);
        });
        return () => unsubscribe();
    }, []);

    // 2. RECHERCHE D'ADRESSE AVEC DÉLAI (DEBOUNCE)
    const searchAddress = (queryText) => {
        setAddressQuery(queryText);

        if (searchTimeout.current) clearTimeout(searchTimeout.current);

        if (queryText.length < 3) {
            setSuggestions([]);
            return;
        }

        searchTimeout.current = setTimeout(async () => {
            try {
                console.log("🔍 Tentative de recherche pour :", queryText);

                // On ajoute un paramètre aléatoire (&cb=...) pour éviter le cache du navigateur
                const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(queryText)}&addressdetails=1&limit=5&countrycodes=dz&accept-language=fr&cb=${Math.random()}`;

                const response = await fetch(url, {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        // On ne peut pas forcer le User-Agent en JS navigateur,
                        // mais on s'assure que la requête est propre.
                    }
                });

                if (!response.ok) {
                    throw new Error(`Erreur API: ${response.status}`);
                }

                const data = await response.json();
                console.log("✅ Suggestions reçues :", data);
                setSuggestions(data);

            } catch (error) {
                console.error("❌ Erreur lors de la recherche :", error);
                // Si l'API est vraiment bloquée, on peut essayer un lien de secours ou avertir l'utilisateur
            }
        }, 800); // On augmente un peu le délai à 800ms pour être plus "gentil" avec l'API
    };

    const handleSelectSuggestion = (sugg) => {
        // 1. On extrait un nom court (ex: "Place Audin") au lieu de l'adresse complète
        const shortName = sugg.display_name.split(',')[0];

        // 2. On met à jour le nom du lieu dans le formulaire
        setFormData({ ...formData, name: shortName });

        // 3. On enregistre les coordonnées GPS
        setSelectedCoords({
            lat: parseFloat(sugg.lat),
            lng: parseFloat(sugg.lon)
        });

        // 4. On vide les suggestions et le champ de recherche
        setSuggestions([]);
        setAddressQuery('');
    };

    // 3. ACTIONS FIREBASE
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedCoords && !editingId) {
            alert("Veuillez sélectionner une adresse via la barre de recherche.");
            return;
        }

        try {
            if (editingId) {
                const docRef = doc(db, "trucks", editingId);
                await updateDoc(docRef, formData);
                setEditingId(null);
            } else {
                await addDoc(collection(db, "trucks"), {
                    ...formData,
                    lat: selectedCoords.lat,
                    lng: selectedCoords.lng,
                    createdAt: new Date()
                });
            }
            setFormData({ name: '', centerId: '', day: 'Lundi', hours: '' });
            setSelectedCoords(null);
            setAddressQuery('');
        } catch (error) {
            console.error("Erreur Firebase:", error);
        }
    };

    const handleDelete = async (id) => {
        if(window.confirm("Supprimer ce point de collecte ?")) {
            await deleteDoc(doc(db, "trucks", id));
        }
    };

    const handleEditClick = (loc) => {
        setEditingId(loc.id);
        setFormData({ name: loc.name, centerId: loc.centerId || '', day: loc.day, hours: loc.hours });
        setSelectedCoords({ lat: loc.lat, lng: loc.lng });
        // On scroll vers le haut pour voir le formulaire
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setFormData({ name: '', centerId: '', day: 'Lundi', hours: '' });
        setSelectedCoords(null);
    };

    return (
        <div className="flex h-screen bg-gray-100">
            {/* --- GAUCHE : FORMULAIRE & LISTE --- */}
            <div className="w-2/5 p-6 overflow-y-auto border-r border-gray-200 bg-white shadow-lg">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                    <span className="mr-2">🚚</span> Planning BloodLink
                </h2>

                <form onSubmit={handleSubmit} className={`space-y-4 mb-10 p-4 rounded-lg transition-all ${editingId ? 'bg-blue-50 border border-blue-200' : 'bg-red-50'}`}>
                    <h3 className={`font-semibold ${editingId ? 'text-blue-800' : 'text-red-800'}`}>
                        {editingId ? "📝 Modifier le point" : "➕ Nouveau point de collecte"}
                    </h3>

                    {/* Champ de recherche d'adresse */}
                    {!editingId && (
                        <div className="relative">
                            <label className="block text-sm font-medium text-gray-700">Rechercher une adresse (Alger, Blida...)</label>
                            <input
                                type="text"
                                className="w-full p-2 border rounded mt-1 shadow-sm focus:ring-2 focus:ring-red-400 outline-none"
                                placeholder="Tapez un lieu..."
                                value={addressQuery}
                                onChange={(e) => searchAddress(e.target.value)}
                            />
                            {suggestions.length > 0 && (
                                <ul className="absolute z-[1000] w-full bg-white border rounded shadow-xl mt-1 max-h-48 overflow-auto">
                                    {suggestions.map((s, i) => (
                                        <li
                                            key={i}
                                            onClick={() => handleSelectSuggestion(s)}
                                            className="p-3 hover:bg-gray-100 cursor-pointer text-xs border-b last:border-b-0 transition-colors"
                                        >
                                            {s.display_name}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Nom du lieu (affiché)</label>
                        <input
                            type="text"
                            required
                            className="w-full p-2 border rounded mt-1 shadow-sm outline-none focus:ring-2 focus:ring-red-400"
                            placeholder="ex: Parking Université"
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Entité Responsable</label>
                        <select
                            className="w-full p-2 border rounded mt-1 shadow-sm outline-none focus:ring-2 focus:ring-red-400"
                            value={formData.centerId}
                            onChange={(e) => setFormData({...formData, centerId: e.target.value})}
                        >
                            <option value="">-- Sans entité assignée --</option>
                            {INITIAL_CENTERS.filter(c => c.status === "Actif").map(c => (
                                <option key={c.id} value={c.id}>{c.name} ({c.type})</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex gap-2">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700">Jour</label>
                            <select className="w-full p-2 border rounded mt-1" value={formData.day} onChange={(e) => setFormData({...formData, day: e.target.value})}>
                                {['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'].map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700">Horaires</label>
                            <input type="text" required className="w-full p-2 border rounded mt-1 shadow-sm" placeholder="08h-16h" value={formData.hours} onChange={(e) => setFormData({...formData, hours: e.target.value})} />
                        </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                        <button type="submit" className={`flex-1 text-white py-2 rounded font-bold transition-all shadow-md ${editingId ? 'bg-blue-600 hover:bg-blue-700' : 'bg-red-600 hover:bg-red-700'}`}>
                            {editingId ? "Enregistrer" : "Valider le point"}
                        </button>
                        {editingId && <button type="button" onClick={cancelEdit} className="px-4 py-2 bg-gray-400 text-white rounded font-bold hover:bg-gray-500">Annuler</button>}
                    </div>
                </form>

                <div className="space-y-3">
                    <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Planning actuel</h3>
                    {locations.map(loc => {
                        const assignedCenter = INITIAL_CENTERS.find(c => c.id.toString() === loc.centerId?.toString());
                        return (
                        <div key={loc.id} className={`p-4 border rounded-lg flex justify-between items-center bg-white shadow-sm transition-all ${editingId === loc.id ? 'border-blue-500 ring-2 ring-blue-100' : 'hover:border-gray-300'}`}>
                            <div>
                                <p className="font-bold text-gray-800">{loc.name}</p>
                                {assignedCenter && (
                                    <p className="text-xs text-red-600 font-bold bg-red-50 inline-block px-2 py-0.5 rounded mt-1 mb-1">
                                        🏥 {assignedCenter.name}
                                    </p>
                                )}
                                <p className="text-sm text-gray-500 font-medium">{loc.day} • {loc.hours}</p>
                            </div>
                            <div className="flex gap-4">
                                <button onClick={() => handleEditClick(loc)} className="text-blue-600 hover:text-blue-800 text-sm font-bold">Modifier</button>
                                <button onClick={() => handleDelete(loc.id)} className="text-red-500 hover:text-red-700 text-sm font-bold">Supprimer</button>
                            </div>
                        </div>
                        );
                    })}
                    {locations.length === 0 && <p className="text-center text-gray-400 py-10">Aucun camion planifié.</p>}
                </div>
            </div>

            {/* --- DROITE : CARTE --- */}
            <div className="w-3/5 relative">
                <MapContainer center={[36.77, 3.05]} zoom={13} style={{ height: '100%', width: '100%' }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />

                    {selectedCoords && <ChangeView center={[selectedCoords.lat, selectedCoords.lng]} />}

                    {selectedCoords && (
                        <Marker position={[selectedCoords.lat, selectedCoords.lng]} opacity={0.8}>
                            <Popup>Emplacement choisi</Popup>
                        </Marker>
                    )}

                    {locations.map(loc => {
                        const assignedCenter = INITIAL_CENTERS.find(c => c.id.toString() === loc.centerId?.toString());
                        return (
                        <Marker key={loc.id} position={[loc.lat, loc.lng]}>
                            <Popup>
                                <div className="p-1">
                                    <strong className="text-red-600 text-lg">{loc.name}</strong><br/>
                                    {assignedCenter && (
                                        <div className="text-xs text-gray-600 mb-1 border-b pb-1">
                                            Géré par: <b>{assignedCenter.name}</b>
                                        </div>
                                    )}
                                    <span className="font-bold">{loc.day}</span><br/>
                                    <span>🕒 {loc.hours}</span>
                                </div>
                            </Popup>
                        </Marker>
                        );
                    })}
                </MapContainer>
            </div>
        </div>
    );
};

export default TruckPlanning;