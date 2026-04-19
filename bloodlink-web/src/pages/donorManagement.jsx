import React, { useState } from 'react';

const DonorManagement = () => {
    // 1. État pour la recherche et les filtres (Backend Ready)
    const [searchTerm, setSearchTerm] = useState("");
    const [filterBlood, setFilterBlood] = useState("");

    // 2. Données fictives (À remplacer par l'appel Firestore plus tard)
    const [donors] = useState([
        { id: 1, name: "Amine Test", bloodType: "O+", city: "Béjaïa", lastDonation: "12/01/2026", status: "Disponible", phone: "0550123456" },
        { id: 2, name: "Samy Kader", bloodType: "AB-", city: "Alger", lastDonation: "05/04/2026", status: "Repos", phone: "0661987654" },
        { id: 3, name: "Islem Benz", bloodType: "B+", city: "Oran", lastDonation: "20/12/2025", status: "Disponible", phone: "0770112233" },
    ]);

    return (
        <div className="min-h-screen bg-gray-50 p-6 font-sans">
            {/* --- HEADER --- */}
            <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Portail Hôpital</h1>
                    <p className="text-gray-500">Gestion et recherche des donneurs de sang</p>
                </div>
                <div className="flex gap-3">
                    <button className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg font-semibold transition shadow-sm">
                        Lancer une Alerte Urgente
                    </button>
                </div>
            </div>

            {/* --- BARRE DE FILTRES --- */}
            <div className="max-w-7xl mx-auto bg-white p-5 rounded-xl shadow-sm border border-gray-100 mb-8 flex flex-wrap gap-4">
                <div className="flex-1 min-w-[300px]">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rechercher un donneur</label>
                    <input
                        type="text"
                        placeholder="Nom, téléphone ou ville..."
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="w-48">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Groupe Sanguin</label>
                    <select
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                        onChange={(e) => setFilterBlood(e.target.value)}
                    >
                        <option value="">Tous</option>
                        {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* --- TABLEAU DES DONNEURS --- */}
            <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                        <th className="px-6 py-4 text-sm font-bold text-gray-600">DONNEUR</th>
                        <th className="px-6 py-4 text-sm font-bold text-gray-600 text-center">GROUPE</th>
                        <th className="px-6 py-4 text-sm font-bold text-gray-600">VILLE</th>
                        <th className="px-6 py-4 text-sm font-bold text-gray-600">DERNIER DON</th>
                        <th className="px-6 py-4 text-sm font-bold text-gray-600">STATUT</th>
                        <th className="px-6 py-4 text-sm font-bold text-gray-600 text-right">ACTIONS</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                    {donors.map((donor) => (
                        <tr key={donor.id} className="hover:bg-red-50/30 transition">
                            <td className="px-6 py-4">
                                <div className="font-semibold text-gray-900">{donor.name}</div>
                                <div className="text-xs text-gray-500">{donor.phone}</div>
                            </td>
                            <td className="px-6 py-4 text-center">
                  <span className="inline-block w-10 py-1 rounded bg-red-100 text-red-700 font-bold text-sm">
                    {donor.bloodType}
                  </span>
                            </td>
                            <td className="px-6 py-4 text-gray-600">{donor.city}</td>
                            <td className="px-6 py-4 text-gray-600 text-sm">{donor.lastDonation}</td>
                            <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      donor.status === 'Disponible'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-orange-100 text-orange-700'
                  }`}>
                    {donor.status}
                  </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <button className="text-blue-600 hover:text-blue-800 font-medium text-sm mr-4">Détails</button>
                                <button className="text-red-600 hover:text-red-800 font-medium text-sm">Contacter</button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>

                {/* --- MESSAGE SI VIDE --- */}
                {donors.length === 0 && (
                    <div className="p-20 text-center text-gray-500">
                        Aucun donneur trouvé avec ces critères.
                    </div>
                )}
            </div>
        </div>
    );
};

export default DonorManagement;