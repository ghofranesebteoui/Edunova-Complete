import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiCalendar,
  HiPlus,
  HiX,
  HiClock,
  HiLocationMarker,
  HiUserGroup,
  HiTrash,
  HiArrowLeft,
  HiAcademicCap,
  HiMenu,
  HiHome,
  HiBookOpen,
  HiClipboardList,
  HiChatAlt2,
  HiUser,
  HiLogout,
  HiCheckCircle,
  HiChartBar,
  HiDocumentText,
  HiPencil,
} from "react-icons/hi";
import { dashboardService } from "../../services/dashboardService";
import { courseService } from "../../services/courseService";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import CreateCourseModal from "../../components/CreateCourseModal";
import "./TeacherDashboard.css";
import "./TeacherPlanning.css";

export default function TeacherPlanning() {
  const navigate = useNavigate();
  const [schedule, setSchedule] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [courseModalOpen, setCourseModalOpen] = useState(false); // Modal création de cours
  const [editingSession, setEditingSession] = useState(null); // Session en cours d'édition
  const [activeView, setActiveView] = useState("upcoming"); // upcoming, past, all
  
  // États sidebar et profil
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    course_id: "",
    title: "",
    description: "",
    scheduled_date: "",
    scheduled_time: "",
    duration_minutes: 60,
    location: "",
    type: "lecture"
  });

  useEffect(() => {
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
        setModalOpen(false);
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
    if (!user) return "EN";
    return `${(user.first_name || "").charAt(0)}${(user.last_name || "").charAt(0)}`.toUpperCase();
  };

  const getFullName = () => {
    if (!user) return "Enseignant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Enseignant";
  };

  const getEmail = () => user?.email || "enseignant@edunova.tn";

  const teacherMenuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/enseignant/dashboard" },
    { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/enseignant/courses" },
    { id: "assignments", label: "Quiz", icon: HiClipboardList, path: "/enseignant/assignments" },
    { id: "planning", label: "Sessions", icon: HiCalendar, path: "/enseignant/planning" },
    { id: "messaging", label: "Messagerie", icon: HiChatAlt2, path: "/enseignant/messaging" },
    { id: "statistics", label: "Statistiques", icon: HiChartBar, path: "/enseignant/statistics" },
    { id: "resources", label: "Ressources", icon: HiDocumentText, path: "/enseignant/resources" },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [scheduleData, coursesData] = await Promise.all([
        dashboardService.getSchedule(),
        courseService.getAll()
      ]);
      setSchedule(scheduleData || []);
      setCourses(coursesData || []);
    } catch (err) {
      console.error("Erreur chargement:", err);
    } finally {
      setLoading(false);
    }
  };

  // Filtrer les sessions
  const now = new Date();
  const upcomingSessions = schedule.filter(s => new Date(s.scheduled_date) >= now).sort((a, b) => new Date(a.scheduled_date) - new Date(b.scheduled_date));
  const pastSessions = schedule.filter(s => new Date(s.scheduled_date) < now).sort((a, b) => new Date(b.scheduled_date) - new Date(a.scheduled_date));
  
  const getFilteredSessions = () => {
    if (activeView === "upcoming") return upcomingSessions;
    if (activeView === "past") return pastSessions;
    return schedule.sort((a, b) => new Date(b.scheduled_date) - new Date(a.scheduled_date));
  };

  const filteredSessions = getFilteredSessions();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.course_id || !formData.title || !formData.scheduled_date || !formData.scheduled_time) {
      alert("Veuillez remplir tous les champs obligatoires");
      return;
    }

    // Validation: empêcher les dates passées
    const selectedDateTime = new Date(`${formData.scheduled_date}T${formData.scheduled_time}:00`);
    const now = new Date();
    if (selectedDateTime < now && !editingSession) {
      alert("Vous ne pouvez pas créer une session avec une date passée");
      return;
    }

    try {
      const scheduled_date = `${formData.scheduled_date}T${formData.scheduled_time}:00`;
      
      if (editingSession) {
        // Mode édition
        await dashboardService.updateSchedule(editingSession.id, {
          ...formData,
          scheduled_date
        });
      } else {
        // Mode création
        await dashboardService.createSchedule({
          ...formData,
          scheduled_date
        });
      }
      
      closeModal();
      fetchData();
    } catch (err) {
      alert(editingSession ? "Erreur lors de la modification" : "Erreur lors de la création");
    }
  };

  const openEditModal = (session) => {
    const sessionDate = new Date(session.scheduled_date);
    setEditingSession(session);
    setFormData({
      course_id: session.course_id?.toString() || "",
      title: session.title || "",
      description: session.description || "",
      scheduled_date: sessionDate.toISOString().split('T')[0],
      scheduled_time: sessionDate.toTimeString().slice(0, 5),
      duration_minutes: session.duration_minutes || 60,
      location: session.location || "",
      type: session.type || "lecture"
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingSession(null);
    setFormData({
      course_id: "",
      title: "",
      description: "",
      scheduled_date: "",
      scheduled_time: "",
      duration_minutes: 60,
      location: "",
      type: "lecture"
    });
  };

  // Obtenir la date minimum (aujourd'hui) pour le champ date
  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette session ?")) return;
    try {
      await dashboardService.deleteSchedule(id);
      setSchedule(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      alert("Erreur suppression");
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTypeLabel = (type) => {
    const types = {
      lecture: "Cours",
      lab: "TP",
      exam: "Examen",
      office_hours: "Permanence"
    };
    return types[type] || type;
  };

  const getTypeColor = (type) => {
    const colors = {
      lecture: { bg: "#e9d5ff", color: "#7c3aed" },
      lab: { bg: "#dbeafe", color: "#2563eb" },
      exam: { bg: "#fee2e2", color: "#dc2626" },
      office_hours: { bg: "#d1fae5", color: "#059669" }
    };
    return colors[type] || { bg: "#e5e7eb", color: "#6b7280" };
  };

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
                className={`sidebar-nav-item ${item.id === "planning" ? "active" : ""}`}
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
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); setCourseModalOpen(true); }}>
            <HiPlus className="sidebar-nav-icon" />
            <span>Créer un cours</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); setModalOpen(true); }}>
            <HiCalendar className="sidebar-nav-icon" />
            <span>Planifier une session</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/enseignant/resources"); }}>
            <HiDocumentText className="sidebar-nav-icon" />
            <span>Voir les ressources</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/enseignant/statistics"); }}>
            <HiChartBar className="sidebar-nav-icon" />
            <span>Voir les statistiques</span>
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

        {/* CONTENU PRINCIPAL */}
        <main className="student-main-content">
          <div className="student-container">
            {/* Page Header avec design amélioré */}
            <div className="page-header" style={{ marginBottom: "2rem", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
              <div>
                <h1 className="page-main-title" style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
                  <HiCalendar style={{ color: "#7c3aed", fontSize: "2rem" }} />
                  Planning des cours
                </h1>
                <p className="page-main-subtitle" style={{ color: "#64748b", fontSize: "1rem" }}>
                  Gérez et organisez vos sessions de cours programmées
                </p>
              </div>
              <button 
                onClick={() => setModalOpen(true)} 
                className="student-primary-btn"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.875rem 1.5rem",
                  fontSize: "0.95rem",
                  fontWeight: "600",
                  background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
                  boxShadow: "0 4px 12px rgba(124, 58, 237, 0.3)",
                  transition: "all 0.2s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "0 6px 20px rgba(124, 58, 237, 0.4)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(124, 58, 237, 0.3)";
                }}
              >
                <HiPlus style={{ fontSize: "1.25rem" }} />
                Nouvelle session
              </button>
            </div>

            {/* Statistiques rapides avec design amélioré */}
            <div className="planning-stats-grid">
              <div className="planning-stat-card" style={{ 
                background: "linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%)",
                border: "1px solid #e9d5ff"
              }}>
                <div className="planning-stat-value purple">{upcomingSessions.length}</div>
                <div className="planning-stat-label" style={{ fontWeight: "500" }}>Sessions à venir</div>
              </div>
              <div className="planning-stat-card" style={{ 
                background: "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)",
                border: "1px solid #bfdbfe"
              }}>
                <div className="planning-stat-value blue">{pastSessions.length}</div>
                <div className="planning-stat-label" style={{ fontWeight: "500" }}>Sessions passées</div>
              </div>
              <div className="planning-stat-card" style={{ 
                background: "linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)",
                border: "1px solid #a7f3d0"
              }}>
                <div className="planning-stat-value green">{courses.length}</div>
                <div className="planning-stat-label" style={{ fontWeight: "500" }}>Cours actifs</div>
              </div>
            </div>

            {/* Filtres de vue avec design amélioré */}
            <div className="planning-filters">
              <div className="planning-filter-buttons">
                <button
                  onClick={() => setActiveView("upcoming")}
                  className={`planning-filter-btn ${activeView === "upcoming" ? "active" : ""}`}
                >
                  <HiClock style={{ display: "inline", marginRight: "0.25rem" }} />
                  À venir ({upcomingSessions.length})
                </button>
                <button
                  onClick={() => setActiveView("past")}
                  className={`planning-filter-btn ${activeView === "past" ? "active" : ""}`}
                >
                  <HiCheckCircle style={{ display: "inline", marginRight: "0.25rem" }} />
                  Passées ({pastSessions.length})
                </button>
                <button
                  onClick={() => setActiveView("all")}
                  className={`planning-filter-btn ${activeView === "all" ? "active" : ""}`}
                >
                  <HiCalendar style={{ display: "inline", marginRight: "0.25rem" }} />
                  Toutes ({schedule.length})
                </button>
              </div>
            </div>

            {loading ? (
              <div className="student-content-card text-center" style={{ padding: "3rem" }}>
                <p style={{ color: "#6b7280" }}>Chargement...</p>
              </div>
            ) : filteredSessions.length === 0 ? (
              <div className="student-content-card text-center" style={{ padding: "4rem 2rem" }}>
                <HiCalendar style={{ fontSize: "4rem", color: "#d1d5db", margin: "0 auto 1rem" }} />
                <p style={{ color: "#6b7280", fontSize: "1.125rem", marginBottom: "0.5rem" }}>
                  {activeView === "upcoming" && "Aucune session à venir"}
                  {activeView === "past" && "Aucune session passée"}
                  {activeView === "all" && "Aucune session programmée"}
                </p>
                <button onClick={() => setModalOpen(true)} style={{ marginTop: "1rem", color: "#7c3aed", fontWeight: "500", textDecoration: "underline", background: "none", border: "none", cursor: "pointer" }}>
                  Planifier votre première session
                </button>
              </div>
            ) : (
              <div className="student-content-card">
                <div className="student-activity-list">
                  {filteredSessions.map((item) => {
                    const typeColor = getTypeColor(item.type);
                    const isPast = new Date(item.scheduled_date) < now;
                    
                    return (
                      <div key={item.id} className="student-activity-item" style={{ padding: "1.5rem", opacity: isPast ? 0.7 : 1 }}>
                        <div style={{ 
                          width: "56px", 
                          height: "56px", 
                          borderRadius: "12px",
                          background: typeColor.bg,
                          color: typeColor.color,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "1.75rem",
                          flexShrink: 0
                        }}>
                          <HiCalendar />
                        </div>
                        <div className="activity-item-details" style={{ flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
                            <p className="activity-item-action" style={{ fontSize: "1.1rem", fontWeight: "600", margin: 0 }}>
                              {item.title}
                            </p>
                            {isPast && (
                              <span style={{ 
                                background: "#f3f4f6", 
                                color: "#6b7280", 
                                padding: "2px 8px", 
                                borderRadius: "4px",
                                fontSize: "0.75rem",
                                fontWeight: "500"
                              }}>
                                Terminée
                              </span>
                            )}
                          </div>
                          <p style={{ color: "#6b7280", fontSize: "0.875rem", margin: "0.25rem 0" }}>
                            <span style={{ 
                              background: typeColor.bg, 
                              color: typeColor.color, 
                              padding: "2px 8px", 
                              borderRadius: "4px",
                              fontSize: "0.75rem",
                              fontWeight: "500",
                              marginRight: "0.5rem"
                            }}>
                              {getTypeLabel(item.type)}
                            </span>
                            {item.course_title}
                          </p>
                          {item.description && (
                            <p style={{ color: "#9ca3af", fontSize: "0.875rem", margin: "0.25rem 0" }}>
                              {item.description}
                            </p>
                          )}
                          <div style={{ display: "flex", gap: "1rem", marginTop: "0.75rem", color: "#6b7280", fontSize: "0.875rem", flexWrap: "wrap" }}>
                            <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                              <HiClock />{formatDate(item.scheduled_date)}
                            </span>
                            <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                              <HiClock />{item.duration_minutes} min
                            </span>
                            {item.location && (
                              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                <HiLocationMarker />{item.location}
                              </span>
                            )}
                            <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                              <HiUserGroup />{item.students_count || 0} étudiants
                            </span>
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
                          <button 
                            onClick={() => openEditModal(item)}
                            className="course-action-btn"
                            title="Modifier"
                            style={{ 
                              background: "#f3e8ff", 
                              color: "#7c3aed",
                              border: "none",
                              borderRadius: "8px",
                              padding: "0.5rem",
                              cursor: "pointer"
                            }}
                          >
                            <HiPencil />
                          </button>
                          <button 
                            onClick={() => handleDelete(item.id)}
                            className="course-action-btn course-delete-btn"
                            title="Supprimer"
                          >
                            <HiTrash />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </main>

        {/* FOOTER */}
        <Footer />

        {/* Modal création/édition */}
        {modalOpen && (
          <>
            <div className="modal-overlay" onClick={closeModal} />
            <div className="modal-container">
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h2 className="modal-title">{editingSession ? "Modifier la session" : "Nouvelle session"}</h2>
                  <button onClick={closeModal} className="modal-close-btn"><HiX /></button>
                </div>
                <form onSubmit={handleSubmit}>
                  <div className="modal-body">
                    <div className="modal-form-group">
                      <label className="modal-label">Cours <span className="text-red-500">*</span></label>
                      <select
                        value={formData.course_id}
                        onChange={(e) => setFormData({...formData, course_id: e.target.value})}
                        className="modal-input"
                        required
                      >
                        <option value="">Sélectionner un cours</option>
                        {courses.map(c => (
                          <option key={c.id} value={c.id}>{c.title}</option>
                        ))}
                      </select>
                    </div>
                    <div className="modal-form-group">
                      <label className="modal-label">Titre de la session <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        className="modal-input"
                        placeholder="Ex: Module 5 - Introduction aux APIs"
                        required
                      />
                    </div>
                    <div className="modal-form-group">
                      <label className="modal-label">Description</label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="modal-textarea"
                        rows={2}
                        placeholder="Description optionnelle..."
                      />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                      <div className="modal-form-group">
                        <label className="modal-label">Date <span className="text-red-500">*</span></label>
                        <input
                          type="date"
                          value={formData.scheduled_date}
                          onChange={(e) => setFormData({...formData, scheduled_date: e.target.value})}
                          className="modal-input"
                          min={!editingSession ? getMinDate() : undefined}
                          required
                        />
                        {!editingSession && (
                          <small style={{ color: "#6b7280", fontSize: "0.75rem" }}>
                            La date doit être aujourd'hui ou dans le futur
                          </small>
                        )}
                      </div>
                      <div className="modal-form-group">
                        <label className="modal-label">Heure <span className="text-red-500">*</span></label>
                        <input
                          type="time"
                          value={formData.scheduled_time}
                          onChange={(e) => setFormData({...formData, scheduled_time: e.target.value})}
                          className="modal-input"
                          required
                        />
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                      <div className="modal-form-group">
                        <label className="modal-label">Durée (minutes)</label>
                        <input
                          type="number"
                          value={formData.duration_minutes}
                          onChange={(e) => setFormData({...formData, duration_minutes: parseInt(e.target.value)})}
                          className="modal-input"
                          min="15"
                          step="15"
                        />
                      </div>
                      <div className="modal-form-group">
                        <label className="modal-label">Type</label>
                        <select
                          value={formData.type}
                          onChange={(e) => setFormData({...formData, type: e.target.value})}
                          className="modal-input"
                        >
                          <option value="lecture">Cours</option>
                          <option value="lab">TP</option>
                          <option value="exam">Examen</option>
                          <option value="office_hours">Permanence</option>
                        </select>
                      </div>
                    </div>
                    <div className="modal-form-group">
                      <label className="modal-label">Lieu</label>
                      <input
                        type="text"
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                        className="modal-input"
                        placeholder="Ex: Salle A102, En ligne..."
                      />
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" onClick={closeModal} className="modal-btn modal-btn-cancel">Annuler</button>
                    <button type="submit" className="modal-btn modal-btn-save">
                      {editingSession ? "Enregistrer" : "Créer la session"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}
        
        {/* Modal création de cours */}
        <CreateCourseModal 
          isOpen={courseModalOpen} 
          onClose={() => setCourseModalOpen(false)}
          onCourseCreated={() => {
            // Recharger les cours après création
            fetchData();
          }}
        />
        
        {/* AI Assistant Bubble */}
        <AIAssistantBubble />
      </div>
    </div>
  );
}
