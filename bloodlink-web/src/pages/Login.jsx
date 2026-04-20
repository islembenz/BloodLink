import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, Lock, Mail, Droplets, Loader2 } from 'lucide-react';
// Imports Firebase
import { auth, db } from '../firebaseConfig';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        console.log("Tentative avec :", email);

        try {
            // Étape 1 : Auth
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            console.log("Auth réussie, UID:", user.uid);

            // Étape 2 : Firestore
            const userDoc = await getDoc(doc(db, "users", user.uid));

            if (userDoc.exists()) {
                const userData = userDoc.data();
                console.log("Données Firestore récupérées:", userData);

                localStorage.setItem('role', userData.role);
                localStorage.setItem('userName', userData.name);

                // Redirection forcée
                console.log("Redirection vers /profile...");
                navigate('/profile');
            } else {
                console.error("UID non trouvé dans Firestore collection 'users'");
                alert("Erreur: Votre compte existe mais n'a pas de rôle défini dans Firestore.");
            }
        } catch (error) {
            console.error("Erreur Firebase détaillée:", error);
            if (error.code === 'auth/invalid-credential') {
                alert("Email ou mot de passe incorrect.");
            } else if (error.code === 'auth/network-request-failed') {
                alert("Problème de connexion internet.");
            } else {
                alert("Erreur: " + error.message);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">

                {/* Header */}
                <div className="bg-red-600 p-8 text-center text-white">
                    <div className="inline-flex p-3 bg-white/20 rounded-2xl mb-4">
                        <Droplets size={40} fill="white" />
                    </div>
                    <h1 className="text-2xl font-black uppercase tracking-wider">BloodLink</h1>
                    <p className="text-red-100 text-sm mt-1">Connexion Sécurisée</p>
                </div>

                {/* Formulaire */}
                <form onSubmit={handleLogin} className="p-8 space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 ml-1">Email professionnel</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none transition-all"
                                placeholder="nom@hopital.dz"
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 ml-1">Mot de passe</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none transition-all"
                                placeholder="••••••••"
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 active:scale-[0.98] transition-all disabled:opacity-70 shadow-lg"
                    >
                        {loading ? (
                            <Loader2 className="animate-spin" size={20} />
                        ) : (
                            <>
                                <LogIn size={20} /> Se connecter
                            </>
                        )}
                    </button>
                </form>

                <div className="bg-gray-50 p-4 text-center border-t border-gray-100">
                    <p className="text-[10px] text-gray-400 font-medium uppercase tracking-widest">
                        Système de gestion - BloodLink Algérie
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;