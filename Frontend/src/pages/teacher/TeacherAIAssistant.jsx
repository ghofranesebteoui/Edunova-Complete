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
} from "react-icons/hi";
import Footer from "../../components/Footer";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import "./TeacherDashboard.css";
import "./TeacherAIAssistant.css";

export default function TeacherAIAssistant({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("ai-assistant");
  const [user, setUser] = useState(null);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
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
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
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

  const suggestedQuestions = [
    {
      category: "Pédagogie",
      icon: HiLightBulb,
      questions: [
        "Comment créer un quiz efficace ?",
        "Idées d'activités pédagogiques innovantes",
        "Comment adapter mon enseignement aux différents styles d'apprentissage ?",
        "Stratégies pour favoriser la participation en classe",
      ]
    },
    {
      category: "Engagement",
      icon: HiLightningBolt,
      questions: [
        "Comment motiver mes étudiants ?",
        "Techniques pour maintenir l'attention en cours",
        "Comment gérer une classe difficile ?",
        "Idées pour rendre mes cours plus interactifs",
      ]
    },
    {
      category: "Évaluation",
      icon: HiClipboardList,
      questions: [
        "Comment créer des critères d'évaluation clairs ?",
        "Techniques d'évaluation formative",
        "Comment donner des feedbacks constructifs ?",
        "Idées pour varier les types d'évaluation",
      ]
    },
    {
      category: "Organisation",
      icon: HiCalendar,
      questions: [
        "Comment planifier efficacement mon semestre ?",
        "Outils pour gérer mon temps d'enseignement",
        "Comment organiser mes ressources pédagogiques ?",
        "Conseils pour préparer mes cours rapidement",
      ]
    }
  ];

  const generateAIResponse = (userQuestion) => {
    const lowerQuestion = userQuestion.toLowerCase();
    
    const responses = {
      quiz: `Pour créer un quiz efficace :

• **Variez les types de questions** : QCM, vrai/faux, questions ouvertes, associations
• **Définissez des objectifs clairs** : Chaque question doit évaluer une compétence précise
• **Adaptez la difficulté** : Commencez par des questions simples, augmentez progressivement
• **Donnez des feedbacks** : Expliquez pourquoi une réponse est correcte ou incorrecte
• **Limitez le temps** : Cela encourage la préparation et évite la triche
• **Testez votre quiz** : Faites-le passer à un collègue avant de le publier

💡 Astuce : Utilisez la plateforme eduNova pour créer des quiz interactifs avec correction automatique !`,
      
      engagement: `Pour engager vos étudiants :

• **Commencez par un hook** : Question intrigante, anecdote, cas pratique
• **Utilisez des exemples concrets** : Reliez le contenu à leur vie quotidienne
• **Encouragez la participation** : Posez des questions, créez des débats
• **Variez les activités** : Alternez théorie, pratique, travail en groupe
• **Utilisez la technologie** : Quiz interactifs, sondages en temps réel
• **Donnez du sens** : Expliquez pourquoi ce qu'ils apprennent est important
• **Créez un environnement positif** : Valorisez les efforts, pas seulement les résultats

🎯 Conseil : Les étudiants engagés sont ceux qui voient la valeur de ce qu'ils apprennent !`,
      
      pedagogie: `Idées d'activités pédagogiques innovantes :

• **Classe inversée** : Vidéos à regarder avant, exercices pratiques en classe
• **Apprentissage par projet** : Projets réels qui combinent plusieurs compétences
• **Débats structurés** : Développe l'esprit critique et l'argumentation
• **Études de cas** : Analyse de situations réelles du domaine
• **Jeux de rôle** : Simulations pour comprendre des concepts complexes
• **Peer teaching** : Les étudiants s'enseignent mutuellement
• **Gamification** : Points, badges, classements pour motiver

📚 Ressource : Consultez la section Ressources pour trouver des modèles d'activités !`,
      
      evaluation: `Pour créer des critères d'évaluation clairs :

• **Utilisez des rubriques** : Définissez précisément chaque niveau de performance
• **Soyez transparent** : Partagez les critères avant l'évaluation
• **Évaluez les compétences** : Pas seulement la mémorisation
• **Donnez des exemples** : Montrez ce qu'est un excellent travail
• **Feedback constructif** : Soulignez les points forts et les axes d'amélioration
• **Évaluation formative** : Évaluez régulièrement pour ajuster l'enseignement
• **Auto-évaluation** : Encouragez les étudiants à réfléchir sur leur apprentissage

✅ Astuce : Une bonne évaluation guide l'apprentissage, elle ne le sanctionne pas !`,
      
      organisation: `Pour planifier efficacement votre semestre :

• **Définissez vos objectifs** : Que doivent savoir/savoir-faire vos étudiants ?
• **Travaillez à rebours** : Partez de l'évaluation finale, remontez au début
• **Créez un calendrier** : Répartissez le contenu sur les semaines disponibles
• **Prévoyez de la flexibilité** : Gardez du temps pour les imprévus
• **Préparez vos ressources** : Créez une banque de documents réutilisables
• **Utilisez des templates** : Gagnez du temps avec des modèles de cours
• **Planifiez les évaluations** : Répartissez-les équitablement dans le semestre

📅 Outil : Utilisez la section Planning d'eduNova pour organiser vos sessions !`,
      
      default: `Je suis là pour vous aider dans votre enseignement ! 👨‍🏫

Voici ce que je peux faire pour vous :

• **Conseils pédagogiques** : Méthodes d'enseignement, activités innovantes
• **Création de contenu** : Idées de quiz, exercices, projets
• **Gestion de classe** : Engagement, motivation, discipline
• **Évaluation** : Critères, feedbacks, types d'évaluation
• **Organisation** : Planification, gestion du temps, ressources

💡 Posez-moi une question spécifique ou choisissez parmi les suggestions ci-dessous !

🚀 Astuce : Utilisez les outils d'eduNova pour mettre en pratique mes conseils :
   • Créez des quiz interactifs
   • Planifiez vos sessions
   • Partagez des ressources
   • Suivez les progrès de vos étudiants`
    };

    if (lowerQuestion.includes("quiz") || lowerQuestion.includes("évaluation") || lowerQuestion.includes("test")) {
      return responses.quiz;
    } else if (lowerQuestion.includes("engag") || lowerQuestion.includes("motiv") || lowerQuestion.includes("étudiant") || lowerQuestion.includes("particip")) {
      return responses.engagement;
    } else if (lowerQuestion.includes("activité") || lowerQuestion.includes("pédagog") || lowerQuestion.includes("enseign") || lowerQuestion.includes("innov")) {
      return responses.pedagogie;
    } else if (lowerQuestion.includes("critère") || lowerQuestion.includes("feedback") || lowerQuestion.includes("noter") || lowerQuestion.includes("corriger")) {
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
      content: question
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
    }, 1000);
  };

  const handleSuggestionClick = (suggestionText) => {
    setQuestion(suggestionText);
  };

  const clearChat = () => {
    setMessages([]);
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

  const getFullName = () => {
    if (!user) return "Enseignant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Enseignant";
  };

  const getEmail = () => user?.email || "enseignant@edunova.tn";

  return (
    <div className={`teacher-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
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
          {teacherMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`sidebar-nav-item ${activeMenu === item.id ? "active" : ""}`}
                onClick={() => {
                  setActiveMenu(item.id);
                  setSidebarOpen(false);
                  navigate(item.path);
                }}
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
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/enseignant/courses"); }}>
            <HiBookOpen className="sidebar-nav-icon" />
            <span>Mes Cours</span>
          </button>
          <button className="sidebar-nav-item active" onClick={() => { setSidebarOpen(false); navigate("/enseignant/ai-assistant"); }}>
            <HiSparkles className="sidebar-nav-icon" />
            <span>Assistant IA</span>
          </button>
        </div>

        <div className="sidebar-footer">
          <button className="sidebar-nav-item logout-item" onClick={logoutAndRedirect}>
            <HiLogout className="sidebar-nav-icon" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="main-content-wrapper">
        {/* HEADER */}
        <header className="student-header">
          <div className="header-content">
            <div className="header-left">
              <button className="menu-toggle-btn" onClick={toggleSidebar}><HiMenu /></button>
              <div className="logo">
                <div className="edunova-icon"><HiAcademicCap /></div>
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
                    <div className="profile-dropdown-divider" />
                    <button className="profile-dropdown-item" onClick={() => { setProfileMenuOpen(false); navigate("/profile/teacher"); }}>
                      <HiUser className="dropdown-icon" /> Mon Profil
                    </button>
                    <div className="profile-dropdown-divider" />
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
          <div className="ai-assistant-container">
            {/* HEADER */}
            <div className="ai-assistant-header">
              <div className="ai-header-content">
                <div className="ai-header-icon">
                  <HiSparkles />
                </div>
                <div className="ai-header-text">
                  <h1>Assistant IA Enseignant</h1>
                  <p>Votre assistant pédagogique personnel, disponible 24/7</p>
                </div>
              </div>
              {messages.length > 0 && (
                <button className="ai-clear-btn" onClick={clearChat}>
                  <HiRefresh /> Nouvelle conversation
                </button>
              )}
            </div>

            {/* CHAT AREA */}
            <div className="ai-chat-area">
              {messages.length === 0 ? (
                <div className="ai-welcome">
                  <div className="ai-welcome-icon">
                    <HiSparkles />
                  </div>
                  <h2>Bonjour ! Comment puis-je vous aider aujourd'hui ?</h2>
                  <p>Je suis votre assistant IA spécialisé en pédagogie. Posez-moi vos questions sur l'enseignement, la création de contenu, l'évaluation, ou la gestion de classe.</p>

                  {/* SUGGESTIONS */}
                  <div className="ai-suggestions-grid">
                    {suggestedQuestions.map((category, idx) => {
                      const Icon = category.icon;
                      return (
                        <div key={idx} className="ai-suggestion-category">
                          <div className="category-header">
                            <Icon />
                            <h3>{category.category}</h3>
                          </div>
                          <div className="category-questions">
                            {category.questions.map((q, qIdx) => (
                              <button
                                key={qIdx}
                                className="ai-suggestion-btn"
                                onClick={() => handleSuggestionClick(q)}
                              >
                                {q}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="ai-messages">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`ai-message ${msg.type}`}
                    >
                      {msg.type === "ai" && (
                        <div className="ai-message-avatar">
                          <HiSparkles />
                        </div>
                      )}
                      <div className="ai-message-content">
                        {msg.content}
                      </div>
                      {msg.type === "user" && (
                        <UserAvatar
                          firstName={user?.first_name}
                          lastName={user?.last_name}
                          profileImage={user?.profile_image}
                          size={36}
                          className="ai-message-avatar-user"
                        />
                      )}
                    </div>
                  ))}
                  {isLoading && (
                    <div className="ai-message ai">
                      <div className="ai-message-avatar">
                        <HiSparkles />
                      </div>
                      <div className="ai-message-content typing">
                        <span>●</span><span>●</span><span>●</span>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>
              )}
            </div>

            {/* INPUT AREA */}
            <div className="ai-input-area">
              <div className="ai-input-wrapper">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Posez votre question pédagogique..."
                  className="ai-input"
                />
                <button
                  onClick={handleSend}
                  disabled={!question.trim() || isLoading}
                  className="ai-send-btn"
                >
                  <HiPaperAirplane />
                </button>
              </div>
              <p className="ai-input-hint">
                💡 Astuce : Soyez précis dans vos questions pour obtenir des réponses plus pertinentes
              </p>
            </div>
          </div>
        </main>

        {/* FOOTER */}
        <Footer />
      </div>
    </div>
  );
}
