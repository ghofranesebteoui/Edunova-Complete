import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiMenu, HiHome, HiUserGroup, HiBookOpen, HiChartBar, HiCog, HiLogout, HiX,
  HiAcademicCap, HiUser, HiQuestionMarkCircle, HiChatAlt2, HiShieldCheck,
  HiBell, HiColorSwatch, HiGlobe, HiMail, HiLockClosed, HiCheck, HiRefresh,
  HiSave, HiMoon, HiSun, HiExclamation,
} from "react-icons/hi";
import { useTheme } from "../../contexts/ThemeContext";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";

export default function AdminSettings({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [saveStatus, setSaveStatus] = useState(null);
  
  // Paramètres stockés en localStorage
  const [emailNotifications, setEmailNotifications] = useState(() => {
    return localStorage.getItem('edunova_email_notif') !== 'false';
  });
  const [pushNotifications, setPushNotifications] = useState(() => {
    return localStorage.getItem('edunova_push_notif') !== 'false';
  });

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

  const getFullName = () => user ? `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Administrateur" : "Administrateur";
  const getEmail = () => user?.email || "admin@edunova.tn";

  const handleSaveNotifications = () => {
    setSaveStatus("saving");
    localStorage.setItem('edunova_email_notif', emailNotifications.toString());
    localStorage.setItem('edunova_push_notif', pushNotifications.toString());
    
    setTimeout(() => {
      setSaveStatus("success");
      setTimeout(() => setSaveStatus(null), 3000);
    }, 500);
  };

  const ToggleSwitch = ({ checked, onChange }) => (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      style={{
        position: "relative",
        width: "52px",
        height: "28px",
        background: checked ? "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)" : "#cbd5e1",
        border: "none",
        borderRadius: "28px",
        cursor: "pointer",
        transition: "all 0.3s ease",
        padding: 0,
      }}
    >
      <span style={{
        position: "absolute",
        top: "3px",
        left: checked ? "27px" : "3px",
        width: "22px",
        height: "22px",
        background: "white",
        borderRadius: "50%",
        transition: "all 0.3s ease",
        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.2)",
      }} />
    </button>
  );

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
              <button key={item.id} className={`sidebar-nav-item ${item.id === "settings" ? "active" : ""}`} onClick={() => navigate(item.path)}>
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
                  <HiCog style={{ color: "#7c3aed" }} /> Paramètres
                </h1>
                <p className="page-main-subtitle">Configurez vos préférences</p>
              </div>
              {saveStatus && (
                <div style={{
                  display: "flex", alignItems: "center", gap: "0.5rem",
                  padding: "0.75rem 1.25rem", borderRadius: "10px", fontSize: "0.9rem", fontWeight: "600",
                  background: saveStatus === "saving" ? "rgba(59, 130, 246, 0.1)" : "rgba(16, 185, 129, 0.1)",
                  color: saveStatus === "saving" ? "#3b82f6" : "#10b981",
                }}>
                  {saveStatus === "saving" ? <><HiRefresh className="spin-icon" /> Enregistrement...</> : <><HiCheck /> Enregistré !</>}
                </div>
              )}
            </div>

            {/* APPARENCE - Thème */}
            <div className="student-content-card" style={{ marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem", paddingBottom: "1rem", borderBottom: "2px solid var(--border-color)" }}>
                <div style={{ padding: "0.75rem", background: "linear-gradient(135deg, rgba(124, 58, 237, 0.1), rgba(124, 58, 237, 0.2))", borderRadius: "12px", color: "#7c3aed", fontSize: "1.5rem" }}>
                  <HiColorSwatch />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: "600", color: "var(--text-primary)", margin: 0 }}>Apparence</h3>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-tertiary)", margin: "0.25rem 0 0 0" }}>Personnalisez l'interface</p>
                </div>
              </div>

              {/* Thème */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1.25rem", background: "var(--bg-tertiary)", borderRadius: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div style={{ width: "48px", height: "48px", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--card-bg)", borderRadius: "12px", color: "#7c3aed", fontSize: "1.5rem" }}>
                    {theme === 'dark' ? <HiMoon /> : <HiSun />}
                  </div>
                  <div>
                    <h4 style={{ fontSize: "1rem", fontWeight: "600", color: "var(--text-primary)", margin: 0 }}>Thème de l'interface</h4>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-tertiary)", margin: "0.25rem 0 0 0" }}>
                      Actuellement : <strong>{theme === 'dark' ? 'Mode sombre' : 'Mode clair'}</strong>
                    </p>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <button
                    onClick={() => { if (theme === 'dark') toggleTheme(); }}
                    style={{
                      display: "flex", alignItems: "center", gap: "0.5rem",
                      padding: "0.75rem 1.25rem", border: "2px solid", borderRadius: "10px",
                      borderColor: theme === 'light' ? "#7c3aed" : "var(--border-color)",
                      background: theme === 'light' ? "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)" : "var(--card-bg)",
                      color: theme === 'light' ? "white" : "var(--text-secondary)",
                      fontWeight: "600", fontSize: "0.9rem", cursor: "pointer", transition: "all 0.2s",
                    }}
                  >
                    <HiSun /> Clair
                  </button>
                  <button
                    onClick={() => { if (theme === 'light') toggleTheme(); }}
                    style={{
                      display: "flex", alignItems: "center", gap: "0.5rem",
                      padding: "0.75rem 1.25rem", border: "2px solid", borderRadius: "10px",
                      borderColor: theme === 'dark' ? "#7c3aed" : "var(--border-color)",
                      background: theme === 'dark' ? "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)" : "var(--card-bg)",
                      color: theme === 'dark' ? "white" : "var(--text-secondary)",
                      fontWeight: "600", fontSize: "0.9rem", cursor: "pointer", transition: "all 0.2s",
                    }}
                  >
                    <HiMoon /> Sombre
                  </button>
                </div>
              </div>
            </div>

            {/* NOTIFICATIONS */}
            <div className="student-content-card" style={{ marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem", paddingBottom: "1rem", borderBottom: "2px solid var(--border-color)" }}>
                <div style={{ padding: "0.75rem", background: "linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(16, 185, 129, 0.2))", borderRadius: "12px", color: "#10b981", fontSize: "1.5rem" }}>
                  <HiBell />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: "600", color: "var(--text-primary)", margin: 0 }}>Notifications</h3>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-tertiary)", margin: "0.25rem 0 0 0" }}>Gérez vos alertes</p>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {/* Email */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1.25rem", background: "var(--bg-tertiary)", borderRadius: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{ width: "48px", height: "48px", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--card-bg)", borderRadius: "12px", color: "#10b981", fontSize: "1.5rem" }}>
                      <HiMail />
                    </div>
                    <div>
                      <h4 style={{ fontSize: "1rem", fontWeight: "600", color: "var(--text-primary)", margin: 0 }}>Notifications par email</h4>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-tertiary)", margin: "0.25rem 0 0 0" }}>Recevoir les alertes importantes par email</p>
                    </div>
                  </div>
                  <ToggleSwitch checked={emailNotifications} onChange={setEmailNotifications} />
                </div>

                {/* Push */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1.25rem", background: "var(--bg-tertiary)", borderRadius: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{ width: "48px", height: "48px", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--card-bg)", borderRadius: "12px", color: "#10b981", fontSize: "1.5rem" }}>
                      <HiBell />
                    </div>
                    <div>
                      <h4 style={{ fontSize: "1rem", fontWeight: "600", color: "var(--text-primary)", margin: 0 }}>Notifications push</h4>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-tertiary)", margin: "0.25rem 0 0 0" }}>Notifications dans le navigateur</p>
                    </div>
                  </div>
                  <ToggleSwitch checked={pushNotifications} onChange={setPushNotifications} />
                </div>

                {/* Bouton sauvegarder notifications */}
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.5rem" }}>
                  <button
                    onClick={handleSaveNotifications}
                    style={{
                      display: "flex", alignItems: "center", gap: "0.5rem",
                      padding: "0.75rem 1.5rem", border: "none", borderRadius: "10px",
                      background: "linear-gradient(135deg, #10b981 0%, #34d399 100%)", color: "white",
                      fontWeight: "600", fontSize: "0.9rem", cursor: "pointer",
                    }}
                  >
                    <HiSave /> Sauvegarder les notifications
                  </button>
                </div>
              </div>
            </div>

            {/* COMPTE & SÉCURITÉ */}
            <div className="student-content-card" style={{ marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem", paddingBottom: "1rem", borderBottom: "2px solid var(--border-color)" }}>
                <div style={{ padding: "0.75rem", background: "linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(59, 130, 246, 0.2))", borderRadius: "12px", color: "#3b82f6", fontSize: "1.5rem" }}>
                  <HiShieldCheck />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: "600", color: "var(--text-primary)", margin: 0 }}>Compte & Sécurité</h3>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-tertiary)", margin: "0.25rem 0 0 0" }}>Gérez votre compte</p>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {/* Profil */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1.25rem", background: "var(--bg-tertiary)", borderRadius: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{ width: "48px", height: "48px", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--card-bg)", borderRadius: "12px", color: "#3b82f6", fontSize: "1.5rem" }}>
                      <HiUser />
                    </div>
                    <div>
                      <h4 style={{ fontSize: "1rem", fontWeight: "600", color: "var(--text-primary)", margin: 0 }}>Mon profil</h4>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-tertiary)", margin: "0.25rem 0 0 0" }}>Modifier vos informations personnelles</p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate("/profile/admin")}
                    style={{
                      display: "flex", alignItems: "center", gap: "0.5rem",
                      padding: "0.75rem 1.25rem", border: "2px solid #3b82f6", borderRadius: "10px",
                      background: "transparent", color: "#3b82f6", fontWeight: "600",
                      fontSize: "0.9rem", cursor: "pointer", transition: "all 0.2s",
                    }}
                  >
                    <HiUser /> Voir le profil
                  </button>
                </div>

                {/* Mot de passe */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1.25rem", background: "var(--bg-tertiary)", borderRadius: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{ width: "48px", height: "48px", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--card-bg)", borderRadius: "12px", color: "#3b82f6", fontSize: "1.5rem" }}>
                      <HiLockClosed />
                    </div>
                    <div>
                      <h4 style={{ fontSize: "1rem", fontWeight: "600", color: "var(--text-primary)", margin: 0 }}>Mot de passe</h4>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-tertiary)", margin: "0.25rem 0 0 0" }}>Modifier votre mot de passe</p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate("/profile/admin")}
                    style={{
                      display: "flex", alignItems: "center", gap: "0.5rem",
                      padding: "0.75rem 1.25rem", border: "2px solid var(--border-color)", borderRadius: "10px",
                      background: "var(--card-bg)", color: "var(--text-primary)", fontWeight: "600",
                      fontSize: "0.9rem", cursor: "pointer", transition: "all 0.2s",
                    }}
                  >
                    <HiLockClosed /> Modifier
                  </button>
                </div>

                {/* Déconnexion */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1.25rem", background: "rgba(239, 68, 68, 0.05)", borderRadius: "12px", border: "1px solid rgba(239, 68, 68, 0.2)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{ width: "48px", height: "48px", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(239, 68, 68, 0.1)", borderRadius: "12px", color: "#ef4444", fontSize: "1.5rem" }}>
                      <HiLogout />
                    </div>
                    <div>
                      <h4 style={{ fontSize: "1rem", fontWeight: "600", color: "var(--text-primary)", margin: 0 }}>Déconnexion</h4>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-tertiary)", margin: "0.25rem 0 0 0" }}>Se déconnecter de votre compte</p>
                    </div>
                  </div>
                  <button
                    onClick={logoutAndRedirect}
                    style={{
                      display: "flex", alignItems: "center", gap: "0.5rem",
                      padding: "0.75rem 1.25rem", border: "none", borderRadius: "10px",
                      background: "linear-gradient(135deg, #ef4444 0%, #f87171 100%)", color: "white",
                      fontWeight: "600", fontSize: "0.9rem", cursor: "pointer",
                    }}
                  >
                    <HiLogout /> Se déconnecter
                  </button>
                </div>
              </div>
            </div>

            {/* INFO */}
            <div className="student-content-card" style={{ background: "linear-gradient(135deg, rgba(124, 58, 237, 0.05), rgba(168, 85, 247, 0.05))", border: "1px solid rgba(124, 58, 237, 0.2)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ padding: "0.75rem", background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)", borderRadius: "12px", color: "white", fontSize: "1.25rem" }}>
                  <HiExclamation />
                </div>
                <div>
                  <h4 style={{ fontSize: "1rem", fontWeight: "600", color: "var(--text-primary)", margin: 0 }}>Information</h4>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", margin: "0.25rem 0 0 0" }}>
                    Le thème est appliqué immédiatement. Les préférences de notifications sont sauvegardées localement.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>

        <Footer />
        <AIAssistantBubble />
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .spin-icon { animation: spin 1s linear infinite; }
      `}</style>
    </div>
  );
}
