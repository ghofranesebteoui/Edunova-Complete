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
  HiDownload,
  HiDocumentText,
  HiTrash,
  HiSearch,
  HiFolder,
  HiPlay,
  HiSparkles,
  HiFilter,
  HiSortDescending,
  HiEye,
  HiClock,
  HiRefresh,
  HiCloud,
  HiPhotograph,
  HiCode,
  HiArchive,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import "./StudentDashboard.css";

export default function StudentDownloads({ handleLogout }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("downloads");
  const [downloads, setDownloads] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUserProfile = async () => {
      // Charger depuis localStorage d'abord
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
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

    // Charger les téléchargements depuis localStorage ou données de démonstration
    const savedDownloads = JSON.parse(localStorage.getItem("student_downloads") || "[]");
    
    // Si pas de téléchargements, ajouter des données de démonstration
    if (savedDownloads.length === 0) {
      const demoDownloads = [
        {
          id: 1,
          name: "Introduction à React.pdf",
          type: "pdf",
          courseName: "Développement Web Avancé",
          size: 2457600,
          downloadedAt: new Date(Date.now() - 86400000).toISOString(),
          url: "#"
        },
        {
          id: 2,
          name: "Cours JavaScript ES6+.pdf",
          type: "pdf",
          courseName: "Programmation JavaScript",
          size: 1843200,
          downloadedAt: new Date(Date.now() - 172800000).toISOString(),
          url: "#"
        },
        {
          id: 3,
          name: "Tutorial Git & GitHub.mp4",
          type: "video",
          courseName: "Git & GitHub",
          size: 156237824,
          downloadedAt: new Date(Date.now() - 259200000).toISOString(),
          url: "#"
        },
        {
          id: 4,
          name: "Exercices SQL.zip",
          type: "archive",
          courseName: "Bases de Données",
          size: 524288,
          downloadedAt: new Date(Date.now() - 345600000).toISOString(),
          url: "#"
        },
        {
          id: 5,
          name: "Projet Final - Template.docx",
          type: "document",
          courseName: "Projet de fin d'études",
          size: 102400,
          downloadedAt: new Date(Date.now() - 432000000).toISOString(),
          url: "#"
        }
      ];
      setDownloads(demoDownloads);
      localStorage.setItem("student_downloads", JSON.stringify(demoDownloads));
    } else {
      setDownloads(savedDownloads);
    }
  }, []);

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

  const logoutAndRedirect = () => {
    handleLogout();
    navigate("/login");
  };

  const getFullName = () => {
    if (!user) return "Étudiant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Étudiant";
  };

  const getInitials = () => {
    if (!user) return "ET";
    const firstName = user.first_name || "";
    const lastName = user.last_name || "";
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "ET";
  };

  const getEmail = () => user?.email || "etudiant@edunova.tn";

  const menuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/etudiant" },
    { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/etudiant/courses" },
    { id: "quiz", label: "Quiz", icon: HiClipboardList, path: "/etudiant/quiz" },
    { id: "todos", label: "To-Do Liste", icon: HiCheckCircle, path: "/etudiant/todos" },
    { id: "messages", label: "Messagerie", icon: HiChatAlt2, path: "/etudiant/messages" },
  ];

  const handleMenuClick = (item) => {
    setActiveMenu(item.id);
    setSidebarOpen(false);
    if (item.path) {
      navigate(item.path);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm("Supprimer ce fichier de la liste des téléchargements ?")) {
      const updated = downloads.filter(d => d.id !== id);
      setDownloads(updated);
      localStorage.setItem("student_downloads", JSON.stringify(updated));
    }
  };

  const handleClearAll = () => {
    if (window.confirm("Supprimer tout l'historique des téléchargements ?")) {
      setDownloads([]);
      localStorage.setItem("student_downloads", JSON.stringify([]));
    }
  };

  const handleReDownload = (download) => {
    if (download.url && download.url !== "#") {
      window.open(download.url, "_blank");
    } else {
      alert("Le fichier sera téléchargé à nouveau");
    }
  };

  const getFileIcon = (type) => {
    const iconStyle = { fontSize: "1.5rem" };
    switch (type) {
      case "pdf":
        return <HiDocumentText style={{ ...iconStyle, color: "#ef4444" }} />;
      case "video":
        return <HiPlay style={{ ...iconStyle, color: "#3b82f6" }} />;
      case "image":
        return <HiPhotograph style={{ ...iconStyle, color: "#10b981" }} />;
      case "code":
        return <HiCode style={{ ...iconStyle, color: "#8b5cf6" }} />;
      case "archive":
        return <HiArchive style={{ ...iconStyle, color: "#f59e0b" }} />;
      default:
        return <HiFolder style={{ ...iconStyle, color: "#64748b" }} />;
    }
  };

  const getFileColor = (type) => {
    switch (type) {
      case "pdf": return "#fef2f2";
      case "video": return "#eff6ff";
      case "image": return "#f0fdf4";
      case "code": return "#faf5ff";
      case "archive": return "#fffbeb";
      default: return "#f8fafc";
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return "Aujourd'hui";
    if (days === 1) return "Hier";
    if (days < 7) return `Il y a ${days} jours`;
    
    return date.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const getTotalSize = () => {
    const total = downloads.reduce((sum, d) => sum + (d.size || 0), 0);
    return formatFileSize(total);
  };

  // Filtrage et tri
  const filteredDownloads = downloads
    .filter(d => {
      const matchesSearch = d.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.courseName?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === "all" || d.type === filterType;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      if (sortBy === "date") return new Date(b.downloadedAt) - new Date(a.downloadedAt);
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "size") return b.size - a.size;
      return 0;
    });

  const fileTypes = [
    { value: "all", label: "Tous les fichiers", count: downloads.length },
    { value: "pdf", label: "PDF", count: downloads.filter(d => d.type === "pdf").length },
    { value: "video", label: "Vidéos", count: downloads.filter(d => d.type === "video").length },
    { value: "archive", label: "Archives", count: downloads.filter(d => d.type === "archive").length },
  ];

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
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/etudiant/ask"); }}>
            <HiSparkles className="sidebar-nav-icon" />
            <span>Assistant IA</span>
          </button>
          <button className="sidebar-nav-item active" onClick={() => { setSidebarOpen(false); navigate("/etudiant/downloads"); }}>
            <HiDownload className="sidebar-nav-icon" />
            <span>Mes téléchargements</span>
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
                    <button className="profile-dropdown-item" onClick={() => navigate("/profile/student")}>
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

        {/* MAIN CONTENT */}
        <main className="student-main-content">
          <div className="student-container">
            {/* PAGE HEADER */}
            <div className="page-header">
              <h1 className="page-main-title" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <HiCloud style={{ color: "#6366f1" }} />
                Mes Téléchargements
              </h1>
              <p className="page-main-subtitle">Gérez et retrouvez tous vos fichiers téléchargés</p>
            </div>

            {/* CONTENT */}
            <div style={{ marginTop: "1.5rem" }}>
              {/* Stats Cards */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "1rem",
                marginBottom: "1.5rem"
              }}>
                <div style={{
                  background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                  borderRadius: "16px",
                  padding: "1.5rem",
                  color: "white",
                  position: "relative",
                  overflow: "hidden"
                }}>
                  <div style={{ position: "absolute", right: "-20px", top: "-20px", opacity: 0.1, fontSize: "8rem" }}>
                    <HiDownload />
                  </div>
                  <HiDownload style={{ fontSize: "2rem", marginBottom: "0.75rem" }} />
                  <div style={{ fontSize: "2.5rem", fontWeight: "700", lineHeight: 1 }}>{downloads.length}</div>
                  <div style={{ opacity: 0.9, marginTop: "0.25rem" }}>Fichiers téléchargés</div>
                </div>

                <div style={{
                  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              borderRadius: "16px",
              padding: "1.5rem",
              color: "white",
              position: "relative",
              overflow: "hidden"
            }}>
              <div style={{ position: "absolute", right: "-20px", top: "-20px", opacity: 0.1, fontSize: "8rem" }}>
                <HiArchive />
              </div>
              <HiArchive style={{ fontSize: "2rem", marginBottom: "0.75rem" }} />
              <div style={{ fontSize: "2.5rem", fontWeight: "700", lineHeight: 1 }}>{getTotalSize()}</div>
              <div style={{ opacity: 0.9, marginTop: "0.25rem" }}>Espace total</div>
            </div>

            <div style={{
              background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
              borderRadius: "16px",
              padding: "1.5rem",
              color: "white",
              position: "relative",
              overflow: "hidden"
            }}>
              <div style={{ position: "absolute", right: "-20px", top: "-20px", opacity: 0.1, fontSize: "8rem" }}>
                <HiClock />
              </div>
              <HiClock style={{ fontSize: "2rem", marginBottom: "0.75rem" }} />
              <div style={{ fontSize: "2.5rem", fontWeight: "700", lineHeight: 1 }}>
                {downloads.filter(d => {
                  const days = Math.floor((new Date() - new Date(d.downloadedAt)) / (1000 * 60 * 60 * 24));
                  return days < 7;
                }).length}
              </div>
              <div style={{ opacity: 0.9, marginTop: "0.25rem" }}>Cette semaine</div>
            </div>
          </div>

          {/* Toolbar */}
          <div style={{
            background: "white",
            borderRadius: "16px",
            padding: "1rem 1.5rem",
            marginBottom: "1.5rem",
            boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
            display: "flex",
            flexWrap: "wrap",
            gap: "1rem",
            alignItems: "center"
          }}>
            {/* Search */}
            <div style={{ position: "relative", flex: "1", minWidth: "200px" }}>
              <HiSearch style={{
                position: "absolute",
                left: "1rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#94a3b8"
              }} />
              <input
                type="text"
                placeholder="Rechercher un fichier..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem 0.75rem 2.75rem",
                  border: "2px solid #e2e8f0",
                  borderRadius: "12px",
                  fontSize: "0.95rem",
                  transition: "border-color 0.2s",
                  outline: "none"
                }}
                onFocus={(e) => e.target.style.borderColor = "#8b5cf6"}
                onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
              />
            </div>

            {/* Filter */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <HiFilter style={{ color: "#64748b" }} />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                style={{
                  padding: "0.75rem 1rem",
                  border: "2px solid #e2e8f0",
                  borderRadius: "12px",
                  background: "white",
                  cursor: "pointer",
                  outline: "none"
                }}
              >
                {fileTypes.map(ft => (
                  <option key={ft.value} value={ft.value}>
                    {ft.label} ({ft.count})
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <HiSortDescending style={{ color: "#64748b" }} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  padding: "0.75rem 1rem",
                  border: "2px solid #e2e8f0",
                  borderRadius: "12px",
                  background: "white",
                  cursor: "pointer",
                  outline: "none"
                }}
              >
                <option value="date">Date</option>
                <option value="name">Nom</option>
                <option value="size">Taille</option>
              </select>
            </div>

            {/* Clear All */}
            {downloads.length > 0 && (
              <button
                onClick={handleClearAll}
                style={{
                  padding: "0.75rem 1rem",
                  background: "#fef2f2",
                  border: "none",
                  borderRadius: "12px",
                  color: "#ef4444",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontWeight: "500"
                }}
              >
                <HiTrash /> Tout effacer
              </button>
            )}
          </div>

          {/* Downloads List */}
          <div style={{
            background: "white",
            borderRadius: "16px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
            overflow: "hidden"
          }}>
            {filteredDownloads.length === 0 ? (
              <div style={{
                padding: "4rem 2rem",
                textAlign: "center"
              }}>
                <div style={{
                  width: "100px",
                  height: "100px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #f1f5f9, #e2e8f0)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 1.5rem",
                  fontSize: "3rem",
                  color: "#94a3b8"
                }}>
                  <HiDownload />
                </div>
                <h3 style={{ color: "#1e293b", marginBottom: "0.5rem", fontSize: "1.25rem" }}>
                  {searchTerm || filterType !== "all" ? "Aucun résultat trouvé" : "Aucun téléchargement"}
                </h3>
                <p style={{ color: "#64748b", maxWidth: "400px", margin: "0 auto" }}>
                  {searchTerm || filterType !== "all" 
                    ? "Essayez de modifier vos critères de recherche"
                    : "Vos fichiers téléchargés depuis les cours apparaîtront ici"}
                </p>
                {!searchTerm && filterType === "all" && (
                  <button
                    onClick={() => navigate("/etudiant/courses")}
                    style={{
                      marginTop: "1.5rem",
                      padding: "0.875rem 2rem",
                      background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                      border: "none",
                      borderRadius: "12px",
                      color: "white",
                      fontWeight: "600",
                      cursor: "pointer"
                    }}
                  >
                    Explorer mes cours
                  </button>
                )}
              </div>
            ) : (
              <div>
                {filteredDownloads.map((download, index) => (
                  <div
                    key={download.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      padding: "1.25rem 1.5rem",
                      borderBottom: index < filteredDownloads.length - 1 ? "1px solid #f1f5f9" : "none",
                      gap: "1rem",
                      transition: "background 0.2s",
                      cursor: "pointer"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "#fafafa"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                  >
                    {/* File Icon */}
                    <div style={{
                      width: "56px",
                      height: "56px",
                      borderRadius: "14px",
                      background: getFileColor(download.type),
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0
                    }}>
                      {getFileIcon(download.type)}
                    </div>

                    {/* File Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontWeight: "600",
                        color: "#1e293b",
                        marginBottom: "0.35rem",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        fontSize: "1rem"
                      }}>
                        {download.name}
                      </div>
                      <div style={{
                        fontSize: "0.85rem",
                        color: "#64748b",
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "0.5rem",
                        alignItems: "center"
                      }}>
                        <span style={{
                          background: "#f1f5f9",
                          padding: "0.2rem 0.6rem",
                          borderRadius: "6px",
                          fontSize: "0.8rem"
                        }}>
                          {download.courseName}
                        </span>
                        <span>•</span>
                        <span>{formatFileSize(download.size || 0)}</span>
                        <span>•</span>
                        <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                          <HiClock style={{ fontSize: "0.9rem" }} />
                          {formatDate(download.downloadedAt)}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display: "flex", gap: "0.35rem", flexShrink: 0 }}>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleReDownload(download); }}
                        style={{
                          padding: "0.45rem 0.75rem",
                          background: "#f0fdf4",
                          border: "1.5px solid #bbf7d0",
                          borderRadius: "0.4rem",
                          color: "#10b981",
                          cursor: "pointer",
                          transition: "all 0.15s",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "0.35rem",
                          fontSize: "0.8rem",
                          fontWeight: "500"
                        }}
                        title="Télécharger à nouveau"
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#dcfce7";
                          e.currentTarget.style.borderColor = "#10b981";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "#f0fdf4";
                          e.currentTarget.style.borderColor = "#bbf7d0";
                        }}
                      >
                        <HiRefresh style={{ fontSize: "0.95rem", color: "#10b981" }} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); }}
                        style={{
                          padding: "0.45rem 0.75rem",
                          background: "#eff6ff",
                          border: "1.5px solid #bfdbfe",
                          borderRadius: "0.4rem",
                          color: "#3b82f6",
                          cursor: "pointer",
                          transition: "all 0.15s",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "0.35rem",
                          fontSize: "0.8rem",
                          fontWeight: "500"
                        }}
                        title="Aperçu"
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#dbeafe";
                          e.currentTarget.style.borderColor = "#3b82f6";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "#eff6ff";
                          e.currentTarget.style.borderColor = "#bfdbfe";
                        }}
                      >
                        <HiEye style={{ fontSize: "0.95rem", color: "#3b82f6" }} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(download.id); }}
                        style={{
                          padding: "0.45rem 0.75rem",
                          background: "#fef2f2",
                          border: "1.5px solid #fecaca",
                          borderRadius: "0.4rem",
                          color: "#ef4444",
                          cursor: "pointer",
                          transition: "all 0.15s",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "0.35rem",
                          fontSize: "0.8rem",
                          fontWeight: "500"
                        }}
                        title="Supprimer"
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#fee2e2";
                          e.currentTarget.style.borderColor = "#ef4444";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "#fef2f2";
                          e.currentTarget.style.borderColor = "#fecaca";
                        }}
                      >
                        <HiTrash style={{ fontSize: "0.95rem", color: "#ef4444" }} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
            </div>
          </div>
          <Footer />
        </main>
      </div>
      
      <AIAssistantBubble />
    </div>
  );
}
