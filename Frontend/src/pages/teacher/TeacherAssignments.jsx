import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiMenu,
  HiHome,
  HiBookOpen,
  HiClipboardList,
  HiCheckCircle,
  HiChatAlt2,
  HiUser,
  HiLogout,
  HiX,
  HiAcademicCap,
  HiPlus,
  HiUsers,
  HiClock,
  HiDocumentText,
  HiChartBar,
  HiCalendar,
  HiTrendingUp,
  HiPlay,
  HiSearch,
  HiFilter,
  HiSparkles,
  HiPencil,
  HiTrash,
} from "react-icons/hi";
import { assignmentService } from "../../services/assignmentService";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import "./TeacherDashboard.css";

export default function TeacherAssignments() {
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadAssignments();
    
    const loadUserProfile = async () => {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (err) {
          console.error("Erreur parsing user", err);
        }
      }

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

  const getFullName = () => {
    if (!user) return "Enseignant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Enseignant";
  };

  const getEmail = () => user?.email || "enseignant@edunova.tn";

  const teacherMenuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/enseignant" },
    { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/enseignant/courses" },
    { id: "assignments", label: "Quiz", icon: HiClipboardList, path: "/enseignant/assignments" },
    { id: "planning", label: "Sessions", icon: HiCalendar, path: "/enseignant/planning" },
    { id: "messaging", label: "Messagerie", icon: HiChatAlt2, path: "/enseignant/messaging" },
    { id: "statistics", label: "Statistiques", icon: HiChartBar, path: "/enseignant/statistics" },
    { id: "resources", label: "Ressources", icon: HiDocumentText, path: "/enseignant/resources" },
  ];

  const loadAssignments = async () => {
    try {
      const data = await assignmentService.getAll();
      setAssignments(data || []);
    } catch (err) {
      console.error("Erreur:", err);
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuiz = async (e, quizId, quizTitle) => {
    e.stopPropagation();
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer le quiz "${quizTitle}" ? Cette action est irréversible.`)) {
      return;
    }
    
    try {
      await assignmentService.delete(quizId);
      setAssignments(prev => prev.filter(a => a.id !== quizId));
    } catch (err) {
      console.error("Erreur lors de la suppression:", err);
      alert("Erreur lors de la suppression du quiz");
    }
  };

  const handleEditQuiz = (e, quizId) => {
    e.stopPropagation();
    navigate(`/enseignant/quiz/${quizId}/edit`);
  };

  const filteredAssignments = assignments.filter((assignment) => {
    const matchesSearch = assignment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (assignment.course_title || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === "all") return matchesSearch;
    if (filterStatus === "active") return matchesSearch && new Date(assignment.due_date) > new Date();
    if (filterStatus === "expired") return matchesSearch && new Date(assignment.due_date) <= new Date();
    
    return matchesSearch;
  });

  const totalSubmissions = assignments.reduce((sum, a) => sum + (a.total_submissions || 0), 0);
  const totalGraded = assignments.reduce((sum, a) => sum + (a.graded_submissions || 0), 0);
  const activeQuizzes = assignments.filter(a => new Date(a.due_date) > new Date()).length;

  return (
    <div className={`teacher-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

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

        <div className="sidebar-quick-actions">
          <div className="sidebar-section-title">Actions rapides</div>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/enseignant/quiz/create"); }}>
            <HiPlus className="sidebar-nav-icon" />
            <span>Créer un quiz</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/enseignant/resources"); }}>
            <HiDocumentText className="sidebar-nav-icon" />
            <span>Ressources</span>
          </button>
        </div>

        <div className="sidebar-footer">
          <button className="sidebar-nav-item logout-item" onClick={logoutAndRedirect}>
            <HiLogout className="sidebar-nav-icon" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      <div className="main-content-wrapper">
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

        <main className="student-main-content">
          <div className="student-container">
            {/* Page Header */}
            <div className="page-header" style={{ marginBottom: "2rem" }}>
              <div className="page-header-left">
                <h1 className="page-main-title" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <HiClipboardList style={{ color: "#7c3aed" }} />
                  Gestion des Quiz
                </h1>
                <p className="page-main-subtitle" style={{ color: "#64748b", marginTop: "0.5rem", marginBottom: "1rem" }}>
                  Créez et gérez vos quiz avec correction automatique
                </p>
              </div>
              <div className="page-header-actions">
                <button
                  onClick={() => navigate("/enseignant/quiz/create")}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '500',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <HiPlus />
                  Créer un quiz
                </button>
              </div>
            </div>

            {/* STATISTIQUES */}
            {!loading && assignments.length > 0 && (
              <div style={{ 
                display: "grid", 
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", 
                gap: "1rem", 
                marginBottom: "1.5rem" 
              }}>
                <div className="student-content-card" style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: "1rem", 
                  padding: "1rem 1.5rem" 
                }}>
                  <div style={{ 
                    background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)", 
                    borderRadius: "12px", 
                    padding: "0.75rem",
                    color: "white"
                  }}>
                    <HiClipboardList size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Total Quiz</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{assignments.length}</p>
                  </div>
                </div>
                <div className="student-content-card" style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: "1rem", 
                  padding: "1rem 1.5rem" 
                }}>
                  <div style={{ 
                    background: "linear-gradient(135deg, #10b981 0%, #34d399 100%)", 
                    borderRadius: "12px", 
                    padding: "0.75rem",
                    color: "white"
                  }}>
                    <HiPlay size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Actifs</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{activeQuizzes}</p>
                  </div>
                </div>
                <div className="student-content-card" style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: "1rem", 
                  padding: "1rem 1.5rem" 
                }}>
                  <div style={{ 
                    background: "linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)", 
                    borderRadius: "12px", 
                    padding: "0.75rem",
                    color: "white"
                  }}>
                    <HiUsers size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Soumissions</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{totalSubmissions}</p>
                  </div>
                </div>
                <div className="student-content-card" style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: "1rem", 
                  padding: "1rem 1.5rem" 
                }}>
                  <div style={{ 
                    background: "linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)", 
                    borderRadius: "12px", 
                    padding: "0.75rem",
                    color: "white"
                  }}>
                    <HiCheckCircle size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Corrigés</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{totalGraded}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Barre de recherche et filtres */}
            <div style={{ 
              display: 'flex', 
              gap: '1rem', 
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
              alignItems: 'center'
            }}>
              <div style={{ 
                flex: '1', 
                minWidth: '250px',
                position: 'relative'
              }}>
                <HiSearch style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#94a3b8',
                  fontSize: '1.25rem'
                }} />
                <input
                  type="text"
                  placeholder="Rechercher un quiz..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.875rem 1rem 0.875rem 3rem',
                    border: '2px solid #e2e8f0',
                    borderRadius: '12px',
                    fontSize: '0.95rem',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#7c3aed'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>

              <div style={{ 
                display: 'flex', 
                gap: '0.5rem', 
                alignItems: 'center',
                background: 'white',
                padding: '0.5rem 1rem',
                borderRadius: '12px',
                border: '2px solid #e2e8f0'
              }}>
                <HiFilter style={{ color: '#7c3aed', fontSize: '1.25rem' }} />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  style={{
                    padding: '0.5rem',
                    border: 'none',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    outline: 'none',
                    background: 'transparent',
                    color: '#475569',
                    fontWeight: '500'
                  }}
                >
                  <option value="all">📚 Tous les quiz</option>
                  <option value="active">✅ Actifs</option>
                  <option value="expired">⏰ Expirés</option>
                </select>
              </div>
            </div>

            {/* Liste des quiz */}
            <div className="student-content-card">
              {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                  <p>Chargement des quiz...</p>
                </div>
              ) : filteredAssignments.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                  <HiClipboardList style={{ fontSize: '4rem', color: '#cbd5e1', margin: '0 auto 1rem' }} />
                  <p style={{ fontSize: '1.1rem', color: '#64748b' }}>
                    {searchTerm || filterStatus !== "all" 
                      ? "Aucun quiz ne correspond à votre recherche"
                      : "Vous n'avez créé aucun quiz pour le moment"}
                  </p>
                  {!searchTerm && filterStatus === "all" && (
                    <button
                      onClick={() => navigate("/enseignant/quiz/create")}
                      style={{
                        marginTop: '1rem',
                        padding: '0.75rem 1.5rem',
                        background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '500'
                      }}
                    >
                      <HiPlus style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                      Créer votre premier quiz
                    </button>
                  )}
                </div>
              ) : (
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: '1.25rem'
                }}>
                  {filteredAssignments.map((assignment, index) => {
                    const colors = [
                      { bg: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)', light: '#f3e8ff' },
                      { bg: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)', light: '#dbeafe' },
                      { bg: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)', light: '#d1fae5' },
                      { bg: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)', light: '#fef3c7' },
                      { bg: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)', light: '#fce7f3' },
                      { bg: 'linear-gradient(135deg, #06b6d4 0%, #22d3ee 100%)', light: '#cffafe' },
                    ];
                    const colorSet = colors[index % colors.length];
                    const isExpired = new Date(assignment.due_date) <= new Date();
                    
                    return (
                      <div 
                        key={assignment.id} 
                        className="course-card-enhanced"
                        onClick={() => navigate(`/enseignant/quiz/${assignment.id}`)}
                      >
                        {/* Header avec dégradé */}
                        <div className="course-card-header" style={{ background: colorSet.bg }}>
                          <div className="course-card-header-content">
                            <HiClipboardList className="course-header-icon" />
                            <span className="course-progress-badge-top">
                              {assignment.total_submissions || 0} 📝
                            </span>
                          </div>
                        </div>
                        
                        {/* Corps de la carte */}
                        <div className="course-card-body">
                          <h3 className="course-card-title-enhanced">{assignment.title}</h3>
                          <p className="course-card-instructor">
                            <HiBookOpen className="instructor-icon" />
                            {assignment.course_title || 'Cours non spécifié'}
                          </p>
                          
                          {/* Informations */}
                          <div className="course-progress-section">
                            <div className="progress-header">
                              <span className="progress-label">
                                <HiClock style={{ display: 'inline', marginRight: '0.25rem' }} />
                                Échéance
                              </span>
                              <span className="progress-value">
                                {assignment.due_date ? new Date(assignment.due_date).toLocaleDateString('fr-FR') : 'Aucune'}
                              </span>
                            </div>
                            <div className="progress-header" style={{ marginTop: '0.5rem' }}>
                              <span className="progress-label">
                                <HiCheckCircle style={{ display: 'inline', marginRight: '0.25rem' }} />
                                Corrigés
                              </span>
                              <span className="progress-value">
                                {assignment.graded_submissions || 0} / {assignment.total_submissions || 0}
                              </span>
                            </div>
                            {(assignment.graded_submissions || 0) > 0 && (assignment.total_submissions || 0) > 0 && (
                              <div className="progress-bar-enhanced" style={{ marginTop: '0.5rem' }}>
                                <div 
                                  className="progress-fill-enhanced" 
                                  style={{ 
                                    width: `${Math.round((assignment.graded_submissions / assignment.total_submissions) * 100)}%`,
                                    background: colorSet.bg
                                  }}
                                ></div>
                              </div>
                            )}
                          </div>
                          
                          {/* Footer */}
                          <div className="course-card-footer-enhanced" style={{ flexDirection: 'column', gap: '0.75rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                              <span className={`course-status-badge ${isExpired ? 'not-started' : 'in-progress'}`}>
                                {isExpired ? "⏰ Expiré" : "✅ Actif"}
                              </span>
                              <button 
                                className="course-continue-btn-enhanced" 
                                style={{ background: colorSet.bg }}
                                onClick={(e) => { e.stopPropagation(); navigate(`/enseignant/quiz/${assignment.id}`); }}
                              >
                                <HiPlay /> Résultats
                              </button>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                              <button 
                                onClick={(e) => handleEditQuiz(e, assignment.id)}
                                style={{
                                  flex: 1,
                                  padding: '0.5rem',
                                  background: '#f1f5f9',
                                  border: '1px solid #e2e8f0',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '0.5rem',
                                  color: '#475569',
                                  fontSize: '0.85rem',
                                  fontWeight: '500',
                                  transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => { e.target.style.background = '#7c3aed'; e.target.style.color = 'white'; }}
                                onMouseLeave={(e) => { e.target.style.background = '#f1f5f9'; e.target.style.color = '#475569'; }}
                              >
                                <HiPencil /> Modifier
                              </button>
                              <button 
                                onClick={(e) => handleDeleteQuiz(e, assignment.id, assignment.title)}
                                style={{
                                  flex: 1,
                                  padding: '0.5rem',
                                  background: '#fef2f2',
                                  border: '1px solid #fecaca',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '0.5rem',
                                  color: '#dc2626',
                                  fontSize: '0.85rem',
                                  fontWeight: '500',
                                  transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => { e.target.style.background = '#dc2626'; e.target.style.color = 'white'; }}
                                onMouseLeave={(e) => { e.target.style.background = '#fef2f2'; e.target.style.color = '#dc2626'; }}
                              >
                                <HiTrash /> Supprimer
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Conseils */}
            <div className="student-content-card" style={{ marginTop: "1.5rem" }}>
              <h3 style={{ 
                fontSize: "1.1rem", 
                fontWeight: "600", 
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem"
              }}>
                💡 Conseils pour créer de bons quiz
              </h3>
              <div style={{ 
                display: "grid", 
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
                gap: "1rem" 
              }}>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>🎯</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Définissez des objectifs clairs pour chaque quiz</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>⏰</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Fixez des échéances réalistes</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>📊</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Analysez les résultats pour améliorer vos cours</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>✨</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Variez les types de questions</p>
                </div>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
      
      <AIAssistantBubble />
    </div>
  );
}
