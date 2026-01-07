import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiMenu,
  HiHome,
  HiBookOpen,
  HiClipboardList,
  HiCheckCircle,
  HiChatAlt2,
  HiUser,
  HiX,
  HiLogout,
  HiAcademicCap,
  HiDownload,
  HiPaperAirplane,
  HiLightBulb,
  HiSparkles,
  HiBookmark,
  HiRefresh,
  HiCode,
  HiCalculator,
  HiGlobe,
  HiPencil,
  HiClipboardCopy,
  HiThumbUp,
  HiThumbDown,
  HiTrash,
  HiClock,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import "../student/StudentDashboard.css";

export default function TeacherAIAssistant({ handleLogout }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("ask");
  const [question, setQuestion] = useState("");
  const [conversation, setConversation] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [savedQuestions, setSavedQuestions] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUserProfile = async () => {
      // Charger depuis localStorage d'abord
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (err) {
          console.error("Erreur parsing user", err);
        }
      }

      // Charger le profil complet depuis l'API pour obtenir profile_image
      try {
        const token = localStorage.getItem("token");
        if (token) {
          const response = await fetch("http://localhost:5000/api/profile/me", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const profileData = await response.json();
            setUser(prevUser => ({
              ...prevUser,
              ...profileData,
              profile_image: profileData.profile_image
            }));
          }
        }
      } catch (error) {
        console.error("Erreur chargement profil:", error);
      }
    };

    loadUserProfile();

    const saved = JSON.parse(localStorage.getItem("teacher_saved_questions") || "[]");
    setSavedQuestions(saved);
    // Load conversation history
    const savedConv = JSON.parse(localStorage.getItem("teacher_ai_conversation") || "[]");
    setConversation(savedConv);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    // Save conversation
    if (conversation.length > 0) {
      localStorage.setItem("teacher_ai_conversation", JSON.stringify(conversation));
    }
  }, [conversation]);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

  // Fermer le menu profil en cliquant ailleurs
  useEffect(() => {
    const handleClickOutside = (event) => {
      const profileMenu = document.querySelector(".header-user-menu");
      if (profileMenu && !profileMenu.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };

    if (profileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [profileMenuOpen]);

  const logoutAndRedirect = () => {
    handleLogout();
    navigate("/login");
  };

  const getFullName = () => {
    if (!user) return "Enseignant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Enseignant";
  };

  const getInitials = () => {
    if (!user) return "EN";
    const firstName = user.first_name || "";
    const lastName = user.last_name || "";
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "EN";
  };

  const getEmail = () => user?.email || "enseignant@edunova.tn";

  const menuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/enseignant" },
    { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/enseignant/courses" },
    { id: "assignments", label: "Devoirs", icon: HiClipboardList, path: "/enseignant/assignments" },
    { id: "todos", label: "To-Do Liste", icon: HiCheckCircle, path: "/enseignant/todos" },
    { id: "messages", label: "Messagerie", icon: HiChatAlt2, path: "/enseignant/messaging" },
  ];

  const categories = [
    { id: "all", label: "Tous", icon: HiSparkles, color: "#8b5cf6" },
    { id: "pedagogie", label: "Pédagogie", icon: HiCode, color: "#3b82f6" },
    { id: "engagement", label: "Engagement", icon: HiCalculator, color: "#10b981" },
    { id: "evaluation", label: "Évaluation", icon: HiGlobe, color: "#f59e0b" },
    { id: "organisation", label: "Organisation", icon: HiPencil, color: "#ef4444" },
  ];

  const handleMenuClick = (item) => {
    setActiveMenu(item.id);
    setSidebarOpen(false);
    if (item.path) {
      navigate(item.path);
    }
  };

  const suggestedQuestions = {
    all: [
      "Comment puis-je améliorer l'engagement de mes étudiants ?",
      "Quelles sont les meilleures pratiques pour évaluer les compétences ?",
      "Comment organiser efficacement mon emploi du temps ?",
    ],
    pedagogie: [
      "Comment adapter mon enseignement aux différents styles d'apprentissage ?",
      "Quelles méthodes pédagogiques innovantes puis-je utiliser ?",
      "Comment intégrer la technologie dans mes cours ?",
    ],
    engagement: [
      "Comment motiver les étudiants en difficulté ?",
      "Quelles activités favorisent la participation active ?",
      "Comment créer un environnement d'apprentissage positif ?",
    ],
    evaluation: [
      "Comment concevoir des évaluations équitables ?",
      "Quels critères utiliser pour évaluer les projets ?",
      "Comment donner des feedbacks constructifs ?",
    ],
    organisation: [
      "Comment gérer efficacement mon temps d'enseignement ?",
      "Quels outils utiliser pour planifier mes cours ?",
      "Comment équilibrer enseignement et correction ?",
    ]
  };

  const generateAIResponse = (userQuestion) => {
    // Simuler une réponse IA plus riche basée sur la question
    const responses = {
      default: `Je comprends votre question concernant "${userQuestion}". 

🎯 **Analyse du sujet**
Votre question touche un aspect important de l'enseignement. Voici quelques éléments de réponse :

📝 **Conseils pratiques**
• Commencez par identifier les besoins spécifiques de vos étudiants
• Adaptez votre approche pédagogique en fonction du contexte
• N'hésitez pas à expérimenter de nouvelles méthodes

📚 **Ressources recommandées**
• Consultez les outils pédagogiques sur la plateforme EduNova
• Échangez avec vos collègues via la messagerie
• Participez aux formations continues

💡 **Astuce bonus**
Documentez vos pratiques réussies pour les réutiliser et les partager avec vos collègues.

N'hésitez pas à me poser d'autres questions pour approfondir ce sujet !`,
      engagement: `🎯 **Améliorer l'engagement des étudiants - Guide complet**

📚 **1. Créer un environnement positif**
• Établissez une relation de confiance avec vos étudiants
• Valorisez les efforts et les progrès
• Créez un climat de classe bienveillant

✍️ **2. Méthodes pédagogiques actives**
• **Apprentissage par projet** : Proposez des projets concrets et motivants
• **Classe inversée** : Laissez les étudiants découvrir avant le cours
• **Travail collaboratif** : Favorisez les interactions entre pairs

📊 **3. Utiliser la technologie**
• Intégrez des quiz interactifs sur EduNova
• Utilisez des supports multimédias variés
• Proposez des activités en ligne engageantes

💡 **Astuce EduNova**
Utilisez les statistiques de la plateforme pour identifier les étudiants en difficulté !`,
      organisation: `⏰ **Organisation du temps d'enseignement**

📅 **1. Planification**
• Définissez des objectifs clairs pour chaque séance
• Utilisez la To-Do Liste EduNova pour suivre vos tâches
• Préparez vos cours à l'avance

🎯 **2. Priorisation des tâches**
• **Matrice Eisenhower** :
  - Urgent + Important = Faire maintenant (corrections urgentes)
  - Non urgent + Important = Planifier (préparation de cours)
  - Urgent + Non important = Déléguer (tâches administratives)
  - Non urgent + Non important = Éliminer

💪 **3. Conseils pratiques**
• Regroupez les corrections par blocs de temps
• Utilisez des grilles d'évaluation pour gagner du temps
• Automatisez ce qui peut l'être (quiz, tests)`,
      evaluation: `📊 **Évaluation efficace et équitable**

L'évaluation est un outil d'apprentissage, pas seulement de notation.

🧱 **Principes clés**

1️⃣ **Clarté des critères**
• Communiquez les critères d'évaluation à l'avance
• Utilisez des grilles d'évaluation (rubrics)
• Soyez transparent sur les attentes

2️⃣ **Diversité des évaluations**
• Combinez évaluations formatives et sommatives
• Variez les formats (oral, écrit, projet, quiz)
• Adaptez aux différents profils d'étudiants

3️⃣ **Feedback constructif**
• Donnez des retours spécifiques et actionnables
• Valorisez les points forts
• Proposez des pistes d'amélioration concrètes

4️⃣ **Utiliser EduNova**
• Créez des quiz automatisés
• Suivez la progression des étudiants
• Analysez les statistiques de réussite

📚 **Ressources EduNova**
Consultez la section "Devoirs" pour créer des évaluations variées !`,
    };

    const lowerQuestion = userQuestion.toLowerCase();
    if (lowerQuestion.includes("engagement") || lowerQuestion.includes("motiver") || lowerQuestion.includes("particip")) {
      return responses.engagement;
    } else if (lowerQuestion.includes("temps") || lowerQuestion.includes("organis") || lowerQuestion.includes("planning")) {
      return responses.organisation;
    } else if (lowerQuestion.includes("évalua") || lowerQuestion.includes("noter") || lowerQuestion.includes("correc")) {
      return responses.evaluation;
    }
    return responses.default;
  };

  const handleSendQuestion = async () => {
    if (!question.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: "user",
      content: question,
      timestamp: new Date().toISOString(),
      category: selectedCategory
    };

    setConversation(prev => [...prev, userMessage]);
    setQuestion("");
    setIsLoading(true);

    // Simuler le délai de réponse de l'IA
    setTimeout(() => {
      const aiResponse = {
        id: Date.now() + 1,
        type: "ai",
        content: generateAIResponse(userMessage.content),
        timestamp: new Date().toISOString()
      };
      setConversation(prev => [...prev, aiResponse]);
      setIsLoading(false);
      inputRef.current?.focus();
    }, 1500);
  };

  const handleSaveQuestion = (msg) => {
    if (msg.type === "user") {
      const exists = savedQuestions.some(s => s.question === msg.content);
      if (exists) {
        alert("Cette question est déjà sauvegardée");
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

  const handleCopyResponse = (content) => {
    navigator.clipboard.writeText(content);
    // Simple feedback
    alert("Réponse copiée !");
  };

  const handleSuggestedQuestion = (q) => {
    setQuestion(q);
    inputRef.current?.focus();
  };

  const handleClearConversation = () => {
    if (window.confirm("Effacer toute la conversation ?")) {
      setConversation([]);
      localStorage.removeItem("teacher_ai_conversation");
    }
  };

  const formatTimeAgo = (timestamp) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "À l'instant";
    if (minutes < 60) return `Il y a ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `Il y a ${hours}h`;
    return new Date(timestamp).toLocaleDateString("fr-FR");
  };

  return (
    <div className={`student-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* SIDEBAR */}
      <aside className={`sidebar-drawer ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo">
            <div className="edunova-icon"><HiAcademicCap /></div>
            <span className="edunova-text">eduNova</span>
          </div>
          <button className="sidebar-close-btn" onClick={toggleSidebar}><HiX /></button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`sidebar-nav-item ${activeMenu === item.id ? "active" : ""}`}
                onClick={() => handleMenuClick(item)}
              >
                <Icon className="sidebar-nav-icon" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick Actions */}
        <div className="sidebar-quick-actions">
          <div className="sidebar-section-title">Actions rapides</div>
          <button className="sidebar-nav-item active" onClick={() => { setSidebarOpen(false); navigate("/enseignant/ask"); }}>
            <HiSparkles className="sidebar-nav-icon" />
            <span>Assistant IA</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/enseignant/downloads"); }}>
            <HiDownload className="sidebar-nav-icon" />
            <span>Mes téléchargements</span>
          </button>
        </div>

        <div className="sidebar-footer">
          <button className="sidebar-nav-item logout-item" onClick={logoutAndRedirect}>
            <HiLogout className="sidebar-nav-icon" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT WRAPPER */}
      <div className="main-content-wrapper">
        {/* HEADER */}
        <header className="student-header">
          <div className="header-content">
            <div className="header-left">
              <button className="menu-toggle-btn" onClick={toggleSidebar}>
                <HiMenu />
              </button>
              <div className="logo">
                <div className="edunova-icon">
                  <HiAcademicCap />
                </div>
                <span className="edunova-text">eduNova</span>
              </div>
            </div>

            <div className="header-actions">
              <NotificationDropdown />

              <div className="header-user-menu">
                <UserAvatar
                  firstName={user?.first_name}
                  lastName={user?.last_name}
                  profileImage={user?.profile_image}
                  size={40}
                  className="header-user-avatar"
                  onClick={toggleProfileMenu}
                />

                {profileMenuOpen && (
                  <div className="header-profile-dropdown">
                    <div className="profile-dropdown-header">
                      <UserAvatar
                        firstName={user?.first_name}
                        lastName={user?.last_name}
                        profileImage={user?.profile_image}
                        size={48}
                        className="profile-dropdown-avatar"
                      />
                      <div>
                        <p className="profile-dropdown-name">{getFullName()}</p>
                        <p className="profile-dropdown-email">{getEmail()}</p>
                      </div>
                    </div>
                    <div className="profile-dropdown-divider"></div>
                    <button className="profile-dropdown-item" onClick={() => navigate("/profile/teacher")}>
                      <HiUser /> Mon Profil
                    </button>
                    <div className="profile-dropdown-divider"></div>
                    <button className="profile-dropdown-item logout-item" onClick={logoutAndRedirect}>
                      <HiLogout /> Déconnexion
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="student-main-content">
          <div className="student-container">
            {/* PAGE HEADER */}
            <div className="page-header">
              <h1 className="page-main-title" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, #8b5cf6, #6366f1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}>
                  <HiSparkles style={{ color: "white", fontSize: "1.3rem" }} />
                </div>
                Assistant IA
              </h1>
              <p className="page-main-subtitle">Votre assistant pédagogique intelligent</p>
            </div>

            {/* ACTION BUTTONS */}
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
              <button
                onClick={() => setShowHistory(!showHistory)}
                style={{
                  padding: "0.6rem 1.25rem",
                  background: showHistory ? "linear-gradient(135deg, #8b5cf6, #6366f1)" : "white",
                  border: showHistory ? "none" : "1px solid #e2e8f0",
                  borderRadius: "10px",
                  color: showHistory ? "white" : "#64748b",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.9rem",
                  fontWeight: "500",
                  transition: "all 0.2s",
                  boxShadow: showHistory ? "0 4px 12px rgba(139, 92, 246, 0.25)" : "0 1px 3px rgba(0,0,0,0.05)"
                }}
              >
                <HiBookmark /> Questions sauvées ({savedQuestions.length})
              </button>
              <button
                onClick={handleClearConversation}
                style={{
                  padding: "0.6rem 1.25rem",
                  background: "white",
                  border: "1px solid #e2e8f0",
                  borderRadius: "10px",
                  color: "#64748b",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.9rem",
                  fontWeight: "500",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
                }}
              >
                <HiRefresh /> Nouvelle conversation
              </button>
            </div>

            {/* CHAT CONTENT */}
            <div style={{ 
              display: "flex", 
              gap: "1.5rem",
              minHeight: "calc(100vh - 320px)"
            }}>
          {/* Saved Questions Sidebar */}
          {showHistory && (
            <div style={{
              width: "300px",
              background: "white",
              borderRadius: "16px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column"
            }}>
              <div style={{
                padding: "1rem 1.25rem",
                borderBottom: "1px solid #e2e8f0",
                fontWeight: "600",
                color: "#1e293b",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem"
              }}>
                <HiBookmark style={{ color: "#8b5cf6" }} />
                Questions sauvegardées
              </div>
              <div style={{ flex: 1, overflowY: "auto", padding: "0.5rem" }}>
                {savedQuestions.length === 0 ? (
                  <div style={{ padding: "2rem 1rem", textAlign: "center", color: "#94a3b8" }}>
                    <HiBookmark style={{ fontSize: "2rem", marginBottom: "0.5rem", opacity: 0.5 }} />
                    <p style={{ fontSize: "0.9rem" }}>Aucune question sauvegardée</p>
                  </div>
                ) : (
                  savedQuestions.map((sq) => (
                    <div
                      key={sq.id}
                      style={{
                        padding: "0.75rem 1rem",
                        borderRadius: "10px",
                        marginBottom: "0.5rem",
                        background: "#f8fafc",
                        cursor: "pointer",
                        transition: "all 0.2s"
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"}
                      onMouseLeave={(e) => e.currentTarget.style.background = "#f8fafc"}
                    >
                      <div 
                        onClick={() => { setQuestion(sq.question); setShowHistory(false); }}
                        style={{ fontSize: "0.9rem", color: "#1e293b", marginBottom: "0.35rem" }}
                      >
                        {sq.question.length > 50 ? sq.question.substring(0, 50) + "..." : sq.question}
                      </div>
                      <div style={{ 
                        display: "flex", 
                        justifyContent: "space-between", 
                        alignItems: "center"
                      }}>
                        <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
                          <HiClock style={{ fontSize: "0.7rem" }} /> {formatTimeAgo(sq.savedAt)}
                        </span>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDeleteSavedQuestion(sq.id); }}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#ef4444",
                            cursor: "pointer",
                            padding: "0.25rem"
                          }}
                        >
                          <HiTrash style={{ fontSize: "0.85rem" }} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Main Chat Area */}
          <div style={{
            flex: 1,
            background: "white",
            borderRadius: "16px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden"
          }}>
            {/* Messages */}
            <div style={{
              flex: 1,
              overflowY: "auto",
              padding: "1.5rem"
            }}>
              {conversation.length === 0 ? (
                <div style={{ textAlign: "center", padding: "2rem" }}>
                  <div style={{
                    width: "100px",
                    height: "100px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #8b5cf6, #6366f1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 1.5rem",
                    fontSize: "3rem",
                    color: "white",
                    boxShadow: "0 10px 30px rgba(139, 92, 246, 0.3)"
                  }}>
                    <HiLightBulb />
                  </div>
                  <h2 style={{ color: "#1e293b", marginBottom: "0.5rem", fontSize: "1.5rem" }}>
                    Comment puis-je vous aider ?
                  </h2>
                  <p style={{ color: "#64748b", marginBottom: "2rem", maxWidth: "500px", margin: "0 auto 2rem" }}>
                    Posez-moi une question sur vos méthodes pédagogiques, l'évaluation, l'organisation ou tout autre sujet lié à l'enseignement. 
                    Je suis là pour vous accompagner !
                  </p>

                  {/* Category Pills */}
                  <div style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: "0.5rem",
                    flexWrap: "wrap",
                    marginBottom: "1.5rem"
                  }}>
                    {categories.map((cat) => {
                      const Icon = cat.icon;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id)}
                          style={{
                            padding: "0.5rem 1rem",
                            borderRadius: "20px",
                            border: selectedCategory === cat.id ? "none" : "1px solid #e2e8f0",
                            background: selectedCategory === cat.id ? cat.color : "white",
                            color: selectedCategory === cat.id ? "white" : "#64748b",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            fontSize: "0.85rem",
                            fontWeight: "500",
                            transition: "all 0.2s"
                          }}
                        >
                          <Icon /> {cat.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Suggested Questions */}
                  <div style={{ maxWidth: "600px", margin: "0 auto" }}>
                    <p style={{ 
                      fontSize: "0.85rem", 
                      color: "#94a3b8", 
                      marginBottom: "1rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px"
                    }}>
                      Questions suggérées
                    </p>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      {suggestedQuestions[selectedCategory].map((q, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSuggestedQuestion(q)}
                          style={{
                            padding: "1rem 1.5rem",
                            background: "#f8fafc",
                            border: "2px solid #e2e8f0",
                            borderRadius: "12px",
                            textAlign: "left",
                            cursor: "pointer",
                            color: "#475569",
                            fontSize: "0.95rem",
                            transition: "all 0.2s",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.75rem"
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.background = "#f1f5f9";
                            e.currentTarget.style.borderColor = "#8b5cf6";
                            e.currentTarget.style.transform = "translateX(5px)";
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.background = "#f8fafc";
                            e.currentTarget.style.borderColor = "#e2e8f0";
                            e.currentTarget.style.transform = "translateX(0)";
                          }}
                        >
                          <HiSparkles style={{ color: "#8b5cf6", flexShrink: 0 }} />
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {conversation.map((msg) => (
                    <div
                      key={msg.id}
                      style={{
                        display: "flex",
                        justifyContent: msg.type === "user" ? "flex-end" : "flex-start"
                      }}
                    >
                      <div style={{
                        maxWidth: "75%",
                        padding: "1rem 1.25rem",
                        borderRadius: msg.type === "user" 
                          ? "16px 16px 4px 16px" 
                          : "16px 16px 16px 4px",
                        background: msg.type === "user" 
                          ? "linear-gradient(135deg, #8b5cf6, #6366f1)" 
                          : "#f8fafc",
                        color: msg.type === "user" ? "white" : "#1e293b",
                        position: "relative",
                        boxShadow: msg.type === "user" 
                          ? "0 4px 12px rgba(139, 92, 246, 0.25)"
                          : "0 1px 3px rgba(0,0,0,0.05)"
                      }}>
                        {msg.type === "ai" && (
                          <div style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            marginBottom: "0.75rem",
                            paddingBottom: "0.75rem",
                            borderBottom: "1px solid #e2e8f0"
                          }}>
                            <div style={{
                              width: "28px",
                              height: "28px",
                              borderRadius: "8px",
                              background: "linear-gradient(135deg, #8b5cf6, #6366f1)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center"
                            }}>
                              <HiSparkles style={{ color: "white", fontSize: "0.9rem" }} />
                            </div>
                            <span style={{ fontWeight: "600", fontSize: "0.9rem" }}>Assistant IA</span>
                            <span style={{ fontSize: "0.75rem", color: "#94a3b8", marginLeft: "auto" }}>
                              {formatTimeAgo(msg.timestamp)}
                            </span>
                          </div>
                        )}
                        <div style={{ 
                          whiteSpace: "pre-wrap",
                          lineHeight: "1.6"
                        }}>{msg.content}</div>
                        
                        {/* Actions */}
                        {msg.type === "user" ? (
                          <button
                            onClick={() => handleSaveQuestion(msg)}
                            style={{
                              position: "absolute",
                              top: "0.5rem",
                              right: "0.5rem",
                              background: "rgba(255,255,255,0.2)",
                              border: "none",
                              borderRadius: "4px",
                              padding: "0.35rem",
                              cursor: "pointer",
                              color: "white",
                              transition: "background 0.2s"
                            }}
                            title="Sauvegarder cette question"
                            onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.3)"}
                            onMouseLeave={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.2)"}
                          >
                            <HiBookmark />
                          </button>
                        ) : (
                          <div style={{
                            display: "flex",
                            gap: "0.5rem",
                            marginTop: "1rem",
                            paddingTop: "0.75rem",
                            borderTop: "1px solid #e2e8f0"
                          }}>
                            <button
                              onClick={() => handleCopyResponse(msg.content)}
                              style={{
                                padding: "0.4rem 0.75rem",
                                background: "#f1f5f9",
                                border: "none",
                                borderRadius: "6px",
                                color: "#64748b",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: "0.35rem",
                                fontSize: "0.8rem",
                                transition: "all 0.2s"
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.background = "#e2e8f0"}
                              onMouseLeave={(e) => e.currentTarget.style.background = "#f1f5f9"}
                            >
                              <HiClipboardCopy /> Copier
                            </button>
                            <button
                              style={{
                                padding: "0.4rem 0.75rem",
                                background: "#f0fdf4",
                                border: "none",
                                borderRadius: "6px",
                                color: "#10b981",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: "0.35rem",
                                fontSize: "0.8rem"
                              }}
                            >
                              <HiThumbUp />
                            </button>
                            <button
                              style={{
                                padding: "0.4rem 0.75rem",
                                background: "#fef2f2",
                                border: "none",
                                borderRadius: "6px",
                                color: "#ef4444",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: "0.35rem",
                                fontSize: "0.8rem"
                              }}
                            >
                              <HiThumbDown />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div style={{ display: "flex", justifyContent: "flex-start" }}>
                      <div style={{
                        padding: "1rem 1.5rem",
                        background: "#f8fafc",
                        borderRadius: "16px",
                        color: "#64748b",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.75rem"
                      }}>
                        <div style={{
                          width: "28px",
                          height: "28px",
                          borderRadius: "8px",
                          background: "linear-gradient(135deg, #8b5cf6, #6366f1)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center"
                        }}>
                          <HiSparkles style={{ color: "white", fontSize: "0.9rem" }} />
                        </div>
                        <div style={{ display: "flex", gap: "0.3rem" }}>
                          <span className="typing-dot" style={{ animationDelay: "0s" }}>●</span>
                          <span className="typing-dot" style={{ animationDelay: "0.2s" }}>●</span>
                          <span className="typing-dot" style={{ animationDelay: "0.4s" }}>●</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>
              )}
            </div>

            {/* Input Area */}
            <div style={{
              padding: "1rem 1.5rem",
              borderTop: "1px solid #e2e8f0",
              background: "linear-gradient(to top, #f8fafc, white)"
            }}>
              <div style={{
                display: "flex",
                gap: "0.75rem",
                alignItems: "flex-end"
              }}>
                <textarea
                  ref={inputRef}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendQuestion();
                    }
                  }}
                  placeholder="Posez votre question ici..."
                  style={{
                    flex: 1,
                    padding: "0.875rem 1rem",
                    border: "2px solid #e2e8f0",
                    borderRadius: "12px",
                    fontSize: "1rem",
                    resize: "none",
                    minHeight: "50px",
                    maxHeight: "150px",
                    fontFamily: "inherit",
                    outline: "none",
                    transition: "border-color 0.2s"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#8b5cf6"}
                  onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                  rows={1}
                />
                <button
                  onClick={handleSendQuestion}
                  disabled={!question.trim() || isLoading}
                  style={{
                    padding: "0.875rem 1.5rem",
                    background: question.trim() && !isLoading
                      ? "linear-gradient(135deg, #8b5cf6, #6366f1)"
                      : "#e2e8f0",
                    border: "none",
                    borderRadius: "12px",
                    color: question.trim() && !isLoading ? "white" : "#94a3b8",
                    cursor: question.trim() && !isLoading ? "pointer" : "not-allowed",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    fontWeight: "600",
                    transition: "all 0.2s",
                    boxShadow: question.trim() && !isLoading 
                      ? "0 4px 12px rgba(139, 92, 246, 0.25)" 
                      : "none"
                  }}
                >
                  <HiPaperAirplane style={{ transform: "rotate(90deg)" }} />
                  Envoyer
                </button>
              </div>
              <p style={{
                fontSize: "0.75rem",
                color: "#94a3b8",
                marginTop: "0.5rem",
                textAlign: "center"
              }}>
                Appuyez sur Entrée pour envoyer • Shift+Entrée pour un saut de ligne
              </p>
            </div>
          </div>
            </div>
          </div>
          <Footer />
        </main>
      </div>

      <style>{`
        @keyframes typing {
          0%, 60%, 100% { opacity: 0.3; }
          30% { opacity: 1; }
        }
        .typing-dot {
          animation: typing 1.4s infinite;
          font-size: 1.2rem;
        }
      `}</style>
    </div>
  );
}
