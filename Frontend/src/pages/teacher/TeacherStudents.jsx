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
  HiX,
  HiLogout,
  HiAcademicCap,
  HiChartBar,
  HiDocumentText,
  HiUserGroup,
  HiSearch,
  HiMail,
  HiCalendar,
  HiFilter,
  HiEye,
  HiChevronRight,
  HiSparkles,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import "./TeacherDashboard.css";
import "./TeacherStudents.css";

export default function TeacherStudents({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("students");
  const [user, setUser] = useState(null);
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("all");
  const [courses, setCourses] = useState([]);

  // Charger les données utilisateur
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

  // Charger les étudiants et les cours
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        
        if (!token) {
          console.error("Pas de token trouvé");
          setLoading(false);
          return;
        }
        
        // Charger les étudiants
        const studentsResponse = await fetch("http://localhost:5000/api/courses/students", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        
        console.log("Response status:", studentsResponse.status);
        
        if (studentsResponse.ok) {
          const studentsData = await studentsResponse.json();
          console.log("Étudiants chargés:", studentsData);
          
          // Si pas de données, utiliser des données de démo
          if (!studentsData || studentsData.length === 0) {
            const demoStudents = [
              {
                id: 1,
                fullname: "Ahmed Ben Ali",
                email: "ahmed.benali@example.com",
                enrolled_courses_count: 3,
                course_names: "React Avancé, Node.js Backend, MongoDB",
                last_enrollment_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                member_since: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
              },
              {
                id: 2,
                fullname: "Fatma Trabelsi",
                email: "fatma.trabelsi@example.com",
                enrolled_courses_count: 2,
                course_names: "React Avancé, MongoDB",
                last_enrollment_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
                member_since: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
              },
              {
                id: 3,
                fullname: "Mohamed Gharbi",
                email: "mohamed.gharbi@example.com",
                enrolled_courses_count: 4,
                course_names: "React Avancé, Node.js Backend, MongoDB, Python",
                last_enrollment_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                member_since: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
              },
              {
                id: 4,
                fullname: "Salma Mansour",
                email: "salma.mansour@example.com",
                enrolled_courses_count: 2,
                course_names: "Node.js Backend, Python",
                last_enrollment_date: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
                member_since: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
              },
              {
                id: 5,
                fullname: "Youssef Kacem",
                email: "youssef.kacem@example.com",
                enrolled_courses_count: 3,
                course_names: "React Avancé, Node.js Backend, MongoDB",
                last_enrollment_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
                member_since: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000).toISOString(),
              },
              {
                id: 6,
                fullname: "Amira Jebali",
                email: "amira.jebali@example.com",
                enrolled_courses_count: 1,
                course_names: "React Avancé",
                last_enrollment_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                member_since: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
              },
            ];
            
            setStudents(demoStudents);
            setFilteredStudents(demoStudents);
            
            // Extraire les cours uniques
            const uniqueCourses = [...new Set(demoStudents.flatMap(s => 
              s.course_names ? s.course_names.split(", ") : []
            ))];
            setCourses(uniqueCourses);
          } else {
            setStudents(studentsData);
            setFilteredStudents(studentsData);
            
            // Extraire les cours uniques
            const uniqueCourses = [...new Set(studentsData.flatMap(s => 
              s.course_names ? s.course_names.split(", ") : []
            ))];
            setCourses(uniqueCourses);
          }
        } else {
          console.error("Erreur API:", studentsResponse.status);
          // Utiliser des données de démo en cas d'erreur
          const demoStudents = [
            {
              id: 1,
              fullname: "Ahmed Ben Ali",
              email: "ahmed.benali@example.com",
              enrolled_courses_count: 3,
              course_names: "React Avancé, Node.js Backend, MongoDB",
              last_enrollment_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
              member_since: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
            },
            {
              id: 2,
              fullname: "Fatma Trabelsi",
              email: "fatma.trabelsi@example.com",
              enrolled_courses_count: 2,
              course_names: "React Avancé, MongoDB",
              last_enrollment_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
              member_since: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
            },
            {
              id: 3,
              fullname: "Mohamed Gharbi",
              email: "mohamed.gharbi@example.com",
              enrolled_courses_count: 4,
              course_names: "React Avancé, Node.js Backend, MongoDB, Python",
              last_enrollment_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
              member_since: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
            },
            {
              id: 4,
              fullname: "Salma Mansour",
              email: "salma.mansour@example.com",
              enrolled_courses_count: 2,
              course_names: "Node.js Backend, Python",
              last_enrollment_date: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
              member_since: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
            },
            {
              id: 5,
              fullname: "Youssef Kacem",
              email: "youssef.kacem@example.com",
              enrolled_courses_count: 3,
              course_names: "React Avancé, Node.js Backend, MongoDB",
              last_enrollment_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
              member_since: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000).toISOString(),
            },
            {
              id: 6,
              fullname: "Amira Jebali",
              email: "amira.jebali@example.com",
              enrolled_courses_count: 1,
              course_names: "React Avancé",
              last_enrollment_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
              member_since: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
            },
          ];
          
          setStudents(demoStudents);
          setFilteredStudents(demoStudents);
          
          const uniqueCourses = [...new Set(demoStudents.flatMap(s => 
            s.course_names ? s.course_names.split(", ") : []
          ))];
          setCourses(uniqueCourses);
        }
      } catch (err) {
        console.error("Erreur chargement étudiants:", err);
        // Utiliser des données de démo en cas d'erreur
        const demoStudents = [
          {
            id: 1,
            fullname: "Ahmed Ben Ali",
            email: "ahmed.benali@example.com",
            enrolled_courses_count: 3,
            course_names: "React Avancé, Node.js Backend, MongoDB",
            last_enrollment_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            member_since: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 2,
            fullname: "Fatma Trabelsi",
            email: "fatma.trabelsi@example.com",
            enrolled_courses_count: 2,
            course_names: "React Avancé, MongoDB",
            last_enrollment_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
            member_since: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 3,
            fullname: "Mohamed Gharbi",
            email: "mohamed.gharbi@example.com",
            enrolled_courses_count: 4,
            course_names: "React Avancé, Node.js Backend, MongoDB, Python",
            last_enrollment_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            member_since: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 4,
            fullname: "Salma Mansour",
            email: "salma.mansour@example.com",
            enrolled_courses_count: 2,
            course_names: "Node.js Backend, Python",
            last_enrollment_date: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
            member_since: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 5,
            fullname: "Youssef Kacem",
            email: "youssef.kacem@example.com",
            enrolled_courses_count: 3,
            course_names: "React Avancé, Node.js Backend, MongoDB",
            last_enrollment_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
            member_since: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 6,
            fullname: "Amira Jebali",
            email: "amira.jebali@example.com",
            enrolled_courses_count: 1,
            course_names: "React Avancé",
            last_enrollment_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            member_since: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          },
        ];
        
        setStudents(demoStudents);
        setFilteredStudents(demoStudents);
        
        const uniqueCourses = [...new Set(demoStudents.flatMap(s => 
          s.course_names ? s.course_names.split(", ") : []
        ))];
        setCourses(uniqueCourses);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filtrer les étudiants
  useEffect(() => {
    let filtered = students;

    // Filtre par recherche
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.fullname?.toLowerCase().includes(term) ||
          s.email?.toLowerCase().includes(term)
      );
    }

    // Filtre par cours
    if (selectedCourse !== "all") {
      filtered = filtered.filter((s) =>
        s.course_names?.includes(selectedCourse)
      );
    }

    setFilteredStudents(filtered);
  }, [searchTerm, selectedCourse, students]);

  // Handlers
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

  const getStudentInitials = (name) => {
    if (!name) return "??";
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const teacherMenuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/enseignant/dashboard" },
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
    
    const routes = {
      home: "/enseignant",
      courses: "/courses",
      assignments: "/enseignant/assignments",
      planning: "/enseignant/planning",
      todos: "/enseignant/todos",
      messaging: "/enseignant/messaging",
      statistics: "/enseignant/statistics",
      resources: "/enseignant/resources",
    };
    
    if (routes[item.id]) {
      navigate(routes[item.id]);
    }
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
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/enseignant/courses"); }}>
            <HiBookOpen className="sidebar-nav-icon" />
            <span>Mes Cours</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/enseignant/ai-assistant"); }}>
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
                    <button className="profile-dropdown-item" onClick={() => navigate("/profile/teacher")}>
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

        {/* MAIN */}
        <main className="student-main-content">
          <div className="student-container">
            {/* Page Header */}
            <div className="page-header-section">
              <div className="page-header-content">
                <div className="page-header-icon">
                  <HiUserGroup />
                </div>
                <div>
                  <h1 className="page-title">Mes Étudiants</h1>
                  <p className="page-subtitle">
                    {filteredStudents.length} étudiant{filteredStudents.length > 1 ? "s" : ""} inscrit{filteredStudents.length > 1 ? "s" : ""} à vos cours
                  </p>
                </div>
              </div>
            </div>

            {/* Filtres */}
            <div className="students-filters">
              <div className="search-box">
                <HiSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Rechercher un étudiant..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>
              
              <div className="filter-box">
                <HiFilter className="filter-icon" />
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">Tous les cours</option>
                  {courses.map((course, idx) => (
                    <option key={idx} value={course}>{course}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Liste des étudiants */}
            <div className="students-content">
              {loading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Chargement des étudiants...</p>
                </div>
              ) : filteredStudents.length === 0 ? (
                <div className="empty-state">
                  <HiUserGroup className="empty-icon" />
                  <h3>Aucun étudiant trouvé</h3>
                  <p>
                    {searchTerm || selectedCourse !== "all"
                      ? "Aucun étudiant ne correspond à vos critères de recherche."
                      : "Aucun étudiant n'est inscrit à vos cours pour le moment."}
                  </p>
                </div>
              ) : (
                <div className="students-grid">
                  {filteredStudents.map((student) => (
                    <div key={student.id} className="student-card">
                      <div className="student-card-header">
                        <div className="student-avatar">
                          {getStudentInitials(student.fullname)}
                        </div>
                        <div className="student-info">
                          <h3 className="student-name">{student.fullname}</h3>
                          <p className="student-email">
                            <HiMail className="info-icon" />
                            {student.email}
                          </p>
                        </div>
                      </div>
                      
                      <div className="student-card-body">
                        <div className="student-stat">
                          <HiBookOpen className="stat-icon" />
                          <span className="stat-value">{student.enrolled_courses_count || 0}</span>
                          <span className="stat-label">cours</span>
                        </div>
                        <div className="student-stat">
                          <HiCalendar className="stat-icon" />
                          <span className="stat-value">{formatDate(student.last_enrollment_date)}</span>
                          <span className="stat-label">inscrit le</span>
                        </div>
                      </div>

                      <div className="student-courses">
                        <p className="courses-label">Cours suivis:</p>
                        <div className="courses-tags">
                          {student.course_names?.split(", ").slice(0, 3).map((course, idx) => (
                            <span key={idx} className="course-tag">{course}</span>
                          ))}
                          {student.course_names?.split(", ").length > 3 && (
                            <span className="course-tag more">
                              +{student.course_names.split(", ").length - 3}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="student-card-footer">
                        <button 
                          className="view-profile-btn"
                          onClick={() => navigate(`/enseignant/messaging`)}
                        >
                          <HiChatAlt2 /> Envoyer un message
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>

        <Footer />
        
        {/* AI Assistant Bubble */}
        <AIAssistantBubble />
      </div>
    </div>
  );
}
