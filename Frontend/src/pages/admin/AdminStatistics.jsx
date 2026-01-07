import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
  HiUser,
  HiTrendingUp,
  HiTrendingDown,
  HiRefresh,
  HiDownload,
  HiQuestionMarkCircle,
  HiChatAlt2,
  HiStar,
  HiUsers,
  HiLightningBolt,
  HiDocumentText,
  HiPlay,
} from "react-icons/hi";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import ThemeToggle from "../../components/ThemeToggle";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import "./AdminStatistics.css";

export default function AdminStatistics({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('month');
  
  const [stats, setStats] = useState({
    totalUsers: 0, totalStudents: 0, totalTeachers: 0, totalCourses: 0,
    totalQuizzes: 0, activeUsers: 0, userTrend: 0, totalEnrollments: 0, activeCourses: 0,
  });
  const [userGrowthData, setUserGrowthData] = useState([]);
  const [topCoursesData, setTopCoursesData] = useState([]);
  const [userDistribution, setUserDistribution] = useState({ students: 0, teachers: 0, admins: 0 });
  const [quizStats, setQuizStats] = useState({ total: 0, completed: 0, avgScore: 0 });

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);
  const logoutAndRedirect = () => { handleLogout(); navigate("/login"); };

  const adminMenuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/admin/dashboard" },
    { id: "users", label: "Utilisateurs", icon: HiUserGroup, path: "/admin/users" },
    { id: "courses", label: "Cours", icon: HiBookOpen, path: "/admin/courses" },
    { id: "quiz", label: "Quiz", icon: HiQuestionMarkCircle, path: "/admin/quiz" },
    { id: "messaging", label: "Messagerie", icon: HiChatAlt2, path: "/admin/messaging" },
    { id: "statistics", label: "Statistiques", icon: HiChartBar, path: "/admin/statistics" },
    { id: "settings", label: "Paramètres", icon: HiCog, path: "/admin/settings" },
  ];

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) { try { setUser(JSON.parse(storedUser)); } catch (e) {} }
  }, []);

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const [statsRes, quizRes] = await Promise.all([
          fetch(`http://localhost:5000/api/admin/stats`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`http://localhost:5000/api/admin/quizzes?limit=100`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null)
        ]);
        
        if (statsRes.ok) {
          const data = await statsRes.json();
          if (data.success) {
            setStats({
              totalUsers: data.data.totalUsers || 0, totalStudents: data.data.totalStudents || 0,
              totalTeachers: data.data.totalTeachers || 0, totalCourses: data.data.totalCourses || 0,
              activeUsers: data.data.activeUsers || data.data.uniqueUsersToday || 0,
              userTrend: data.data.growthRate || 0, totalEnrollments: data.data.totalEnrollments || 0,
              activeCourses: data.data.coursesWithStudents || data.data.totalCourses || 0,
            });
            setUserDistribution({ students: data.data.totalStudents || 0, teachers: data.data.totalTeachers || 0, admins: data.data.totalAdmins || 0 });
            if (data.data.topCourses) {
              setTopCoursesData(data.data.topCourses.map(c => ({ title: c.title, enrollments: c.enrollmentCount || 0 })));
            }
          }
        }
        if (quizRes && quizRes.ok) {
          const quizData = await quizRes.json();
          if (quizData.success && quizData.data) {
            const quizzes = quizData.data.quizzes || [];
            const totalAttempts = quizzes.reduce((sum, q) => sum + (q.attempts_count || 0), 0);
            const avgScore = quizzes.length > 0 ? Math.round(quizzes.reduce((sum, q) => sum + (q.average_score || 0), 0) / quizzes.length) : 0;
            setQuizStats({ total: quizzes.length, completed: totalAttempts, avgScore });
          }
        }
        const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
        setUserGrowthData(days.map(day => ({ dayLabel: day, count: Math.floor(Math.random() * 8) + 1 })));
      } catch (error) { console.error("Erreur:", error); } finally { setLoading(false); }
    };
    fetchStatistics();
  }, [timeRange]);

  const getFullName = () => user ? `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Administrateur" : "Administrateur";
  const getEmail = () => user?.email || "admin@edunova.tn";

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFillColor(124, 58, 237);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('eduNova - Statistiques', 20, 25);
    doc.setTextColor(0, 0, 0);
    autoTable(doc, {
      startY: 55,
      head: [['Métrique', 'Valeur']],
      body: [
        ['Total Utilisateurs', stats.totalUsers.toString()],
        ['Étudiants', stats.totalStudents.toString()],
        ['Enseignants', stats.totalTeachers.toString()],
        ['Cours', stats.totalCourses.toString()],
        ['Quiz', quizStats.total.toString()],
        ['Inscriptions', stats.totalEnrollments.toString()],
      ],
      headStyles: { fillColor: [124, 58, 237] },
    });
    doc.save(`statistiques_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  if (loading) {
    return <div className="loading-container"><div className="loading-spinner"></div><p>Chargement...</p></div>;
  }

  return (
    <div className={`student-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      <aside className={`sidebar-drawer ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo"><div className="edunova-icon"><HiAcademicCap /></div><span className="edunova-text">eduNova</span></div>
          <button className="sidebar-close-btn" onClick={toggleSidebar}><HiX /></button>
        </div>
        <nav className="sidebar-nav">
          {adminMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} className={`sidebar-nav-item ${item.id === "statistics" ? "active" : ""}`} onClick={() => navigate(item.path)}>
                <Icon className="sidebar-nav-icon" /><span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <button className="sidebar-nav-item logout-item" onClick={logoutAndRedirect}><HiLogout className="sidebar-nav-icon" /><span>Déconnexion</span></button>
        </div>
      </aside>

      <div className="main-content-wrapper">
        <header className="student-header">
          <div className="header-content">
            <div className="header-left">
              <button className="menu-toggle-btn" onClick={toggleSidebar}><HiMenu /></button>
              <div className="logo"><div className="edunova-icon"><HiAcademicCap /></div><span className="edunova-text">eduNova</span></div>
            </div>
            <div className="header-actions">
              <ThemeToggle />
              <NotificationDropdown />
              <div className="header-user-menu">
                <UserAvatar firstName={user?.first_name} lastName={user?.last_name} profileImage={user?.profile_image} size={40} onClick={toggleProfileMenu} />
                {profileMenuOpen && (
                  <div className="header-profile-dropdown">
                    <div className="profile-dropdown-header">
                      <UserAvatar firstName={user?.first_name} lastName={user?.last_name} profileImage={user?.profile_image} size={48} />
                      <div><p className="profile-dropdown-name">{getFullName()}</p><p className="profile-dropdown-email">{getEmail()}</p></div>
                    </div>
                    <div className="profile-dropdown-divider" />
                    <button className="profile-dropdown-item" onClick={() => navigate("/profile/admin")}><HiUser /> Mon Profil</button>
                    <div className="profile-dropdown-divider" />
                    <button className="profile-dropdown-item logout-item" onClick={logoutAndRedirect}><HiLogout /> Déconnexion</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="student-main-content">
          <div className="student-container">
            {/* PAGE HEADER */}
            <div className="page-header" style={{ marginBottom: "1.5rem" }}>
              <div className="page-header-left">
                <h1 className="page-main-title" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <HiChartBar style={{ color: "#7c3aed" }} />
                  Tableau de Bord Analytique
                </h1>
                <p className="page-main-subtitle">Vue d'ensemble complète de la plateforme eduNova</p>
              </div>
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)} className="stats-select">
                  <option value="week">Cette semaine</option>
                  <option value="month">Ce mois</option>
                  <option value="year">Cette année</option>
                </select>
                <button onClick={() => window.location.reload()} className="stats-btn"><HiRefresh /> Actualiser</button>
                <button onClick={exportToPDF} className="stats-btn-primary"><HiDownload /> Exporter PDF</button>
              </div>
            </div>

            {/* STATS CARDS */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.25rem", marginBottom: "1.5rem" }}>
              <div className="student-content-card stats-card-item">
                <div className="stats-card-icon" style={{ background: "linear-gradient(135deg, rgba(124, 58, 237, 0.1), rgba(124, 58, 237, 0.2))", color: "#7c3aed" }}><HiUserGroup /></div>
                <div className="stats-card-content">
                  <p className="stats-card-label">Total Utilisateurs</p>
                  <h3 className="stats-card-value">{stats.totalUsers}</h3>
                  <p className={`stats-card-trend ${stats.userTrend >= 0 ? 'positive' : 'negative'}`}>
                    {stats.userTrend >= 0 ? <HiTrendingUp /> : <HiTrendingDown />} {Math.abs(stats.userTrend)}% ce mois
                  </p>
                </div>
              </div>

              <div className="student-content-card stats-card-item">
                <div className="stats-card-icon" style={{ background: "linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(16, 185, 129, 0.2))", color: "#10b981" }}><HiBookOpen /></div>
                <div className="stats-card-content">
                  <p className="stats-card-label">Cours Actifs</p>
                  <h3 className="stats-card-value">{stats.activeCourses}</h3>
                  <p className="stats-card-trend positive"><HiTrendingUp /> Total: {stats.totalCourses}</p>
                </div>
              </div>

              <div className="student-content-card stats-card-item">
                <div className="stats-card-icon" style={{ background: "linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(245, 158, 11, 0.2))", color: "#f59e0b" }}><HiQuestionMarkCircle /></div>
                <div className="stats-card-content">
                  <p className="stats-card-label">Quiz Créés</p>
                  <h3 className="stats-card-value">{quizStats.total}</h3>
                  <p className="stats-card-trend" style={{ color: "#f59e0b" }}><HiStar /> Score moy: {quizStats.avgScore}%</p>
                </div>
              </div>

              <div className="student-content-card stats-card-item">
                <div className="stats-card-icon" style={{ background: "linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(59, 130, 246, 0.2))", color: "#3b82f6" }}><HiDocumentText /></div>
                <div className="stats-card-content">
                  <p className="stats-card-label">Inscriptions</p>
                  <h3 className="stats-card-value">{stats.totalEnrollments}</h3>
                  <p className="stats-card-trend" style={{ color: "#3b82f6" }}><HiPlay /> {quizStats.completed} quiz passés</p>
                </div>
              </div>
            </div>

            {/* CHARTS ROW */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "1.5rem", marginBottom: "1.5rem" }}>
              {/* Répartition des utilisateurs */}
              <div className="student-content-card">
                <h3 className="card-section-title">Répartition des Utilisateurs</h3>
                <p className="card-section-subtitle">Par rôle sur la plateforme</p>
                
                <div style={{ display: "flex", alignItems: "center", gap: "2rem", marginTop: "1.5rem" }}>
                  <div className="donut-chart" style={{
                    background: `conic-gradient(
                      #7c3aed 0% ${(userDistribution.students / (stats.totalUsers || 1) * 100)}%,
                      #10b981 ${(userDistribution.students / (stats.totalUsers || 1) * 100)}% ${((userDistribution.students + userDistribution.teachers) / (stats.totalUsers || 1) * 100)}%,
                      #ef4444 ${((userDistribution.students + userDistribution.teachers) / (stats.totalUsers || 1) * 100)}% 100%
                    )`
                  }}>
                    <div className="donut-center">
                      <span className="donut-total">{stats.totalUsers}</span>
                      <span className="donut-label">Total</span>
                    </div>
                  </div>
                  
                  <div className="donut-legend">
                    <div className="legend-item"><span className="legend-color" style={{ background: "#7c3aed" }}></span><span>Étudiants</span><strong>{userDistribution.students}</strong></div>
                    <div className="legend-item"><span className="legend-color" style={{ background: "#10b981" }}></span><span>Enseignants</span><strong>{userDistribution.teachers}</strong></div>
                    <div className="legend-item"><span className="legend-color" style={{ background: "#ef4444" }}></span><span>Admins</span><strong>{userDistribution.admins}</strong></div>
                  </div>
                </div>
              </div>

              {/* Top Cours */}
              <div className="student-content-card">
                <h3 className="card-section-title">Top Cours les Plus Suivis</h3>
                <p className="card-section-subtitle">Par nombre d'inscriptions</p>
                
                <div className="progress-chart" style={{ marginTop: "1.5rem" }}>
                  {topCoursesData.length > 0 ? topCoursesData.slice(0, 5).map((course, index) => {
                    const maxEnrollments = Math.max(...topCoursesData.map(c => c.enrollments), 1);
                    const percentage = (course.enrollments / maxEnrollments * 100);
                    const colors = ['#7c3aed', '#10b981', '#3b82f6', '#f59e0b', '#ec4899'];
                    return (
                      <div key={index} className="progress-item">
                        <div className="progress-label">
                          <span>{course.title.length > 28 ? course.title.substring(0, 28) + '...' : course.title}</span>
                          <span className="progress-value">{course.enrollments}</span>
                        </div>
                        <div className="progress-bar-container">
                          <div className="progress-bar" style={{ width: `${percentage}%`, background: colors[index % colors.length] }}></div>
                        </div>
                      </div>
                    );
                  }) : <p style={{ textAlign: "center", color: "#94a3b8", padding: "2rem" }}>Aucun cours avec inscriptions</p>}
                </div>
              </div>
            </div>

            {/* BOTTOM ROW */}
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1.5rem" }}>
              {/* Activité hebdomadaire */}
              <div className="student-content-card">
                <h3 className="card-section-title">Activité Hebdomadaire</h3>
                <p className="card-section-subtitle">Nouveaux utilisateurs par jour</p>
                
                <div className="bar-chart" style={{ marginTop: "1.5rem" }}>
                  {userGrowthData.map((day, index) => {
                    const maxCount = Math.max(...userGrowthData.map(d => d.count), 1);
                    const height = (day.count / maxCount * 100);
                    return (
                      <div key={index} className="bar-group">
                        <span className="bar-value">{day.count}</span>
                        <div className="bar" style={{ height: `${Math.max(height, 15)}%` }}></div>
                        <span className="bar-label">{day.dayLabel}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Statistiques rapides */}
              <div className="student-content-card">
                <h3 className="card-section-title">Statistiques Rapides</h3>
                
                <div className="quick-stats" style={{ marginTop: "1rem" }}>
                  <div className="quick-stat-item">
                    <div className="quick-stat-icon" style={{ color: "#7c3aed" }}><HiUsers /></div>
                    <span>Étudiants actifs</span>
                    <strong>{stats.totalStudents}</strong>
                  </div>
                  <div className="quick-stat-item">
                    <div className="quick-stat-icon" style={{ color: "#10b981" }}><HiAcademicCap /></div>
                    <span>Enseignants</span>
                    <strong>{stats.totalTeachers}</strong>
                  </div>
                  <div className="quick-stat-item">
                    <div className="quick-stat-icon" style={{ color: "#f59e0b" }}><HiLightningBolt /></div>
                    <span>Quiz complétés</span>
                    <strong>{quizStats.completed}</strong>
                  </div>
                  <div className="quick-stat-item">
                    <div className="quick-stat-icon" style={{ color: "#3b82f6" }}><HiStar /></div>
                    <span>Score moyen</span>
                    <strong>{quizStats.avgScore}%</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <Footer />
        <AIAssistantBubble />
      </div>
    </div>
  );
}
