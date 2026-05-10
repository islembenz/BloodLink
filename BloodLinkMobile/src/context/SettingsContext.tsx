import React, { createContext, useContext, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── TYPES ────────────────────────────────────────────────────────────────────
type Language = 'fr' | 'en';
type Theme = 'light' | 'dark';

interface Colors {
  primary: string;
  secondary: string;
  background: string;
  cardBg: string;
  text: string;
  muted: string;
  border: string;
  shadow: string;
  white: string;
  success: string;
  warning: string;
  danger: string;
}

interface SettingsContextType {
  language: Language;
  changeLanguage: (lang: Language) => void;
  theme: Theme;
  toggleTheme: () => void;
  colors: Colors;
  t: (key: string, params?: Record<string, string>) => string;
}

// ─── COLORS ───────────────────────────────────────────────────────────────────
const LIGHT_COLORS: Colors = {
  primary:    '#E63946',
  secondary:  '#1D3557',
  background: '#F8FAFC',
  cardBg:     '#FFFFFF',
  text:       '#1E293B',
  muted:      '#64748B',
  border:     '#F1F5F9',
  shadow:     '#000000',
  white:      '#FFFFFF',
  success:    '#10B981',
  warning:    '#F59E0B',
  danger:     '#EF4444',
};

const DARK_COLORS: Colors = {
  primary:    '#E63946',
  secondary:  '#A8DADC',
  background: '#0F172A',
  cardBg:     '#1E293B',
  text:       '#F1F5F9',
  muted:      '#94A3B8',
  border:     '#334155',
  shadow:     '#000000',
  white:      '#FFFFFF',
  success:    '#10B981',
  warning:    '#F59E0B',
  danger:     '#EF4444',
};

// ─── TRANSLATIONS ─────────────────────────────────────────────────────────────
const translations: Record<Language, Record<string, string>> = {
  fr: {
    // ── Profile ──────────────────────────────────────────────────────────────
    'profile.personalInfo':   'Informations personnelles',
    'profile.bloodType':      'Groupe sanguin',
    'profile.email':          'Adresse email',
    'profile.gender':         'Sexe',
    'profile.unspecified':    'Non spécifié',
    'profile.changeGender':   '(changer)',
    'profile.settings':       'Paramètres',
    'profile.language':       'Langue',
    'profile.darkMode':       'Mode sombre',
    'profile.changePassword': 'Changer le mot de passe',
    'profile.notifications':  'Notifications Push',
    'profile.allowCalls':     'Autoriser les appels',
    'profile.allowWhatsApp':  'Autoriser WhatsApp',
    'profile.helpSupport':    'Aide & Support',
    'profile.faq':            'Centre d\'aide (FAQ)',
    'profile.legal':          'Informations légales',
    'profile.logout':         'Se déconnecter',
    'profile.badges':         'Badges débloqués',
    'profile.points':         'point(s)',
    'profile.userDefault':    'Utilisateur',
    'profile.score':          'Score',
    'profile.gender.male':    'Homme',
    'profile.gender.female':  'Femme',

    // ── Home ─────────────────────────────────────────────────────────────────
    'home.greeting':          'Bonjour',
    'home.subtitle':          'Prêt à sauver des vies ?',
    'home.bloodType':         'Groupe sanguin',
    'home.activeRequest':     'Demande active',
    'home.activeDonation':    'Don en cours',
    'home.sosButton':         'Lancer un SOS',
    'home.myQrPass':          'Mon Pass QR',
    'home.eligibility.eligible.title':   'Vous êtes éligible',
    'home.eligibility.eligible.sub':     'Vous pouvez donner votre sang aujourd\'hui.',
    'home.eligibility.notEligible.title':'Repos requis',
    'home.eligibility.notEligible.sub':  'Vous serez de nouveau éligible bientôt.',
    'home.map.day':           'Jour',
    'home.map.hospital':      'Hôpital',
    'home.map.donor':         'Donneur',
    'home.activeRequest.defaultTitle': 'Demande en cours',
    'home.activeDonation.title': 'Engagement de Don',
    'home.noActiveRequest':   'Aucune demande active',
    'home.noActiveDonation':  'Aucun don en cours',
    'home.viewStatus':        'Voir le statut',
    'home.viewDonation':      'Voir mon don',
    'home.sos.title':         'Besoin de sang ?',
    'home.sos.sub':           'Diffusez une demande d\'urgence en un clic.',
    'home.centers.title':     'Alertes',
    'home.seeAll':            'Voir tout',
    'home.quickActions':      'Actions Rapides',

    // ── Donor Alerts ─────────────────────────────────────────────────────────
    'donorAlerts.headerTitle':        'Centre d\'Alerte',
    'donorAlerts.tab.explore':        'Exploration',
    'donorAlerts.tab.myDonations':    'Mes Dons',
    'donorAlerts.tab.mySOS':          'Mes SOS',
    'donorAlerts.subTab.hospitals':   'Hôpitaux',
    'donorAlerts.subTab.citizens':    'Citoyens',
    'donorAlerts.urgency.urgent':     'URGENT',
    'donorAlerts.urgency.moderate':   'MODÉRÉ',
    'donorAlerts.urgency.normal':     'NORMAL',
    'donorAlerts.patient':            'Patient',
    'donorAlerts.donors':             'donneurs',
    'donorAlerts.acceptDonation':     'Accepter le don',
    'donorAlerts.requestFull':        'Demande Complète',
    'donorAlerts.restPeriod':         'Période de Repos',
    'donorAlerts.requestWithoutTitle':'Demande sans titre',
    'donorAlerts.validationPass':     'Mon Pass de Validation',
    'donorAlerts.hospitalNotice':     'Rendez-vous directement à l\'hôpital indiqué.',
    'donorAlerts.emptyState.title':   'Rien à afficher ici',
    'donorAlerts.action.chat':        'Chat',
    'donorAlerts.action.whatsapp':    'WhatsApp',
    'donorAlerts.action.call':        'Appeler',
    'donorAlerts.alert.actionImpossible': 'Action impossible',
    'donorAlerts.alert.activeDonation':   'Vous avez déjà un don actif.',
    'donorAlerts.alert.error':            'Erreur',
    'donorAlerts.alert.restPeriodTitle':  'Période de repos',
    'donorAlerts.alert.eligibleIn':       'Vous serez éligible dans {remainingText}.',
    'donorAlerts.cancelDonation.confirmTitle':   'Annuler le don ?',
    'donorAlerts.cancelDonation.confirmMessage': 'Êtes-vous sûr de vouloir annuler votre engagement ?',
    'donorAlerts.cancelDonation.success':        'Don annulé avec succès.',
    'donorAlerts.modal.passTitle':    'Pass Donneur QR',
    'donorAlerts.modal.instruction':  'Montrez ce code à l\'hôpital pour valider votre don.',
    'donorAlerts.modal.close':        'Fermer',

    // ── Inbox ─────────────────────────────────────────────────────────────────
    'inbox.header':           'Messagerie',
    'inbox.empty.title':      'Aucune conversation',
    'inbox.empty.sub':        'Les discussions apparaîtront dès qu\'un don sera accepté.',
    'inbox.status.active':    'Actif',
    'inbox.lastMsg':          'Conversation pour un don {type}',

    // ── Chat ──────────────────────────────────────────────────────────────────
    'chat.empty':             'Commencez la conversation',
    'chat.placeholder':       'Votre message...',
    'chat.me':                'Moi',

    // ── History ───────────────────────────────────────────────────────────────
    'history.title':          'Mon Activité',
    'history.tab.requests':   'Demandes',
    'history.tab.donations':  'Dons',
    'history.empty.title':    'Aucun historique',
    'history.empty.sub':      'Vos futures activités apparaîtront ici.',
    'history.status.done':    'Terminé',
    'history.status.cancelled':'Annulé',
    'history.status.pending': 'En cours',
    'history.type.request':   'Urgence',
    'history.type.donation':  'Don',
    'history.hospital.none':  'Lieu non spécifié',

    // ── Create Request ────────────────────────────────────────────────────────
    'create.header':          'Nouvelle Demande',
    'create.subtitle':        'Sélectionnez les détails requis',
    'create.patientName':     'Nom du Patient *',
    'create.requestTitle':    'Titre de la demande *',
    'create.urgency':         'Niveau d\'urgence',
    'create.bloodGroups':     'Groupes Sanguins Requis *',
    'create.donorsNeeded':    'Nombre de donneurs nécessaires (Max 30)',
    'create.hospital':        'Établissement',
    'create.notes.label':     'Informations complémentaires',
    'create.notes.placeholder':'Ex: Chirurgie urgente, patient en salle 3...',
    'create.submit':          'Diffuser la demande',

    // ── Status ───────────────────────────────────────────────────────────────
    'status.header':          'Statut Urgence',
    'status.progress':        'Progression du don',
    'status.step1.label':     'Demande publiée',
    'status.step1.desc':      'Visible par les donneurs',
    'status.step2.label':     'Donneur en route',
    'status.step2.desc':      'Arrivée estimée 15 min',
    'status.step3.label':     'Don finalisé',
    'status.step3.desc':      'Sauver une vie',
    'status.searching':       'Recherche en cours...',
    'status.alerted':         'Nous avons alerté des donneurs à proximité',
    'status.cancel':          'Annuler la demande d\'urgence',
    'home.action.request':    'Demander',
    'home.action.donors':     'Donneurs',
    'home.action.infos':      'Infos',
    'status.validation.title':'Validation Hospitalière',
    'status.validation.desc': 'Le don doit être validé par l\'établissement de santé pour clôturer cette demande.',
    'status.validation.progress': '{count} / {total} donneurs se sont manifestés.',
    'status.validation.info': 'Présentez-vous à l\'accueil avec le donneur si nécessaire. L\'hôpital scannera son Pass pour confirmer le don.',
    'status.donorsTitle':     '🩸 {count} donneur(s) disponible(s)',

    // ── Search Donors ─────────────────────────────────────────────────────────
    'search.title':           'Chercher un donneur',
    'search.placeholder':     'Ville ou wilaya...',
    'search.empty':           'Aucun donneur trouvé',
    'search.contact':         'Contacter',

    // ── Statistics ────────────────────────────────────────────────────────────
    'stats.title':            'Impact Communautaire',
    'stats.totalDonations':   'Dons Totaux',
    'stats.collected':        'Récoltés',
    'stats.livesSaved':       'Vies Sauvées',
    'stats.byBloodType':      'Dons par Groupe Sanguin',
    'stats.realtime':         'Répartition en temps réel des dons validés',
    'stats.details':          'Détails par Type',
    'stats.topCities':        'Top Villes',
    'stats.donations':        'dons effectués',
    'stats.liters':           'litres collectés',
    'stats.info':             'Ces données sont basées sur les dons validés via scan QR au cours des 30 derniers jours.',

    // ── Guide ─────────────────────────────────────────────────────────────────
    'guide.headerTitle':      'Mode d\'emploi simple',
    'guide.intro':            'Voici comment utiliser l\'application pour aider ou recevoir de l\'aide, étape par étape.',
    'guide.donorSection.title':    'Je veux DONNER mon sang',
    'guide.donorSection.step1':    'Appuyez sur la Cloche (Alertes) en bas de votre écran. C\'est là que se trouvent les gens qui ont besoin d\'aide.',
    'guide.donorSection.step2':    'Choisissez une personne et appuyez sur le bouton vert "Accepter le don".',
    'guide.donorSection.step3':    'Allez à l\'hôpital indiqué. Vous pouvez discuter avec la famille dans l\'onglet Messages pour vous organiser.',
    'guide.donorSection.step4':    'Une fois le don terminé, montrez le Petit Carré (QR Code) sur votre écran à la famille pour confirmer.',
    'guide.requesterSection.title':'J\'ai BESOIN de sang',
    'guide.requesterSection.step1':'Appuyez sur le gros bouton rouge SOS au milieu en bas.',
    'guide.requesterSection.step2':'Écrivez le nom du malade, son groupe sanguin et l\'hôpital. Puis validez.',
    'guide.requesterSection.step3':'Dès qu\'un donneur accepte, il apparaîtra dans vos Messages. Parlez-lui pour savoir quand il arrive.',
    'guide.requesterSection.step4':'Quand le donneur est là, Scannez le code sur son téléphone pour dire à l\'application que tout s\'est bien passé.',

    // ── FAQ ───────────────────────────────────────────────────────────────────
    'faq.headerTitle':        'Centre d\'Aide',
    'faq.introText':          'Choisissez une catégorie pour trouver une réponse.',
    'faq.cat.preconditions':  'Pré-conditions (Puis-je donner ?)',
    'faq.cat.hygiene':        'Hygiène & Sécurité en Algérie',
    'faq.cat.preparation':    'Se préparer avant le don',
    'faq.cat.postAfter':      'Sécurité après le prélèvement',
    'faq.cat.whyDonate':      'Pourquoi donner son sang ?',
    'faq.cat.travel':         'Voyages et Séjours à l\'étranger',
    'faq.q.ageWeight':        'Quelles sont les conditions d\'âge et de poids ?',
    'faq.a.ageWeight':        'Vous devez avoir entre 18 et 65 ans. Le poids minimum requis est de 50 kg.',
    'faq.q.frequency':        'À quelle fréquence peut-on donner son sang ?',
    'faq.a.frequency':        'Les hommes peuvent donner tous les 3 mois et les femmes tous les 4 mois.',
    'faq.q.delayBetweenDonations': 'Quel est le délai entre deux dons et pourquoi ?',
    'faq.a.delayBetweenDonations': '3 mois pour les hommes, 4 mois pour les femmes. Ce temps permet de reconstituer les réserves de fer.',
    'faq.q.medication':       'Puis-je donner si je prends des médicaments ?',
    'faq.a.medication':       'Cela dépend. Signalez toujours vos traitements au médecin sur place.',
    'faq.q.tattoosPiercings': 'Qu\'en est-il des tatouages et piercings ?',
    'faq.a.tattoosPiercings': 'Attendez 4 à 6 mois après l\'acte avant de pouvoir donner.',
    'faq.q.surgery':          'Puis-je donner après une chirurgie ?',
    'faq.a.surgery':          'Pour une opération importante, attendez 4 mois minimum.',
    'faq.q.hygieneRespected': 'L\'hygiène est-elle respectée en Algérie ?',
    'faq.a.hygieneRespected': 'OUI. Le matériel est stérile, à usage unique et scellé.',
    'faq.q.disinfection':     'Comment se passe la désinfection ?',
    'faq.a.disinfection':     'Double désinfection circulaire rigoureuse avant le prélèvement.',
    'faq.q.diseaseRisk':      'Risque de maladies (Hépatites, VIH) ?',
    'faq.a.diseaseRisk':      'Physiquement impossible. L\'aiguille est neuve et incinérée immédiatement.',
    'faq.q.fasting':          'Faut-il être à jeun pour donner son sang ?',
    'faq.a.fasting':          'SURTOUT PAS. Mangez légèrement avant de venir.',
    'faq.q.whatToDrink':      'Que dois-je boire avant de venir ?',
    'faq.a.whatToDrink':      'Hydratez-vous bien. Buvez de l\'eau ou des jus de fruits.',
    'faq.q.anemiaCheck':      'Comment savoir si je ne suis pas anémique ?',
    'faq.a.anemiaCheck':      'Un médecin effectue un test rapide avant chaque don.',
    'faq.q.documents':        'Quels documents dois-je préparer ?',
    'faq.a.documents':        'Munissez-vous d\'une pièce d\'identité officielle.',
    'faq.q.healthDoubt':      'Et si j\'ai un doute sur ma santé ?',
    'faq.a.healthDoubt':      'Le médecin sur place est là pour vous. Posez toutes vos questions.',
    'faq.q.fear':             'J\'ai peur de la piqûre ou du malaise...',
    'faq.a.fear':             'C\'est normal ! Respirez profondément et parlez avec l\'équipe médicale.',
    'faq.q.afterDonation':    'Que faire juste après le prélèvement ?',
    'faq.a.afterDonation':    'Reposez-vous 10-15 min sur place et profitez de la collation.',
    'faq.q.armPrecautions':   'Quelles précautions pour mon bras ?',
    'faq.a.armPrecautions':   'Gardez le pansement 2 à 4 heures. Si ça saigne, comprimez 5 min.',
    'faq.q.sport':            'Puis-je faire du sport ?',
    'faq.a.sport':            'Évitez les efforts intenses dans les 24h qui suivent le don.',
    'faq.q.bloodPurpose':     'À quoi sert votre sang ?',
    'faq.a.bloodPurpose':     'Votre don sauve 3 vies : globules rouges, plasma et plaquettes.',
    'faq.q.whyYou':           'Pourquoi vous ?',
    'faq.a.whyYou':           'Demain, le receveur pourrait être votre proche. Ces 10 minutes représentent toute une vie.',
    'faq.q.benefitsForMe':    'Quels sont les bienfaits pour moi ?',
    'faq.a.benefitsForMe':    'Le don stimule le renouvellement cellulaire et vous offre un mini-bilan de santé.',
    'faq.q.afterTravel':      'Peut-on donner son sang après un voyage ?',
    'faq.a.afterTravel':      'Oui, mais un délai de repos est souvent nécessaire.',
    'faq.q.riskZoneDelay':    'Quel est le délai après un voyage en zone à risque ?',
    'faq.a.riskZoneDelay':    'Attendez 4 mois après un voyage en zone paludéenne.',
    'faq.q.whyTravelDelays':  'Pourquoi ces délais de voyage ?',
    'faq.a.whyTravelDelays':  'Pour protéger le receveur. Certaines maladies sont présentes sans symptômes.',
    'faq.q.travelProblem':    'Comment savoir si mon voyage pose problème ?',
    'faq.a.travelProblem':    'Signalez tous vos voyages récents lors de l\'entretien médical pré-don.',

    // ── Quiz ──────────────────────────────────────────────────────────────────
    'quiz.question1':         'Avez-vous plus de 18 ans et moins de 65 ans ?',
    'quiz.info1':             'L\'âge légal pour le don est compris entre 18 et 65 ans.',
    'quiz.question2':         'Pesez-vous au moins 50 kg ?',
    'quiz.info2':             'Un poids minimum est requis pour garantir la sécurité du donneur.',
    'quiz.question3':         'Avez-vous fait un tatouage ou un piercing ces 4 derniers mois ?',
    'quiz.info3':             'Un délai d\'attente est nécessaire pour prévenir les risques infectieux.',
    'quiz.question4':         'Avez-vous subi une intervention chirurgicale récemment ?',
    'quiz.info4':             'Le corps a besoin de temps pour récupérer avant de redonner du sang.',
    'quiz.button.yes':        'Oui',
    'quiz.button.no':         'Non',
    'quiz.result.eligibleTitle':     'Éligible !',
    'quiz.result.eligibleMessage':   'Félicitations, vous pouvez commencer à sauver des vies.',
    'quiz.result.notEligibleTitle':  'Non Éligible',
    'quiz.result.notEligibleMessage':'Selon vos réponses, vous ne pouvez pas donner de sang pour le moment.',

    // ── Onboarding ────────────────────────────────────────────────────────────
    'onboarding.welcome.title': 'Bienvenue sur BloodLink',
    'onboarding.welcome.desc':  'Sauver des vies commence ici. Rejoignez une communauté solidaire.',
    'onboarding.find.title':    'Trouvez des Donneurs',
    'onboarding.find.desc':     'Localisez les centres et répondez aux urgences en temps réel autour de vous.',
    'onboarding.hero.title':    'Devenez un Héros',
    'onboarding.hero.desc':     'Gagnez des badges, suivez votre impact et devenez une légende du don.',
    'onboarding.button.start':  'C\'est parti !',

    // ── Legal ────────────────────────────────────────────────────────────────
    'legal.mentions.label':    'Mentions légales',
    'legal.privacy.label':     'Politique de confidentialité',
    'legal.tos.label':         'Conditions d\'utilisation',
    'legal.close':             'J\'ai compris',

    // ── Search & Stats ───────────────────────────────────────────────────────
    'search.header':           'Trouver un Donneur',
    'search.count':            '{count} donneur(s) trouvé(s)',
    'search.placeholder':      'Rechercher par nom ou email...',
    'search.bloodGroup':       'Groupe Sanguin',
    'search.sortBy':           'Trier par :',
    'search.sort.name':        'Nom',
    'search.sort.donations':   'Dons',
    'search.empty':            'Aucun donneur trouvé',
    'search.reset':            'Réinitialiser les filtres',
    'search.contact.message':  'Envoyer un message',
    'search.contact.call':     'Appeler',

    // ── Login & Forgot ───────────────────────────────────────────────────────
    'login.subtitle':         'Connectez-vous pour sauver des vies',
    'login.email':            'Email',
    'login.password':         'Mot de passe',
    'login.forgotPassword':   'Mot de passe oublié ?',
    'login.button':           'Se connecter',
    'login.footerText':       'Nouveau sur l\'application ?',
    'login.register':         'CRÉER UN COMPTE',
    'forgot.title':           'Mot de passe oublié ?',
    'forgot.subtitle':        'Entrez l\'adresse email associée à votre compte pour recevoir un lien de réinitialisation.',
    'forgot.placeholder':     'Votre adresse email',
    'forgot.button':          'Envoyer le lien',
    'forgot.successTitle':    'Email envoyé !',
    'forgot.successText':     'Si l\'adresse {email} existe, vous recevrez un email avec les instructions.',
    'forgot.backToLogin':     'Retour à la connexion',

    // ── Notifications ─────────────────────────────────────────────────────────
    'notifications.testTitle': 'Test des Notifications',

    // ── Common ────────────────────────────────────────────────────────────────
    'back':      'Retour',
    'yes':       'Oui',
    'no':        'Non',
    'home':      'Accueil',
    'alerts':    'Alertes',
    'sos':       'SOS',
    'messages':  'Messagerie',
    'profile':   'Profil',
    'cancel':    'Annuler',
    'confirm':   'Confirmer',
    'success':   'Succès',
    'error':     'Erreur',
    'save':      'Enregistrer',
    'close':     'Fermer',
    'loading':   'Chargement...',
  },

  en: {
    // ── Profile ──────────────────────────────────────────────────────────────
    'profile.personalInfo':   'Personal Information',
    'profile.bloodType':      'Blood type',
    'profile.email':          'Email address',
    'profile.gender':         'Gender',
    'profile.unspecified':    'Not specified',
    'profile.changeGender':   '(change)',
    'profile.settings':       'Settings',
    'profile.language':       'Language',
    'profile.darkMode':       'Dark mode',
    'profile.changePassword': 'Change password',
    'profile.notifications':  'Push Notifications',
    'profile.allowCalls':     'Allow calls',
    'profile.allowWhatsApp':  'Allow WhatsApp',
    'profile.helpSupport':    'Help & Support',
    'profile.faq':            'Help Center (FAQ)',
    'profile.legal':          'Legal Information',
    'profile.logout':         'Log out',
    'profile.badges':         'Unlocked badges',
    'profile.points':         'point(s)',
    'profile.userDefault':    'User',
    'profile.score':          'Score',
    'profile.gender.male':    'Male',
    'profile.gender.female':  'Female',

    // ── Home ─────────────────────────────────────────────────────────────────
    'home.greeting':          'Hello',
    'home.subtitle':          'Ready to save lives?',
    'home.bloodType':         'Blood type',
    'home.activeRequest':     'Active request',
    'home.activeDonation':    'Ongoing donation',
    'home.sosButton':         'Launch SOS',
    'home.myQrPass':          'My QR Pass',
    'home.eligibility.eligible.title':   'You are eligible',
    'home.eligibility.eligible.sub':     'You can donate blood today.',
    'home.eligibility.notEligible.title':'Rest required',
    'home.eligibility.notEligible.sub':  'You will be eligible again soon.',
    'home.map.day':           'Day',
    'home.map.hospital':      'Hospital',
    'home.map.donor':         'Donor',
    'home.activeRequest.defaultTitle': 'Ongoing Request',
    'home.activeDonation.title': 'Donation Commitment',
    'home.noActiveRequest':   'No active request',
    'home.noActiveDonation':  'No ongoing donation',
    'home.viewStatus':        'View status',
    'home.viewDonation':      'View my donation',
    'home.sos.title':         'Need blood?',
    'home.sos.sub':           'Broadcast an emergency request in one click.',
    'home.centers.title':     'Alerts',
    'home.seeAll':            'See all',
    'home.quickActions':      'Quick Actions',

    // ── Donor Alerts ─────────────────────────────────────────────────────────
    'donorAlerts.headerTitle':        'Alert Center',
    'donorAlerts.tab.explore':        'Exploration',
    'donorAlerts.tab.myDonations':    'My Donations',
    'donorAlerts.tab.mySOS':          'My SOS',
    'donorAlerts.subTab.hospitals':   'Hospitals',
    'donorAlerts.subTab.citizens':    'Citizens',
    'donorAlerts.urgency.urgent':     'URGENT',
    'donorAlerts.urgency.moderate':   'MODERATE',
    'donorAlerts.urgency.normal':     'NORMAL',
    'donorAlerts.patient':            'Patient',
    'donorAlerts.donors':             'donors',
    'donorAlerts.acceptDonation':     'Accept donation',
    'donorAlerts.requestFull':        'Request Full',
    'donorAlerts.restPeriod':         'Rest Period',
    'donorAlerts.requestWithoutTitle':'Untitled request',
    'donorAlerts.validationPass':     'My Validation Pass',
    'donorAlerts.hospitalNotice':     'Go directly to the indicated hospital.',
    'donorAlerts.emptyState.title':   'Nothing to show here',
    'donorAlerts.action.chat':        'Chat',
    'donorAlerts.action.whatsapp':    'WhatsApp',
    'donorAlerts.action.call':        'Call',
    'donorAlerts.alert.actionImpossible': 'Action impossible',
    'donorAlerts.alert.activeDonation':   'You already have an active donation.',
    'donorAlerts.alert.error':            'Error',
    'donorAlerts.alert.restPeriodTitle':  'Rest period',
    'donorAlerts.alert.eligibleIn':       'You will be eligible in {remainingText}.',
    'donorAlerts.cancelDonation.confirmTitle':   'Cancel donation?',
    'donorAlerts.cancelDonation.confirmMessage': 'Are you sure you want to cancel your commitment?',
    'donorAlerts.cancelDonation.success':        'Donation cancelled successfully.',
    'donorAlerts.modal.passTitle':    'Donor QR Pass',
    'donorAlerts.modal.instruction':  'Show this code at the hospital to validate your donation.',
    'donorAlerts.modal.close':        'Close',

    // ── Inbox ─────────────────────────────────────────────────────────────────
    'inbox.header':           'Messages',
    'inbox.empty.title':      'No conversations',
    'inbox.empty.sub':        'Discussions will appear once a donation is accepted.',
    'inbox.status.active':    'Active',
    'inbox.lastMsg':          'Conversation for a {type} donation',

    // ── Chat ──────────────────────────────────────────────────────────────────
    'chat.empty':             'Start the conversation',
    'chat.placeholder':       'Your message...',
    'chat.me':                'Me',

    // ── History ───────────────────────────────────────────────────────────────
    'history.title':          'My Activity',
    'history.tab.requests':   'Requests',
    'history.tab.donations':  'Donations',
    'history.empty.title':    'No history',
    'history.empty.sub':      'Your future activities will appear here.',
    'history.status.done':    'Completed',
    'history.status.cancelled':'Cancelled',
    'history.status.pending': 'Ongoing',
    'history.type.request':   'Emergency',
    'history.type.donation':  'Donation',
    'history.hospital.none':  'Location not specified',

    // ── Create Request ────────────────────────────────────────────────────────
    'create.header':          'New Request',
    'create.subtitle':        'Select required details',
    'create.patientName':     'Patient Name *',
    'create.requestTitle':    'Request Title *',
    'create.urgency':         'Urgency Level',
    'create.bloodGroups':     'Required Blood Groups *',
    'create.donorsNeeded':    'Number of donors needed (Max 30)',
    'create.hospital':        'Establishment',
    'create.notes.label':     'Additional Information',
    'create.notes.placeholder':'Ex: Urgent surgery, patient in room 3...',
    'create.submit':          'Broadcast request',

    // ── Status ───────────────────────────────────────────────────────────────
    'status.header':          'Emergency Status',
    'status.progress':        'Donation Progress',
    'status.step1.label':     'Request published',
    'status.step1.desc':      'Visible by donors',
    'status.step2.label':     'Donor on the way',
    'status.step2.desc':      'Estimated arrival 15 min',
    'status.step3.label':     'Donation finalized',
    'status.step3.desc':      'Save a life',
    'status.searching':       'Searching...',
    'status.alerted':         'We have alerted nearby donors',
    'status.cancel':          'Cancel emergency request',
    'home.action.request':    'Request',
    'home.action.donors':     'Donors',
    'home.action.infos':      'Infos',
    'status.validation.title':'Hospital Validation',
    'status.validation.desc': 'The donation must be validated by the healthcare facility to close this request.',
    'status.validation.progress': '{count} / {total} donors have come forward.',
    'status.validation.info': 'Go to the reception with the donor if necessary. The hospital will scan their Pass to confirm the donation.',
    'status.donorsTitle':     '🩸 {count} donor(s) available',

    // ── Search Donors ─────────────────────────────────────────────────────────
    'search.title':           'Search a donor',
    'search.placeholder':     'City or wilaya...',
    'search.empty':           'No donor found',
    'search.contact':         'Contact',

    // ── Statistics ────────────────────────────────────────────────────────────
    'stats.title':            'Community Impact',
    'stats.totalDonations':   'Total Donations',
    'stats.collected':        'Collected',
    'stats.livesSaved':       'Lives Saved',
    'stats.byBloodType':      'Donations by Blood Type',
    'stats.realtime':         'Real-time distribution of validated donations',
    'stats.details':          'Details by Type',
    'stats.topCities':        'Top Cities',
    'stats.donations':        'donations made',
    'stats.liters':           'liters collected',
    'stats.info':             'Data based on QR-validated donations in the last 30 days.',

    // ── Guide ─────────────────────────────────────────────────────────────────
    'guide.headerTitle':      'Simple User Guide',
    'guide.intro':            'Here is how to use the app to help or receive help, step by step.',
    'guide.donorSection.title':    'I want to DONATE blood',
    'guide.donorSection.step1':    'Tap the Bell (Alerts) at the bottom of your screen. That\'s where people who need help are.',
    'guide.donorSection.step2':    'Choose a person and tap the green "Accept donation" button.',
    'guide.donorSection.step3':    'Go to the indicated hospital. You can chat with the family in the Messages tab to organize.',
    'guide.donorSection.step4':    'Once the donation is done, show the QR Code on your screen to the family to confirm.',
    'guide.requesterSection.title':'I NEED blood',
    'guide.requesterSection.step1':'Tap the big red SOS button in the middle at the bottom.',
    'guide.requesterSection.step2':'Write the patient\'s name, blood type and hospital. Then confirm.',
    'guide.requesterSection.step3':'Once a donor accepts, they will appear in your Messages. Talk to them to know when they arrive.',
    'guide.requesterSection.step4':'When the donor arrives, Scan the code on their phone to tell the app everything went well.',

    // ── FAQ ───────────────────────────────────────────────────────────────────
    'faq.headerTitle':        'Help Center',
    'faq.introText':          'Choose a category to find an answer.',
    'faq.cat.preconditions':  'Pre-conditions (Can I donate?)',
    'faq.cat.hygiene':        'Hygiene & Safety in Algeria',
    'faq.cat.preparation':    'Preparing before donation',
    'faq.cat.postAfter':      'Safety after donation',
    'faq.cat.whyDonate':      'Why donate blood?',
    'faq.cat.travel':         'Travel and stays abroad',
    'faq.q.ageWeight':        'What are the age and weight conditions?',
    'faq.a.ageWeight':        'You must be between 18 and 65 years old. Minimum weight is 50 kg.',
    'faq.q.frequency':        'How often can you donate blood?',
    'faq.a.frequency':        'Men can donate every 3 months, women every 4 months.',
    'faq.q.delayBetweenDonations': 'What is the delay between donations and why?',
    'faq.a.delayBetweenDonations': '3 months for men, 4 months for women. This time allows iron reserves to rebuild.',
    'faq.q.medication':       'Can I donate if I take medication?',
    'faq.a.medication':       'It depends. Always report your treatments to the on-site doctor.',
    'faq.q.tattoosPiercings': 'What about tattoos and piercings?',
    'faq.a.tattoosPiercings': 'Wait 4 to 6 months after the procedure before donating.',
    'faq.q.surgery':          'Can I donate after surgery?',
    'faq.a.surgery':          'For major surgery, wait at least 4 months.',
    'faq.q.hygieneRespected': 'Is hygiene respected in Algeria?',
    'faq.a.hygieneRespected': 'YES. Equipment is sterile, single-use and sealed.',
    'faq.q.disinfection':     'How does disinfection work?',
    'faq.a.disinfection':     'Rigorous circular double disinfection before sampling.',
    'faq.q.diseaseRisk':      'Risk of diseases (Hepatitis, HIV)?',
    'faq.a.diseaseRisk':      'Physically impossible. The needle is new and immediately incinerated.',
    'faq.q.fasting':          'Do I need to fast before donating blood?',
    'faq.a.fasting':          'ABSOLUTELY NOT. Eat lightly before coming.',
    'faq.q.whatToDrink':      'What should I drink before coming?',
    'faq.a.whatToDrink':      'Stay hydrated. Drink water or fruit juices.',
    'faq.q.anemiaCheck':      'How do I know if I\'m not anemic?',
    'faq.a.anemiaCheck':      'A doctor performs a quick test before each donation.',
    'faq.q.documents':        'What documents do I need?',
    'faq.a.documents':        'Bring an official ID document.',
    'faq.q.healthDoubt':      'What if I have doubts about my health?',
    'faq.a.healthDoubt':      'The on-site doctor is there for you. Ask all your questions.',
    'faq.q.fear':             'I\'m afraid of the needle or feeling faint...',
    'faq.a.fear':             'That\'s normal! Breathe deeply and talk to the medical team.',
    'faq.q.afterDonation':    'What to do right after donation?',
    'faq.a.afterDonation':    'Rest 10-15 min on site and enjoy the offered snack.',
    'faq.q.armPrecautions':   'What precautions for my arm?',
    'faq.a.armPrecautions':   'Keep the bandage 2 to 4 hours. If it bleeds, press for 5 min.',
    'faq.q.sport':            'Can I do sports?',
    'faq.a.sport':            'Avoid intense exercise in the 24 hours after donation.',
    'faq.q.bloodPurpose':     'What is your blood used for?',
    'faq.a.bloodPurpose':     'Your donation saves 3 lives: red blood cells, plasma and platelets.',
    'faq.q.whyYou':           'Why you?',
    'faq.a.whyYou':           'Tomorrow, the recipient could be your loved one. These 10 minutes mean a whole life.',
    'faq.q.benefitsForMe':    'What are the benefits for me?',
    'faq.a.benefitsForMe':    'Donation stimulates cell renewal and gives you a mini health check.',
    'faq.q.afterTravel':      'Can you donate blood after travel?',
    'faq.a.afterTravel':      'Yes, but a rest period is often required.',
    'faq.q.riskZoneDelay':    'What is the delay after travel to a risk zone?',
    'faq.a.riskZoneDelay':    'Wait 4 months after travel to a malaria zone.',
    'faq.q.whyTravelDelays':  'Why these travel delays?',
    'faq.a.whyTravelDelays':  'To protect the recipient. Some diseases are present without symptoms.',
    'faq.q.travelProblem':    'How do I know if my travel is an issue?',
    'faq.a.travelProblem':    'Report all recent travel during the pre-donation medical interview.',

    // ── Quiz ──────────────────────────────────────────────────────────────────
    'quiz.question1':         'Are you between 18 and 65 years old?',
    'quiz.info1':             'The legal age for donation is between 18 and 65.',
    'quiz.question2':         'Do you weigh at least 50 kg?',
    'quiz.info2':             'A minimum weight is required to ensure donor safety.',
    'quiz.question3':         'Have you had a tattoo or piercing in the last 4 months?',
    'quiz.info3':             'A waiting period is required to prevent infection risks.',
    'quiz.question4':         'Have you had surgery recently?',
    'quiz.info4':             'The body needs time to recover before donating again.',
    'quiz.button.yes':        'Yes',
    'quiz.button.no':         'No',
    'quiz.result.eligibleTitle':     'Eligible!',
    'quiz.result.eligibleMessage':   'Congratulations, you can start saving lives.',
    'quiz.result.notEligibleTitle':  'Not Eligible',
    'quiz.result.notEligibleMessage':'Based on your answers, you cannot donate blood at this time.',

    // ── Onboarding ────────────────────────────────────────────────────────────
    'onboarding.welcome.title': 'Welcome to BloodLink',
    'onboarding.welcome.desc':  'Saving lives starts here. Join a caring community.',
    'onboarding.find.title':    'Find Donors',
    'onboarding.find.desc':     'Locate centers and respond to emergencies in real time around you.',
    'onboarding.hero.title':    'Become a Hero',
    'onboarding.hero.desc':     'Earn badges, track your impact and become a donation legend.',
    'onboarding.button.start':  'Let\'s go!',

    // ── Legal ────────────────────────────────────────────────────────────────
    'legal.mentions.label':    'Legal Mentions',
    'legal.privacy.label':     'Privacy Policy',
    'legal.tos.label':         'Terms of Service',
    'legal.close':             'I understand',

    // ── Search & Stats ───────────────────────────────────────────────────────
    'search.header':           'Find a Donor',
    'search.count':            '{count} donor(s) found',
    'search.placeholder':      'Search by name or email...',
    'search.bloodGroup':       'Blood Type',
    'search.sortBy':           'Sort by:',
    'search.sort.name':        'Name',
    'search.sort.donations':   'Donations',
    'search.empty':            'No donor found',
    'search.reset':            'Reset filters',
    'search.contact.message':  'Send a message',
    'search.contact.call':     'Call',

    // ── Login & Forgot ───────────────────────────────────────────────────────
    'login.subtitle':         'Connect to save lives',
    'login.email':            'Email',
    'login.password':         'Password',
    'login.forgotPassword':   'Forgot Password?',
    'login.button':           'Login',
    'login.footerText':       'New to the app?',
    'login.register':         'CREATE AN ACCOUNT',
    'forgot.title':           'Forgot Password?',
    'forgot.subtitle':        'Enter your email address to receive a reset link.',
    'forgot.placeholder':     'Your email address',
    'forgot.button':          'Send link',
    'forgot.successTitle':    'Email sent!',
    'forgot.successText':     'If the address {email} exists, you will receive an email with instructions.',
    'forgot.backToLogin':     'Back to login',

    // ── Notifications ─────────────────────────────────────────────────────────
    'notifications.testTitle': 'Notification Test',

    // ── Common ────────────────────────────────────────────────────────────────
    'back':      'Back',
    'yes':       'Yes',
    'no':        'No',
    'backToHome':'Back to Home',
    'home':      'Home',
    'alerts':    'Alerts',
    'sos':       'SOS',
    'messages':  'Messages',
    'profile':   'Profile',
    'cancel':    'Cancel',
    'confirm':   'Confirm',
    'success':   'Success',
    'error':     'Error',
    'save':      'Save',
    'close':     'Close',
    'loading':   'Loading...',
  },
};

// ─── CONTEXT ──────────────────────────────────────────────────────────────────
const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('fr');
  const [theme, setTheme] = useState<Theme>('light');

  // Load persisted settings on mount
  React.useEffect(() => {
    (async () => {
      try {
        const storedLang = await AsyncStorage.getItem('@bloodlink_language');
        const storedTheme = await AsyncStorage.getItem('@bloodlink_theme');
        if (storedLang === 'fr' || storedLang === 'en') setLanguage(storedLang);
        if (storedTheme === 'light' || storedTheme === 'dark') setTheme(storedTheme);
      } catch (_) {}
    })();
  }, []);

  const changeLanguage = useCallback(async (lang: Language) => {
    setLanguage(lang);
    try { await AsyncStorage.setItem('@bloodlink_language', lang); } catch (_) {}
  }, []);

  const toggleTheme = useCallback(async () => {
    setTheme(prev => {
      const next = prev === 'light' ? 'dark' : 'light';
      AsyncStorage.setItem('@bloodlink_theme', next).catch(() => {});
      return next;
    });
  }, []);

  const colors = theme === 'dark' ? DARK_COLORS : LIGHT_COLORS;

  const t = useCallback((key: string, params?: Record<string, string>): string => {
    const dict = translations[language];
    let value = dict[key] ?? translations['fr'][key] ?? key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        value = value.replace(`{${k}}`, v);
      });
    }
    return value;
  }, [language]);

  return (
    <SettingsContext.Provider value={{ language, changeLanguage, theme, toggleTheme, colors, t }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextType => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
};

export default SettingsContext;