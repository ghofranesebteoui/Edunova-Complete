import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiPlus, HiPencil, HiTrash, HiEye, HiX, HiFolder,
  HiArrowLeft, HiAcademicCap, HiSearch, HiLink, HiUpload,
  HiMenu, HiHome, HiBookOpen, HiClipboardList, HiCheckCircle,
  HiChatAlt2, HiBell, HiUser, HiLogout, HiChartBar, HiDocumentText,
  HiUserGroup, HiClock, HiFilter, HiViewGrid, HiViewList,
  HiSortAscending, HiCalendar, HiSparkles
} from "react-icons/hi";
import { courseService } from "../../services/courseService";
import Footer from "../../components/Footer";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import "../dashboard-base.css";
import "./CoursesList.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
const SERVER_URL = API_URL.replace('/api', '');

export default function CoursesList() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(null); // ID du cours en cours d'inscription
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);

  // États sidebar et profil
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  // Modal création/édition
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentCourseId, setCurrentCourseId] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [contents, setContents] = useState([]);

  const fileInputRef = useRef(null);
  const videoUrlRef = useRef(null);

  // États recherche
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // "grid" ou "list"
  const [sortBy, setSortBy] = useState("recent"); // "recent", "name", "students"
  
  // États pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [coursesPerPage] = useState(9); // 9 cours par page (3x3 en grille)
  
  // États pour animation des stats
  const [animateStats, setAnimateStats] = useState(false);

  // Fonction pour obtenir l'URL complète de l'image de profil
  const getProfileImageUrl = (profileImage) => {
    if (!profileImage) return null;
    // Si l'URL commence par http, c'est déjà une URL complète
    if (profileImage.startsWith('http')) {
      console.log('Profile image URL (complete):', profileImage);
      return profileImage;
    }
    // Sinon, préfixer avec l'URL du backend
    const fullUrl = `${API_URL}/${profileImage}`;
    console.log('Profile image URL (prefixed):', fullUrl);
    return fullUrl;
  };

  useEffect(() => {
    fetchCourses();
    
    const loadUserProfile = async () => {
      // Charger depuis localStorage d'abord
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          console.log('User from localStorage:', parsed);
          setUser(parsed);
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
            console.log('Profile data loaded:', profileData);
            console.log('Profile image URL:', profileData.profile_image);
            const updatedUser = {
              ...storedUser ? JSON.parse(storedUser) : {},
              ...profileData,
              profile_image: profileData.profile_image
            };
            console.log('Updated user state:', updatedUser);
            setUser(updatedUser);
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
    if (!user) return "U";
    return `${(user.first_name || "").charAt(0)}${(user.last_name || "").charAt(0)}`.toUpperCase();
  };

  const getFullName = () => {
    if (!user) return "Utilisateur";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Utilisateur";
  };

  const getEmail = () => user?.email || "user@edunova.tn";

  const getUserRole = () => user?.role || "student";

  const fetchCourses = async () => {
    try {
      // Charger tous les cours publics
      const response = await fetch('http://localhost:5000/api/courses/public/all');
      const data = await response.json();
      
      console.log('Cours chargés:', data);
      console.log('Exemple de cours:', data[0]);
      
      // Si l'utilisateur est connecté et est étudiant, vérifier les inscriptions
      const token = localStorage.getItem("token");
      if (token && user && (user.role === 'etudiant' || user.role === 'student')) {
        try {
          const enrolledResponse = await fetch('http://localhost:5000/api/student/courses/available', {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          
          if (enrolledResponse.ok) {
            const enrolledData = await enrolledResponse.json();
            // Marquer les cours auxquels l'étudiant est inscrit
            const coursesWithEnrollment = data.map(course => {
              const enrolledCourse = enrolledData.find(ec => ec.id === course.id);
              return {
                ...course,
                is_enrolled: enrolledCourse ? enrolledCourse.is_enrolled : false
              };
            });
            setCourses(coursesWithEnrollment || []);
            return;
          }
        } catch (err) {
          console.error('Erreur vérification inscriptions:', err);
        }
      }
      
      setCourses(data || []);
    } catch (err) {
      console.error(err);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  // === Fonctions modals (inchangées) ===
  const openDetailModal = (c) => { setSelectedCourse(c); setDetailModalOpen(true); };
  const closeDetailModal = () => { setDetailModalOpen(false); setSelectedCourse(null); };

  const openCreateModal = () => {
    setIsEdit(false); setCurrentCourseId(null); setTitle(""); setDescription(""); setContents([]); setModalOpen(true);
  };

  const openEditModal = (c) => {
    setIsEdit(true); setCurrentCourseId(c.id); setTitle(c.title || ""); setDescription(c.description || ""); setContents(c.contents || []); setModalOpen(true);
  };

  const closeModal = () => { setModalOpen(false); setTitle(""); setDescription(""); setContents([]); setCurrentCourseId(null); };

  const addFileContent = (files) => { /* inchangé */ };
  const addVideoUrl = () => { /* inchangé */ };
  const removeContent = (i) => setContents(prev => prev.filter((_, idx) => idx !== i));

  const saveCourse = async () => { /* inchangé */ };
  const handleDelete = async (id) => { /* inchangé */ };

  // Fonction pour s'inscrire à un cours
  const handleEnroll = async (courseId, e) => {
    e.stopPropagation(); // Empêcher la navigation vers le cours
    
    if (!user) {
      // Sauvegarder l'URL pour redirection après login
      localStorage.setItem('redirectAfterLogin', `/courses`);
      navigate('/login');
      return;
    }

    if (user.role !== 'etudiant' && user.role !== 'student') {
      alert('Seuls les étudiants peuvent s\'inscrire aux cours');
      return;
    }

    setEnrolling(courseId);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:5000/api/student/courses/${courseId}/enroll`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (response.ok) {
        // Mettre à jour le cours dans la liste
        setCourses(prevCourses =>
          prevCourses.map(course =>
            course.id === courseId
              ? { ...course, is_enrolled: true }
              : course
          )
        );
        
        alert('✅ Inscription réussie ! Le cours a été ajouté à vos cours.');
      } else {
        alert(data.message || 'Erreur lors de l\'inscription');
      }
    } catch (err) {
      console.error('Erreur inscription:', err);
      alert('Erreur lors de l\'inscription au cours');
    } finally {
      setEnrolling(null);
    }
  };

  // Déterminer les items du menu selon le rôle
  const getMenuItems = () => {
    const role = getUserRole();
    
    if (role === "enseignant" || role === "teacher") {
      return [
        { id: "home", label: "Accueil", icon: HiHome, path: "/enseignant/dashboard" },
        { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/enseignant/courses" },
        { id: "assignments", label: "Quiz", icon: HiClipboardList, path: "/enseignant/assignments" },
        { id: "todos", label: "To-Do Liste", icon: HiCheckCircle, path: "/enseignant/todos" },
        { id: "messaging", label: "Messagerie", icon: HiChatAlt2, path: "/enseignant/messaging" },
        { id: "statistics", label: "Statistiques", icon: HiChartBar, path: "/enseignant/statistics" },
        { id: "resources", label: "Ressources", icon: HiDocumentText, path: "/enseignant/resources" },
      ];
    } else {
      return [
        { id: "home", label: "Accueil", icon: HiHome, path: "/etudiant" },
        { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/etudiant/courses" },
        { id: "assignments", label: "Quiz", icon: HiClipboardList, path: "/etudiant/quiz" },
        { id: "todos", label: "To-Do Liste", icon: HiCheckCircle, path: "/etudiant/todos" },
        { id: "messaging", label: "Messagerie", icon: HiChatAlt2, path: "/etudiant/messages" },
      ];
    }
  };

  const menuItems = getMenuItems();

  // Filtrage et tri des cours
  const filteredCourses = courses
    .filter(course =>
      !searchTerm ||
      course.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "name") return (a.title || "").localeCompare(b.title || "");
      if (sortBy === "students") return (b.students_count || 0) - (a.students_count || 0);
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

  // Pagination
  const indexOfLastCourse = currentPage * coursesPerPage;
  const indexOfFirstCourse = indexOfLastCourse - coursesPerPage;
  const currentCourses = filteredCourses.slice(indexOfFirstCourse, indexOfLastCourse);
  const totalPages = Math.ceil(filteredCourses.length / coursesPerPage);

  // Stats résumé - Dynamiques basées sur les cours filtrés
  const totalStudents = filteredCourses.reduce((sum, c) => sum + (c.students_count || 0), 0);
  const totalContents = filteredCourses.reduce((sum, c) => sum + (c.contents_count || 0), 0);
  const totalCourses = filteredCourses.length;

  // Debug: afficher les stats
  console.log('Stats dynamiques:', {
    totalCourses,
    totalStudents,
    totalContents,
    filteredCoursesCount: filteredCourses.length,
    allCoursesCount: courses.length
  });

  // Changer de page
  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Réinitialiser la page lors d'une recherche
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sortBy]);

  // Animer les stats lors des changements
  useEffect(() => {
    setAnimateStats(true);
    const timer = setTimeout(() => setAnimateStats(false), 500);
    return () => clearTimeout(timer);
  }, [totalCourses, totalStudents, totalContents]);

  // Si l'utilisateur n'est pas connecté, afficher une version simplifiée
  if (!user) {
    return (
      <div className="visitor-courses-page">
        {/* HEADER VISITEUR - Simple avec logo et connexion */}
        <header className="visitor-header">
          <div className="visitor-header-content">
            <div className="visitor-header-logo" onClick={() => navigate("/")}>
              <div className="edunova-icon"><HiAcademicCap /></div>
              <span className="edunova-text">eduNova</span>
            </div>
            <button className="visitor-login-btn" onClick={() => navigate("/login")}>
              Connexion
            </button>
          </div>
        </header>

        {/* CONTENU PRINCIPAL VISITEUR */}
        <main className="visitor-main-content">
          <div className="visitor-container">

            {/* Hero Section */}
            <div className="courses-hero-section">
              <div className="courses-hero-content">
                <div className="courses-hero-text">
                  <h1 className="courses-hero-title">
                    <HiBookOpen className="title-icon" />
                    Tous les Cours Disponibles
                  </h1>
                  <p className="courses-hero-subtitle">
                    Découvrez tous les cours disponibles sur notre plateforme
                  </p>
                </div>
              </div>
              
              {/* Stats Cards */}
              <div className="courses-stats-row">
                <div className="courses-stat-mini">
                  <div className="stat-mini-icon courses">
                    <HiBookOpen />
                  </div>
                  <div className="stat-mini-content">
                    <span className={`stat-mini-value ${animateStats ? 'updating' : ''}`}>{totalCourses}</span>
                    <span className="stat-mini-label">
                      {searchTerm ? 'Cours trouvés' : 'Cours disponibles'}
                    </span>
                  </div>
                </div>
                <div className="courses-stat-mini">
                  <div className="stat-mini-icon students">
                    <HiUserGroup />
                  </div>
                  <div className="stat-mini-content">
                    <span className={`stat-mini-value ${animateStats ? 'updating' : ''}`}>{totalStudents}</span>
                    <span className="stat-mini-label">Étudiants inscrits</span>
                  </div>
                </div>
                <div className="courses-stat-mini">
                  <div className="stat-mini-icon contents">
                    <HiDocumentText />
                  </div>
                  <div className="stat-mini-content">
                    <span className={`stat-mini-value ${animateStats ? 'updating' : ''}`}>{totalContents}</span>
                    <span className="stat-mini-label">Ressources</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Toolbar */}
            <div className="courses-toolbar">
              <div className="toolbar-left">
                <div className="search-box-courses">
                  <HiSearch className="search-icon" />
                  <input
                    type="text"
                    placeholder="Rechercher un cours..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input-courses"
                  />
                  {searchTerm && (
                    <button className="search-clear" onClick={() => setSearchTerm("")}>
                      <HiX />
                    </button>
                  )}
                </div>
                
                <div className="sort-select-wrapper">
                  <HiSortAscending className="sort-icon" />
                  <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    className="sort-select"
                  >
                    <option value="recent">Plus récents</option>
                    <option value="name">Nom (A-Z)</option>
                    <option value="students">Nb étudiants</option>
                  </select>
                </div>
              </div>
              
              <div className="toolbar-right">
                <div className="view-toggle">
                  <button 
                    className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                    onClick={() => setViewMode('grid')}
                    title="Vue grille"
                  >
                    <HiViewGrid />
                  </button>
                  <button 
                    className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                    onClick={() => setViewMode('list')}
                    title="Vue liste"
                  >
                    <HiViewList />
                  </button>
                </div>
                
                <button onClick={() => navigate("/")} className="back-btn-courses">
                  <HiArrowLeft /> Retour
                </button>
              </div>
            </div>

            {/* Résultats de recherche */}
            {searchTerm && (
              <p className="search-results-info">
                {filteredCourses.length} cours trouvé{filteredCourses.length > 1 ? "s" : ""} pour "{searchTerm}"
              </p>
            )}

            {loading ? (
              <div className="courses-loading">
                <div className="loading-spinner"></div>
                <p>Chargement des cours...</p>
              </div>
            ) : courses.length === 0 ? (
              <div className="courses-empty-state">
                <div className="empty-icon-wrapper">
                  <HiBookOpen />
                </div>
                <h3>Aucun cours disponible</h3>
                <p>Revenez bientôt pour découvrir nos nouveaux cours</p>
              </div>
            ) : filteredCourses.length === 0 ? (
              <div className="courses-empty-state">
                <div className="empty-icon-wrapper search">
                  <HiSearch />
                </div>
                <h3>Aucun résultat</h3>
                <p>Aucun cours ne correspond à "{searchTerm}"</p>
                <button onClick={() => setSearchTerm("")} className="empty-create-btn secondary">
                  <HiX /> Effacer la recherche
                </button>
              </div>
            ) : (
              <>
                <div className={`courses-grid ${viewMode}`}>
                  {currentCourses.map(course => (
                  <div 
                    key={course.id} 
                    className={`course-card-new ${viewMode}`}
                  >
                    <div className="course-card-header-new">
                      <div className="course-icon-new">
                        <HiFolder />
                      </div>
                    </div>
                    
                    <div className="course-card-body-new">
                      <h3 className="course-title-new">{course.title}</h3>
                      <p className="course-description-new">
                        {course.description || "Aucune description disponible"}
                      </p>
                    </div>
                    
                    <div className="course-card-footer-new">
                      <div className="course-meta-new">
                        <span className="meta-item">
                          <HiUserGroup />
                          {course.students_count || 0} étudiants
                        </span>
                        <span className="meta-item">
                          <HiDocumentText />
                          {course.contents_count || 0} ressources
                        </span>
                      </div>
                      <div className="course-date-new">
                        <HiCalendar />
                        {new Date(course.createdAt || Date.now()).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "short"
                        })}
                      </div>
                    </div>

                    {/* Bouton pour les visiteurs non connectés */}
                    <div className="course-enroll-section">
                      <button 
                        className="course-enroll-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          localStorage.setItem('redirectAfterLogin', `/courses`);
                          navigate('/login');
                        }}
                      >
                        <HiUser />
                        Se connecter pour s'inscrire
                      </button>
                    </div>
                  </div>
                ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="pagination-container">
                    <button
                      className="pagination-btn"
                      onClick={() => paginate(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      <HiArrowLeft />
                      Précédent
                    </button>

                    <div className="pagination-numbers">
                      {[...Array(totalPages)].map((_, index) => {
                        const pageNumber = index + 1;
                        // Afficher seulement quelques pages autour de la page actuelle
                        if (
                          pageNumber === 1 ||
                          pageNumber === totalPages ||
                          (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                        ) {
                          return (
                            <button
                              key={pageNumber}
                              className={`pagination-number ${currentPage === pageNumber ? 'active' : ''}`}
                              onClick={() => paginate(pageNumber)}
                            >
                              {pageNumber}
                            </button>
                          );
                        } else if (
                          pageNumber === currentPage - 2 ||
                          pageNumber === currentPage + 2
                        ) {
                          return <span key={pageNumber} className="pagination-dots">...</span>;
                        }
                        return null;
                      })}
                    </div>

                    <button
                      className="pagination-btn"
                      onClick={() => paginate(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Suivant
                      <HiArrowLeft style={{ transform: 'rotate(180deg)' }} />
                    </button>
                  </div>
                )}
              </>
            )}

          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Version pour utilisateurs connectés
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
                className={`sidebar-nav-item ${item.id === "courses" ? "active" : ""}`}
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
                  profileImage={getProfileImageUrl(user?.profile_image)}
                  useGeneratedAvatar={true}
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
                        profileImage={getProfileImageUrl(user?.profile_image)}
                        useGeneratedAvatar={true}
                        size={48}
                        className="profile-dropdown-avatar"
                      />
                      <div>
                        <p className="profile-dropdown-name">{getFullName()}</p>
                        <p className="profile-dropdown-email">{getEmail()}</p>
                      </div>
                    </div>
                    <div className="profile-dropdown-divider" />
                    <button className="profile-dropdown-item" onClick={() => { setProfileMenuOpen(false); navigate("/profile"); }}>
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

            {/* Hero Section */}
            <div className="courses-hero-section">
              <div className="courses-hero-content">
                <div className="courses-hero-text">
                  <h1 className="courses-hero-title">
                    <HiBookOpen className="title-icon" />
                    {user ? 'Mes Cours' : 'Tous les Cours Disponibles'}
                  </h1>
                  <p className="courses-hero-subtitle">
                    {user ? 'Gérez, organisez et suivez tous vos cours en un seul endroit' : 'Découvrez tous les cours disponibles sur notre plateforme'}
                  </p>
                </div>
                {user && (user.role === 'enseignant' || user.role === 'teacher' || user.role === 'admin') && (
                  <button onClick={openCreateModal} className="courses-create-btn">
                    <HiPlus /> Créer un cours
                  </button>
                )}
              </div>
              
              {/* Stats Cards */}
              <div className="courses-stats-row">
                <div className="courses-stat-mini">
                  <div className="stat-mini-icon courses">
                    <HiBookOpen />
                  </div>
                  <div className="stat-mini-content">
                    <span className={`stat-mini-value ${animateStats ? 'updating' : ''}`}>{totalCourses}</span>
                    <span className="stat-mini-label">
                      {searchTerm ? 'Cours trouvés' : 'Cours créés'}
                    </span>
                  </div>
                </div>
                <div className="courses-stat-mini">
                  <div className="stat-mini-icon students">
                    <HiUserGroup />
                  </div>
                  <div className="stat-mini-content">
                    <span className={`stat-mini-value ${animateStats ? 'updating' : ''}`}>{totalStudents}</span>
                    <span className="stat-mini-label">Étudiants inscrits</span>
                  </div>
                </div>
                <div className="courses-stat-mini">
                  <div className="stat-mini-icon contents">
                    <HiDocumentText />
                  </div>
                  <div className="stat-mini-content">
                    <span className={`stat-mini-value ${animateStats ? 'updating' : ''}`}>{totalContents}</span>
                    <span className="stat-mini-label">Ressources</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Toolbar */}
            <div className="courses-toolbar">
              <div className="toolbar-left">
                <div className="search-box-courses">
                  <HiSearch className="search-icon" />
                  <input
                    type="text"
                    placeholder="Rechercher un cours..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input-courses"
                  />
                  {searchTerm && (
                    <button className="search-clear" onClick={() => setSearchTerm("")}>
                      <HiX />
                    </button>
                  )}
                </div>
                
                <div className="sort-select-wrapper">
                  <HiSortAscending className="sort-icon" />
                  <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    className="sort-select"
                  >
                    <option value="recent">Plus récents</option>
                    <option value="name">Nom (A-Z)</option>
                    <option value="students">Nb étudiants</option>
                  </select>
                </div>
              </div>
              
              <div className="toolbar-right">
                <div className="view-toggle">
                  <button 
                    className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                    onClick={() => setViewMode('grid')}
                    title="Vue grille"
                  >
                    <HiViewGrid />
                  </button>
                  <button 
                    className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                    onClick={() => setViewMode('list')}
                    title="Vue liste"
                  >
                    <HiViewList />
                  </button>
                </div>
                
                <button onClick={() => navigate(user ? `/${user.role}` : "/")} className="back-btn-courses">
                  <HiArrowLeft /> Retour
                </button>
              </div>
            </div>

            {/* Résultats de recherche */}
            {searchTerm && (
              <p className="search-results-info">
                {filteredCourses.length} cours trouvé{filteredCourses.length > 1 ? "s" : ""} pour "{searchTerm}"
              </p>
            )}

          {loading ? (
            <div className="courses-loading">
              <div className="loading-spinner"></div>
              <p>Chargement de vos cours...</p>
            </div>
          ) : courses.length === 0 ? (
            <div className="courses-empty-state">
              <div className="empty-icon-wrapper">
                <HiBookOpen />
              </div>
              <h3>Aucun cours créé</h3>
              <p>Commencez par créer votre premier cours pour partager vos connaissances</p>
              <button onClick={openCreateModal} className="empty-create-btn">
                <HiPlus /> Créer mon premier cours
              </button>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="courses-empty-state">
              <div className="empty-icon-wrapper search">
                <HiSearch />
              </div>
              <h3>Aucun résultat</h3>
              <p>Aucun cours ne correspond à "{searchTerm}"</p>
              <button onClick={() => setSearchTerm("")} className="empty-create-btn secondary">
                <HiX /> Effacer la recherche
              </button>
            </div>
          ) : (
            <>
              <div className={`courses-grid ${viewMode}`}>
                {currentCourses.map(course => (
                <div 
                  key={course.id} 
                  className={`course-card-new ${viewMode}`}
                  onClick={() => {
                    if (user) {
                      if (user.role === 'enseignant' || user.role === 'teacher' || user.role === 'admin') {
                        navigate(`/enseignant/course/${course.id}`);
                      } else {
                        // Pour les étudiants, vérifier s'ils sont inscrits
                        if (course.is_enrolled) {
                          navigate(`/etudiant/course/${course.id}`);
                        } else {
                          // Ne pas naviguer si pas inscrit, le bouton d'inscription s'en charge
                          return;
                        }
                      }
                    } else {
                      // Sauvegarder l'URL du cours pour redirection après login
                      localStorage.setItem('redirectAfterLogin', `/etudiant/course/${course.id}`);
                      navigate('/login');
                    }
                  }}
                >
                  <div className="course-card-header-new">
                    <div className="course-icon-new">
                      <HiFolder />
                    </div>
                    {user && (user.role === 'enseignant' || user.role === 'teacher' || user.role === 'admin') && (
                      <div className="course-actions-new">
                        <button 
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            navigate(`/enseignant/course/${course.id}`); 
                          }} 
                          className="action-btn-new view"
                          title="Voir"
                        >
                          <HiEye />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); openEditModal(course); }} 
                          className="action-btn-new edit"
                          title="Modifier"
                        >
                          <HiPencil />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDelete(course.id); }} 
                          className="action-btn-new delete"
                          title="Supprimer"
                        >
                          <HiTrash />
                        </button>
                      </div>
                    )}
                  </div>
                  
                  <div className="course-card-body-new">
                    <h3 className="course-title-new">{course.title}</h3>
                    <p className="course-description-new">
                      {course.description || "Aucune description disponible"}
                    </p>
                  </div>
                  
                  <div className="course-card-footer-new">
                    <div className="course-meta-new">
                      <span className="meta-item">
                        <HiUserGroup />
                        {course.students_count || 0} étudiants
                      </span>
                      <span className="meta-item">
                        <HiDocumentText />
                        {course.contents_count || 0} ressources
                      </span>
                    </div>
                    <div className="course-date-new">
                      <HiCalendar />
                      {new Date(course.createdAt || Date.now()).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "short"
                      })}
                    </div>
                  </div>

                  {/* Bouton d'inscription pour les étudiants */}
                  {user && (user.role === 'etudiant' || user.role === 'student') && (
                    <div className="course-enroll-section">
                      {course.is_enrolled ? (
                        <button 
                          className="course-enroll-btn enrolled"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/etudiant/course/${course.id}`);
                          }}
                        >
                          <HiCheckCircle />
                          Déjà inscrit
                        </button>
                      ) : (
                        <button 
                          className="course-enroll-btn"
                          onClick={(e) => handleEnroll(course.id, e)}
                          disabled={enrolling === course.id}
                        >
                          {enrolling === course.id ? (
                            <>
                              <div className="loading-spinner-small"></div>
                              Inscription...
                            </>
                          ) : (
                            <>
                              <HiPlus />
                              S'inscrire
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Bouton pour les visiteurs non connectés */}
                  {!user && (
                    <div className="course-enroll-section">
                      <button 
                        className="course-enroll-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          localStorage.setItem('redirectAfterLogin', `/courses`);
                          navigate('/login');
                        }}
                      >
                        <HiPlus />
                        Se connecter pour s'inscrire
                      </button>
                    </div>
                  )}
                </div>
              ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination-container">
                  <button
                    className="pagination-btn"
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <HiArrowLeft />
                    Précédent
                  </button>

                  <div className="pagination-numbers">
                    {[...Array(totalPages)].map((_, index) => {
                      const pageNumber = index + 1;
                      // Afficher seulement quelques pages autour de la page actuelle
                      if (
                        pageNumber === 1 ||
                        pageNumber === totalPages ||
                        (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                      ) {
                        return (
                          <button
                            key={pageNumber}
                            className={`pagination-number ${currentPage === pageNumber ? 'active' : ''}`}
                            onClick={() => paginate(pageNumber)}
                          >
                            {pageNumber}
                          </button>
                        );
                      } else if (
                        pageNumber === currentPage - 2 ||
                        pageNumber === currentPage + 2
                      ) {
                        return <span key={pageNumber} className="pagination-dots">...</span>;
                      }
                      return null;
                    })}
                  </div>

                  <button
                    className="pagination-btn"
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Suivant
                    <HiArrowLeft style={{ transform: 'rotate(180deg)' }} />
                  </button>
                </div>
              )}
            </>
          )}
          
          </div> {/* Fin student-container */}

      {/* MODAL IDENTIQUE AU DASHBOARD (violet & magnifique) */}
      {modalOpen && (
        <>
          <div className="modal-overlay" onClick={closeModal} />
          <div className="modal-container">
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">{isEdit ? "Modifier le cours" : "Créer un nouveau cours"}</h2>
                <button onClick={closeModal} className="modal-close-btn"><HiX /></button>
              </div>

              <div className="modal-body">
                <div className="modal-form-group">
                  <label className="modal-label">Titre du cours <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="modal-input"
                    placeholder="Ex: Développement Web Avancé"
                  />
                </div>

                <div className="modal-form-group">
                  <label className="modal-label">Description (facultatif)</label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="modal-textarea"
                    placeholder="Décrivez brièvement le contenu..."
                  />
                </div>

                <div className="modal-form-group">
                  <label className="modal-label">Fichiers (PDF, documents...)</label>
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      addFileContent(e.dataTransfer.files);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className="modal-dropzone"
                  >
                    <HiUpload className="modal-dropzone-icon" />
                    <p className="modal-dropzone-title">Glissez vos fichiers ici</p>
                    <p className="modal-dropzone-subtitle">ou cliquez pour sélectionner</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      hidden
                      onChange={(e) => addFileContent(e.target.files)}
                    />
                  </div>
                </div>

                <div className="modal-form-group">
                  <label className="modal-label">Ajouter une vidéo</label>
                  <div className="modal-video-input">
                    <input
                      ref={videoUrlRef}
                      type="text"
                      placeholder="Lien YouTube ou URL de la vidéo"
                      className="modal-input"
                    />
                    <button onClick={addVideoUrl} className="modal-video-btn">
                      <HiLink /> Ajouter
                    </button>
                  </div>
                </div>

                {contents.length > 0 && (
                  <div className="modal-form-group">
                    <label className="modal-label">Contenus ajoutés ({contents.length})</label>
                    <div className="modal-contents-list">
                      {contents.map((item, idx) => (
                        <div key={idx} className="modal-content-item">
                          <span className="modal-content-type">
                            {item.type === "pdf" ? "PDF" : item.type === "video" ? "Vidéo" : "Fichier"}
                          </span>
                          <span className="modal-content-name">{item.name || item.url}</span>
                          <button onClick={() => removeContent(idx)} className="modal-content-remove">
                            <HiX />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button onClick={closeModal} className="modal-btn modal-btn-cancel">Annuler</button>
                <button onClick={saveCourse} className="modal-btn modal-btn-save">
                  {isEdit ? "Mettre à jour" : "Créer le cours"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
            {/* MODAL DE DÉTAIL DU COURS */}
      {detailModalOpen && selectedCourse && (
        <>
          <div className="modal-overlay" onClick={closeDetailModal} />
          <div className="modal-container">
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Détail du cours : {selectedCourse.title}</h2>
                <button onClick={closeDetailModal} className="modal-close-btn">
                  <HiX />
                </button>
              </div>

              <div className="modal-body space-y-6">

                {/* Description */}
                <div>
                  <label className="modal-label">Description</label>
                  <p className="bg-gray-50 p-4 rounded-lg text-gray-700">
                    {selectedCourse.description || "Aucune description fournie."}
                  </p>
                </div>

                {/* Date de création */}
                <div>
                  <label className="modal-label">Créé le</label>
                  <p className="text-gray-600">
                    {new Date(selectedCourse.createdAt || Date.now()).toLocaleDateString("fr-FR", {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>

                {/* Contenus */}
                {selectedCourse.contents && selectedCourse.contents.length > 0 ? (
                  <div>
                    <label className="modal-label">
                      Contenus ({selectedCourse.contents.length})
                    </label>
                    <div className="space-y-3">
                      {selectedCourse.contents.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
                          <div className="flex items-center gap-3">
                            <span className="text-purple-600 font-semibold">
                              {item.type === "pdf" ? "PDF" : item.type === "video" ? "Vidéo" : "Fichier"}
                            </span>
                            <span className="text-gray-700">
                              {item.name || item.url || "Contenu sans nom"}
                            </span>
                          </div>
                          {item.url && (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-purple-600 hover:underline text-sm"
                            >
                              Ouvrir le lien
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 italic">Aucun contenu attaché à ce cours.</p>
                )}
              </div>

              <div className="modal-footer">
                <button onClick={closeDetailModal} className="modal-btn modal-btn-cancel">
                  Fermer
                </button>
                <button
                  onClick={() => {
                    closeDetailModal();
                    navigate(`/enseignant/course/${selectedCourse.id}`);
                  }}
                  className="modal-btn modal-btn-save"
                >
                  Accéder au cours complet
                </button>
              </div>
            </div>
          </div>
        </>
      )}
      
        </main>
        
        {/* FOOTER */}
        <Footer />
      </div>
    </div>
  );
  
}