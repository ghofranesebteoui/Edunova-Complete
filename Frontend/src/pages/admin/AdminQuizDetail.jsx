import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  HiMenu,
  HiHome,
  HiUserGroup,
  HiBookOpen,
  HiChartBar,
  HiCog,
  HiLogout,
  HiX,
  HiAcademicCap,
  HiBell,
  HiUser,
  HiEye,
  HiPencil,
  HiTrash,
  HiClock,
  HiUsers,
  HiStar,
  HiCheckCircle,
  HiExclamationCircle,
  HiArrowLeft,
  HiQuestionMarkCircle,
  HiRefresh,
  HiPlay,
  HiPause,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import adminService from "../../services/adminService";

export default function AdminQuizDetail({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const logoutAndRedirect = () => {
    handleLogout();
    navigate("/login");
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

  const adminMenuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/admin/dashboard" },
    { id: "users", label: "Utilisateurs", icon: HiUserGroup, path: "/admin/users" },
    { id: "courses", label: "Cours", icon: HiBookOpen, path: "/admin/courses" },
    { id: "quiz", label: "Quiz", icon: HiQuestionMarkCircle, path: "/admin/quiz" },
    { id: "statistics", label: "Statistiques", icon: HiChartBar, path: "/admin/statistics" },
    { id: "settings", label: "Paramètres", icon: HiCog, path: "/admin/settings" },
  ];

  const handleMenuClick = (item) => {
    setSidebarOpen(false);
    if (item.path) navigate(item.path);
  };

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
    };
    loadUserProfile();
  }, []);

  useEffect(() => {
    loadQuizDetail();
  }, [id]);

  const loadQuizDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getQuizById(id);
      setQuiz(data);
    } catch (err) {
      console.error("Erreur chargement quiz:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await adminService.deleteQuiz(id);
      navigate("/admin/quiz");
    } catch (err) {
      console.error("Erreur suppression:", err);
      setError("Erreur lors de la suppression du quiz");
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleToggleStatus = async () => {
    try {
      await adminService.toggleQuizStatus(id);
      loadQuizDetail();
    } catch (err) {
      console.error("Erreur changement statut:", err);
      setError("Erreur lors du changement de statut");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Non spécifié';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFullName = () => {
    if (!user) return "Administrateur";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Administrateur";
  };

  const getEmail = () => user?.email || "admin@edunova.tn";

  return (
    <div className={`student-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

      <aside className={`sidebar-drawer ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo">
            <div className="edunova-icon"><HiAcademicCap /></div>
            <span className="edunova-text">eduNova</span>
          </div>
          <button className="sidebar-close-btn" onClick={toggleSidebar}><HiX /></button>
        </div>
        <nav className="sidebar-nav">
          {adminMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`sidebar-nav-item ${item.id === "quiz" ? "active" : ""}`}
                onClick={() => handleMenuClick(item)}
              >
                <Icon className="sidebar-nav-icon" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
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
            {/* Bouton retour */}
            <button
              onClick={() => navigate("/admin/quiz")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "transparent",
                border: "none",
                color: "#7c3aed",
                fontSize: "1rem",
                fontWeight: "500",
                cursor: "pointer",
                marginBottom: "1.5rem",
                padding: "0.5rem 0"
              }}
            >
              <HiArrowLeft /> Retour à la liste des quiz
            </button>

            {loading ? (
              <div className="student-content-card" style={{ textAlign: "center", padding: "3rem" }}>
                <p>Chargement du quiz...</p>
              </div>
            ) : error ? (
              <div className="student-content-card" style={{ textAlign: "center", padding: "3rem" }}>
                <HiExclamationCircle style={{ fontSize: "4rem", color: "#ef4444", marginBottom: "1rem" }} />
                <p style={{ color: "#ef4444", marginBottom: "1rem" }}>{error}</p>
                <button
                  onClick={loadQuizDetail}
                  style={{
                    padding: "0.75rem 1.5rem",
                    background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer"
                  }}
                >
                  <HiRefresh style={{ marginRight: "0.5rem" }} /> Réessayer
                </button>
              </div>
            ) : quiz ? (
              <>
                {/* En-tête du quiz */}
                <div className="student-content-card" style={{ marginBottom: "1.5rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
                    <div>
                      <h1 style={{ fontSize: "1.75rem", fontWeight: "700", color: "#1e293b", marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <HiQuestionMarkCircle style={{ color: "#7c3aed" }} />
                        {quiz.title}
                      </h1>
                      <p style={{ color: "#64748b", marginBottom: "0.5rem" }}>
                        <HiUser style={{ verticalAlign: "middle", marginRight: "0.25rem" }} />
                        Enseignant: {quiz.instructor_name || "Non assigné"}
                      </p>
                      <p style={{ color: "#64748b" }}>
                        <HiBookOpen style={{ verticalAlign: "middle", marginRight: "0.25rem" }} />
                        Cours: {quiz.course_title || "Non spécifié"}
                      </p>
                    </div>
                    
                    {/* Boutons d'action */}
                    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                      <button
                        onClick={handleToggleStatus}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          padding: "0.75rem 1.25rem",
                          background: quiz.is_active 
                            ? "linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)"
                            : "linear-gradient(135deg, #10b981 0%, #34d399 100%)",
                          color: "white",
                          border: "none",
                          borderRadius: "8px",
                          cursor: "pointer",
                          fontWeight: "600"
                        }}
                      >
                        {quiz.is_active ? <HiPause /> : <HiPlay />}
                        {quiz.is_active ? "Désactiver" : "Activer"}
                      </button>
                      
                      <button
                        onClick={() => navigate(`/admin/quiz/${id}/edit`)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          padding: "0.75rem 1.25rem",
                          background: "linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)",
                          color: "white",
                          border: "none",
                          borderRadius: "8px",
                          cursor: "pointer",
                          fontWeight: "600"
                        }}
                      >
                        <HiPencil /> Modifier
                      </button>
                      
                      <button
                        onClick={() => setShowDeleteModal(true)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          padding: "0.75rem 1.25rem",
                          background: "linear-gradient(135deg, #ef4444 0%, #f87171 100%)",
                          color: "white",
                          border: "none",
                          borderRadius: "8px",
                          cursor: "pointer",
                          fontWeight: "600"
                        }}
                      >
                        <HiTrash /> Supprimer
                      </button>
                    </div>
                  </div>
                </div>

                {/* Statistiques */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
                  <div className="student-content-card" style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1rem 1.5rem" }}>
                    <div style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)", borderRadius: "12px", padding: "0.75rem", color: "white" }}>
                      <HiQuestionMarkCircle size={24} />
                    </div>
                    <div>
                      <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Questions</span>
                      <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{quiz.questions_count || 0}</p>
                    </div>
                  </div>
                  
                  <div className="student-content-card" style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1rem 1.5rem" }}>
                    <div style={{ background: "linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)", borderRadius: "12px", padding: "0.75rem", color: "white" }}>
                      <HiUsers size={24} />
                    </div>
                    <div>
                      <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Tentatives</span>
                      <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{quiz.attempts_count || 0}</p>
                    </div>
                  </div>
                  
                  <div className="student-content-card" style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1rem 1.5rem" }}>
                    <div style={{ background: "linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)", borderRadius: "12px", padding: "0.75rem", color: "white" }}>
                      <HiStar size={24} />
                    </div>
                    <div>
                      <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Score moyen</span>
                      <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{quiz.average_score || 0}%</p>
                    </div>
                  </div>
                  
                  <div className="student-content-card" style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1rem 1.5rem" }}>
                    <div style={{ background: "linear-gradient(135deg, #10b981 0%, #34d399 100%)", borderRadius: "12px", padding: "0.75rem", color: "white" }}>
                      <HiClock size={24} />
                    </div>
                    <div>
                      <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Durée</span>
                      <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{quiz.duration || "N/A"} min</p>
                    </div>
                  </div>
                </div>

                {/* Détails */}
                <div className="student-content-card" style={{ marginBottom: "1.5rem" }}>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: "1rem" }}>Détails du quiz</h3>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem" }}>
                    <div>
                      <p style={{ fontSize: "0.875rem", color: "#64748b", marginBottom: "0.25rem" }}>Statut</p>
                      <span style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        padding: "0.5rem 1rem",
                        borderRadius: "20px",
                        fontSize: "0.875rem",
                        fontWeight: "600",
                        background: quiz.is_active ? "#d1fae5" : "#fee2e2",
                        color: quiz.is_active ? "#059669" : "#dc2626"
                      }}>
                        {quiz.is_active ? <HiCheckCircle /> : <HiPause />}
                        {quiz.is_active ? "Actif" : "Inactif"}
                      </span>
                    </div>
                    <div>
                      <p style={{ fontSize: "0.875rem", color: "#64748b", marginBottom: "0.25rem" }}>Date de création</p>
                      <p style={{ fontWeight: "500" }}>{formatDate(quiz.created_at)}</p>
                    </div>
                    <div>
                      <p style={{ fontSize: "0.875rem", color: "#64748b", marginBottom: "0.25rem" }}>Date limite</p>
                      <p style={{ fontWeight: "500" }}>{formatDate(quiz.due_date)}</p>
                    </div>
                    <div>
                      <p style={{ fontSize: "0.875rem", color: "#64748b", marginBottom: "0.25rem" }}>Points totaux</p>
                      <p style={{ fontWeight: "500" }}>{quiz.total_points || 0} points</p>
                    </div>
                  </div>
                  
                  {quiz.description && (
                    <div style={{ marginTop: "1.5rem" }}>
                      <p style={{ fontSize: "0.875rem", color: "#64748b", marginBottom: "0.5rem" }}>Description</p>
                      <p style={{ color: "#475569", lineHeight: "1.6" }}>{quiz.description}</p>
                    </div>
                  )}
                </div>

                {/* Questions */}
                {quiz.questions && quiz.questions.length > 0 && (
                  <div className="student-content-card">
                    <h3 style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: "1rem" }}>
                      Questions ({quiz.questions.length})
                    </h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                      {quiz.questions.map((question, index) => (
                        <div key={question.id || index} style={{
                          padding: "1rem",
                          background: "#f8fafc",
                          borderRadius: "8px",
                          border: "1px solid #e2e8f0"
                        }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                            <span style={{ 
                              background: "#7c3aed", 
                              color: "white", 
                              padding: "0.25rem 0.75rem", 
                              borderRadius: "20px", 
                              fontSize: "0.75rem",
                              fontWeight: "600"
                            }}>
                              Question {index + 1}
                            </span>
                            <span style={{ fontSize: "0.875rem", color: "#64748b" }}>
                              {question.points || 1} point{(question.points || 1) > 1 ? "s" : ""}
                            </span>
                          </div>
                          <p style={{ fontWeight: "500", color: "#1e293b" }}>{question.question_text}</p>
                          <p style={{ fontSize: "0.8rem", color: "#94a3b8", marginTop: "0.5rem" }}>
                            Type: {question.question_type === "multiple_choice" ? "Choix multiple" : 
                                   question.question_type === "true_false" ? "Vrai/Faux" : "Réponse courte"}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </main>

        <Footer />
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
            <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>
              Cette action est irréversible. Toutes les données associées seront perdues.
            </p>
            <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
              <button
                onClick={() => setShowDeleteModal(false)}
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
                onClick={handleDelete}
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
