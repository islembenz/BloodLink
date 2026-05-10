/** @type {import('tailwindcss').Config} */
module.exports = {
    // C'est cette ligne qui permet de basculer le mode sombre manuellement
    darkMode: 'class',

    content: [
        "./src/**/*.{js,jsx,ts,tsx}",
    ],
    theme: {
        extend: {
            // Tu peux ajouter tes couleurs personnalisées ici si besoin
        },
    },
    plugins: [],
}