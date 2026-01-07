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
  HiFolder,
  HiLogout,
  HiX,
  HiAcademicCap,
  HiSearch,
  HiFilter,
  HiPlus,
  HiUsers,
  HiDownload,
  HiSparkles,
  HiTrendingUp,
  HiPlay,
  HiChartBar,
  HiDocumentText,
  HiCalendar,
  HiUpload,
  HiLink,
  HiTrash,
  HiPencil,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import useUserProfile from "../../hooks/useUserProfile";
import { courseService } from "../../services/courseService";
import "./TeacherDashboard.css";
import "./TeacherCourseModal.css";

export default function TeacherCourses({ handleLogout }) {
  const navigate = useNavigate();
  const { user } = useUserProfile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("courses");
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterProgress, setFilterProgress] = useState("all");
  
  // États pour le modal de création de cours
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentCourseId, setCurrentCourseId] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [contents, setContents] = useState([]);
  
  const fileInputRef = useRef(null);
  const videoUrlRef = useRef(null);

  const logoutAndRedirect = () => {
    handleLogout();
    navigate("/login");
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const profileMenu = document.querySelector(".header-user-menu");
      if (profileMenu && !profileMenu.contains(event.target) && profileMenuOpen) {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [profileMenuOpen]);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await courseService.getAll();
        // Adapter les données pour correspondre au format étudiant
        const adaptedCourses = (data || []).map(course => ({
          ...course,
          instructor: `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'Vous',
          progress: 100, // Les enseignants ont accès complet à leurs cours
          completed_modules: course.modules_count || 0,
          total_modules: course.modules_count || 0,
        }));
        setCourses(adaptedCourses);
      } catch (error) {
        console.error("Erreur:", error);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [user]);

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

  // Fonctions pour le modal de création de cours
  const openCreateModal = () => {
    setIsEdit(false);
    setCurrentCourseId(null);
    setTitle("");
    setDescription("");
    setContents([]);
    setSidebarOpen(false); // Fermer le sidebar quand le modal s'ouvre
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setTitle("");
    setDescription("");
    setContents([]);
  };

  const addFileContent = (files) => {
    if (!files || files.length === 0) return;
    const newItems = Array.from(files).map((file) => ({
      type: file.type.includes("pdf") ? "pdf" : "file",
      name: file.name,
      file,
    }));
    setContents((prev) => [...prev, ...newItems]);
  };

  const addVideoUrl = () => {
    const url = videoUrlRef.current?.value.trim();
    if (!url) return alert("Colle un lien vidéo valide");
    setContents((prev) => [
      ...prev,
      {
        type: "video",
        name: url.includes("youtube") || url.includes("youtu.be") ? "Vidéo YouTube" : "Vidéo externe",
        url,
      },
    ]);
    videoUrlRef.current.value = "";
  };

  const removeContent = (index) => {
    setContents((prev) => prev.filter((_, i) => i !== index));
  };

  const saveCourse = async () => {
    if (!title.trim()) return alert("Le titre du cours est obligatoire");

    try {
      if (isEdit && currentCourseId) {
        await courseService.update(currentCourseId, { title, description, contents });
      } else {
        await courseService.create({ title, description, contents });
      }
      const updated = await courseService.getAll();
      const adaptedCourses = (updated || []).map(course => ({
        ...course,
        instructor: `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'Vous',
        progress: 100,
        completed_modules: course.modules_count || 0,
        total_modules: course.modules_count || 0,
      }));
      setCourses(adaptedCourses);
      closeModal();
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la sauvegarde");
    }
  };

  const openEditModal = (course) => {
    setIsEdit(true);
    setCurrentCourseId(course.id);
    setTitle(course.title || "");
    setDescription(course.description || "");
    setContents([]);
    setSidebarOpen(false); // Fermer le sidebar quand le modal s'ouvre
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce cours définitivement ?")) return;
    try {
      await courseService.delete(id);
      const updated = await courseService.getAll();
      const adaptedCourses = (updated || []).map(course => ({
        ...course,
        instructor: `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'Vous',
        progress: 100,
        completed_modules: course.modules_count || 0,
        total_modules: course.modules_count || 0,
      }));
      setCourses(adaptedCourses);
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la suppression");
    }
  };

  const getInitials = () => {
    if (!user) return "EN";
    const firstName = user.first_name || "";
    const lastName = user.last_name || "";
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getFullName = () => {
    if (!user) return "Enseignant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim();
  };

  const getEmail = () => {
    if (!user) return "enseignant@edunova.tn";
    return user.email || "";
  };

  const menuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/enseignant" },
    { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/enseignant/courses" },
    { id: "assignments", label: "Quiz", icon: HiClipboardList, path: "/enseignant/assignments" },
    { id: "planning", label: "Sessions", icon: HiCalendar, path: "/enseignant/planning" },
    { id: "messaging", label: "Messagerie", icon: HiChatAlt2, path: "/enseignant/messaging" },
    { id: "statistics", label: "Statistiques", icon: HiChartBar, path: "/enseignant/statistics" },
    { id: "resources", label: "Ressources", icon: HiDocumentText, path: "/enseignant/resources" },
  ];

  const handleMenuClick = (item) => {
    setActiveMenu(item.id);
    setSidebarOpen(false);
    if (item.path) {
      navigate(item.path);
    }
  };

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (course.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterProgress === "all") return matchesSearch;
    // Pour l'enseignant, on peut filtrer par nombre d'étudiants
    if (filterProgress === "active") return matchesSearch && (course.students_count || 0) > 0;
    if (filterProgress === "empty") return matchesSearch && (course.students_count || 0) === 0;
    
    return matchesSearch;
  });

  return (
    <div className={`teacher-dashboard-wrapper ${sidebarOpen && !modalOpen ? "sidebar-active" : ""} ${modalOpen ? "modal-open" : ""}`}>
      {sidebarOpen && !modalOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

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

        {/* Quick Actions */}
        <div className="sidebar-quick-actions">
          <div className="sidebar-section-title">Actions rapides</div>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); openCreateModal(); }}>
            <HiPlus className="sidebar-nav-icon" />
            <span>Créer un cours</span>
          </button>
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

        <main className="student-main-content">
          <div className="student-container">
            {/* Page Header */}
            <div className="page-header" style={{ marginBottom: "1.5rem" }}>
              <div className="page-header-left">
                <h1 className="page-main-title" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <HiBookOpen style={{ color: "#7c3aed" }} />
                  Mes Cours
                </h1>
                <p className="page-main-subtitle" style={{ color: "#64748b", marginTop: "0.25rem" }}>
                  Gérez et suivez vos cours créés
                </p>
              </div>
              <div className="page-header-actions">
                <button
                  onClick={openCreateModal}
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
                  Créer un cours
                </button>
              </div>
            </div>

            {/* STATISTIQUES COURS */}
            {!loading && courses.length > 0 && (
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
                    <HiBookOpen size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Total Cours</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{courses.length}</p>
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
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Étudiants</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>
                      {courses.reduce((sum, c) => sum + (c.students_count || 0), 0)}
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
                    background: "linear-gradient(135deg, #10b981 0%, #34d399 100%)", 
                    borderRadius: "12px", 
                    padding: "0.75rem",
                    color: "white"
                  }}>
                    <HiFolder size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Modules</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>
                      {courses.reduce((sum, c) => sum + (c.modules_count || 0), 0)}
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
                    <HiDocumentText size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Ressources</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>
                      {courses.reduce((sum, c) => sum + (c.contents_count || 0), 0)}
                    </p>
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
                  placeholder="Rechercher un cours..."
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
                  value={filterProgress}
                  onChange={(e) => setFilterProgress(e.target.value)}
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
                  <option value="all">📚 Tous les cours</option>
                  <option value="active">✅ Avec étudiants</option>
                  <option value="empty">⏸️ Sans étudiants</option>
                </select>
              </div>
            </div>

            {/* Liste des cours */}
            <div className="student-content-card">
              {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                  <p>Chargement des cours...</p>
                </div>
              ) : filteredCourses.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                  <HiBookOpen style={{ fontSize: '4rem', color: '#cbd5e1', margin: '0 auto 1rem' }} />
                  <p style={{ fontSize: '1.1rem', color: '#64748b' }}>
                    {searchTerm || filterProgress !== "all" 
                      ? "Aucun cours ne correspond à votre recherche"
                      : "Vous n'avez créé aucun cours pour le moment"}
                  </p>
                  {!searchTerm && filterProgress === "all" && (
                    <button
                      onClick={openCreateModal}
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
                      Créer votre premier cours
                    </button>
                  )}
                </div>
              ) : (
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: '1.25rem'
                }}>
                  {filteredCourses.map((course, index) => {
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
                        key={course.id} 
                        className="course-card-enhanced"
                        style={{ cursor: 'pointer' }}
                        onClick={(e) => {
                          // Vérifier si le clic vient d'un bouton d'action
                          if (e.target.closest('.course-action-btn') || e.target.closest('.course-continue-btn-enhanced')) {
                            return;
                          }
                          navigate(`/enseignant/course/${course.id}`);
                        }}
                      >
                        {/* Header avec dégradé */}
                        <div className="course-card-header" style={{ background: colorSet.bg }}>
                          <div className="course-card-header-content">
                            <HiBookOpen className="course-header-icon" />
                            <span className="course-progress-badge-top">
                              {course.students_count || 0} 👥
                            </span>
                          </div>
                        </div>
                        
                        {/* Corps de la carte */}
                        <div className="course-card-body">
                          <h3 className="course-card-title-enhanced">{course.title}</h3>
                          <p className="course-card-instructor">
                            <HiUser className="instructor-icon" />
                            {course.instructor}
                          </p>
                          
                          {/* Statistiques */}
                          <div className="course-progress-section">
                            <div className="progress-header">
                              <span className="progress-label">Modules</span>
                              <span className="progress-value">{course.modules_count || 0} modules</span>
                            </div>
                            <div className="progress-header" style={{ marginTop: '0.5rem' }}>
                              <span className="progress-label">Ressources</span>
                              <span className="progress-value">{course.contents_count || 0} fichiers</span>
                            </div>
                          </div>
                          
                          {/* Footer */}
                          <div className="course-card-footer-enhanced">
                            <span className={`course-status-badge ${(course.students_count || 0) > 0 ? 'in-progress' : 'not-started'}`}>
                              {(course.students_count || 0) > 0 ? `${course.students_count} étudiants` : "Aucun étudiant"}
                            </span>
                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                              <button
                                onClick={(e) => { 
                                  e.preventDefault();
                                  e.stopPropagation(); 
                                  openEditModal(course); 
                                }}
                                className="course-action-btn edit"
                                title="Modifier"
                                style={{
                                  width: '36px',
                                  height: '36px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  background: 'white',
                                  border: '2px solid #dbeafe',
                                  borderRadius: '8px',
                                  color: '#3b82f6',
                                  cursor: 'pointer',
                                  transition: 'all 0.3s ease',
                                  zIndex: 10,
                                  position: 'relative'
                                }}
                                onMouseEnter={(e) => {
                                  e.target.style.background = '#dbeafe';
                                  e.target.style.borderColor = '#3b82f6';
                                  e.target.style.transform = 'scale(1.05)';
                                }}
                                onMouseLeave={(e) => {
                                  e.target.style.background = 'white';
                                  e.target.style.borderColor = '#dbeafe';
                                  e.target.style.transform = 'scale(1)';
                                }}
                              >
                                <HiPencil />
                              </button>
                              <button
                                onClick={(e) => { 
                                  e.preventDefault();
                                  e.stopPropagation(); 
                                  handleDelete(course.id); 
                                }}
                                className="course-action-btn delete"
                                title="Supprimer"
                                style={{
                                  width: '36px',
                                  height: '36px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  background: 'white',
                                  border: '2px solid #fee2e2',
                                  borderRadius: '8px',
                                  color: '#ef4444',
                                  cursor: 'pointer',
                                  transition: 'all 0.3s ease',
                                  zIndex: 10,
                                  position: 'relative'
                                }}
                                onMouseEnter={(e) => {
                                  e.target.style.background = '#fee2e2';
                                  e.target.style.borderColor = '#ef4444';
                                  e.target.style.transform = 'scale(1.05)';
                                }}
                                onMouseLeave={(e) => {
                                  e.target.style.background = 'white';
                                  e.target.style.borderColor = '#fee2e2';
                                  e.target.style.transform = 'scale(1)';
                                }}
                              >
                                <HiTrash />
                              </button>
                              <button 
                                className="course-continue-btn-enhanced" 
                                style={{ background: colorSet.bg }}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  navigate(`/enseignant/course/${course.id}`);
                                }}
                              >
                                <HiPlay /> Gérer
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
                💡 Conseils pour gérer vos cours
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
                  <span style={{ fontSize: "1.25rem" }}>📚</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Organisez vos cours en modules clairs</p>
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
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Ajoutez des ressources variées (PDF, vidéos)</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>💬</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Restez disponible pour vos étudiants</p>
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
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Suivez les statistiques de progression</p>
                </div>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
      
      {/* Modal Création de Cours */}
      {modalOpen && (
        <div 
          className="course-modal-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            backdropFilter: "none",
          }}
          onClick={closeModal}
        >
          <div 
            className="course-modal-content"
            style={{
              background: "#ffffff",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "2rem",
              maxWidth: "600px",
              width: "90%",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
              filter: "none",
              backdropFilter: "none",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.5rem", fontWeight: "700", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <HiBookOpen style={{ color: "#7c3aed" }} /> {isEdit ? "Modifier le cours" : "Créer un nouveau cours"}
              </h2>
              <button 
                onClick={closeModal}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "1.5rem",
                  cursor: "pointer",
                  color: "#94a3b8",
                }}
              >
                <HiX />
              </button>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500", color: "#475569" }}>
                Titre du cours *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Introduction à React"
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  border: "2px solid #e2e8f0",
                  borderRadius: "0.5rem",
                  fontSize: "0.95rem",
                }}
              />
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500", color: "#475569" }}>
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Décrivez votre cours..."
                style={{
                  width: "100%",
                  minHeight: "100px",
                  padding: "0.75rem",
                  border: "2px solid #e2e8f0",
                  borderRadius: "0.5rem",
                  fontSize: "0.95rem",
                  resize: "vertical",
                }}
              />
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", marginBottom: "0.75rem", fontWeight: "500", color: "#475569" }}>
                Contenus (optionnel)
              </label>
              <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    flex: 1,
                    padding: "0.75rem",
                    background: "#f1f5f9",
                    color: "#475569",
                    border: "2px dashed #cbd5e1",
                    borderRadius: "0.5rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                    fontSize: "0.9rem",
                    fontWeight: "500",
                  }}
                >
                  <HiUpload /> Ajouter fichier
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  hidden
                  onChange={(e) => addFileContent(e.target.files)}
                />
              </div>

              <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
                <input
                  ref={videoUrlRef}
                  type="url"
                  placeholder="URL vidéo (YouTube, etc.)"
                  style={{
                    flex: 1,
                    padding: "0.75rem",
                    border: "2px solid #e2e8f0",
                    borderRadius: "0.5rem",
                    fontSize: "0.9rem",
                  }}
                />
                <button
                  onClick={addVideoUrl}
                  style={{
                    padding: "0.75rem 1rem",
                    background: "#7c3aed",
                    color: "white",
                    border: "none",
                    borderRadius: "0.5rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    fontSize: "0.9rem",
                  }}
                >
                  <HiLink /> Ajouter
                </button>
              </div>

              {contents.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {contents.map((content, index) => (
                    <div
                      key={index}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0.75rem",
                        background: "#f8fafc",
                        borderRadius: "0.5rem",
                        border: "1px solid #e2e8f0",
                      }}
                    >
                      <span style={{ fontSize: "0.9rem", color: "#475569" }}>
                        {content.name}
                      </span>
                      <button
                        onClick={() => removeContent(index)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#ef4444",
                          cursor: "pointer",
                          fontSize: "1.25rem",
                        }}
                      >
                        <HiTrash />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
              <button 
                onClick={closeModal}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: "white",
                  color: "#64748b",
                  border: "2px solid #e2e8f0",
                  borderRadius: "0.5rem",
                  cursor: "pointer",
                  fontSize: "0.95rem",
                  fontWeight: "500",
                }}
              >
                Annuler
              </button>
              <button 
                onClick={saveCourse}
                disabled={!title.trim()}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: title.trim() ? "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)" : "#cbd5e1",
                  color: "white",
                  border: "none",
                  borderRadius: "0.5rem",
                  cursor: title.trim() ? "pointer" : "not-allowed",
                  fontSize: "0.95rem",
                  fontWeight: "500",
                }}
              >
                {isEdit ? "Modifier" : "Créer le cours"}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* AI Assistant Bubble */}
      <AIAssistantBubble />
    </div>
  );
}
