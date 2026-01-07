import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiMenu,
  HiHome,
  HiBookOpen,
  HiClipboardList,
  HiCalendar,
  HiChatAlt2,
  HiUser,
  HiX,
  HiLogout,
  HiAcademicCap,
  HiChartBar,
  HiDocumentText,
  HiSparkles,
  HiPaperAirplane,
  HiLightBulb,
  HiLightningBolt,
  HiRefresh,
  HiBookmark,
  HiTrash,
  HiClock,
  HiCode,
  HiCalculator,
  HiGlobe,
  HiPencil,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import "./TeacherDashboard.css";
import "./TeacherAIAssistant_Student.css";

export default function TeacherAIAssistant({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("ai-assistant");
  const [user, setUser] = useState(null);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [savedQuestions, setSavedQuestions] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const inputRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error("Erreur parsing user", err);
      }
    }
    
    // Charger les questions sauvegardÃ©es
    const saved = JSON.parse(localStorage.getItem("teacher_saved_questions") || "[]");
    setSavedQuestions(saved);
    
    // Charger l'historique de conversation
    const savedConv = JSON.parse(localStorage.getItem("teacher_ai_conversation") || "[]");
    setMessages(savedConv);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    // Sauvegarder la conversation
    if (messages.length > 0) {
      localStorage.setItem("teacher_ai_conversation", JSON.stringify(messages));
    }
  }, [messages]);

  const teacherMenuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/enseignant/dashboard" },
    { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/enseignant/courses" },
    { id: "assignments", label: "Quiz", icon: HiClipboardList, path: "/enseignant/assignments" },
    { id: "planning", label: "Sessions", icon: HiCalendar, path: "/enseignant/planning" },
    { id: "messaging", label: "Messagerie", icon: HiChatAlt2, path: "/enseignant/messaging" },
    { id: "statistics", label: "Statistiques", icon: HiChartBar, path: "/enseignant/statistics" },
    { id: "resources", label: "Ressources", icon: HiDocumentText, path: "/enseignant/resources" },
  ];

  const categories = [
    { id: "all", label: "Tous", icon: HiSparkles, color: "#8b5cf6" },
    { id: "pedagogie", label: "PÃ©dagogie", icon: HiLightBulb, color: "#3b82f6" },
    { id: "engagement", label: "Engagement", icon: HiLightningBolt, color: "#10b981" },
    { id: "evaluation", label: "Ã‰valuation", icon: HiClipboardList, color: "#f59e0b" },
    { id: "organisation", label: "Organisation", icon: HiCalendar, color: "#ef4444" },
  ];

  const suggestedQuestions = {
    all: [
      "Comment crÃ©er un quiz efficace ?",
      "Conseils pour engager mes Ã©tudiants",
      "Comment organiser mon semestre ?",
    ],
    pedagogie: [
      "Comment crÃ©er un quiz efficace ?",
      "IdÃ©es d'activitÃ©s pÃ©dagogiques innovantes",
      "Comment adapter mon enseignement ?",
    ],
    engagement: [
      "Comment motiver mes Ã©tudiants ?",
      "Techniques pour maintenir l'attention",
      "Comment gÃ©rer une classe difficile ?",
    ],
    evaluation: [
      "Comment crÃ©er des critÃ¨res d'Ã©valuation clairs ?",
      "Techniques d'Ã©valuation formative",
      "Comment donner des feedbacks constructifs ?",
    ],
    organisation: [
      "Comment planifier efficacement mon semestre ?",
      "Outils pour gÃ©rer mon temps d'enseignement",
      "Comment organiser mes ressources pÃ©dagogiques ?",
    ]
  };

  const generateAIResponse = (userQuestion) => {
    const lowerQuestion = userQuestion.toLowerCase();
    
    const responses = {
      quiz: `Pour crÃ©er un quiz efficace :

â€¢ **Variez les types de questions** : QCM, vrai/faux, questions ouvertes, associations
â€¢ **DÃ©finissez des objectifs clairs** : Chaque question doit Ã©valuer une compÃ©tence prÃ©cise
â€¢ **Adaptez la difficultÃ©** : Commencez par des questions simples, augmentez progressivement
â€¢ **Donnez des feedbacks** : Expliquez pourquoi une rÃ©ponse est correcte ou incorrecte
â€¢ **Limitez le temps** : Cela encourage la prÃ©paration et Ã©vite la triche
â€¢ **Testez votre quiz** : Faites-le passer Ã  un collÃ¨gue avant de le publier

ðŸ’¡ Astuce : Utilisez la plateforme eduNova pour crÃ©er des quiz interactifs avec correction automatique !`,
      
      engagement: `Pour engager vos Ã©tudiants :

â€¢ **Commencez par un hook** : Question intrigante, anecdote, cas pratique
â€¢ **Utilisez des exemples concrets** : Reliez le contenu Ã  leur vie quotidienne
â€¢ **Encouragez la participation** : Posez des questions, crÃ©ez des dÃ©bats
â€¢ **Variez les activitÃ©s** : Alternez thÃ©orie, pratique, travail en groupe
â€¢ **Utilisez la technologie** : Quiz interactifs, sondages en temps rÃ©el
â€¢ **Donnez du sens** : Expliquez pourquoi ce qu'ils apprennent est important
â€¢ **CrÃ©ez un environnement positif** : Valorisez les efforts, pas seulement les rÃ©sultats

ðŸŽ¯ Conseil : Les Ã©tudiants engagÃ©s sont ceux qui voient la valeur de ce qu'ils apprennent !`,
      
      pedagogie: `IdÃ©es d'activitÃ©s pÃ©dagogiques innovantes :

â€¢ **Classe inversÃ©e** : VidÃ©os Ã  regarder avant, exercices pratiques en classe
â€¢ **Apprentissage par projet** : Projets rÃ©els qui combinent plusieurs compÃ©tences
â€¢ **DÃ©bats structurÃ©s** : DÃ©veloppe l'esprit critique et l'argumentation
â€¢ **Ã‰tudes de cas** : Analyse de situations rÃ©elles du domaine
â€¢ **Jeux de rÃ´le** : Simulations pour comprendre des concepts complexes
â€¢ **Peer teaching** : Les Ã©tudiants s'enseignent mutuellement
â€¢ **Gamification** : Points, badges, classements pour motiver

ðŸ“š Ressource : Consultez la section Ressources pour trouver des modÃ¨les d'activitÃ©s !`,
      
      evaluation: `Pour crÃ©er des critÃ¨res d'Ã©valuation clairs :

â€¢ **Utilisez des rubriques** : DÃ©finissez prÃ©cisÃ©ment chaque niveau de performance
â€¢ **Soyez transparent** : Partagez les critÃ¨res avant l'Ã©valuation
â€¢ **Ã‰valuez les compÃ©tences** : Pas seulement la mÃ©morisation
â€¢ **Donnez des exemples** : Montrez ce qu'est un excellent travail
â€¢ **Feedback constructif** : Soulignez les points forts et les axes d'amÃ©lioration
â€¢ **Ã‰valuation formative** : Ã‰valuez rÃ©guliÃ¨rement pour ajuster l'enseignement
â€¢ **Auto-Ã©valuation** : Encouragez les Ã©tudiants Ã  rÃ©flÃ©chir sur leur apprentissage

âœ… Astuce : Une bonne Ã©valuation guide l'apprentissage, elle ne le sanctionne pas !`,
      
      organisation: `Pour planifier efficacement votre semestre :

â€¢ **DÃ©finissez vos objectifs** : Que doivent savoir/savoir-faire vos Ã©tudiants ?
â€¢ **Travaillez Ã  rebours** : Partez de l'Ã©valuation finale, remontez au dÃ©but
â€¢ **CrÃ©ez un calendrier** : RÃ©partissez le contenu sur les semaines disponibles
â€¢ **PrÃ©voyez de la flexibilitÃ©** : Gardez du temps pour les imprÃ©vus
â€¢ **PrÃ©parez vos ressources** : CrÃ©ez une banque de documents rÃ©utilisables
â€¢ **Utilisez des templates** : Gagnez du temps avec des modÃ¨les de cours
â€¢ **Planifiez les Ã©valuations** : RÃ©partissez-les Ã©quitablement dans le semestre

ðŸ“… Outil : Utilisez la section Planning d'eduNova pour organiser vos sessions !`,
      
      default: `Je suis lÃ  pour vous aider dans votre enseignement ! ðŸ‘¨â€ðŸ«

Voici ce que je peux faire pour vous :

â€¢ **Conseils pÃ©dagogiques** : MÃ©thodes d'enseignement, activitÃ©s innovantes
â€¢ **CrÃ©ation de contenu** : IdÃ©es de quiz, exercices, projets
â€¢ **Gestion de classe** : Engagement, motivation, discipline
â€¢ **Ã‰valuation** : CritÃ¨res, feedbacks, types d'Ã©valuation
â€¢ **Organisation** : Planification, gestion du temps, ressources

ðŸ’¡ Posez-moi une question spÃ©cifique ou choisissez parmi les suggestions ci-dessous !

ðŸš€ Astuce : Utilisez les outils d'eduNova pour mettre en pratique mes conseils :
   â€¢ CrÃ©ez des quiz interactifs
   â€¢ Planifiez vos sessions
   â€¢ Partagez des ressources
   â€¢ Suivez les progrÃ¨s de vos Ã©tudiants`
    };

    if (lowerQuestion.includes("quiz") || lowerQuestion.includes("Ã©valuation") || lowerQuestion.includes("test")) {
      return responses.quiz;
    } else if (lowerQuestion.includes("engag") || lowerQuestion.includes("motiv") || lowerQuestion.includes("Ã©tudiant") || lowerQuestion.includes("particip")) {
      return responses.engagement;
    } else if (lowerQuestion.includes("activitÃ©") || lowerQuestion.includes("pÃ©dagog") || lowerQuestion.includes("enseign") || lowerQuestion.includes("innov")) {
      return responses.pedagogie;
    } else if (lowerQuestion.includes("critÃ¨re") || lowerQuestion.includes("feedback") || lowerQuestion.includes("noter") || lowerQuestion.includes("corriger")) {
      return responses.evaluation;
    } else if (lowerQuestion.includes("planif") || lowerQuestion.includes("organis") || lowerQuestion.includes("temps") || lowerQuestion.includes("semestre")) {
      return responses.organisation;
    }
    return responses.default;
  };

  const handleSend = () => {
    if (!question.trim()) return;

    const userMsg = {
      id: Date.now(),
      type: "user",
      content: question,
      category: selectedCategory
    };
    setMessages(prev => [...prev, userMsg]);
    setQuestion("");
    setIsLoading(true);

    setTimeout(() => {
      const aiMsg = {
        id: Date.now() + 1,
        type: "ai",
        content: generateAIResponse(userMsg.content)
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsLoading(false);
      inputRef.current?.focus();
    }, 1000);
  };

  const handleSuggestionClick = (suggestionText) => {
    setQuestion(suggestionText);
    inputRef.current?.focus();
  };

  const handleSaveQuestion = (msg) => {
    if (msg.type === "user") {
      const exists = savedQuestions.some(s => s.question === msg.content);
      if (exists) {
        alert("Cette question est dÃ©jÃ  sauvegardÃ©e");
        return;
      }
      const newSaved = [...savedQuestions, { 
        id: Date.now(), 
        question: msg.content, 
        savedAt: new Date().toISOString() 
      }];
      setSavedQuestions(newSaved);
      localStorage.setItem("teacher_saved_questions", JSON.stringify(newSaved));
    }
  };

  const handleDeleteSavedQuestion = (id) => {
    const updated = savedQuestions.filter(q => q.id !== id);
    setSavedQuestions(updated);
    localStorage.setItem("teacher_saved_questions", JSON.stringify(updated));
  };

  const clearChat = () => {
    if (window.confirm("Effacer toute la conversation ?")) {
      setMessages([]);
      localStorage.removeItem("teacher_ai_conversation");
    }
  };

  const formatTimeAgo = (timestamp) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "Ã€ l'instant";
    if (minutes < 60) return `Il y a ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `Il y a ${hours}h`;
    return new Date(timestamp).toLocaleDateString("fr-FR");
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

  const logoutAndRedirect = () => {
    handleLogout();
    navigate("/login");
  };

  const getInitials = () => {
    if (!user) return "EN";
    return `${(user.first_name || "").charAt(0)}${(user.last_name || "").charAt(0)}`.toUpperCase();
  };
