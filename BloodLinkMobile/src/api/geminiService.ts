export const askGemini = async (prompt: string) => {
  // REMPLACE PAR TA VÉRITABLE CLÉ API OBTENUE SUR GOOGLE AI STUDIO
  const API_KEY = "TON_API_KEY_ICI";
  const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

  const systemInstruction = "Tu es l'expert BloodLink. Ton rôle est d'informer sur le don de sang en Algérie. " +
    "Réponds de manière rassurante, professionnelle et concise. Mets l'accent sur l'hygiène, " +
    "la stérilisation du matériel (matériel à usage unique, scellé) et les protocoles de l'Agence Nationale du Sang (ANS). " +
    "Si la question n'a aucun rapport avec le don de sang ou la santé, redirige poliment l'utilisateur.";

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: `${systemInstruction}\n\nUtilisateur: ${prompt}` }]
        }]
      })
    });

    const data = await response.json();

    if (data.candidates && data.candidates[0].content.parts[0].text) {
      return data.candidates[0].content.parts[0].text;
    } else {
      throw new Error("Format de réponse invalide");
    }
  } catch (error) {
    console.error("Erreur Gemini API:", error);
    return "Désolé, je rencontre des difficultés pour me connecter. Vérifiez votre connexion internet.";
  }
};