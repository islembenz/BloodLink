import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, Lock, Mail, Droplets, Loader2, Eye, EyeOff } from 'lucide-react'; // Remplacé User par Mail
// Imports Firebase
import { auth, db } from '../firebaseConfig'; // Vérifie que ce chemin est correct
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

import { useLanguage } from '../context/LanguageContext';

const Login = () => {
    const { t, language } = useLanguage();
    // Correction : On utilise 'email' pour correspondre à l'appel Firebase plus bas
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();


    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Étape 1 : Authentification Firebase (Email/MDP)
            // 'email' est maintenant bien défini via le state
            const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
            const user = userCredential.user;

            // Étape 2 : Récupération du rôle (Recherche dans les deux collections)
            let userDoc = await getDoc(doc(db, "users", user.uid));
            let userData = null;

            if (userDoc.exists()) {
                userData = userDoc.data();
            } else {
                const centerDoc = await getDoc(doc(db, "centers", user.uid));
                if (centerDoc.exists()) {
                    userData = centerDoc.data();
                }
            }

            if (userData) {
                // On stocke le rôle (SUPERADMIN, CENTER ou TRUCK)
                localStorage.setItem('role', userData.role);
                localStorage.setItem('userId', user.uid);

                // On stocke le nom à afficher (soit name, soit username, sinon "Utilisateur")
                localStorage.setItem('userName', userData.name || userData.username || (language === 'fr' ? "Utilisateur" : "User"));

                console.log("Données stockées, redirection vers profil...");
                navigate('/profile');
            } else {
                alert(t('login.error'));
            }
        } catch (error) {
            console.error(error);
            if (error.code === 'auth/invalid-credential') {
                alert(t('login.error'));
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
                    <p className="text-red-100 text-sm mt-1">{language === 'fr' ? 'Accès Professionnel' : 'Professional Access'}</p>
                </div>

                {/* Formulaire */}
                <form onSubmit={handleLogin} className="p-8 space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 ml-1">{t('login.email')}</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="email"
                                required
                                pattern="^[a-zA-Z0-9._%+\\-]+@[a-zA-Z0-9.\\-]+\\.[a-zA-Z]{2,}$"
                                title="Veuillez entrer une adresse email valide"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none transition-all"
                                placeholder="centre@bloodlink.dz"
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 ml-1">{t('login.password')}</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-10 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none transition-all"
                                placeholder="••••••••"
                                disabled={loading}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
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
                                <LogIn size={20} /> {t('login.button')}
                            </>
                        )}
                    </button>
                </form>

                <div className="bg-gray-50 p-4 text-center border-t border-gray-100">
                    <p className="text-[10px] text-gray-400 font-medium uppercase tracking-widest">
                        {language === 'fr' ? 'Plateforme de Gestion - BloodLink Algérie' : 'Management Platform - BloodLink Algeria'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;