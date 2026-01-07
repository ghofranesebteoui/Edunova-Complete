import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiAcademicCap,
  HiClipboardList,
  HiClock,
  HiCheckCircle,
  HiBadgeCheck,
  HiPlay,
  HiMenu,
  HiHome,
  HiBookOpen,
  HiChatAlt2,
  HiUser,
  HiX,
  HiLogout,
  HiDownload,
  HiSparkles,
  HiRefresh,
  HiTrendingUp,
  HiStar,
  HiSearch,
} from "react-icons/hi";
import { quizService } from "../../services/quizService";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import "../teacher/TeacherDashboard.css";
import "../dashboard-base.css";
import "./StudentDashboard.css";

export default function StudentQuizzes() {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [refreshing, setRefreshing] = useState(false);
  
  // États sidebar et profil
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadData();
    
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

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

  const logoutAndRedirect = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  const getInitials = () => {
    if (!user) return "ET";
    return `${(user.first_name || "").charAt(0)}${(user.last_name || "").charAt(0)}`.toUpperCase();
  };

  const getFullName = () => {
    if (!user) return "Étudiant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Étudiant";
  };

  const getEmail = () => user?.email || "etudiant@edunova.tn";

  const studentMenuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/etudiant" },
    { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/etudiant/courses" },
    { id: "assignments", label: "Quiz", icon: HiClipboardList, path: "/etudiant/quiz" },
    { id: "todos", label: "To-Do Liste", icon: HiCheckCircle, path: "/etudiant/todos" },
    { id: "messaging", label: "Messagerie", icon: HiChatAlt2, path: "/etudiant/messages" },
  ];

  const loadData = async () => {
    try {
      setRefreshing(true);
      const [quizzesData, badgesData] = await Promise.all([
        quizService.getAll(),
        quizService.getBadges(),
      ]);
      setQuizzes(quizzesData || []);
      setBadges(badgesData || []);
    } catch (err) {
      console.error("Erreur:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Calculs des statistiques
  const completedQuizzes = quizzes.filter(q => q.status === "completed" && q.score !== null && q.score !== undefined);
  const availableQuizzes = quizzes.filter(q => q.status !== "completed");
  
  // Calcul de la moyenne avec gestion des valeurs nulles
  const averageScore = completedQuizzes.length > 0 
    ? Math.round(completedQuizzes.reduce((acc, q) => {
        const score = parseFloat(q.score) || 0;
        return acc + score;
      }, 0) / completedQuizzes.length)
    : 0;

  // Filtrage des quiz
  const getFilteredQuizzes = () => {
    let filtered = [...quizzes];
    
    // Filtre par recherche
    if (searchTerm) {
      filtered = filtered.filter(q => 
        q.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.course_title?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Filtre par onglet
    if (activeTab === "available") {
      filtered = filtered.filter(q => q.status !== "completed");
    } else if (activeTab === "completed") {
      filtered = filtered.filter(q => q.status === "completed");
    }
    
    return filtered;
  };

  const filteredQuizzes = getFilteredQuizzes();

  // Badges à débloquer (hardcodés pour l'exemple)
  const allBadges = [
    { id: 1, name: "First Steps", description: "Complete your first quiz", color: "#4CAF50", criteria: "1 quiz" },
    { id: 2, name: "Quiz Master", description: "Complete 5 quizzes", color: "#2196F3", criteria: "5 quiz" },
    { id: 3, name: "Quiz Legend", description: "Complete 10 quizzes", color: "#9C27B0", criteria: "10 quiz" },
    { id: 4, name: "Perfect Score", description: "Get 100% on any quiz", color: "#FFD700", criteria: "100%" },
    { id: 5, name: "High Achiever", description: "Maintain 90% average", color: "#FF9800", criteria: "≥90%" },
  ];

  const lockedBadges = allBadges.filter(
    badge => !badges.some(earned => earned.badge_id === badge.id || earned.id === badge.id)
  );

  const getStatusBadge = (quiz) => {
    if (quiz.status === "completed") {
      return (
        <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-medium">
          Complété - {quiz.score}%
        </span>
      );
    }
    return (
      <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-medium">
        Disponible
      </span>
    );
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
          {studentMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`sidebar-nav-item ${item.id === "assignments" ? "active" : ""}`}
                onClick={() => {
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
                    <button className="profile-dropdown-item" onClick={() => { setProfileMenuOpen(false); navigate("/profile/student"); }}>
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

        {/* CONTENU PRINCIPAL */}
        <main className="student-main-content">
          <div className="student-container">
            {/* Page Header moderne */}
            <div className="page-header" style={{ marginBottom: "1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{
                  width: "56px",
                  height: "56px",
                  background: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
                  borderRadius: "1rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 12px rgba(124, 58, 237, 0.3)"
                }}>
                  <HiClipboardList style={{ fontSize: "1.75rem", color: "white" }} />
                </div>
                <div>
                  <h1 style={{ fontSize: "1.75rem", fontWeight: "700", color: "#1e293b", marginBottom: "0.25rem" }}>
                    Mes Quiz
                  </h1>
                  <p style={{ fontSize: "0.95rem", color: "#64748b" }}>
                    Testez vos connaissances et gagnez des badges
                  </p>
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="student-stats-grid" style={{ marginBottom: "1.5rem" }}>
              <div className="student-stat-card" style={{ padding: "1rem" }}>
                <div style={{ 
                  width: "32px", 
                  height: "32px", 
                  borderRadius: "0.5rem", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center",
                  background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
                  marginBottom: "0.5rem"
                }}>
                  <HiClipboardList style={{ fontSize: "1rem", color: "white" }} />
                </div>
                <div>
                  <span style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{quizzes.length}</span>
                  <span style={{ fontSize: "0.8rem", color: "#64748b", marginLeft: "0.25rem" }}>Quiz total</span>
                </div>
              </div>
              
              <div className="student-stat-card" style={{ padding: "1rem" }}>
                <div style={{ 
                  width: "32px", 
                  height: "32px", 
                  borderRadius: "0.5rem", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center",
                  background: "linear-gradient(135deg, #10b981, #059669)",
                  marginBottom: "0.5rem"
                }}>
                  <HiCheckCircle style={{ fontSize: "1rem", color: "white" }} />
                </div>
                <div>
                  <span style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{completedQuizzes.length}</span>
                  <span style={{ fontSize: "0.8rem", color: "#64748b", marginLeft: "0.25rem" }}>Quiz complétés</span>
                </div>
              </div>
              
              <div className="student-stat-card" style={{ padding: "1rem" }}>
                <div style={{ 
                  width: "32px", 
                  height: "32px", 
                  borderRadius: "0.5rem", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center",
                  background: averageScore >= 80 
                    ? "linear-gradient(135deg, #10b981, #059669)"
                    : averageScore >= 60 
                      ? "linear-gradient(135deg, #f59e0b, #d97706)"
                      : "linear-gradient(135deg, #ef4444, #dc2626)",
                  marginBottom: "0.5rem"
                }}>
                  <HiTrendingUp style={{ fontSize: "1rem", color: "white" }} />
                </div>
                <div>
                  <span style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>
                    {completedQuizzes.length > 0 ? `${averageScore}%` : "N/A"}
                  </span>
                  <span style={{ fontSize: "0.8rem", color: "#64748b", marginLeft: "0.25rem" }}>
                    Score moyen
                  </span>
                  {completedQuizzes.length > 0 && (
                    <div style={{ fontSize: "0.7rem", color: "#94a3b8", marginTop: "0.25rem" }}>
                      Sur {completedQuizzes.length} quiz
                    </div>
                  )}
                </div>
              </div>
              
              <div className="student-stat-card" style={{ padding: "1rem" }}>
                <div style={{ 
                  width: "32px", 
                  height: "32px", 
                  borderRadius: "0.5rem", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center",
                  background: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
                  marginBottom: "0.5rem"
                }}>
                  <HiBadgeCheck style={{ fontSize: "1rem", color: "white" }} />
                </div>
                <div>
                  <span style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{badges.length}</span>
                  <span style={{ fontSize: "0.8rem", color: "#64748b", marginLeft: "0.25rem" }}>Badges gagnés</span>
                </div>
              </div>
            </div>

            {/* Search & Filter Bar - Nouvelle structure */}
            <div className="student-content-card" style={{ 
              padding: "1rem 1.25rem", 
              marginBottom: "1.5rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
              flexWrap: "wrap"
            }}>
              {/* Search */}
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                background: "#f8fafc",
                padding: "0.65rem 1rem",
                borderRadius: "0.5rem",
                border: "1px solid #e2e8f0",
                flex: "1",
                maxWidth: "320px",
                minWidth: "200px"
              }}>
                <HiSearch style={{ color: "#94a3b8", fontSize: "1.1rem" }} />
                <input
                  type="text"
                  placeholder="Rechercher un quiz..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    border: "none",
                    outline: "none",
                    width: "100%",
                    fontSize: "0.875rem",
                    color: "#1e293b",
                    background: "transparent"
                  }}
                />
              </div>
              
              {/* Tabs */}
              <div style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: "0.5rem",
                background: "#f1f5f9",
                padding: "0.35rem",
                borderRadius: "0.5rem"
              }}>
                <button 
                  onClick={() => setActiveTab("all")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    padding: "0.5rem 0.85rem",
                    border: "none",
                    borderRadius: "0.375rem",
                    fontSize: "0.8rem",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    background: activeTab === "all" ? "white" : "transparent",
                    color: activeTab === "all" ? "#7c3aed" : "#64748b",
                    boxShadow: activeTab === "all" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                  }}
                >
                  <HiClipboardList style={{ fontSize: "0.9rem" }} />
                  Tous ({quizzes.length})
                </button>
                <button 
                  onClick={() => setActiveTab("available")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    padding: "0.5rem 0.85rem",
                    border: "none",
                    borderRadius: "0.375rem",
                    fontSize: "0.8rem",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    background: activeTab === "available" ? "white" : "transparent",
                    color: activeTab === "available" ? "#3b82f6" : "#64748b",
                    boxShadow: activeTab === "available" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                  }}
                >
                  <HiPlay style={{ fontSize: "0.9rem" }} />
                  Disponibles ({availableQuizzes.length})
                </button>
                <button 
                  onClick={() => setActiveTab("completed")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    padding: "0.5rem 0.85rem",
                    border: "none",
                    borderRadius: "0.375rem",
                    fontSize: "0.8rem",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    background: activeTab === "completed" ? "white" : "transparent",
                    color: activeTab === "completed" ? "#10b981" : "#64748b",
                    boxShadow: activeTab === "completed" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                  }}
                >
                  <HiCheckCircle style={{ fontSize: "0.9rem" }} />
                  Complétés ({completedQuizzes.length})
                </button>
              </div>
            </div>

            {/* Layout en 2 colonnes : Quiz à gauche, Badges à droite */}
            <div style={{ 
              display: "grid", 
              gridTemplateColumns: "1fr 360px", 
              gap: "2rem",
              alignItems: "start"
            }}>
              {/* COLONNE GAUCHE - QUIZ */}
              <div>
                {loading ? (
                  <div className="student-content-card" style={{ textAlign: "center", padding: "3rem" }}>
                    <div className="animate-spin" style={{ 
                      width: "40px", 
                      height: "40px", 
                      border: "3px solid #e2e8f0", 
                      borderTopColor: "#7c3aed",
                      borderRadius: "50%",
                      margin: "0 auto 1rem"
                    }}></div>
                    <p style={{ color: "#64748b" }}>Chargement des quiz...</p>
                  </div>
                ) : filteredQuizzes.length === 0 ? (
                  <div className="student-content-card" style={{ textAlign: "center", padding: "3rem" }}>
                    <div style={{
                      width: "80px",
                      height: "80px",
                      background: "#f1f5f9",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 1.5rem",
                      fontSize: "2.5rem",
                      color: "#94a3b8"
                    }}>
                      <HiClipboardList />
                    </div>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: "600", color: "#1e293b", marginBottom: "0.5rem" }}>
                      {searchTerm ? "Aucun résultat" : "Aucun quiz disponible"}
                    </h3>
                    <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
                      {searchTerm 
                        ? "Essayez avec d'autres mots-clés"
                        : "Vos enseignants n'ont pas encore créé de quiz."}
                    </p>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    {filteredQuizzes.map((quiz) => (
                      <div 
                        key={quiz.id} 
                        className="student-content-card"
                        style={{ cursor: "pointer", transition: "all 0.2s" }}
                        onClick={() => navigate(`/etudiant/quiz/${quiz.id}`)}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = "translateY(-2px)";
                          e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = "translateY(0)";
                          e.currentTarget.style.boxShadow = "";
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "start", gap: "1rem" }}>
                          {/* Quiz Icon */}
                          <div style={{
                            width: "48px",
                            height: "48px",
                            minWidth: "48px",
                            background: quiz.status === "completed" 
                              ? "linear-gradient(135deg, #10b981, #059669)" 
                              : "linear-gradient(135deg, #3b82f6, #1d4ed8)",
                            borderRadius: "0.75rem",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "white",
                            fontSize: "1.5rem"
                          }}>
                            {quiz.status === "completed" ? <HiCheckCircle /> : <HiClipboardList />}
                          </div>
                          
                          {/* Quiz Info */}
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
                              <h3 style={{ fontSize: "1.05rem", fontWeight: "600", color: "#1e293b" }}>
                                {quiz.title}
                              </h3>
                              {getStatusBadge(quiz)}
                            </div>
                            
                            <p style={{ fontSize: "0.85rem", color: "#7c3aed", fontWeight: "500", marginBottom: "0.5rem" }}>
                              {quiz.course_title}
                            </p>
                            
                            {quiz.description && (
                              <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: "0.75rem" }}>
                                {quiz.description}
                              </p>
                            )}
                            
                            <div style={{ display: "flex", alignItems: "center", gap: "1.5rem", flexWrap: "wrap" }}>
                              {quiz.due_date && (
                                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem", color: "#64748b" }}>
                                  <HiClock style={{ color: "#f59e0b" }} />
                                  <span>Échéance: {new Date(quiz.due_date).toLocaleDateString('fr-FR')}</span>
                                </div>
                              )}
                              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem", color: "#64748b" }}>
                                <HiStar style={{ color: "#8b5cf6" }} />
                                <span>{quiz.total_points} points</span>
                              </div>
                            </div>
                          </div>
                          
                          {/* Action Button */}
                          <button
                            onClick={(e) => { e.stopPropagation(); navigate(`/etudiant/quiz/${quiz.id}`); }}
                            style={{
                              padding: "0.75rem 1.25rem",
                              background: quiz.status === "completed" 
                                ? "#f1f5f9" 
                                : "linear-gradient(135deg, #7c3aed, #6d28d9)",
                              color: quiz.status === "completed" ? "#64748b" : "white",
                              border: "none",
                              borderRadius: "0.75rem",
                              fontSize: "0.875rem",
                              fontWeight: "600",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                              transition: "all 0.2s"
                            }}
                          >
                            {quiz.status === "completed" ? (
                              <>Voir résultats</>
                            ) : (
                              <><HiPlay /> Commencer</>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* COLONNE DROITE - BADGES */}
              <div style={{ position: "sticky", top: "2rem" }}>
                {/* Badges Section */}
                {badges.length > 0 && (
                  <div className="student-content-card" style={{ marginBottom: "1.5rem" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                      <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "#1e293b", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <span style={{ fontSize: "1.25rem" }}>🏆</span> Mes Badges
                      </h3>
                      <span style={{ fontSize: "0.8rem", color: "#64748b", background: "#f1f5f9", padding: "0.25rem 0.75rem", borderRadius: "1rem" }}>
                        {badges.length} débloqué{badges.length > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      {badges.map((badge, index) => (
                        <div 
                          key={badge.id} 
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.75rem",
                            padding: "0.75rem",
                            borderRadius: "0.75rem",
                            border: `2px solid ${badge.color}20`,
                            background: `linear-gradient(135deg, ${badge.color}08 0%, ${badge.color}05 100%)`,
                            transition: "all 0.2s ease",
                            cursor: "pointer"
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "translateX(4px)";
                            e.currentTarget.style.borderColor = badge.color;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateX(0)";
                            e.currentTarget.style.borderColor = `${badge.color}20`;
                          }}
                        >
                          <div style={{
                            width: "40px",
                            height: "40px",
                            minWidth: "40px",
                            background: `linear-gradient(135deg, ${badge.color}, ${badge.color}cc)`,
                            borderRadius: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "1.25rem",
                            color: "white",
                            boxShadow: `0 2px 8px ${badge.color}40`
                          }}>
                            <HiBadgeCheck />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <h4 style={{ fontSize: "0.85rem", fontWeight: "600", color: "#1e293b", marginBottom: "0.15rem" }}>
                              {badge.name}
                            </h4>
                            <p style={{ fontSize: "0.75rem", color: "#64748b" }}>
                              {badge.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Locked Badges Section */}
                {lockedBadges.length > 0 && (
                  <div className="student-content-card">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                      <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "#1e293b", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <span style={{ fontSize: "1.25rem" }}>🔒</span> À débloquer
                      </h3>
                      <span style={{ fontSize: "0.8rem", color: "#64748b", background: "#f1f5f9", padding: "0.25rem 0.75rem", borderRadius: "1rem" }}>
                        {lockedBadges.length} restant{lockedBadges.length > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      {lockedBadges.map((badge) => (
                        <div 
                          key={badge.id} 
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.75rem",
                            padding: "0.75rem",
                            borderRadius: "0.75rem",
                            border: "2px dashed #e2e8f0",
                            background: "#f8fafc",
                            opacity: 0.8,
                            transition: "all 0.2s ease"
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.opacity = "1";
                            e.currentTarget.style.borderColor = "#cbd5e1";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.opacity = "0.8";
                            e.currentTarget.style.borderColor = "#e2e8f0";
                          }}
                        >
                          <div style={{
                            width: "40px",
                            height: "40px",
                            minWidth: "40px",
                            background: "#e2e8f0",
                            borderRadius: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "1.25rem",
                            color: "#94a3b8",
                            position: "relative"
                          }}>
                            <HiBadgeCheck />
                            <span style={{
                              position: "absolute",
                              bottom: "-2px",
                              right: "-2px",
                              fontSize: "0.7rem"
                            }}>🔒</span>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <h4 style={{ fontSize: "0.85rem", fontWeight: "600", color: "#64748b", marginBottom: "0.15rem" }}>
                              {badge.name}
                            </h4>
                            <p style={{ fontSize: "0.7rem", color: "#94a3b8" }}>
                              🎯 {badge.criteria}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* CSS Animations */}
            <style>{`
              @media (max-width: 1024px) {
                .student-container > div {
                  grid-template-columns: 1fr !important;
                }
              }
              
              .animate-spin {
                animation: spin 1s linear infinite;
              }
              
              @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
            `}</style>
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
