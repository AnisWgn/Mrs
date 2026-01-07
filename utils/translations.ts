export const t = (lang: string, key: string) => {
  const dictionary: any = {
    fr: {
      // Login
      companyName: "Maison Régionale des Sports",
      welcome: "Bienvenue. Veuillez sélectionner votre mode de connexion.",
      clientSpace: "Espace Utilisateur",
      guestAccess: "", // Supprimé
      adminSpace: "Acces Admin",
      configAccess: "", // Supprimé
      enterAdminCode: "Saisir le code Administrateur",
      validate: "Valider",
      
      // Dashboard
      dashboardWelcome: "Votre espace est prêt. Lancez une activité pour commencer.",
      collabSpace: "Hub Collaboratif",
      hello: "Bonjour",
      workshop: "Tableau Blanc",
      workshopDesc: "Espace de création infini pour vos brainstormings.",
      meeting: "Visioconférence",
      meetingDesc: "Salon virtuel sécurisé pour vos échanges en HD.",
      adminPanel: "Administration",
      adminDesc: "Paramètres et maintenance du kiosque.",
      pmrMode: "Mode Accessibilité",
      disablePMR: "Mode Standard",
      
      // Dashboard Visuals
      newsSpotlight: "Actualités Stratégiques",
      sportValues: "Vision & Innovation",

      // Sidebar
      home: "Accueil",
      locked: "Verrouillé",
      unlocked: "Déverrouillé",

      // Whiteboard
      creativeWorkshop: "Atelier Créatif",

      // VideoRoom
      videoLounge: "Salon Visio",
      videoDesc: "Solution de visioconférence sécurisée.",
      camOff: "Caméra désactivée",
      devicesReady: "Périphériques connectés et prêts.",
      searchingCam: "Recherche de caméra...",
      joinOrCreate: "Rejoindre une salle",
      enterNameOrLink: "Nom de la salle ou lien",
      placeholderInput: "Ex: Board-Meeting-1",
      start: "Démarrer",
      hint: "Laissez vide pour rejoindre la salle permanente.",
      externalMeeting: "Réunion Externe",
      callOpenedExternal: "L'appel est ouvert dans une autre fenêtre.",
      reopenWindow: "Rouvrir la fenêtre",
      endSession: "Terminer la session",
      online: "EN LIGNE",
      hangup: "Raccrocher",
      
      // VideoRoom Guide
      guideTitle: "Protocole de connexion",
      step1Title: "Connexion",
      step1Desc: "Initiez une conférence sécurisée ou rejoignez un canal existant.",
      step2Title: "Invitation",
      step2Desc: "Partagez l'accès crypté via QR Code aux participants externes.",
      step3Title: "Collaboration",
      step3Desc: "Échangez en haute définition avec vos collaborateurs.",
      
      // QR Code & Copy
      shareAccess: "Accès Invité",
      copyLink: "Copier le lien",
      linkCopied: "Lien copié !",
      scanOrCopy: "Scannez le QR Code pour récupérer le lien de connexion.",
      permanentRoom: "Salle Permanente",

      // Admin Panel
      adminTitle: "Panneau d'Administration",
      adminSubtitle: "Configuration globale du Kiosque.",
      security: "Sécurité",
      kioskPin: "PIN Kiosque",
      adminPin: "PIN Admin",
      saveConfig: "Sauvegarder",
      saved: "Sauvegardé !",
      generalTitle: "Général",
      langInterface: "Langue de l'interface",
      logout: "Déconnexion",
      adminSession: "Session Administrateur active",
    },
    en: {
      // Login
      companyName: "Regional Sports House",
      welcome: "Welcome. Please select your login mode.",
      clientSpace: "User Area",
      guestAccess: "",
      adminSpace: "Admin Access",
      configAccess: "",
      enterAdminCode: "Enter Admin Code",
      validate: "Validate",

      // Dashboard
      dashboardWelcome: "Your workspace is ready. Start an activity to begin.",
      collabSpace: "Collaborative Hub",
      hello: "Hello",
      workshop: "Whiteboard",
      workshopDesc: "Infinite canvas for your brainstorming sessions.",
      meeting: "Video Conference",
      meetingDesc: "Secure HD virtual meeting room.",
      adminPanel: "Administration",
      adminDesc: "Kiosk Management & Settings.",
      pmrMode: "Accessibility Mode",
      disablePMR: "Standard Mode",
      
      // Dashboard Visuals
      newsSpotlight: "Strategic News",
      sportValues: "Vision & Innovation",

      // Sidebar
      home: "Home",
      locked: "Locked",
      unlocked: "Unlocked",

      // Whiteboard
      creativeWorkshop: "Creative Workshop",

      // VideoRoom
      videoLounge: "Video Lounge",
      videoDesc: "Secure video conferencing solution.",
      camOff: "Camera disabled",
      devicesReady: "Devices connected and ready.",
      searchingCam: "Searching for camera...",
      joinOrCreate: "Join a Room",
      enterNameOrLink: "Room name or link",
      placeholderInput: "Ex: Board-Meeting-1",
      start: "Start",
      hint: "Leave empty to join the permanent room.",
      externalMeeting: "External Meeting",
      callOpenedExternal: "The call is opened in another window.",
      reopenWindow: "Reopen window",
      endSession: "End session",
      online: "ONLINE",
      hangup: "Hang up",
      
      // VideoRoom Guide
      guideTitle: "Connection Protocol",
      step1Title: "Connection",
      step1Desc: "Initiate a secure conference or join an existing channel.",
      step2Title: "Invitation",
      step2Desc: "Share encrypted access via QR Code to external participants.",
      step3Title: "Collaboration",
      step3Desc: "Exchange in high definition with your collaborators.",

      // QR Code & Copy
      shareAccess: "Guest Access",
      copyLink: "Copy Link",
      linkCopied: "Link Copied!",
      scanOrCopy: "Scan the QR Code to retrieve the connection link.",
      permanentRoom: "Permanent Room",

      // Admin Panel
      adminTitle: "Admin Panel",
      adminSubtitle: "Global Kiosk Configuration.",
      security: "Security",
      kioskPin: "Kiosk PIN",
      adminPin: "Admin PIN",
      saveConfig: "Save Config",
      saved: "Saved!",
      generalTitle: "General",
      langInterface: "Interface Language",
      logout: "Logout",
      adminSession: "Active Administrator Session",
    }
  };

  return dictionary[lang]?.[key] || dictionary['fr']?.[key] || key;
};