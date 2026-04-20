import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Correction de l'icône par défaut de Leaflet (bug classique avec Webpack/React)
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const TruckPlanning = () => {
    // Liste des points fixes (Exemple: Alger)
    const [locations, setLocations] = useState([
        { id: 1, name: "Place Maurice Audin", lat: 36.7725, lng: 3.0585, day: "Lundi", hours: "09h-16h" },
        { id: 2, name: "Grande Poste", lat: 36.7753, lng: 3.0582, day: "Mercredi", hours: "08h-15h" }
    ]);

    const [newLocation, setNewLocation] = useState({ name: '', day: 'Lundi', hours: '' });

    const handleAdd = (e) => {
        e.preventDefault();
        // Ici on ajoutera la logique Firebase plus tard
        alert("Localisation ajoutée (Simulation)");
    };

    return (
        <div className="flex h-screen bg-gray-100">
            {/* --- GAUCHE : FORMULAIRE & LISTE (40%) --- */}
            <div className="w-2/5 p-6 overflow-y-auto border-r border-gray-200 bg-white shadow-lg">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                    <span className="mr-2">🚚</span> Gestion du Planning
                </h2>

                {/* Formulaire d'ajout */}
                <form onSubmit={handleAdd} className="space-y-4 mb-10 p-4 bg-red-50 rounded-lg">
                    <h3 className="font-semibold text-red-800">Ajouter un point de collecte</h3>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Nom du lieu</label>
                        <input
                            type="text"
                            className="w-full p-2 border rounded mt-1"
                            placeholder="ex: Parking Université"
                            onChange={(e) => setNewLocation({...newLocation, name: e.target.value})}
                        />
                    </div>
                    <div className="flex gap-2">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700">Jour</label>
                            <select className="w-full p-2 border rounded mt-1">
                                {['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'].map(d => <option key={d}>{d}</option>)}
                            </select>
                        </div>
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700">Horaires</label>
                            <input type="text" className="w-full p-2 border rounded mt-1" placeholder="08h-16h" />
                        </div>
                    </div>
                    <button className="w-full bg-red-600 text-white py-2 rounded font-bold hover:bg-red-700 transition">
                        Ajouter au planning
                    </button>
                </form>

                {/* Liste des points existants */}
                <div className="space-y-3">
                    <h3 className="font-semibold text-gray-700">Planning de la semaine</h3>
                    {locations.map(loc => (
                        <div key={loc.id} className="p-3 border rounded-lg flex justify-between items-center hover:bg-gray-50">
                            <div>
                                <p className="font-bold text-gray-800">{loc.name}</p>
                                <p className="text-sm text-gray-500">{loc.day} • {loc.hours}</p>
                            </div>
                            <div className="flex gap-2">
                                <button className="text-blue-600 hover:underline text-sm">Modifier</button>
                                <button className="text-red-600 hover:underline text-sm">Supprimer</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* --- DROITE : CARTE (60%) --- */}
            <div className="w-3/5 relative">
                <MapContainer
                    center={[36.77, 3.05]}
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    />
                    {locations.map(loc => (
                        <Marker key={loc.id} position={[loc.lat, loc.lng]}>
                            <Popup>
                                <strong>{loc.name}</strong> <br />
                                {loc.day} : {loc.hours}
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>
        </div>
    );
};

export default TruckPlanning;