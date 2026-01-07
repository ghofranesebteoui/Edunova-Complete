import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiDocumentText,
  HiAcademicCap,
  HiFolder,
  HiVideoCamera,
  HiLink,
  HiPhotograph,
  HiDownload,
  HiExternalLink,
  HiClock,
  HiSearch,
  HiMenu,
  HiX,
  HiHome,
  HiBookOpen,
  HiClipboardList,
  HiChatAlt2,
  HiUser,
  HiLogout,
  HiChartBar,
  HiCalendar,
  HiPlus,
  HiViewGrid,
  HiViewList,
  HiChevronLeft,
  HiChevronRight,
  HiUpload,
  HiPaperClip,
  HiPencil,
  HiTrash,
  HiDotsVertical,
  HiSparkles,
} from "react-icons/hi";
import { dashboardService } from "../../services/dashboardService";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import "./TeacherDashboard.css";

export default function TeacherResources() {
  const navigate = useNavigate();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, pdf, video, link, file
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // grid or list
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);
  const [newResource, setNewResource] = useState({
    title: "",
    description: "",
    type: "pdf",
    url: "",
    course_id: "",
    file: null
  });
  const [courses, setCourses] = useState([]);
  const [uploading, setUploading] = useState(false);
  
  // États sidebar et profil
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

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
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  useEffect(() => {
    const loadResources = async () => {
      try {
        setLoading(true);
        const data = await dashboardService.getResources();
        
        // Utiliser seulement les vraies données
        setResources(data || []);
      } catch (err) {
        console.error("Erreur chargement:", err);
        // En cas d'erreur, afficher un tableau vide
        setResources([]);
      } finally {
        setLoading(false);
      }
    };
    
    loadResources();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

  const logoutAndRedirect = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  const loadCourses = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/courses", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log("Cours chargés:", data);
        setCourses(data);
      } else {
        console.error("Erreur réponse:", response.status);
      }
    } catch (error) {
      console.error("Erreur chargement cours:", error);
    }
  };

  const handleAddResource = async () => {
    if (!newResource.title || !newResource.course_id) {
      alert("Veuillez remplir au moins le titre et sélectionner un cours");
      return;
    }

    // Validation selon le type
    if (newResource.type === "link" && !newResource.url) {
      alert("Veuillez fournir une URL pour les liens");
      return;
    }

    if (["pdf", "image", "file"].includes(newResource.type) && !newResource.file && !newResource.url) {
      alert("Veuillez sélectionner un fichier ou fournir une URL");
      return;
    }

    try {
      setUploading(true);
      const token = localStorage.getItem("token");
      
      let response;

      if (newResource.file) {
        // Upload avec fichier
        const formData = new FormData();
        formData.append("file", newResource.file);
        formData.append("title", newResource.title);

        response = await fetch(`http://localhost:5000/api/courses/${newResource.course_id}/contents`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });
      } else if (newResource.url) {
        // Ajout avec URL seulement
        response = await fetch(`http://localhost:5000/api/courses/${newResource.course_id}/links`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: newResource.title,
            url: newResource.url,
          }),
        });
      } else {
        throw new Error("Aucun fichier ou URL fourni");
      }

      if (response.ok) {
        const responseData = await response.json();
        alert("Ressource ajoutée avec succès !");
        setShowAddModal(false);
        setNewResource({ title: "", description: "", type: "pdf", url: "", course_id: "", file: null });
        // Recharger les ressources
        try {
          const data = await dashboardService.getResources();
          setResources(data || []);
        } catch (reloadError) {
          console.error("Erreur rechargement:", reloadError);
          // Recharger la page si le rechargement échoue
          window.location.reload();
        }
      } else {
        const errorData = await response.json();
        alert(`Erreur lors de l'ajout de la ressource: ${errorData.message || 'Erreur inconnue'}`);
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert(`Erreur lors de l'ajout de la ressource: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Vérifier la taille du fichier (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert("Le fichier est trop volumineux. Taille maximale : 10MB");
        return;
      }
      
      setNewResource({ ...newResource, file });
    }
  };

  const getFileAccept = (type) => {
    switch (type) {
      case "pdf": return ".pdf";
      case "image": return "image/*";
      case "video": return "video/*";
      default: return "*/*";
    }
  };

  const openAddModal = () => {
    loadCourses();
    setShowAddModal(true);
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

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getIcon = (type) => {
    switch (type) {
      case "pdf": return <HiDocumentText />;
      case "video": return <HiVideoCamera />;
      case "link": return <HiLink />;
      case "image": return <HiPhotograph />;
      default: return <HiFolder />;
    }
  };

  const getTypeLabel = (type) => {
    const types = {
      pdf: "PDF",
      video: "Vidéo",
      link: "Lien",
      image: "Image",
      file: "Fichier"
    };
    return types[type] || type;
  };

  const getTypeColor = (type) => {
    const colors = {
      pdf: { bg: "#fee2e2", color: "#dc2626" },
      video: { bg: "#dbeafe", color: "#2563eb" },
      link: { bg: "#d1fae5", color: "#059669" },
      image: { bg: "#fef3c7", color: "#d97706" },
      file: { bg: "#e5e7eb", color: "#4b5563" }
    };
    return colors[type] || colors.file;
  };

  const filteredResources = resources.filter(r => {
    const matchesFilter = filter === "all" || r.content_type === filter;
    const matchesSearch = !searchTerm || 
      r.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.course_title?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Logique de pagination
  const totalPages = Math.ceil(filteredResources.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentResources = filteredResources.slice(startIndex, endIndex);

  // Réinitialiser la page quand les filtres changent
  useEffect(() => {
    setCurrentPage(1);
  }, [filter, searchTerm]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    // Scroll vers le haut pour une meilleure UX
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resourceCounts = {
    all: resources.length,
    pdf: resources.filter(r => r.content_type === "pdf").length,
    video: resources.filter(r => r.content_type === "video").length,
    link: resources.filter(r => r.content_type === "link").length,
    file: resources.filter(r => r.content_type === "file" || r.content_type === "image").length,
  };

  const handleOpen = (resource) => {
    if (resource.url) {
      window.open(resource.url, "_blank");
    } else if (resource.file_path) {
      const fileUrl = `http://localhost:5000/uploads/${resource.file_path}`;
      window.open(fileUrl, "_blank");
    } else {
      alert("Impossible d'ouvrir cette ressource : aucun lien ou fichier associé");
    }
  };

  const handleEdit = (resource, event) => {
    event.stopPropagation();
    
    setSelectedResource(resource);
    setNewResource({
      title: resource.title || "",
      description: resource.description || "",
      type: resource.content_type || "pdf",
      url: resource.url || "",
      course_id: resource.course_id || "",
      file: null
    });
    setShowEditModal(true);
  };

  const handleDelete = (resource, event) => {
    event.stopPropagation();
    
    setSelectedResource(resource);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedResource) return;

    try {
      setUploading(true);
      const token = localStorage.getItem("token");
      
      const response = await fetch(`http://localhost:5000/api/courses/${selectedResource.course_id}/contents/${selectedResource.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        alert("Ressource supprimée avec succès !");
        setShowDeleteModal(false);
        setSelectedResource(null);
        // Recharger les ressources
        try {
          const data = await dashboardService.getResources();
          setResources(data || []);
        } catch (reloadError) {
          console.error("Erreur rechargement:", reloadError);
          window.location.reload();
        }
      } else {
        const errorData = await response.json();
        alert(`Erreur lors de la suppression: ${errorData.message || 'Erreur inconnue'}`);
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert(`Erreur lors de la suppression: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateResource = async () => {
    if (!newResource.title || !selectedResource) {
      alert("Veuillez remplir au moins le titre");
      return;
    }

    try {
      setUploading(true);
      const token = localStorage.getItem("token");
      
      // Pour la modification, on ne peut que changer le titre
      const response = await fetch(`http://localhost:5000/api/courses/${selectedResource.course_id}/contents/${selectedResource.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: newResource.title,
        }),
      });

      if (response.ok) {
        alert("Ressource modifiée avec succès !");
        setShowEditModal(false);
        setSelectedResource(null);
        setNewResource({ title: "", description: "", type: "pdf", url: "", course_id: "", file: null });
        // Recharger les ressources
        try {
          const data = await dashboardService.getResources();
          setResources(data || []);
        } catch (reloadError) {
          console.error("Erreur rechargement:", reloadError);
          window.location.reload();
        }
      } else {
        const errorData = await response.json();
        alert(`Erreur lors de la modification: ${errorData.message || 'Erreur inconnue'}`);
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert(`Erreur lors de la modification: ${error.message}`);
    } finally {
      setUploading(false);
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
                className={`sidebar-nav-item ${item.id === "resources" ? "active" : ""}`}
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
          <div className="page-header" style={{ marginBottom: "2rem" }}>
            <div>
              <h1 className="page-main-title">
                <HiDocumentText style={{ display: "inline", marginRight: "0.5rem" , color : "#7c3aed" }} />
                Bibliothèque de ressources
              </h1>
              <p className="page-main-subtitle">
                Gérez et partagez vos ressources pédagogiques • {filteredResources.length} ressources {filteredResources.length !== resources.length ? `(${resources.length} au total)` : 'disponibles'}
              </p>
            </div>
            <button 
              className="student-primary-btn"
              onClick={openAddModal}
              style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: "0.5rem",
                whiteSpace: "nowrap"
              }}
            >
              <HiPlus /> Ajouter une ressource
            </button>
          </div>

          {/* Statistiques rapides */}
          <div style={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
            gap: "1rem",
            marginBottom: "2rem"
          }}>
            {[
              { icon: HiDocumentText, label: "Documents PDF", count: resourceCounts.pdf, color: "#dc2626", bg: "#fee2e2" },
              { icon: HiVideoCamera, label: "Vidéos", count: resourceCounts.video, color: "#2563eb", bg: "#dbeafe" },
              { icon: HiLink, label: "Liens externes", count: resourceCounts.link, color: "#059669", bg: "#d1fae5" },
              { icon: HiFolder, label: "Autres fichiers", count: resourceCounts.file, color: "#d97706", bg: "#fef3c7" },
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div 
                  key={idx}
                  className="student-content-card"
                  style={{ 
                    padding: "1.25rem",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    border: filter === (idx === 0 ? "pdf" : idx === 1 ? "video" : idx === 2 ? "link" : "file") ? `2px solid ${stat.color}` : "1px solid #7c3aed"
                  }}
                  onClick={() => setFilter(idx === 0 ? "pdf" : idx === 1 ? "video" : idx === 2 ? "link" : "file")}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{ 
                      width: "48px", 
                      height: "48px", 
                      borderRadius: "12px",
                      background: stat.bg,
                      color: stat.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1.5rem"
                    }}>
                      <Icon />
                    </div>
                    <div>
                      <p style={{ fontSize: "0.875rem", color: "#6b7280", marginBottom: "0.25rem" }}>{stat.label}</p>
                      <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#111827" }}>{stat.count}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Barre de recherche et filtres */}
          <div className="student-content-card" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
              {/* Recherche */}
              <div style={{ flex: "1 1 300px", position: "relative" }}>
                <HiSearch style={{ 
                  position: "absolute", 
                  left: "12px", 
                  top: "50%", 
                  transform: "translateY(-50%)",
                  color: "#9ca3af",
                  fontSize: "1.25rem"
                }} />
                <input
                  type="text"
                  placeholder="Rechercher par titre ou cours..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="modal-input"
                  style={{ 
                    paddingLeft: "45px",
                    width: "100%",
                    fontSize: "0.95rem"
                  }}
                />
              </div>

              {/* Filtres de type */}
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                {[
                  { key: "all", label: "Tout", icon: HiFolder },
                  { key: "pdf", label: "PDF", icon: HiDocumentText },
                  { key: "video", label: "Vidéos", icon: HiVideoCamera },
                  { key: "link", label: "Liens", icon: HiLink },
                  { key: "file", label: "Fichiers", icon: HiPhotograph },
                ].map(f => {
                  const Icon = f.icon;
                  const isActive = filter === f.key;
                  return (
                    <button 
                      key={f.key}
                      onClick={() => setFilter(f.key)}
                      className="student-primary-btn"
                      style={{
                        background: isActive ? "#7c3aed" : "transparent",
                        color: isActive ? "white" : "#7c3aed",
                        border: `1px solid ${isActive ? "#7c3aed" : "#e5e7eb"}`,
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        padding: "0.5rem 1rem",
                        fontSize: "0.875rem",
                        transition: "all 0.2s ease"
                      }}
                    >
                      <Icon /> {f.label} <span style={{ 
                        background: isActive ? "rgba(255,255,255,0.3)" : "#f3f4f6",
                        padding: "2px 6px",
                        borderRadius: "10px",
                        fontSize: "0.75rem",
                        fontWeight: "600",
                        color: isActive ? "white" : "#6b7280"
                      }}>
                        {resourceCounts[f.key]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Toggle vue */}
              <div style={{ display: "flex", gap: "0.25rem", marginLeft: "auto" }}>
                <button
                  onClick={() => setViewMode("grid")}
                  style={{
                    padding: "0.5rem",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    background: viewMode === "grid" ? "#7c3aed" : "white",
                    color: viewMode === "grid" ? "white" : "#6b7280",
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                >
                  <HiViewGrid style={{ fontSize: "1.25rem" }} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  style={{
                    padding: "0.5rem",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    background: viewMode === "list" ? "#7c3aed" : "white",
                    color: viewMode === "list" ? "white" : "#6b7280",
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                >
                  <HiViewList style={{ fontSize: "1.25rem" }} />
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="student-content-card" style={{ padding: "4rem", textAlign: "center" }}>
              <div style={{ 
                width: "48px", 
                height: "48px", 
                border: "4px solid #f3f4f6",
                borderTop: "4px solid #7c3aed",
                borderRadius: "50%",
                margin: "0 auto 1rem",
                animation: "spin 1s linear infinite"
              }} />
              <p style={{ color: "#6b7280" }}>Chargement des ressources...</p>
            </div>
          ) : filteredResources.length === 0 ? (
            <div className="student-content-card" style={{ padding: "4rem", textAlign: "center" }}>
              <div style={{ 
                width: "80px", 
                height: "80px", 
                borderRadius: "50%",
                background: "#f3f4f6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 1.5rem"
              }}>
                <HiDocumentText style={{ fontSize: "2.5rem", color: "#9ca3af" }} />
              </div>
              <h3 style={{ fontSize: "1.25rem", fontWeight: "600", marginBottom: "0.5rem", color: "#111827" }}>
                {searchTerm ? "Aucune ressource trouvée" : "Aucune ressource disponible"}
              </h3>
              <p style={{ color: "#6b7280", marginBottom: "1.5rem" }}>
                {searchTerm 
                  ? "Essayez de modifier vos critères de recherche" 
                  : "Commencez par ajouter des ressources à vos cours"}
              </p>
              <button 
                onClick={openAddModal}
                className="student-primary-btn"
                style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}
              >
                <HiPlus /> Ajouter une ressource
              </button>
            </div>
          ) : (
            <>
              <div style={{ 
                display: viewMode === "grid" ? "grid" : "flex",
                flexDirection: viewMode === "list" ? "column" : undefined,
                gridTemplateColumns: viewMode === "grid" ? "repeat(auto-fill, minmax(320px, 1fr))" : undefined,
                gap: "1rem" 
              }}>
                {currentResources.map((resource, index) => {
                const typeColor = getTypeColor(resource.content_type);
                return (
                  <div 
                    key={resource.id} 
                    className="student-content-card"
                    style={{ 
                      padding: "1.5rem",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                      animation: `fadeInUp 0.5s ease ${index * 0.05}s both`,
                      position: "relative",
                      overflow: "hidden"
                    }}
                    onClick={() => handleOpen(resource)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-4px)";
                      e.currentTarget.style.boxShadow = "0 12px 30px rgba(124, 58, 237, 0.15)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "";
                    }}
                  >
                    {/* Accent coloré en haut */}
                    <div style={{ 
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: "4px",
                      background: `linear-gradient(90deg, ${typeColor.color}, ${typeColor.bg})`
                    }} />

                    <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
                      <div style={{ 
                        width: "56px", 
                        height: "56px", 
                        borderRadius: "14px",
                        background: `linear-gradient(135deg, ${typeColor.bg}, ${typeColor.color}15)`,
                        color: typeColor.color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.75rem",
                        flexShrink: 0,
                        boxShadow: `0 4px 12px ${typeColor.color}20`
                      }}>
                        {getIcon(resource.content_type)}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h3 style={{ 
                          fontWeight: "600", 
                          marginBottom: "0.5rem",
                          fontSize: "1.05rem",
                          color: "#111827",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden"
                        }}>
                          {resource.title || resource.file_name || "Sans titre"}
                        </h3>
                        <p style={{ 
                          color: "#7c3aed", 
                          fontSize: "0.875rem",
                          marginBottom: "0.75rem",
                          fontWeight: "500"
                        }}>
                          📚 {resource.course_title}
                        </p>
                        {resource.description && (
                          <p style={{ 
                            color: "#6b7280", 
                            fontSize: "0.875rem",
                            marginBottom: "0.75rem",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden"
                          }}>
                            {resource.description}
                          </p>
                        )}
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                          <span style={{ 
                            background: typeColor.bg,
                            color: typeColor.color,
                            padding: "4px 10px",
                            borderRadius: "6px",
                            fontSize: "0.75rem",
                            fontWeight: "600",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px"
                          }}>
                            {getTypeLabel(resource.content_type)}
                          </span>
                          <span style={{ 
                            color: "#9ca3af", 
                            fontSize: "0.75rem", 
                            display: "flex", 
                            alignItems: "center", 
                            gap: "4px" 
                          }}>
                            <HiClock /> {formatDate(resource.created_at)}
                          </span>
                        </div>
                      </div>
                      
                      {/* Menu d'actions */}
                      <div style={{ 
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem"
                      }}>
                        {/* Icône d'ouverture */}
                        <div style={{ 
                          color: typeColor.color,
                          fontSize: "1.25rem",
                          opacity: 0.7,
                          transition: "all 0.3s"
                        }}>
                          {resource.url ? <HiExternalLink /> : <HiDownload />}
                        </div>
                        
                        {/* Boutons d'action */}
                        <div style={{ 
                          display: "flex",
                          gap: "0.25rem"
                        }}>
                          <button
                            onClick={(e) => handleEdit(resource, e)}
                            style={{
                              width: "32px",
                              height: "32px",
                              border: "none",
                              borderRadius: "6px",
                              background: "#f3f4f6",
                              color: "#6b7280",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "0.875rem",
                              transition: "all 0.2s"
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = "#e5e7eb";
                              e.currentTarget.style.color = "#374151";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = "#f3f4f6";
                              e.currentTarget.style.color = "#6b7280";
                            }}
                            title="Modifier"
                          >
                            <HiPencil />
                          </button>
                          <button
                            onClick={(e) => handleDelete(resource, e)}
                            style={{
                              width: "32px",
                              height: "32px",
                              border: "none",
                              borderRadius: "6px",
                              background: "#fef2f2",
                              color: "#dc2626",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "0.875rem",
                              transition: "all 0.2s"
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = "#fee2e2";
                              e.currentTarget.style.color = "#b91c1c";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = "#fef2f2";
                              e.currentTarget.style.color = "#dc2626";
                            }}
                            title="Supprimer"
                          >
                            <HiTrash />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div style={{ 
                  display: "flex", 
                  justifyContent: "center", 
                  alignItems: "center", 
                  gap: "0.5rem",
                  marginTop: "2rem",
                  padding: "1rem"
                }}>
                  {/* Bouton Précédent */}
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      padding: "0.75rem 1rem",
                      border: "2px solid #e5e7eb",
                      borderRadius: "10px",
                      background: currentPage === 1 ? "#f9fafb" : "white",
                      color: currentPage === 1 ? "#9ca3af" : "#374151",
                      cursor: currentPage === 1 ? "not-allowed" : "pointer",
                      transition: "all 0.2s",
                      fontSize: "0.875rem",
                      fontWeight: "500"
                    }}
                    onMouseEnter={(e) => {
                      if (currentPage !== 1) {
                        e.currentTarget.style.borderColor = "#7c3aed";
                        e.currentTarget.style.color = "#7c3aed";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentPage !== 1) {
                        e.currentTarget.style.borderColor = "#e5e7eb";
                        e.currentTarget.style.color = "#374151";
                      }
                    }}
                  >
                    <HiChevronLeft /> Précédent
                  </button>

                  {/* Numéros de page */}
                  <div style={{ display: "flex", gap: "0.25rem" }}>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        style={{
                          width: "40px",
                          height: "40px",
                          border: "2px solid",
                          borderColor: currentPage === page ? "#7c3aed" : "#e5e7eb",
                          borderRadius: "8px",
                          background: currentPage === page ? "#7c3aed" : "white",
                          color: currentPage === page ? "white" : "#374151",
                          cursor: "pointer",
                          transition: "all 0.2s",
                          fontSize: "0.875rem",
                          fontWeight: "600",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center"
                        }}
                        onMouseEnter={(e) => {
                          if (currentPage !== page) {
                            e.currentTarget.style.borderColor = "#7c3aed";
                            e.currentTarget.style.color = "#7c3aed";
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (currentPage !== page) {
                            e.currentTarget.style.borderColor = "#e5e7eb";
                            e.currentTarget.style.color = "#374151";
                          }
                        }}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  {/* Bouton Suivant */}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      padding: "0.75rem 1rem",
                      border: "2px solid #e5e7eb",
                      borderRadius: "10px",
                      background: currentPage === totalPages ? "#f9fafb" : "white",
                      color: currentPage === totalPages ? "#9ca3af" : "#374151",
                      cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                      transition: "all 0.2s",
                      fontSize: "0.875rem",
                      fontWeight: "500"
                    }}
                    onMouseEnter={(e) => {
                      if (currentPage !== totalPages) {
                        e.currentTarget.style.borderColor = "#7c3aed";
                        e.currentTarget.style.color = "#7c3aed";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentPage !== totalPages) {
                        e.currentTarget.style.borderColor = "#e5e7eb";
                        e.currentTarget.style.color = "#374151";
                      }
                    }}
                  >
                    Suivant <HiChevronRight />
                  </button>
                </div>
              )}

              {/* Info pagination */}
              {filteredResources.length > 0 && (
                <div style={{ 
                  textAlign: "center", 
                  color: "#6b7280", 
                  fontSize: "0.875rem",
                  marginTop: "1rem"
                }}>
                  Affichage de {startIndex + 1} à {Math.min(endIndex, filteredResources.length)} sur {filteredResources.length} ressources
                </div>
              )}
            </>
          )}
          </div>

          <style>{`
            @keyframes fadeInUp {
              from {
                opacity: 0;
                transform: translateY(20px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          `}</style>
        </main>
        
        {/* FOOTER */}
        <Footer />
      </div>

      {/* MODAL AJOUT RESSOURCE */}
      {showAddModal && (
        <div 
          className="modal-overlay" 
          onClick={() => setShowAddModal(false)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem"
          }}
        >
          <div 
            className="modal-content" 
            onClick={(e) => e.stopPropagation()} 
            style={{ 
              maxWidth: "650px",
              width: "100%",
              margin: "0",
              animation: "slideDown 0.3s ease"
            }}
          >
            {/* Header avec gradient */}
            <div style={{
              background: "linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%)",
              padding: "2rem",
              borderRadius: "16px 16px 0 0",
              marginBottom: "1.5rem"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h2 style={{ 
                    color: "white", 
                    fontSize: "1.5rem", 
                    fontWeight: "700",
                    marginBottom: "0.5rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem"
                  }}>
                    <div style={{
                      width: "48px",
                      height: "48px",
                      background: "rgba(255,255,255,0.2)",
                      borderRadius: "12px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1.5rem"
                    }}>
                      <HiPlus />
                    </div>
                    Ajouter une ressource
                  </h2>
                  <p style={{ color: "rgba(255,255,255,0.9)", fontSize: "0.95rem" }}>
                    Enrichissez votre bibliothèque pédagogique
                  </p>
                </div>
                <button 
                  onClick={() => setShowAddModal(false)}
                  style={{
                    background: "rgba(255,255,255,0.2)",
                    border: "none",
                    borderRadius: "8px",
                    width: "40px",
                    height: "40px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontSize: "1.5rem",
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.3)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.2)"}
                >
                  <HiX />
                </button>
              </div>
            </div>

            <div className="modal-body" style={{ padding: "0 2rem 1.5rem" }}>
              {/* Titre */}
              <div className="form-group" style={{ marginBottom: "1.5rem" }}>
                <label className="form-label" style={{ 
                  fontWeight: "600", 
                  marginBottom: "0.5rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  color: "#111827"
                }}>
                  <HiDocumentText style={{ color: "#7c3aed" }} />
                  Titre de la ressource <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <input
                  type="text"
                  className="modal-input"
                  placeholder="Ex: Guide React complet"
                  value={newResource.title}
                  onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                  style={{
                    padding: "0.875rem",
                    fontSize: "0.95rem",
                    border: "2px solid #e5e7eb",
                    borderRadius: "10px",
                    transition: "all 0.2s"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#7c3aed"}
                  onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
                />
              </div>

              {/* Description */}
              <div className="form-group" style={{ marginBottom: "1.5rem" }}>
                <label className="form-label" style={{ 
                  fontWeight: "600", 
                  marginBottom: "0.5rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  color: "#111827"
                }}>
                  <HiClipboardList style={{ color: "#7c3aed" }} />
                  Description
                </label>
                <textarea
                  className="modal-input"
                  placeholder="Décrivez brièvement cette ressource..."
                  rows="3"
                  value={newResource.description}
                  onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
                  style={{
                    padding: "0.875rem",
                    fontSize: "0.95rem",
                    border: "2px solid #e5e7eb",
                    borderRadius: "10px",
                    transition: "all 0.2s",
                    resize: "vertical"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#7c3aed"}
                  onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
                />
              </div>

              {/* Type de ressource avec cards */}
              <div className="form-group" style={{ marginBottom: "1.5rem" }}>
                <label className="form-label" style={{ 
                  fontWeight: "600", 
                  marginBottom: "0.75rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  color: "#111827"
                }}>
                  <HiFolder style={{ color: "#7c3aed" }} />
                  Type de ressource <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <div style={{ 
                  display: "grid", 
                  gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", 
                  gap: "0.75rem" 
                }}>
                  {[
                    { value: "pdf", icon: "📄", label: "PDF", color: "#dc2626", bg: "#fee2e2" },
                    { value: "video", icon: "🎥", label: "Vidéo", color: "#2563eb", bg: "#dbeafe" },
                    { value: "link", icon: "🔗", label: "Lien", color: "#059669", bg: "#d1fae5" },
                    { value: "image", icon: "🖼️", label: "Image", color: "#d97706", bg: "#fef3c7" },
                    { value: "file", icon: "📁", label: "Fichier", color: "#6b7280", bg: "#f3f4f6" },
                  ].map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setNewResource({ ...newResource, type: type.value })}
                      style={{
                        padding: "0.875rem 0.5rem",
                        border: newResource.type === type.value ? `2px solid ${type.color}` : "2px solid #e5e7eb",
                        borderRadius: "10px",
                        background: newResource.type === type.value ? type.bg : "white",
                        cursor: "pointer",
                        transition: "all 0.2s",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "0.25rem",
                        fontSize: "0.875rem",
                        fontWeight: newResource.type === type.value ? "600" : "500",
                        color: newResource.type === type.value ? type.color : "#6b7280"
                      }}
                      onMouseEnter={(e) => {
                        if (newResource.type !== type.value) {
                          e.currentTarget.style.borderColor = type.color;
                          e.currentTarget.style.background = type.bg;
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (newResource.type !== type.value) {
                          e.currentTarget.style.borderColor = "#e5e7eb";
                          e.currentTarget.style.background = "white";
                        }
                      }}
                    >
                      <span style={{ fontSize: "1.5rem" }}>{type.icon}</span>
                      <span>{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* URL */}
              <div className="form-group" style={{ marginBottom: "1.5rem" }}>
                <label className="form-label" style={{ 
                  fontWeight: "600", 
                  marginBottom: "0.5rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  color: "#111827"
                }}>
                  <HiLink style={{ color: "#7c3aed" }} />
                  {newResource.type === "link" ? "URL *" : "URL (optionnel)"}
                </label>
                <input
                  type="url"
                  className="modal-input"
                  placeholder="https://exemple.com/ressource"
                  value={newResource.url}
                  onChange={(e) => setNewResource({ ...newResource, url: e.target.value })}
                  style={{
                    padding: "0.875rem",
                    fontSize: "0.95rem",
                    border: "2px solid #e5e7eb",
                    borderRadius: "10px",
                    transition: "all 0.2s"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#7c3aed"}
                  onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
                />
              </div>

              {/* Upload de fichier */}
              {newResource.type !== "link" && (
                <div className="form-group" style={{ marginBottom: "1.5rem" }}>
                  <label className="form-label" style={{ 
                    fontWeight: "600", 
                    marginBottom: "0.5rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    color: "#111827"
                  }}>
                    <HiUpload style={{ color: "#7c3aed" }} />
                    Fichier {["pdf", "image", "file"].includes(newResource.type) && !newResource.url ? "*" : "(optionnel)"}
                  </label>
                  
                  <div style={{ position: "relative" }}>
                    <input
                      type="file"
                      id="file-upload"
                      accept={getFileAccept(newResource.type)}
                      onChange={handleFileSelect}
                      style={{ display: "none" }}
                    />
                    <label
                      htmlFor="file-upload"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.75rem",
                        padding: "0.875rem",
                        border: "2px dashed #e5e7eb",
                        borderRadius: "10px",
                        cursor: "pointer",
                        transition: "all 0.2s",
                        background: newResource.file ? "#f0fdf4" : "#fafafa",
                        borderColor: newResource.file ? "#10b981" : "#e5e7eb"
                      }}
                      onMouseEnter={(e) => {
                        if (!newResource.file) {
                          e.currentTarget.style.borderColor = "#7c3aed";
                          e.currentTarget.style.background = "#faf5ff";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!newResource.file) {
                          e.currentTarget.style.borderColor = "#e5e7eb";
                          e.currentTarget.style.background = "#fafafa";
                        }
                      }}
                    >
                      <div style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "8px",
                        background: newResource.file ? "#10b981" : "#7c3aed",
                        color: "white",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.25rem"
                      }}>
                        {newResource.file ? <HiPaperClip /> : <HiUpload />}
                      </div>
                      <div style={{ flex: 1 }}>
                        {newResource.file ? (
                          <>
                            <p style={{ 
                              fontWeight: "600", 
                              color: "#10b981", 
                              marginBottom: "0.25rem",
                              fontSize: "0.95rem"
                            }}>
                              ✓ Fichier sélectionné
                            </p>
                            <p style={{ 
                              color: "#6b7280", 
                              fontSize: "0.875rem",
                              wordBreak: "break-all"
                            }}>
                              {newResource.file.name} ({(newResource.file.size / 1024 / 1024).toFixed(2)} MB)
                            </p>
                          </>
                        ) : (
                          <>
                            <p style={{ 
                              fontWeight: "600", 
                              color: "#374151", 
                              marginBottom: "0.25rem",
                              fontSize: "0.95rem"
                            }}>
                              Cliquez pour sélectionner un fichier
                            </p>
                            <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>
                              {newResource.type === "pdf" && "PDF uniquement, max 10MB"}
                              {newResource.type === "image" && "Images (JPG, PNG, GIF), max 10MB"}
                              {newResource.type === "video" && "Vidéos (MP4, AVI, MOV), max 10MB"}
                              {newResource.type === "file" && "Tous types de fichiers, max 10MB"}
                            </p>
                          </>
                        )}
                      </div>
                      {newResource.file && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setNewResource({ ...newResource, file: null });
                          }}
                          style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "6px",
                            border: "none",
                            background: "#fee2e2",
                            color: "#dc2626",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "1rem",
                            transition: "all 0.2s"
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "#fecaca";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = "#fee2e2";
                          }}
                        >
                          <HiX />
                        </button>
                      )}
                    </label>
                  </div>

                  {/* Séparateur OU */}
                  {newResource.type !== "link" && (
                    <div style={{ 
                      display: "flex", 
                      alignItems: "center", 
                      gap: "1rem", 
                      margin: "1rem 0",
                      color: "#9ca3af",
                      fontSize: "0.875rem"
                    }}>
                      <div style={{ flex: 1, height: "1px", background: "#e5e7eb" }} />
                      <span style={{ 
                        background: "#f9fafb", 
                        padding: "0.25rem 0.75rem", 
                        borderRadius: "1rem",
                        fontWeight: "500"
                      }}>
                        OU
                      </span>
                      <div style={{ flex: 1, height: "1px", background: "#e5e7eb" }} />
                    </div>
                  )}
                </div>
              )}

              {/* Cours associé */}
              <div className="form-group" style={{ marginBottom: "1.5rem" }}>
                <label className="form-label" style={{ 
                  fontWeight: "600", 
                  marginBottom: "0.5rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  color: "#111827"
                }}>
                  <HiBookOpen style={{ color: "#7c3aed" }} />
                  Cours associé <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <select
                  className="modal-input"
                  value={newResource.course_id}
                  onChange={(e) => setNewResource({ ...newResource, course_id: e.target.value })}
                  style={{
                    padding: "0.875rem",
                    fontSize: "0.95rem",
                    border: "2px solid #e5e7eb",
                    borderRadius: "10px",
                    transition: "all 0.2s",
                    cursor: "pointer"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#7c3aed"}
                  onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
                >
                  <option value="">📚 Sélectionner un cours</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Info box */}
              <div style={{ 
                background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)",
                padding: "1rem 1.25rem", 
                borderRadius: "12px",
                fontSize: "0.875rem",
                color: "#1e40af",
                border: "1px solid #bfdbfe",
                display: "flex",
                gap: "0.75rem",
                alignItems: "start"
              }}>
                <span style={{ fontSize: "1.25rem", flexShrink: 0 }}>💡</span>
                <div>
                  <strong style={{ display: "block", marginBottom: "0.25rem" }}>Astuce :</strong>
                  Vous pouvez soit uploader un fichier directement, soit fournir une URL vers une ressource externe. Les fichiers uploadés seront stockés de manière sécurisée sur le serveur.
                </div>
              </div>
            </div>

            {/* Footer avec boutons */}
            <div style={{
              padding: "1.5rem 2rem",
              borderTop: "1px solid #e5e7eb",
              display: "flex",
              gap: "1rem",
              justifyContent: "flex-end"
            }}>
              <button
                onClick={() => setShowAddModal(false)}
                style={{
                  padding: "0.75rem 1.5rem",
                  border: "2px solid #e5e7eb",
                  borderRadius: "10px",
                  background: "white",
                  color: "#6b7280",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  fontSize: "0.95rem"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#d1d5db";
                  e.currentTarget.style.background = "#f9fafb";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#e5e7eb";
                  e.currentTarget.style.background = "white";
                }}
              >
                Annuler
              </button>
              <button
                onClick={handleAddResource}
                disabled={uploading}
                style={{
                  padding: "0.75rem 1.5rem",
                  border: "none",
                  borderRadius: "10px",
                  background: uploading 
                    ? "linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)" 
                    : "linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%)",
                  color: "white",
                  fontWeight: "600",
                  cursor: uploading ? "not-allowed" : "pointer",
                  transition: "all 0.2s",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.95rem",
                  boxShadow: uploading 
                    ? "0 2px 8px rgba(156, 163, 175, 0.3)" 
                    : "0 4px 12px rgba(124, 58, 237, 0.3)"
                }}
                onMouseEnter={(e) => {
                  if (!uploading) {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow = "0 6px 16px rgba(124, 58, 237, 0.4)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!uploading) {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 4px 12px rgba(124, 58, 237, 0.3)";
                  }
                }}
              >
                {uploading ? (
                  <>
                    <div style={{
                      width: "16px",
                      height: "16px",
                      border: "2px solid rgba(255,255,255,0.3)",
                      borderTop: "2px solid white",
                      borderRadius: "50%",
                      animation: "spin 1s linear infinite"
                    }} />
                    Upload en cours...
                  </>
                ) : (
                  <>
                    <HiPlus /> Ajouter la ressource
                  </>
                )}
              </button>
            </div>

            <style>{`
              @keyframes slideDown {
                from {
                  opacity: 0;
                  transform: translateY(-20px);
                }
                to {
                  opacity: 1;
                  transform: translateY(0);
                }
              }
            `}</style>
          </div>
        </div>
      )}
      
      {/* MODAL MODIFICATION RESSOURCE */}
      {showEditModal && selectedResource && (
        <div 
          className="modal-overlay" 
          onClick={() => setShowEditModal(false)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem"
          }}
        >
          <div 
            className="modal-content" 
            onClick={(e) => e.stopPropagation()} 
            style={{ 
              maxWidth: "500px",
              width: "100%",
              margin: "0",
              animation: "slideDown 0.3s ease"
            }}
          >
            {/* Header */}
            <div style={{
              background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
              padding: "1.5rem",
              borderRadius: "16px 16px 0 0",
              marginBottom: "1.5rem"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h2 style={{ 
                    color: "white", 
                    fontSize: "1.25rem", 
                    fontWeight: "700",
                    marginBottom: "0.25rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}>
                    <HiPencil /> Modifier la ressource
                  </h2>
                  <p style={{ color: "rgba(255,255,255,0.9)", fontSize: "0.875rem" }}>
                    {selectedResource.title}
                  </p>
                </div>
                <button 
                  onClick={() => setShowEditModal(false)}
                  style={{
                    background: "rgba(255,255,255,0.2)",
                    border: "none",
                    borderRadius: "8px",
                    width: "32px",
                    height: "32px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontSize: "1.25rem",
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                >
                  <HiX />
                </button>
              </div>
            </div>

            <div className="modal-body" style={{ padding: "0 1.5rem 1.5rem" }}>
              {/* Titre */}
              <div className="form-group" style={{ marginBottom: "1rem" }}>
                <label className="form-label" style={{ 
                  fontWeight: "600", 
                  marginBottom: "0.5rem",
                  display: "block",
                  color: "#111827"
                }}>
                  Titre *
                </label>
                <input
                  type="text"
                  className="modal-input"
                  value={newResource.title}
                  onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    border: "2px solid #e5e7eb",
                    borderRadius: "8px",
                    fontSize: "0.875rem"
                  }}
                />
              </div>

              {/* Info */}
              <div style={{ 
                background: "#fef3c7",
                padding: "0.75rem", 
                borderRadius: "8px",
                fontSize: "0.8rem",
                color: "#92400e",
                marginBottom: "1rem"
              }}>
                <strong>Note :</strong> Seul le titre peut être modifié. Pour changer le fichier ou l'URL, supprimez cette ressource et créez-en une nouvelle.
              </div>
            </div>

            {/* Footer */}
            <div style={{
              padding: "1rem 1.5rem",
              borderTop: "1px solid #e5e7eb",
              display: "flex",
              gap: "0.75rem",
              justifyContent: "flex-end"
            }}>
              <button
                onClick={() => setShowEditModal(false)}
                style={{
                  padding: "0.5rem 1rem",
                  border: "2px solid #e5e7eb",
                  borderRadius: "8px",
                  background: "white",
                  color: "#6b7280",
                  fontWeight: "500",
                  cursor: "pointer",
                  fontSize: "0.875rem"
                }}
              >
                Annuler
              </button>
              <button
                onClick={handleUpdateResource}
                disabled={uploading}
                style={{
                  padding: "0.5rem 1rem",
                  border: "none",
                  borderRadius: "8px",
                  background: uploading ? "#9ca3af" : "#f59e0b",
                  color: "white",
                  fontWeight: "600",
                  cursor: uploading ? "not-allowed" : "pointer",
                  fontSize: "0.875rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem"
                }}
              >
                {uploading ? "..." : <><HiPencil /> Modifier</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL SUPPRESSION RESSOURCE */}
      {showDeleteModal && selectedResource && (
        <div 
          className="modal-overlay" 
          onClick={() => setShowDeleteModal(false)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem"
          }}
        >
          <div 
            className="modal-content" 
            onClick={(e) => e.stopPropagation()} 
            style={{ 
              maxWidth: "400px",
              width: "100%",
              margin: "0",
              animation: "slideDown 0.3s ease"
            }}
          >
            {/* Header */}
            <div style={{
              background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
              padding: "1.5rem",
              borderRadius: "16px 16px 0 0",
              marginBottom: "1.5rem"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h2 style={{ 
                    color: "white", 
                    fontSize: "1.25rem", 
                    fontWeight: "700",
                    marginBottom: "0.25rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}>
                    <HiTrash /> Supprimer la ressource
                  </h2>
                </div>
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  style={{
                    background: "rgba(255,255,255,0.2)",
                    border: "none",
                    borderRadius: "8px",
                    width: "32px",
                    height: "32px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontSize: "1.25rem",
                    cursor: "pointer"
                  }}
                >
                  <HiX />
                </button>
              </div>
            </div>

            <div className="modal-body" style={{ padding: "0 1.5rem 1.5rem" }}>
              <p style={{ color: "#374151", marginBottom: "1rem", lineHeight: "1.6" }}>
                Êtes-vous sûr de vouloir supprimer la ressource <strong>"{selectedResource.title}"</strong> ?
              </p>
              <div style={{ 
                background: "#fef2f2",
                padding: "0.75rem", 
                borderRadius: "8px",
                fontSize: "0.8rem",
                color: "#b91c1c"
              }}>
                <strong>⚠️ Attention :</strong> Cette action est irréversible. La ressource et son fichier associé seront définitivement supprimés.
              </div>
            </div>

            {/* Footer */}
            <div style={{
              padding: "1rem 1.5rem",
              borderTop: "1px solid #e5e7eb",
              display: "flex",
              gap: "0.75rem",
              justifyContent: "flex-end"
            }}>
              <button
                onClick={() => setShowDeleteModal(false)}
                style={{
                  padding: "0.5rem 1rem",
                  border: "2px solid #e5e7eb",
                  borderRadius: "8px",
                  background: "white",
                  color: "#6b7280",
                  fontWeight: "500",
                  cursor: "pointer",
                  fontSize: "0.875rem"
                }}
              >
                Annuler
              </button>
              <button
                onClick={confirmDelete}
                disabled={uploading}
                style={{
                  padding: "0.5rem 1rem",
                  border: "none",
                  borderRadius: "8px",
                  background: uploading ? "#9ca3af" : "#ef4444",
                  color: "white",
                  fontWeight: "600",
                  cursor: uploading ? "not-allowed" : "pointer",
                  fontSize: "0.875rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem"
                }}
              >
                {uploading ? "..." : <><HiTrash /> Supprimer</>}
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
