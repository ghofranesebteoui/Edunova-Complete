import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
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
  HiQuestionMarkCircle,
  HiChat,
} from "react-icons/hi";
import NotificationDropdown from "./NotificationDropdown";
import UserAvatar from "./UserAvatar";
import ThemeToggle from "./ThemeToggle";
import API_BASE_URL from "../config/api";
import "./AdminLayout.css";

export default function AdminLayout({ children, handleLogout = () => {} }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  // Déterminer le menu actif basé sur l'URL
  const getActiveMenu = () => {
    const path = location.pathname;
    if (path.includes("/admin/users")) return "users";
    if (path.includes("/admin/courses")) return "courses";
    if (path.includes("/admin/quiz")) return "quiz";
    if (path.includes("/admin/messaging")) return "messaging";
    if (path.includes("/admin/statistics")) return "statistics";
    if (path.includes("/admin/settings")) return "settings";
    return "home";
  };

  const [activeMenu, setActiveMenu] = useState(getActiveMenu());

  // Mettre à jour le menu actif quand l'URL change
  useEffect(() => {
    setActiveMenu(getActiveMenu());
  }, [location.pathname]);

  const logoutAndRedirect = () => {
    handleLogout();
    navigate("/login");
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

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

  // Charger l'utilisateur depuis localStorage et l'API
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
          const response = await fetch(`${API_BASE_URL}/profile/me`, {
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

  const getFullName = () => {
    if (!user) return "Administrateur Système";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Administrateur";
  };

  const getEmail = () => {
    if (!user) return "admin@edunova.tn";
    return user.email || "admin@edunova.tn";
  };

  // Menu spécifique Admin
  const adminMenuItems = [
    { id: "home", label: "Accueil", icon: HiHome },
    { id: "users", label: "Utilisateurs", icon: HiUserGroup },
    { id: "courses", label: "Cours", icon: HiBookOpen },
    { id: "quiz", label: "Quiz", icon: HiQuestionMarkCircle },
    { id: "messaging", label: "Messagerie", icon: HiChat },
    { id: "statistics", label: "Statistiques", icon: HiChartBar },
    { id: "settings", label: "Paramètres", icon: HiCog },
  ];

  const handleMenuClick = (item) => {
    setActiveMenu(item.id);
    setSidebarOpen(false);
    
    switch(item.id) {
      case "home":
        navigate("/admin/dashboard");
        break;
      case "users":
        navigate("/admin/users");
        break;
      case "courses":
        navigate("/admin/courses");
        break;
      case "quiz":
        navigate("/admin/quiz");
        break;
      case "messaging":
        navigate("/admin/messaging");
        break;
      case "statistics":
        navigate("/admin/statistics");
        break;
      case "settings":
        navigate("/admin/settings");
        break;
      default:
        break;
    }
  };

  return (
    <div className={`admin-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* SIDEBAR GAUCHE */}
      <aside className={`sidebar-drawer ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo">
            <div className="edunova-icon">
              <HiAcademicCap />
            </div>
            <span className="edunova-txt">eduNova</span>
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

        {/* Actions rapides - Liste simple en bas */}
        <div className="sidebar-quick-actions">
          <div className="sidebar-section-title">Actions rapides</div>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/admin/users"); }}>
            <HiUserGroup className="sidebar-nav-icon" />
            <span>Gérer utilisateurs</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/admin/courses"); }}>
            <HiBookOpen className="sidebar-nav-icon" />
            <span>Gérer cours</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/admin/quiz"); }}>
            <HiQuestionMarkCircle className="sidebar-nav-icon" />
            <span>Gérer quiz</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/admin/messaging"); }}>
            <HiChat className="sidebar-nav-icon" />
            <span>Messagerie</span>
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
                <span className="edunova-txt">eduNova</span>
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
                    <div className="profile-dropdown-divider" />
                    <button className="profile-dropdown-item" onClick={() => { setProfileMenuOpen(false); navigate("/profile/admin"); }}>
                      <HiUser /> Mon Profil
                    </button>
                    <button className="profile-dropdown-item" onClick={() => { setProfileMenuOpen(false); navigate("/admin/settings"); }}>
                      <HiCog /> Paramètres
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

        {/* MAIN CONTENT */}
        <main className="student-main-content">
          <div className="student-container">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
