import React, { useState, useEffect } from 'react';
import { Users, Search, Mail, MapPin, Droplet } from 'lucide-react';
import { userService } from '../api/userService';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const unsubscribe = userService.subscribeToUsers((data) => {
      setUsers(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredUsers = users.filter(u => 
    u.displayName?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.city?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Users size={32} className="text-red-600" /> Gestion des Donneurs
        </h1>
        <p className="text-gray-500 mt-1">Consultez la liste des utilisateurs inscrits sur l'application mobile (Android)</p>
      </div>

      {/* Barre de recherche & Stats */}
      <div className="max-w-7xl mx-auto mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Rechercher par nom, email ou ville..." 
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="bg-white px-4 py-2 rounded-lg border border-gray-100 shadow-sm text-sm font-medium text-gray-600">
          Total : <span className="text-red-600 font-bold">{users.length}</span> donneurs
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[300px]">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600 mb-4"></div>
          <p className="text-gray-500">Chargement des utilisateurs...</p>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map(user => (
            <div key={user.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                  <Users size={24} />
                </div>
                {user.bloodType && (
                  <span className="bg-red-100 text-red-700 font-bold px-3 py-1 rounded-lg text-sm flex items-center gap-1">
                    <Droplet size={14} /> {user.bloodType}
                  </span>
                )}
              </div>

              <h3 className="text-lg font-bold text-gray-900 truncate">{user.displayName || "Sans nom"}</h3>
              
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Mail size={14} /> <span className="truncate">{user.email || "Non renseigné"}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <MapPin size={14} /> <span>{user.city || "Ville non précisée"}</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-50 flex justify-between items-center text-xs text-gray-400">
                <span>UID: {user.id.substring(0, 8)}...</span>
                <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded uppercase font-bold text-[10px]">Mobile User</span>
              </div>
            </div>
          ))}

          {filteredUsers.length === 0 && (
            <div className="col-span-full py-20 text-center text-gray-500 bg-white rounded-2xl border border-dashed border-gray-300">
              <Users size={48} className="mx-auto text-gray-200 mb-4" />
              <p>Aucun utilisateur ne correspond à votre recherche.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UserManagement;
