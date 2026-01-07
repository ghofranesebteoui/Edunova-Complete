import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiMenu,
  HiHome,
  HiBookOpen,
  HiClipboardList,
  HiCheckCircle,
  HiCalendar,
  HiChatAlt2,
  HiBell,
  HiUser,
  HiFolder,
  HiChartBar,
  HiEye,
  HiStar,
  HiLogout,
  HiX,
  HiDocumentText,
  HiAcademicCap,
  HiClock,
  HiBeaker,
  HiDownload,
  HiSparkles,
  HiTrendingUp,
  HiPlay,
  HiLightningBolt,
  HiRefresh,
  HiFire,
  HiChevronRight,
  HiOutlineBookOpen,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import InstantMessaging from "../../components/InstantMessaging";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import ThemeToggle from "../../components/ThemeToggle";
import API_BASE_URL from "../../config/api";
import "./StudentDashboard.css";

export default function StudentDashboard({ handleLogout }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("home");
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCourses: 0,
    completedCourses: 0,
    inProgressCourses: 0,
    totalQuizzes: 0,
    completedQuizzes: 0,
    averageScore: 0,
    studyStreak: 0,
    totalStudyHours: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);
  const [todosCount, setTodosCount] = useState({ pending: 0, completed: 0 });
  const [greeting, setGreeting] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());

  const logoutAndRedirect = () => {
    handleLogout();
    navigate("/login");
  };
  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

  // Mise à jour de l'heure en temps réel
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Définir le message de salutation selon l'heure
  useEffect(() => {
    const hour = currentTime.getHours();
    if (hour < 12) setGreeting("Bonjour");
    else if (hour < 18) setGreeting("Bon après-midi");
    else setGreeting("Bonsoir");
  }, [currentTime]);

  // Fermer le menu profil et sidebar en cliquant ailleurs
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Fermer le menu profil
      const profileMenu = document.querySelector(".header-user-menu");
      if (profileMenu && !profileMenu.contains(event.target) && profileMenuOpen) {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [profileMenuOpen]);

  // Charger l'utilisateur depuis localStorage et l'API
  useEffect(() => {
    const loadUserProfile = async () => {
      // Charger depuis localStorage d'abord
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (error) {
          console.error("Erreur parsing utilisateur:", error);
        }
      }

      // Charger le profil complet depuis l'API pour obtenir profile_image
      try {
        const token = localStorage.getItem("token");
        if (token) {
          const response = await fetch(`${API_BASE_URL}/profile/me`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const profileData = await response.json();
            // Mettre à jour l'utilisateur avec les données du profil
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
  }, []);

  // Charger les cours de l'étudiant
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(`${API_BASE_URL}/student/courses`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setCourses(data);
          
          // Calculer les statistiques à partir des cours
          const completed = data.filter(c => c.progress === 100).length;
          const inProgress = data.filter(c => c.progress > 0 && c.progress < 100).length;
          const avgProgress = data.length > 0 
            ? Math.round(data.reduce((sum, c) => sum + (c.progress || 0), 0) / data.length)
            : 0;
          
          setStats(prev => ({
            ...prev,
            totalCourses: data.length,
            completedCourses: completed,
            inProgressCourses: inProgress,
            averageProgress: avgProgress
          }));
        } else {
          console.error("Erreur lors du chargement des cours");
        }
      } catch (error) {
        console.error("Erreur:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // Charger les statistiques dynamiques
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        
        // Charger les quiz de l'étudiant
        try {
          const quizResponse = await fetch(`${API_BASE_URL}/student/quizzes`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (quizResponse.ok) {
            const quizzes = await quizResponse.json();
            console.log("Quiz chargés:", quizzes); // Debug
            
            // Calculer les stats à partir des quiz
            // Un quiz est complété s'il a submission_id, completed, ou status === 'completed'
            const completed = quizzes.filter(q => 
              q.submission_id || 
              q.completed || 
              q.status === 'completed' ||
              q.is_completed ||
              q.submitted
            ).length;
            const total = quizzes.length;
            const scores = quizzes
              .filter(q => q.score !== undefined && q.score !== null)
              .map(q => q.score);
            const avgScore = scores.length > 0 
              ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
              : 0;
            
            console.log("Stats calculées:", { total, completed, avgScore }); // Debug
            
            setStats(prev => ({
              ...prev,
              totalQuizzes: total,
              completedQuizzes: completed,
              averageScore: avgScore
            }));
          }
        } catch (quizError) {
          console.error("Erreur chargement quiz:", quizError);
          // Garder les valeurs par défaut
        }

        // Charger les todos depuis localStorage
        const storedTodos = localStorage.getItem("student_todos");
        if (storedTodos) {
          try {
            const todosData = JSON.parse(storedTodos);
            const pending = todosData.filter(t => !t.completed).length;
            const completed = todosData.filter(t => t.completed).length;
            setTodosCount({ pending, completed });
          } catch (err) {
            console.error("Erreur parsing todos:", err);
            setTodosCount({ pending: 0, completed: 0 });
          }
        } else {
          setTodosCount({ pending: 0, completed: 0 });
        }
      } catch (error) {
        console.error("Erreur chargement stats:", error);
      }
    };

    fetchStats();
  }, []);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setSidebarOpen(false);
        setProfileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const getInitials = () => {
    if (!user) return "ET";
    const firstName = user.first_name || "";
    const lastName = user.last_name || "";
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getFullName = () => {
    if (!user) return "Étudiant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Étudiant";
  };

  const getEmail = () => {
    if (!user) return "etudiant@edunova.tn";
    return user.email || "";
  };

  const getFirstName = () => {
    if (!user) return "Étudiant";
    return user.first_name || "Étudiant";
  };

  // Calcul de la progression globale
  const globalProgress = courses.length > 0
    ? Math.round(courses.reduce((sum, c) => sum + (c.progress || 0), 0) / courses.length)
    : 0;

  const UPCOMING_EVENTS = [
    { title: "Examen de JavaScript", date: "Demain, 14:00", type: "exam", urgent: true },
    { title: "Rendu du projet React", date: "Dans 3 jours", type: "assignment", urgent: false },
    { title: "TP Intelligence Artificielle", date: "Vendredi, 10:00", type: "lab", urgent: false },
  ];

  const menuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/etudiant" },
    { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/etudiant/courses" },
    { id: "quiz", label: "Quiz", icon: HiClipboardList, path: "/etudiant/quiz" },
    { id: "todos", label: "To-Do Liste", icon: HiCheckCircle, path: "/etudiant/todos" },
    { id: "messages", label: "Messagerie", icon: HiChatAlt2, path: "/etudiant/messages" },
  ];

  const handleMenuClick = (item) => {
    setActiveMenu(item.id);
    setSidebarOpen(false);
    if (item.path) {
      navigate(item.path);
    }
  };

  // Formater la date courante
  const formatDate = () => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return currentTime.toLocaleDateString('fr-FR', options);
  };

  return (
    <div className={`student-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

      {/* SIDEBAR GAUCHE */}
      <aside className={`sidebar-drawer ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo">
            <div className="edunova-icon">
              <HiAcademicCap />
            </div>
            <span className="edunova-text">eduNova</span>
          </div>
          <button className="sidebar-close-btn" onClick={toggleSidebar}>
            <HiX />
          </button>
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

        {/* ACTIONS RAPIDES DANS LE SIDEBAR */}
        <div className="sidebar-quick-actions">
          <div className="sidebar-section-title">Actions rapides</div>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/etudiant/ask"); }}>
            <HiSparkles className="sidebar-nav-icon" />
            <span>Assistant IA</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/etudiant/downloads"); }}>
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
              <ThemeToggle />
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
                    <button className="profile-dropdown-item" onClick={() => { setProfileMenuOpen(false); navigate("/profile/student"); }}>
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
            {/* TITRE DU DASHBOARD */}
            <div className="dashboard-title-section">
              <h1 className="dashboard-title">
                <HiAcademicCap className="dashboard-title-icon" />
                Tableau de bord Étudiant
              </h1>
            </div>

            {/* HERO WELCOME SECTION */}
            <div className="welcome-hero-section">
              <div className="welcome-hero-content">
                <div className="welcome-text">
                  <span className="welcome-date">{formatDate()}</span>
                  <h1 className="welcome-title">
                    {greeting}, <span className="highlight-name">{getFirstName()}</span> ! 👋
                  </h1>
                  <p className="welcome-subtitle">
                    {globalProgress > 0 
                      ? `Vous avez progressé de ${globalProgress}% dans vos cours. Continuez comme ça !`
                      : "Prêt à commencer votre apprentissage aujourd'hui ?"}
                  </p>
                </div>
                <div className="welcome-actions">
                  <button className="welcome-btn primary" onClick={() => navigate("/etudiant/courses")}>
                    <HiPlay /> Reprendre le cours
                  </button>
                  <button className="welcome-btn secondary" onClick={() => navigate("/etudiant/ask")}>
                    <HiSparkles /> Poser une question à l'IA
                  </button>
                </div>
              </div>
              <div className="welcome-hero-visual">
                <div className="progress-ring-container">
                  <svg className="progress-ring" width="160" height="160">
                    <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="10" />
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      fill="none"
                      stroke="white"
                      strokeWidth="10"
                      strokeDasharray={`${globalProgress * 4.4} 440`}
                      strokeLinecap="round"
                      transform="rotate(-90 80 80)"
                      className="progress-ring-circle"
                    />
                  </svg>
                  <div className="progress-ring-content">
                    <span className="progress-ring-value">{globalProgress}%</span>
                    <span className="progress-ring-label">Progression</span>
                  </div>
                </div>
              </div>
            </div>

            
            {/* STATISTICS CARDS */}
            <div className="student-stats-grid">
              <div className="student-stat-card stat-card-animated" onClick={() => navigate("/etudiant/courses")}>
                <div className="stat-card-icon-wrapper courses">
                  <HiBookOpen className="stat-card-icon" />
                </div>
                <div className="stat-card-content">
                  <span className="stat-card-value">{stats.totalCourses}</span>
                  <span className="stat-card-label">Cours inscrits</span>
                  <div className="stat-card-detail">
                    <HiTrendingUp className="detail-icon" />
                    <span>{stats.inProgressCourses} en cours</span>
                  </div>
                </div>
              </div>

              <div className="student-stat-card stat-card-animated" onClick={() => navigate("/etudiant/quiz")}>
                <div className="stat-card-icon-wrapper quizzes">
                  <HiClipboardList className="stat-card-icon" />
                </div>
                <div className="stat-card-content">
                  <span className="stat-card-value">{stats.completedQuizzes}/{stats.totalQuizzes || "0"}</span>
                  <span className="stat-card-label">Quiz complétés</span>
                  <div className="stat-card-detail">
                    <HiStar className="detail-icon" />
                    <span>Moyenne: {stats.averageScore || 0}%</span>
                  </div>
                </div>
              </div>

              <div className="student-stat-card stat-card-animated" onClick={() => navigate("/etudiant/todos")}>
                <div className="stat-card-icon-wrapper todos">
                  <HiCheckCircle className="stat-card-icon" />
                </div>
                <div className="stat-card-content">
                  <span className="stat-card-value">{todosCount.pending}</span>
                  <span className="stat-card-label">Tâches en attente</span>
                  <div className="stat-card-detail">
                    <HiLightningBolt className="detail-icon" />
                    <span>{todosCount.completed} terminées</span>
                  </div>
                </div>
              </div>

              <div className="student-stat-card stat-card-animated student-highlight-card">
                <div className="stat-card-icon-wrapper streak">
                  <HiFire className="stat-card-icon" />
                </div>
                <div className="stat-card-content">
                  <span className="stat-card-value">{stats.completedCourses}</span>
                  <span className="stat-card-label">Cours terminés</span>
                  <div className="stat-card-detail">
                    <HiChartBar className="detail-icon" />
                    <span>Continue comme ça !</span>
                  </div>
                </div>
              </div>
            </div>
{/* Actions rapides */}
<div className="stats-header">
              <h2 className="stats-title">
                <HiSparkles className="stats-title-icon" />
                Actions rapides
              </h2>
              <p className="stats-subtitle">Accédez rapidement à vos outils essentiels</p>
            </div>
                <div className="quick-actions-grid">
                  <div className="quick-action-card" onClick={() => navigate("/etudiant/quiz")}>
                    <div className="quick-action-icon quiz">
                      <HiClipboardList />
                    </div>
                    <div className="quick-action-content">
                      <h3>Passer un Quiz</h3>
                      <p>Testez vos connaissances</p>
                    </div>
                    <HiChevronRight className="quick-action-arrow" />
                  </div>

                  <div className="quick-action-card" onClick={() => navigate("/etudiant/ask")}>
                    <div className="quick-action-icon ai">
                      <HiSparkles />
                    </div>
                    <div className="quick-action-content">
                      <h3>Assistant IA</h3>
                      <p>Posez vos questions</p>
                    </div>
                    <HiChevronRight className="quick-action-arrow" />
                  </div>

                  <div className="quick-action-card" onClick={() => navigate("/etudiant/downloads")}>
                    <div className="quick-action-icon downloads">
                      <HiDownload />
                    </div>
                    <div className="quick-action-content">
                      <h3>Téléchargements</h3>
                      <p>Vos ressources</p>
                    </div>
                    <HiChevronRight className="quick-action-arrow" />
                  </div>
                </div>
            <div className="student-content-grid">
            
              {/* COLONNE PRINCIPALE */}
              <div className="student-main-col">
                {/* Cours actifs */}
                <div className="student-content-card courses-card">
                  <div className="content-card-header">
                    <div>
                      <h2 className="content-card-title">
                        <HiOutlineBookOpen className="title-icon" /> Mes cours actifs
                      </h2>
                      <p className="content-card-description">Continuez votre apprentissage</p>
                    </div>
                    <button className="student-primary-btn" onClick={() => navigate("/etudiant/courses")}>
                      <HiChevronRight /> Voir tous
                    </button>
                  </div>

                  <div className="student-courses-list">
                    {loading ? (
                      <div className="loading-state">
                        <div className="loading-spinner"></div>
                        <p>Chargement des cours...</p>
                      </div>
                    ) : courses.length === 0 ? (
                      <div className="empty-state">
                        <HiBookOpen className="empty-icon" />
                        <h3>Aucun cours pour le moment</h3>
                        <p>Commencez votre parcours d'apprentissage</p>
                        <button className="student-primary-btn" onClick={() => navigate("/etudiant/courses")}>
                          Explorer les cours
                        </button>
                      </div>
                    ) : (
                      courses.slice(0, 3).map((course, index) => (
                        <div 
                          key={course.id} 
                          className="student-course-card"
                          onClick={() => navigate(`/etudiant/course/${course.id}`)}
                          style={{ animationDelay: `${index * 0.1}s` }}
                        >
                          <div className="course-card-icon">
                            <HiFolder />
                          </div>
                          <div className="course-card-details">
                            <h3 className="course-card-title">{course.title}</h3>
                            <p className="course-card-meta">
                              Par {course.instructor} • {course.completed_modules || 0}/{course.total_modules || 0} modules
                            </p>
                            <div className="course-card-progress-bar">
                              <div 
                                className="course-progress-fill" 
                                style={{ width: `${course.progress || 0}%` }}
                              ></div>
                            </div>
                          </div>
                          <div className="course-card-actions">
                            <button className="course-continue-btn">
                              <HiPlay /> Continuer
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                

                
              </div>

              {/* SIDEBAR DROITE */}
              <div className="student-sidebar-col">

                {/* To-Do rapide */}
                <div className="student-sidebar-card todos-quick-card">
                  <h3 className="sidebar-card-title">
                    <HiCheckCircle className="sidebar-title-icon" />
                    Tâches à faire
                  </h3>
                  <div className="todos-summary">
                    <div className="todo-stat">
                      <span className="todo-stat-value">{todosCount.pending}</span>
                      <span className="todo-stat-label">En attente</span>
                    </div>
                    <div className="todo-stat completed">
                      <span className="todo-stat-value">{todosCount.completed}</span>
                      <span className="todo-stat-label">Terminées</span>
                    </div>
                  </div>
                  <button className="view-todos-btn" onClick={() => navigate("/etudiant/todos")}>
                    Gérer mes tâches <HiChevronRight />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* FOOTER */}
        <Footer />
      </div>

      {/* AI Assistant Bubble */}
      <AIAssistantBubble />
    </div>
  );
}