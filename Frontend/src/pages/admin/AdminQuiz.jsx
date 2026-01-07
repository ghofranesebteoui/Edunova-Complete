import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiMenu,
  HiHome,
  HiUserGroup,
  HiBookOpen,
  HiClipboardCheck,
  HiChartBar,
  HiCog,
  HiLogout,
  HiX,
  HiAcademicCap,
  HiSearch,
  HiBell,
  HiUser,
  HiEye,
  HiPencil,
  HiTrash,
  HiPlus,
  HiClock,
  HiUsers,
  HiStar,
  HiCalendar,
  HiFilter,
  HiDownload,
  HiRefresh,
  HiPlay,
  HiCheckCircle,
  HiTrendingUp,
  HiSparkles,
  HiExclamationCircle,
  HiFolder,
  HiChevronLeft,
  HiChevronRight,
  HiQuestionMarkCircle,
  HiChatAlt2,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import adminService from "../../services/adminService";

export default function AdminQuiz({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("quiz");
  const [user, setUser] = useState(null);
  
  // États pour les quiz
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [activeTab, setActiveTab] = useState("all");
  
  // États pour la suppression
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [quizToDelete, setQuizToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  
  // États pour les filtres
  const [filters, setFilters] = useState({
    page: 1,
    limit: 12,
    search: '',
    sortBy: 'created_at',
    sortOrder: 'DESC'
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalQuizzes: 0,
    hasNext: false,
    hasPrev: false
  });

  const logoutAndRedirect = () => {
    handleLogout();
    navigate("/login");
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

  // Menu spécifique Admin
  const adminMenuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/admin/dashboard" },
    { id: "users", label: "Utilisateurs", icon: HiUserGroup, path: "/admin/users" },
    { id: "courses", label: "Cours", icon: HiBookOpen, path: "/admin/courses" },
    { id: "quiz", label: "Quiz", icon: HiQuestionMarkCircle, path: "/admin/quiz" },
    { id: "messaging", label: "Messagerie", icon: HiChatAlt2, path: "/admin/messaging" },
    { id: "statistics", label: "Statistiques", icon: HiChartBar, path: "/admin/statistics" },
    { id: "settings", label: "Paramètres", icon: HiCog, path: "/admin/settings" },
  ];

  const handleMenuClick = (item) => {
    setActiveMenu(item.id);
    setSidebarOpen(false);
    if (item.path) {
      navigate(item.path);
    }
  };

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

  // Charger l'utilisateur depuis localStorage
  useEffect(() => {
    const loadUserProfile = async () => {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (error) {
          console.error("Erreur parsing utilisateur:", error);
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

  // Charger les quiz
  const loadQuizzes = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page: filters.page,
        limit: filters.limit,
        search: searchTerm,
        status: filterStatus === "all" ? "" : filterStatus,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder
      };

      console.log('❓ Chargement des quiz avec params:', params);
      const response = await adminService.getAllQuizzes(params);
      console.log('✅ Réponse reçue:', response);
      
      setQuizzes(response.quizzes || []);
      setPagination({
        currentPage: response.pagination?.currentPage || 1,
        totalPages: response.pagination?.totalPages || 1,
        totalQuizzes: response.pagination?.totalQuizzes || 0,
        hasNext: response.pagination?.hasNext || false,
        hasPrev: response.pagination?.hasPrev || false
      });

    } catch (error) {
      console.error('❌ Erreur chargement quiz:', error);
      setError(error.message);
      setQuizzes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuizzes();
  }, [filters, searchTerm]);

  // Fonction pour supprimer un quiz
  const handleDeleteQuiz = (quizId, quizTitle) => {
    setQuizToDelete({ id: quizId, title: quizTitle });
    setShowDeleteModal(true);
  };

  const confirmDeleteQuiz = async () => {
    if (!quizToDelete) return;
    
    try {
      setDeleting(true);
      await adminService.deleteQuiz(quizToDelete.id);
      setShowDeleteModal(false);
      setQuizToDelete(null);
      loadQuizzes(); // Recharger la liste
    } catch (err) {
      console.error("Erreur suppression quiz:", err);
      setError("Erreur lors de la suppression du quiz");
    } finally {
      setDeleting(false);
    }
  };

  // Touche Escape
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
    if (!user) return "AD";
    const firstName = user.first_name || "";
    const lastName = user.last_name || "";
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getFullName = () => {
    if (!user) return "Administrateur Système";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Administrateur";
  };

  const getEmail = () => {
    if (!user) return "admin@edunova.tn";
    return user.email || "admin@edunova.tn";
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Non spécifié';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handlePageChange = (newPage) => {
    setFilters(prev => ({
      ...prev,
      page: newPage
    }));
  };

  const filteredQuizzes = quizzes.filter((quiz) => {
    const matchesSearch = quiz.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.instructor_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.course_title?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === "all") return matchesSearch;
    if (filterStatus === "active") return matchesSearch && quiz.is_active;
    if (filterStatus === "inactive") return matchesSearch && !quiz.is_active;
    
    return matchesSearch;
  });

  return (
    <div className={`student-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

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
          {adminMenuItems.map((item) => {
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

        <div className="sidebar-quick-actions">
          <div className="sidebar-section-title">Actions rapides</div>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/admin/quiz/create"); }}>
            <HiPlus className="sidebar-nav-icon" />
            <span>Créer un quiz</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/admin/quiz/analytics"); }}>
            <HiTrendingUp className="sidebar-nav-icon" />
            <span>Voir statistiques</span>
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
                    <button className="profile-dropdown-item" onClick={() => navigate("/profile/admin")}>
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

        <main className="student-main-content">
          <div className="student-container">
            <div className="page-header" style={{ marginBottom: "1.5rem" }}>
              <div className="page-header-left">
                <h1 className="page-main-title" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <HiQuestionMarkCircle style={{ color: "#7c3aed" }} />
                  Gestion des Quiz
                </h1>
                <p className="page-main-subtitle" style={{ color: "#64748b", marginTop: "0.25rem" }}>
                  Gérez tous les quiz et évaluations de la plateforme
                </p>
              </div>
            </div>

            {!loading && quizzes.length > 0 && (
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
                    <HiQuestionMarkCircle size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Total Quiz</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{pagination.totalQuizzes}</p>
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
                    <HiCheckCircle size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Actifs</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>
                      {quizzes.filter(q => q.is_active).length}
                    </p>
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
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Tentatives</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>
                      {quizzes.reduce((sum, q) => sum + (q.attempts_count || 0), 0)}
                    </p>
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
                    <HiStar size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Score Moyen</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>
                      {quizzes.length > 0 ? Math.round(quizzes.reduce((sum, q) => sum + (q.average_score || 0), 0) / quizzes.length) : 0}%
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div style={{ 
              display: 'flex', 
              gap: '0.75rem', 
              marginBottom: '1.5rem',
              background: '#f1f5f9',
              padding: '0.5rem',
              borderRadius: '12px',
              width: 'fit-content'
            }}>
              <button
                onClick={() => setActiveTab("all")}
                style={{
                  padding: '0.75rem 1.5rem',
                  border: 'none',
                  background: activeTab === "all" ? 'white' : 'transparent',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  color: activeTab === "all" ? '#7c3aed' : '#64748b',
                  borderRadius: '8px',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: activeTab === "all" ? '0 2px 8px rgba(0,0,0,0.1)' : 'none'
                }}
              >
                <HiQuestionMarkCircle />
                Tous les quiz ({pagination.totalQuizzes})
              </button>
              <button
                onClick={() => setActiveTab("manage")}
                style={{
                  padding: '0.75rem 1.5rem',
                  border: 'none',
                  background: activeTab === "manage" ? 'white' : 'transparent',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  color: activeTab === "manage" ? '#7c3aed' : '#64748b',
                  borderRadius: '8px',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: activeTab === "manage" ? '0 2px 8px rgba(0,0,0,0.1)' : 'none'
                }}
              >
                <HiCog />
                Gestion avancée
              </button>
            </div>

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
                  placeholder="Rechercher un quiz, enseignant ou cours..."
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
                  <option value="all">❓ Tous les quiz</option>
                  <option value="active">✅ Quiz actifs</option>
                  <option value="inactive">⏸️ Quiz inactifs</option>
                </select>
              </div>
            </div>

            <div className="student-content-card">
              {activeTab === "all" ? (
                <>
                  {loading ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                      <p>Chargement des quiz...</p>
                    </div>
                  ) : error ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                      <HiExclamationCircle style={{ fontSize: '4rem', color: '#ef4444', margin: '0 auto 1rem' }} />
                      <p style={{ fontSize: '1.1rem', color: '#ef4444', marginBottom: '0.5rem' }}>
                        Erreur de chargement
                      </p>
                      <p style={{ color: '#64748b', marginBottom: '1rem' }}>{error}</p>
                      <button
                        onClick={loadQuizzes}
                        style={{
                          padding: '0.75rem 1.5rem',
                          background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '500'
                        }}
                      >
                        <HiRefresh style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                        Réessayer
                      </button>
                    </div>
                  ) : filteredQuizzes.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                      <HiQuestionMarkCircle style={{ fontSize: '4rem', color: '#cbd5e1', margin: '0 auto 1rem' }} />
                      <p style={{ fontSize: '1.1rem', color: '#64748b' }}>
                        {searchTerm || filterStatus !== "all" 
                          ? "Aucun quiz ne correspond à votre recherche"
                          : "Aucun quiz disponible pour le moment"}
                      </p>
                    </div>
                  ) : (
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                      gap: '1.25rem'
                    }}>
                      {filteredQuizzes.map((quiz, index) => {
                        const colors = [
                          { bg: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)', light: '#f3e8ff' },
                          { bg: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)', light: '#dbeafe' },
                          { bg: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)', light: '#d1fae5' },
                          { bg: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)', light: '#fef3c7' },
                          { bg: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)', light: '#fce7f3' },
                          { bg: 'linear-gradient(135deg, #06b6d4 0%, #22d3ee 100%)', light: '#cffafe' },
                        ];
                        const colorSet = colors[index % colors.length];
                        
                        return (
                          <div 
                            key={quiz.id} 
                            className="course-card-enhanced"
                          >
                            <div 
                              className="course-card-header" 
                              style={{ background: colorSet.bg, cursor: 'pointer' }}
                              onClick={() => navigate(`/admin/quiz/${quiz.id}`)}
                            >
                              <div className="course-card-header-content">
                                <HiQuestionMarkCircle className="course-header-icon" />
                                <span className="course-progress-badge-top">
                                  ID: {quiz.id}
                                </span>
                              </div>
                            </div>
                            
                            <div className="course-card-body">
                              <h3 
                                className="course-card-title-enhanced" 
                                style={{ cursor: 'pointer' }}
                                onClick={() => navigate(`/admin/quiz/${quiz.id}`)}
                              >
                                {quiz.title}
                              </h3>
                              <p className="course-card-instructor">
                                <HiUser className="instructor-icon" />
                                {quiz.instructor_name || 'Enseignant non assigné'}
                              </p>
                              
                              <p style={{ 
                                fontSize: '0.85rem', 
                                color: '#94a3b8',
                                marginBottom: '1rem',
                                lineHeight: '1.5'
                              }}>
                                Cours: {quiz.course_title}
                              </p>
                              
                              <div className="course-progress-section">
                                <div className="progress-header">
                                  <span className="progress-label">Statistiques</span>
                                  <span className="progress-value">{quiz.attempts_count || 0} tentatives</span>
                                </div>
                              <div style={{ 
                                display: 'flex', 
                                gap: '1rem', 
                                fontSize: '0.8rem', 
                                color: '#64748b',
                                marginTop: '0.5rem'
                              }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <HiClock /> {quiz.duration || 'N/A'}min
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <HiQuestionMarkCircle /> {quiz.questions_count}Q
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <HiStar /> {quiz.average_score || 0}%
                                </span>
                              </div>
                              </div>
                              
                              <div className="course-card-footer-enhanced">
                                <span className={`course-status-badge ${quiz.is_active ? 'completed' : 'not-started'}`}>
                                  {quiz.is_active ? "✓ Actif" : "⏸️ Inactif"}
                                </span>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); navigate(`/admin/quiz/${quiz.id}/edit`); }}
                                    style={{
                                      padding: '0.5rem',
                                      background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
                                      color: 'white',
                                      border: 'none',
                                      borderRadius: '8px',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center'
                                    }}
                                    title="Modifier"
                                  >
                                    <HiPencil />
                                  </button>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); handleDeleteQuiz(quiz.id, quiz.title); }}
                                    style={{
                                      padding: '0.5rem',
                                      background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
                                      color: 'white',
                                      border: 'none',
                                      borderRadius: '8px',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center'
                                    }}
                                    title="Supprimer"
                                  >
                                    <HiTrash />
                                  </button>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); navigate(`/admin/quiz/${quiz.id}`); }}
                                    className="course-continue-btn-enhanced" 
                                    style={{ background: colorSet.bg }}
                                  >
                                    <HiEye /> Détails
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div style={{ textAlign: 'center', padding: '3rem' }}>
                    <HiCog style={{ fontSize: '4rem', color: '#cbd5e1', margin: '0 auto 1rem' }} />
                    <p style={{ fontSize: '1.1rem', color: '#64748b', marginBottom: '1rem' }}>
                      Fonctionnalités de gestion avancée des quiz
                    </p>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: '1rem',
                      maxWidth: '400px',
                      margin: '0 auto'
                    }}>
                      <button
                        onClick={() => navigate("/admin/quiz/create")}
                        style={{
                          padding: '1rem',
                          background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}
                      >
                        <HiPlus size={24} />
                        Créer un quiz
                      </button>
                      <button
                        onClick={() => navigate("/admin/quiz/analytics")}
                        style={{
                          padding: '1rem',
                          background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}
                      >
                        <HiTrendingUp size={24} />
                        Analytiques
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* PAGINATION */}
              {activeTab === "all" && pagination.totalPages > 1 && (
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1.5rem',
                  marginTop: '1.5rem',
                  background: '#f8fafc',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0'
                }}>
                  <div style={{ color: '#6b7280', fontSize: '0.9rem', fontWeight: '500' }}>
                    Affichage de {((pagination.currentPage - 1) * filters.limit) + 1} à {Math.min(pagination.currentPage * filters.limit, pagination.totalQuizzes)} sur {pagination.totalQuizzes} quiz
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <button
                      onClick={() => handlePageChange(pagination.currentPage - 1)}
                      disabled={!pagination.hasPrev}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: 'white',
                        border: '2px solid #e5e7eb',
                        padding: '0.5rem 1rem',
                        borderRadius: '8px',
                        color: '#374151',
                        cursor: pagination.hasPrev ? 'pointer' : 'not-allowed',
                        transition: 'all 0.2s',
                        fontSize: '0.9rem',
                        fontWeight: '500',
                        opacity: pagination.hasPrev ? 1 : 0.5
                      }}
                    >
                      <HiChevronLeft /> Précédent
                    </button>
                    
                    <div style={{ display: 'flex', gap: '0.25rem', margin: '0 1rem' }}>
                      {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                        const page = i + 1;
                        return (
                          <button
                            key={page}
                            onClick={() => handlePageChange(page)}
                            style={{
                              width: '2.5rem',
                              height: '2.5rem',
                              border: '2px solid #e5e7eb',
                              background: pagination.currentPage === page ? '#7c3aed' : 'white',
                              color: pagination.currentPage === page ? 'white' : '#374151',
                              borderRadius: '8px',
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                              fontSize: '0.9rem',
                              fontWeight: '500',
                              borderColor: pagination.currentPage === page ? '#7c3aed' : '#e5e7eb'
                            }}
                          >
                            {page}
                          </button>
                        );
                      })}
                    </div>
                    
                    <button
                      onClick={() => handlePageChange(pagination.currentPage + 1)}
                      disabled={!pagination.hasNext}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: 'white',
                        border: '2px solid #e5e7eb',
                        padding: '0.5rem 1rem',
                        borderRadius: '8px',
                        color: '#374151',
                        cursor: pagination.hasNext ? 'pointer' : 'not-allowed',
                        transition: 'all 0.2s',
                        fontSize: '0.9rem',
                        fontWeight: '500',
                        opacity: pagination.hasNext ? 1 : 0.5
                      }}
                    >
                      Suivant <HiChevronRight />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="student-content-card" style={{ marginTop: "1.5rem" }}>
              <h3 style={{ 
                fontSize: "1.1rem", 
                fontWeight: "600", 
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem"
              }}>
                💡 Conseils de gestion des quiz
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
                  <span style={{ fontSize: "1.25rem" }}>📊</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Analysez les résultats pour améliorer les questions</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>⏱️</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Ajustez la durée selon la difficulté</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>🎯</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Variez les types de questions</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>📝</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Donnez des feedbacks constructifs</p>
                </div>
              </div>
            </div>
          </div>
        </main>

        <Footer />
        
        {/* AI Assistant Bubble */}
        <AIAssistantBubble />
      </div>

      {/* Modal de confirmation de suppression */}
      {showDeleteModal && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000
        }}>
          <div style={{
            background: "white",
            borderRadius: "16px",
            padding: "2rem",
            maxWidth: "400px",
            width: "90%",
            textAlign: "center"
          }}>
            <HiExclamationCircle style={{ fontSize: "4rem", color: "#ef4444", marginBottom: "1rem" }} />
            <h3 style={{ fontSize: "1.25rem", fontWeight: "600", marginBottom: "0.5rem" }}>
              Supprimer ce quiz ?
            </h3>
            <p style={{ color: "#64748b", marginBottom: "0.5rem" }}>
              Vous êtes sur le point de supprimer :
            </p>
            <p style={{ fontWeight: "600", color: "#1e293b", marginBottom: "1rem" }}>
              "{quizToDelete?.title}"
            </p>
            <p style={{ color: "#ef4444", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
              Cette action est irréversible.
            </p>
            <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
              <button
                onClick={() => { setShowDeleteModal(false); setQuizToDelete(null); }}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: "#f1f5f9",
                  color: "#475569",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "500"
                }}
              >
                Annuler
              </button>
              <button
                onClick={confirmDeleteQuiz}
                disabled={deleting}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: "linear-gradient(135deg, #ef4444 0%, #f87171 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: deleting ? "not-allowed" : "pointer",
                  fontWeight: "500",
                  opacity: deleting ? 0.7 : 1
                }}
              >
                {deleting ? "Suppression..." : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}