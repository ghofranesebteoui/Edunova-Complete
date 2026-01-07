import { useState, useEffect } from "react";
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  HiMenu,
  HiHome,
  HiUserGroup,
  HiBookOpen,
  HiClipboardCheck,
  HiChartBar,
  HiUserAdd,
  HiBan,
  HiSearch,
  HiBell,
  HiUser,
  HiCog,
  HiLogout,
  HiX,
  HiAcademicCap,
  HiPencil,
  HiTrash,
  HiEye,
  HiEyeOff,
  HiCheckCircle,
  HiXCircle,
  HiFilter,
  HiRefresh,
  HiChevronLeft,
  HiChevronRight,
  HiSortAscending,
  HiSortDescending,
  HiShieldCheck,
  HiClock,
  HiMail,
  HiCalendar,
  HiDownload,
  HiQuestionMarkCircle,
  HiChat,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import adminService from "../../services/adminService";

export default function UserManagement({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("users");
  const [user, setUser] = useState(null);

  // Ajouter les styles d'animation
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideInRight {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      @keyframes fadeOut {
        from {
          opacity: 1;
          transform: translateX(0);
        }
        to {
          opacity: 0;
          transform: translateX(100%);
        }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // États pour la gestion des utilisateurs
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editFormData, setEditFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: '',
    password: '',
    confirmPassword: ''
  });
  const [editLoading, setEditLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notification, setNotification] = useState(null);

  // États pour les filtres et pagination
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    role: 'all',
    search: '',
    sortBy: 'created_at',
    sortOrder: 'DESC'
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalUsers: 0,
    hasNext: false,
    hasPrev: false
  });

  const logoutAndRedirect = () => {
    handleLogout();
    navigate("/login");
  };

  const toggleSidebar = () => {
    console.log('Toggle sidebar clicked, current state:', sidebarOpen);
    setSidebarOpen(!sidebarOpen);
  };
  
  const closeSidebar = () => {
    console.log('Closing sidebar');
    setSidebarOpen(false);
  };
  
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

  // Charger l'utilisateur depuis localStorage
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

  // Charger les utilisateurs
  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await adminService.getAllUsers(filters);
      setUsers(data.users);
      setPagination(data.pagination);

      console.log('✅ Utilisateurs chargés:', data.users.length);

    } catch (error) {
      console.error('❌ Erreur chargement utilisateurs:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Charger les utilisateurs au montage et quand les filtres changent
  useEffect(() => {
    loadUsers();
  }, [filters]);

  // Touche Escape
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setSidebarOpen(false);
        setProfileMenuOpen(false);
        setShowEditModal(false);
        setShowDeleteModal(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const getInitials = () => {
    if (!user) return "AD";
    const firstName = user.first_name || "";
    const lastName = user.last_name || "";
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getFullName = () => {
    if (!user) return "Administrateur Système";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Administrateur";
  };

  const getEmail = () => {
    if (!user) return "admin@edunova.tn";
    return user.email || "admin@edunova.tn";
  };

  // Fonctions de gestion des filtres
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset à la première page
    }));
  };

  const handleSearch = (searchTerm) => {
    setFilters(prev => ({
      ...prev,
      search: searchTerm,
      page: 1
    }));
  };

  const handleSort = (column) => {
    setFilters(prev => ({
      ...prev,
      sortBy: column,
      sortOrder: prev.sortBy === column && prev.sortOrder === 'ASC' ? 'DESC' : 'ASC',
      page: 1
    }));
  };

  const handlePageChange = (newPage) => {
    setFilters(prev => ({
      ...prev,
      page: newPage
    }));
  };

  // Fonctions de gestion des utilisateurs
  const handleEditUser = (user) => {
    setSelectedUser(user);
    setEditFormData({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      role: user.role || '',
      password: '',
      confirmPassword: ''
    });
    setShowEditModal(true);
  };

  // Fonction pour afficher une notification
  const showNotification = (message, type = 'success', duration = 4000) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), duration);
  };

  // Vérifier si c'est l'admin principal (ID 1 ou premier admin créé)
  const isMainAdmin = (user) => {
    return user.id === 1 || user.email === 'admin@edunova.tn' || (user.role === 'admin' && user.id <= 1);
  };

  const handleEditFormChange = (field, value) => {
    setEditFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveUser = async () => {
    if (!selectedUser) return;

    // Validation du mot de passe si fourni
    if (editFormData.password && editFormData.password !== editFormData.confirmPassword) {
      showNotification('Les mots de passe ne correspondent pas', 'error');
      return;
    }

    if (editFormData.password && editFormData.password.length < 6) {
      showNotification('Le mot de passe doit contenir au moins 6 caractères', 'error');
      return;
    }

    try {
      setEditLoading(true);
      
      const updateData = {
        firstName: editFormData.firstName,
        lastName: editFormData.lastName
      };

      // Ajouter le rôle seulement si ce n'est pas l'admin principal
      if (!isMainAdmin(selectedUser)) {
        updateData.role = editFormData.role;
      }

      // Ajouter le mot de passe seulement s'il est fourni
      if (editFormData.password) {
        updateData.password = editFormData.password;
      }

      await adminService.updateUser(selectedUser.id, updateData);
      
      // Recharger la liste des utilisateurs
      await loadUsers();
      
      // Fermer la modal
      setShowEditModal(false);
      setSelectedUser(null);
      
      showNotification(`Utilisateur ${editFormData.firstName} ${editFormData.lastName} modifié avec succès !`, 'success');
      
    } catch (error) {
      console.error('Erreur modification utilisateur:', error);
      showNotification('Erreur lors de la modification : ' + error.message, 'error');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteUser = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const handleToggleStatus = async (userId) => {
    try {
      await adminService.toggleUserStatus(userId);
      await loadUsers(); // Recharger la liste
      alert('Statut utilisateur modifié avec succès !');
    } catch (error) {
      console.error('Erreur changement statut:', error);
      alert('Erreur lors du changement de statut');
    }
  };

  const confirmDeleteUser = async () => {
    if (!selectedUser) return;

    try {
      await adminService.deleteUser(selectedUser.id);
      await loadUsers(); // Recharger la liste
      setShowDeleteModal(false);
      setSelectedUser(null);
      showNotification(`Utilisateur ${selectedUser.fullName} supprimé avec succès`, 'success');
    } catch (error) {
      console.error('Erreur suppression:', error);
      showNotification('Erreur lors de la suppression : ' + error.message, 'error');
    }
  };

  // Menu spécifique Admin
  const adminMenuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/admin" },
    { id: "users", label: "Utilisateurs", icon: HiUserGroup, path: "/admin/users" },
    { id: "courses", label: "Cours", icon: HiBookOpen, path: "/admin/courses" },
    { id: "quiz", label: "Quiz", icon: HiQuestionMarkCircle, path: "/admin/quiz" },
    { id: "messaging", label: "Messagerie", icon: HiQuestionMarkCircle, path: "/admin/messaging" },
    { id: "statistics", label: "Statistiques", icon: HiChartBar, path: "/admin/statistics" },
    { id: "settings", label: "Paramètres", icon: HiCog, path: "/admin/settings" },
  ];

  const handleMenuClick = (item) => {
    setActiveMenu(item.id);
    setSidebarOpen(false);
    if (item.path) {
      navigate(item.path);
    }
  };

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    if (!dateString) return 'Jamais';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className={`admin-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
      {sidebarOpen && (
        <div 
          className="sidebar-overlay" 
          onClick={(e) => {
            e.stopPropagation();
            console.log('Overlay clicked');
            closeSidebar();
          }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: 998,
            cursor: 'pointer'
          }}
        />
      )}

      {/* SIDEBAR GAUCHE - GLISSANTE */}
      <aside className={`sidebar-drawer ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo">
            <div className="edunova-icon">
              <HiAcademicCap />
            </div>
            <span className="edunova-text">eduNova</span>
          </div>
          <button 
            className="sidebar-close-btn" 
            onClick={(e) => {
              e.stopPropagation();
              console.log('Close button clicked');
              closeSidebar();
            }}
            style={{
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#f5f5f5',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1.5rem',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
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
                    <button className="profile-dropdown-item" onClick={() => { setProfileMenuOpen(false); navigate("/profile/admin"); }}>
                      <HiUser /> Mon Profil
                    </button>
                    <button className="profile-dropdown-item">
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
            {/* Page Header amélioré */}
            <div className="page-header" style={{ marginBottom: "1.5rem" }}>
              <div className="page-header-left">
                <h1 className="page-main-title" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <HiUserGroup style={{ color: "#7c3aed" }} />
                  Gestion des Utilisateurs
                </h1>
                <p className="page-main-subtitle" style={{ color: "#64748b", marginTop: "0.25rem" }}>
                  Gérez tous les utilisateurs de la plateforme
                </p>
              </div>
            </div>

            {/* Boutons d'action */}
            <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem" }}>
                <button 
                  onClick={() => {
                    const csvContent = "data:text/csv;charset=utf-8," + 
                      "ID,Nom,Prénom,Email,Rôle,Inscription,Dernière connexion\n" +
                      users.map(u => `${u.id},"${u.firstName}","${u.lastName}","${u.email}","${u.role}","${u.createdAt}","${u.lastLogin || 'Jamais'}"`).join("\n");
                    const encodedUri = encodeURI(csvContent);
                    const link = document.createElement("a");
                    link.setAttribute("href", encodedUri);
                    link.setAttribute("download", `utilisateurs_${new Date().toISOString().split('T')[0]}.csv`);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.9rem',
                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                  }}
                >
                  <HiDownload />
                  Exporter CSV
                </button>
                
                <button 
                  onClick={loadUsers}
                  disabled={loading}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.9rem',
                    boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)',
                    transition: 'all 0.2s',
                    opacity: loading ? 0.7 : 1
                  }}
                  onMouseEnter={(e) => {
                    if (!loading) {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 8px 20px rgba(124, 58, 237, 0.4)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!loading) {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(124, 58, 237, 0.3)';
                    }
                  }}
                >
                  <HiRefresh className={loading ? 'spinning' : ''} />
                  {loading ? 'Actualisation...' : 'Actualiser'}
                </button>
            </div>

            {/* STATISTIQUES UTILISATEURS - Style Mes Cours */}
            {!loading && users.length > 0 && (
              <div style={{ 
                display: "grid", 
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
                gap: "1rem", 
                marginBottom: "1.5rem" 
              }}>
                <div style={{ 
                  background: "white",
                  borderRadius: "16px",
                  padding: "1.5rem",
                  border: "1px solid #f1f5f9",
                  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.5rem" }}>
                    <div style={{ 
                      background: "#8B5CF6", 
                      borderRadius: "12px", 
                      padding: "0.75rem",
                      color: "white"
                    }}>
                      <HiUserGroup size={20} />
                    </div>
                    <div>
                      <p style={{ fontSize: "0.875rem", color: "#64748b", margin: 0, fontWeight: "500" }}>Total Utilisateurs</p>
                      <p style={{ fontSize: "1.75rem", fontWeight: "700", color: "#1e293b", margin: 0 }}>{pagination.totalUsers}</p>
                    </div>
                  </div>
                </div>
                
                <div style={{ 
                  background: "white",
                  borderRadius: "16px",
                  padding: "1.5rem",
                  border: "1px solid #f1f5f9",
                  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.5rem" }}>
                    <div style={{ 
                      background: "#F59E0B", 
                      borderRadius: "12px", 
                      padding: "0.75rem",
                      color: "white"
                    }}>
                      <HiAcademicCap size={20} />
                    </div>
                    <div>
                      <p style={{ fontSize: "0.875rem", color: "#64748b", margin: 0, fontWeight: "500" }}>Étudiants</p>
                      <p style={{ fontSize: "1.75rem", fontWeight: "700", color: "#1e293b", margin: 0 }}>
                        {users.filter(u => u.role === 'etudiant').length}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div style={{ 
                  background: "white",
                  borderRadius: "16px",
                  padding: "1.5rem",
                  border: "1px solid #f1f5f9",
                  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.5rem" }}>
                    <div style={{ 
                      background: "#10B981", 
                      borderRadius: "12px", 
                      padding: "0.75rem",
                      color: "white"
                    }}>
                      <HiUser size={20} />
                    </div>
                    <div>
                      <p style={{ fontSize: "0.875rem", color: "#64748b", margin: 0, fontWeight: "500" }}>Enseignants</p>
                      <p style={{ fontSize: "1.75rem", fontWeight: "700", color: "#1e293b", margin: 0 }}>
                        {users.filter(u => u.role === 'enseignant').length}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div style={{ 
                  background: "white",
                  borderRadius: "16px",
                  padding: "1.5rem",
                  border: "1px solid #f1f5f9",
                  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.5rem" }}>
                    <div style={{ 
                      background: "#3B82F6", 
                      borderRadius: "12px", 
                      padding: "0.75rem",
                      color: "white"
                    }}>
                      <HiShieldCheck size={20} />
                    </div>
                    <div>
                      <p style={{ fontSize: "0.875rem", color: "#64748b", margin: 0, fontWeight: "500" }}>Administrateurs</p>
                      <p style={{ fontSize: "1.75rem", fontWeight: "700", color: "#1e293b", margin: 0 }}>
                        {users.filter(u => u.role === 'admin').length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Barre de recherche et filtres améliorés */}
            <div style={{ 
              display: 'flex', 
              gap: '1rem', 
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
              alignItems: 'center'
            }}>
              <div style={{ 
                flex: '1', 
                minWidth: '300px',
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
                  placeholder="Rechercher par nom, email ou ID..."
                  value={filters.search}
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '1rem 1rem 1rem 3rem',
                    border: '2px solid #e2e8f0',
                    borderRadius: '16px',
                    fontSize: '0.95rem',
                    outline: 'none',
                    transition: 'all 0.2s',
                    background: 'white',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#7c3aed';
                    e.target.style.boxShadow = '0 0 0 3px rgba(124, 58, 237, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e2e8f0';
                    e.target.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
                  }}
                />
              </div>

              <div style={{ 
                display: 'flex', 
                gap: '0.75rem', 
                alignItems: 'center',
                background: 'white',
                padding: '0.5rem 1rem',
                borderRadius: '16px',
                border: '2px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
              }}>
                <HiFilter style={{ color: '#7c3aed', fontSize: '1.25rem' }} />
                <select
                  value={filters.role}
                  onChange={(e) => handleFilterChange('role', e.target.value)}
                  style={{
                    padding: '0.5rem',
                    border: 'none',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    outline: 'none',
                    background: 'transparent',
                    color: '#475569',
                    fontWeight: '600'
                  }}
                >
                  <option value="all">👥 Tous les rôles</option>
                  <option value="admin">🛡️ Administrateurs</option>
                  <option value="enseignant">👨‍🏫 Enseignants</option>
                  <option value="etudiant">🎓 Étudiants</option>
                </select>
              </div>

              <div style={{ 
                display: 'flex', 
                gap: '0.75rem', 
                alignItems: 'center',
                background: 'white',
                padding: '0.5rem 1rem',
                borderRadius: '16px',
                border: '2px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
              }}>
                <HiEye style={{ color: '#7c3aed', fontSize: '1.25rem' }} />
                <select
                  value={filters.limit}
                  onChange={(e) => handleFilterChange('limit', parseInt(e.target.value))}
                  style={{
                    padding: '0.5rem',
                    border: 'none',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    outline: 'none',
                    background: 'transparent',
                    color: '#475569',
                    fontWeight: '600'
                  }}
                >
                  <option value={10}>📄 10 par page</option>
                  <option value={25}>📄 25 par page</option>
                  <option value={50}>📄 50 par page</option>
                  <option value={100}>📄 100 par page</option>
                </select>
              </div>

              {/* Bouton de tri */}
              <div style={{ 
                display: 'flex', 
                gap: '0.75rem', 
                alignItems: 'center',
                background: 'white',
                padding: '0.5rem 1rem',
                borderRadius: '16px',
                border: '2px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
              }}>
                {filters.sortOrder === 'ASC' ? (
                  <HiSortAscending style={{ color: '#7c3aed', fontSize: '1.25rem' }} />
                ) : (
                  <HiSortDescending style={{ color: '#7c3aed', fontSize: '1.25rem' }} />
                )}
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleSort(e.target.value)}
                  style={{
                    padding: '0.5rem',
                    border: 'none',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    outline: 'none',
                    background: 'transparent',
                    color: '#475569',
                    fontWeight: '600'
                  }}
                >
                  <option value="created_at">📅 Date d'inscription</option>
                  <option value="first_name">👤 Nom</option>
                  <option value="email">📧 Email</option>
                  <option value="role">🏷️ Rôle</option>
                  <option value="last_login">🕒 Dernière connexion</option>
                </select>
              </div>
            </div>

            {/* Liste des utilisateurs */}
            <div className="student-content-card">
              {error && (
                <div style={{
                  textAlign: 'center',
                  padding: '2rem',
                  background: '#fee2e2',
                  color: '#dc2626',
                  borderRadius: '12px',
                  margin: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}>
                  <HiXCircle />
                  {error}
                  <button 
                    onClick={loadUsers} 
                    style={{
                      background: '#dc2626',
                      color: 'white',
                      border: 'none',
                      padding: '0.5rem 1rem',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      marginLeft: '1rem'
                    }}
                  >
                    Réessayer
                  </button>
                </div>
              )}

              {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                  <div style={{
                    width: '2rem',
                    height: '2rem',
                    border: '3px solid #e5e7eb',
                    borderTop: '3px solid #7c3aed',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    margin: '0 auto 1rem'
                  }}></div>
                  <p style={{ color: '#64748b' }}>Chargement des utilisateurs...</p>
                </div>
              ) : users.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                  <HiUserGroup style={{ fontSize: '4rem', color: '#cbd5e1', margin: '0 auto 1rem' }} />
                  <p style={{ fontSize: '1.1rem', color: '#64748b' }}>
                    Aucun utilisateur trouvé
                  </p>
                </div>
              ) : (
                <>
                  {/* Liste des utilisateurs en cartes */}
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                    gap: '1rem'
                  }}>
                    {users.map((user, index) => {
                      const colors = [
                        { bg: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)', shadow: 'rgba(139, 92, 246, 0.3)' },
                        { bg: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)', shadow: 'rgba(59, 130, 246, 0.3)' },
                        { bg: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)', shadow: 'rgba(16, 185, 129, 0.3)' },
                        { bg: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)', shadow: 'rgba(245, 158, 11, 0.3)' },
                        { bg: 'linear-gradient(135deg, #EC4899 0%, #F472B6 100%)', shadow: 'rgba(236, 72, 153, 0.3)' },
                        { bg: 'linear-gradient(135deg, #06B6D4 0%, #22D3EE 100%)', shadow: 'rgba(6, 182, 212, 0.3)' },
                      ];
                      const colorSet = colors[index % colors.length];
                      
                      // Obtenir les initiales
                      const getInitials = (firstName, lastName) => {
                        return `${(firstName || '').charAt(0)}${(lastName || '').charAt(0)}`.toUpperCase();
                      };

                      // Gérer l'erreur de chargement d'image
                      const handleImageError = (e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      };
                      
                      return (
                        <div 
                          key={user.id} 
                          style={{
                            background: 'white',
                            borderRadius: '20px',
                            overflow: 'hidden',
                            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                            transition: 'all 0.3s ease',
                            cursor: 'pointer',
                            border: '1px solid rgba(0, 0, 0, 0.05)'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-8px)';
                            e.currentTarget.style.boxShadow = `0 20px 40px ${colorSet.shadow}`;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
                          }}
                        >
                          {/* Header avec dégradé et design moderne */}
                          <div style={{ 
                            background: colorSet.bg,
                            padding: '1.5rem 1.5rem 1rem',
                            position: 'relative',
                            borderRadius: '20px 20px 0 0'
                          }}>
                            {/* Avatar avec image de profil ou initiales */}
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              marginBottom: '1rem'
                            }}>
                              <div style={{
                                width: '70px',
                                height: '70px',
                                borderRadius: '50%',
                                border: '4px solid rgba(255, 255, 255, 0.3)',
                                backdropFilter: 'blur(10px)',
                                boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                                position: 'relative',
                                overflow: 'hidden'
                              }}>
                                {user.profileImage ? (
                                  <>
                                    <img
                                      src={user.profileImage}
                                      alt={`${user.firstName} ${user.lastName}`}
                                      style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                        borderRadius: '50%'
                                      }}
                                      onError={handleImageError}
                                    />
                                    <div style={{
                                      display: 'none',
                                      width: '100%',
                                      height: '100%',
                                      background: 'rgba(255, 255, 255, 0.2)',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      fontSize: '1.6rem',
                                      fontWeight: '700',
                                      color: 'white',
                                      textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                                      borderRadius: '50%'
                                    }}>
                                      {getInitials(user.firstName, user.lastName)}
                                    </div>
                                  </>
                                ) : (
                                  <div style={{
                                    width: '100%',
                                    height: '100%',
                                    background: 'rgba(255, 255, 255, 0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.6rem',
                                    fontWeight: '700',
                                    color: 'white',
                                    textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                                    borderRadius: '50%'
                                  }}>
                                    {getInitials(user.firstName, user.lastName)}
                                  </div>
                                )}
                                {/* Indicateur de statut en ligne */}
                                <div style={{
                                  position: 'absolute',
                                  bottom: '2px',
                                  right: '2px',
                                  width: '18px',
                                  height: '18px',
                                  borderRadius: '50%',
                                  background: user.isActive ? '#10b981' : '#ef4444',
                                  border: '3px solid white',
                                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                }} />
                              </div>
                              
                              {/* Badge de rôle moderne avec icône */}
                              <div style={{
                                background: 'rgba(255, 255, 255, 0.25)',
                                backdropFilter: 'blur(10px)',
                                padding: '0.5rem 1rem',
                                borderRadius: '25px',
                                border: '1px solid rgba(255, 255, 255, 0.3)',
                                fontSize: '0.8rem',
                                fontWeight: '700',
                                color: 'white',
                                textShadow: '0 1px 2px rgba(0,0,0,0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                              }}>
                                {user.role === 'admin' ? (
                                  <>
                                    <HiShieldCheck style={{ fontSize: '1rem' }} />
                                    Admin
                                  </>
                                ) : user.role === 'enseignant' ? (
                                  <>
                                    <HiAcademicCap style={{ fontSize: '1rem' }} />
                                    Enseignant
                                  </>
                                ) : (
                                  <>
                                    <HiUser style={{ fontSize: '1rem' }} />
                                    Étudiant
                                  </>
                                )}
                              </div>
                            </div>
                            
                            {/* Nom et ID */}
                            <div>
                              <h3 style={{
                                color: 'white',
                                fontSize: '1.2rem',
                                fontWeight: '700',
                                margin: 0,
                                textShadow: '0 2px 4px rgba(0,0,0,0.2)',
                                lineHeight: '1.3'
                              }}>
                                {user.fullName}
                              </h3>
                              <p style={{
                                color: 'rgba(255,255,255,0.8)',
                                fontSize: '0.8rem',
                                margin: '0.25rem 0 0',
                                textShadow: '0 1px 2px rgba(0,0,0,0.1)',
                                fontWeight: '500'
                              }}>
                                ID: {user.id}
                              </p>
                            </div>
                          </div>
                          
                          {/* Corps de la carte avec design épuré */}
                          <div style={{ padding: '1.5rem' }}>
                            {/* Email avec statut de vérification */}
                            <div style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '0.75rem',
                              marginBottom: '1rem',
                              padding: '0.875rem',
                              background: '#f8fafc',
                              borderRadius: '14px',
                              border: '1px solid #e2e8f0'
                            }}>
                              <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                background: colorSet.bg,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: `0 4px 12px ${colorSet.shadow}`
                              }}>
                                <HiMail style={{ color: 'white', fontSize: '1.2rem' }} />
                              </div>
                              <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                  <p style={{ 
                                    fontSize: '0.75rem', 
                                    color: '#64748b', 
                                    margin: 0,
                                    fontWeight: '700',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px'
                                  }}>
                                    Email
                                  </p>
                                  {user.isVerified && (
                                    <div style={{
                                      background: '#dcfce7',
                                      color: '#166534',
                                      padding: '0.125rem 0.375rem',
                                      borderRadius: '6px',
                                      fontSize: '0.625rem',
                                      fontWeight: '600',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '0.25rem'
                                    }}>
                                      <HiCheckCircle style={{ fontSize: '0.75rem' }} />
                                      Vérifié
                                    </div>
                                  )}
                                </div>
                                <p style={{ 
                                  fontSize: '0.9rem', 
                                  color: '#1e293b', 
                                  margin: 0,
                                  fontWeight: '600',
                                  wordBreak: 'break-word'
                                }}>
                                  {user.email}
                                </p>
                              </div>
                            </div>

                            {/* Date d'inscription avec durée */}
                            <div style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '0.75rem',
                              marginBottom: '1rem',
                              padding: '0.875rem',
                              background: '#f8fafc',
                              borderRadius: '14px',
                              border: '1px solid #e2e8f0'
                            }}>
                              <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                background: colorSet.bg,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: `0 4px 12px ${colorSet.shadow}`
                              }}>
                                <HiCalendar style={{ color: 'white', fontSize: '1.2rem' }} />
                              </div>
                              <div style={{ flex: 1 }}>
                                <p style={{ 
                                  fontSize: '0.75rem', 
                                  color: '#64748b', 
                                  margin: 0,
                                  fontWeight: '700',
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.5px'
                                }}>
                                  Inscription
                                </p>
                                <p style={{ 
                                  fontSize: '0.9rem', 
                                  color: '#1e293b', 
                                  margin: '0.25rem 0 0',
                                  fontWeight: '600'
                                }}>
                                  {formatDate(user.createdAt)}
                                </p>
                                <p style={{ 
                                  fontSize: '0.75rem', 
                                  color: '#64748b', 
                                  margin: '0.125rem 0 0',
                                  fontWeight: '500'
                                }}>
                                  Il y a {(() => {
                                    const days = Math.floor((new Date() - new Date(user.createdAt)) / (1000 * 60 * 60 * 24));
                                    if (days === 0) return 'aujourd\'hui';
                                    if (days === 1) return '1 jour';
                                    if (days < 30) return `${days} jours`;
                                    if (days < 365) return `${Math.floor(days / 30)} mois`;
                                    return `${Math.floor(days / 365)} an${Math.floor(days / 365) > 1 ? 's' : ''}`;
                                  })()}
                                </p>
                              </div>
                            </div>

                            {/* Dernière connexion avec indicateur d'activité */}
                            <div style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '0.75rem',
                              marginBottom: '1.5rem',
                              padding: '0.875rem',
                              background: '#f8fafc',
                              borderRadius: '14px',
                              border: '1px solid #e2e8f0'
                            }}>
                              <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                background: colorSet.bg,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: `0 4px 12px ${colorSet.shadow}`
                              }}>
                                <HiClock style={{ color: 'white', fontSize: '1.2rem' }} />
                              </div>
                              <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                  <p style={{ 
                                    fontSize: '0.75rem', 
                                    color: '#64748b', 
                                    margin: 0,
                                    fontWeight: '700',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px'
                                  }}>
                                    Dernière connexion
                                  </p>
                                  <div style={{
                                    width: '8px',
                                    height: '8px',
                                    borderRadius: '50%',
                                    background: (() => {
                                      if (!user.lastLogin) return '#ef4444';
                                      const lastLogin = new Date(user.lastLogin);
                                      const now = new Date();
                                      const diffHours = (now - lastLogin) / (1000 * 60 * 60);
                                      if (diffHours < 24) return '#10b981';
                                      if (diffHours < 168) return '#f59e0b';
                                      return '#ef4444';
                                    })()
                                  }} />
                                </div>
                                <p style={{ 
                                  fontSize: '0.9rem', 
                                  color: '#1e293b', 
                                  margin: '0.25rem 0 0',
                                  fontWeight: '600'
                                }}>
                                  {formatDate(user.lastLogin)}
                                </p>
                                <p style={{ 
                                  fontSize: '0.75rem', 
                                  color: (() => {
                                    if (!user.lastLogin) return '#ef4444';
                                    const lastLogin = new Date(user.lastLogin);
                                    const now = new Date();
                                    const diffHours = (now - lastLogin) / (1000 * 60 * 60);
                                    if (diffHours < 24) return '#10b981';
                                    if (diffHours < 168) return '#f59e0b';
                                    return '#ef4444';
                                  })(), 
                                  margin: '0.125rem 0 0',
                                  fontWeight: '600'
                                }}>
                                  {(() => {
                                    if (!user.lastLogin) return 'Jamais connecté';
                                    const lastLogin = new Date(user.lastLogin);
                                    const now = new Date();
                                    const diffHours = (now - lastLogin) / (1000 * 60 * 60);
                                    if (diffHours < 1) return 'En ligne récemment';
                                    if (diffHours < 24) return 'Actif aujourd\'hui';
                                    if (diffHours < 168) return 'Actif cette semaine';
                                    return 'Inactif';
                                  })()}
                                </p>
                              </div>
                            </div>
                            
                            {/* Actions avec design moderne */}
                            <div style={{
                              display: 'flex',
                              gap: '0.75rem'
                            }}>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditUser(user);
                                }}
                                style={{
                                  flex: 1,
                                  padding: '0.875rem 1rem',
                                  background: colorSet.bg,
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '12px',
                                  cursor: 'pointer',
                                  fontWeight: '600',
                                  fontSize: '0.9rem',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '0.5rem',
                                  transition: 'all 0.2s',
                                  boxShadow: `0 4px 12px ${colorSet.shadow}`
                                }}
                                onMouseEnter={(e) => {
                                  e.target.style.transform = 'translateY(-2px)';
                                  e.target.style.boxShadow = `0 8px 20px ${colorSet.shadow}`;
                                }}
                                onMouseLeave={(e) => {
                                  e.target.style.transform = 'translateY(0)';
                                  e.target.style.boxShadow = `0 4px 12px ${colorSet.shadow}`;
                                }}
                              >
                                <HiPencil /> Modifier
                              </button>
                              
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteUser(user);
                                }}
                                disabled={user.role === 'admin' || isMainAdmin(user)}
                                style={{
                                  width: '3rem',
                                  height: '3rem',
                                  border: 'none',
                                  borderRadius: '12px',
                                  background: (user.role === 'admin' || isMainAdmin(user)) ? '#f1f5f9' : '#fee2e2',
                                  color: (user.role === 'admin' || isMainAdmin(user)) ? '#94a3b8' : '#dc2626',
                                  cursor: (user.role === 'admin' || isMainAdmin(user)) ? 'not-allowed' : 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transition: 'all 0.2s',
                                  opacity: (user.role === 'admin' || isMainAdmin(user)) ? 0.5 : 1,
                                  fontSize: '1.1rem',
                                  boxShadow: (user.role === 'admin' || isMainAdmin(user)) ? 'none' : '0 4px 12px rgba(220, 38, 38, 0.2)'
                                }}
                                onMouseEnter={(e) => {
                                  if (user.role !== 'admin' && !isMainAdmin(user)) {
                                    e.target.style.background = '#fecaca';
                                    e.target.style.transform = 'translateY(-2px)';
                                    e.target.style.boxShadow = '0 8px 20px rgba(220, 38, 38, 0.3)';
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  if (user.role !== 'admin' && !isMainAdmin(user)) {
                                    e.target.style.background = '#fee2e2';
                                    e.target.style.transform = 'translateY(0)';
                                    e.target.style.boxShadow = '0 4px 12px rgba(220, 38, 38, 0.2)';
                                  }
                                }}
                              >
                                <HiTrash />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* PAGINATION */}
                  {pagination.totalPages > 1 && (
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '1.5rem',
                      marginTop: '1.5rem',
                      background: '#f8fafc',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0'
                    }}>
                      <div style={{ color: '#6b7280', fontSize: '0.9rem', fontWeight: '500' }}>
                        Affichage de {((pagination.currentPage - 1) * filters.limit) + 1} à {Math.min(pagination.currentPage * filters.limit, pagination.totalUsers)} sur {pagination.totalUsers} utilisateurs
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button
                          onClick={() => handlePageChange(pagination.currentPage - 1)}
                          disabled={!pagination.hasPrev}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            background: 'white',
                            border: '2px solid #e5e7eb',
                            padding: '0.5rem 1rem',
                            borderRadius: '8px',
                            color: '#374151',
                            cursor: pagination.hasPrev ? 'pointer' : 'not-allowed',
                            transition: 'all 0.2s',
                            fontSize: '0.9rem',
                            fontWeight: '500',
                            opacity: pagination.hasPrev ? 1 : 0.5
                          }}
                          onMouseEnter={(e) => {
                            if (pagination.hasPrev) {
                              e.target.style.borderColor = '#7c3aed';
                              e.target.style.color = '#7c3aed';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (pagination.hasPrev) {
                              e.target.style.borderColor = '#e5e7eb';
                              e.target.style.color = '#374151';
                            }
                          }}
                        >
                          <HiChevronLeft /> Précédent
                        </button>
                        
                        <div style={{ display: 'flex', gap: '0.25rem', margin: '0 1rem' }}>
                          {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                            const page = i + 1;
                            return (
                              <button
                                key={page}
                                onClick={() => handlePageChange(page)}
                                style={{
                                  width: '2.5rem',
                                  height: '2.5rem',
                                  border: '2px solid #e5e7eb',
                                  background: pagination.currentPage === page ? '#7c3aed' : 'white',
                                  color: pagination.currentPage === page ? 'white' : '#374151',
                                  borderRadius: '8px',
                                  cursor: 'pointer',
                                  transition: 'all 0.2s',
                                  fontSize: '0.9rem',
                                  fontWeight: '500',
                                  borderColor: pagination.currentPage === page ? '#7c3aed' : '#e5e7eb'
                                }}
                                onMouseEnter={(e) => {
                                  if (pagination.currentPage !== page) {
                                    e.target.style.borderColor = '#7c3aed';
                                    e.target.style.color = '#7c3aed';
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  if (pagination.currentPage !== page) {
                                    e.target.style.borderColor = '#e5e7eb';
                                    e.target.style.color = '#374151';
                                  }
                                }}
                              >
                                {page}
                              </button>
                            );
                          })}
                        </div>
                        
                        <button
                          onClick={() => handlePageChange(pagination.currentPage + 1)}
                          disabled={!pagination.hasNext}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            background: 'white',
                            border: '2px solid #e5e7eb',
                            padding: '0.5rem 1rem',
                            borderRadius: '8px',
                            color: '#374151',
                            cursor: pagination.hasNext ? 'pointer' : 'not-allowed',
                            transition: 'all 0.2s',
                            fontSize: '0.9rem',
                            fontWeight: '500',
                            opacity: pagination.hasNext ? 1 : 0.5
                          }}
                          onMouseEnter={(e) => {
                            if (pagination.hasNext) {
                              e.target.style.borderColor = '#7c3aed';
                              e.target.style.color = '#7c3aed';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (pagination.hasNext) {
                              e.target.style.borderColor = '#e5e7eb';
                              e.target.style.color = '#374151';
                            }
                          }}
                        >
                          Suivant <HiChevronRight />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </main>

        {/* FOOTER */}
        <Footer />
      </div>

      {/* NOTIFICATION MODERNE */}
      {notification && (
        <div style={{
          position: 'fixed',
          top: '2rem',
          right: '2rem',
          zIndex: 9999,
          maxWidth: '400px',
          background: 'white',
          borderRadius: '16px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
          border: `2px solid ${notification.type === 'success' ? '#10b981' : notification.type === 'error' ? '#ef4444' : '#3b82f6'}`,
          overflow: 'hidden',
          animation: 'slideInRight 0.3s ease-out'
        }}>
          {/* Barre de couleur en haut */}
          <div style={{
            height: '4px',
            background: notification.type === 'success' 
              ? 'linear-gradient(90deg, #10b981 0%, #34d399 100%)' 
              : notification.type === 'error' 
              ? 'linear-gradient(90deg, #ef4444 0%, #f87171 100%)'
              : 'linear-gradient(90deg, #3b82f6 0%, #60a5fa 100%)'
          }} />
          
          <div style={{
            padding: '1.5rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '1rem'
          }}>
            {/* Icône */}
            <div style={{
              width: '2.5rem',
              height: '2.5rem',
              borderRadius: '50%',
              background: notification.type === 'success' 
                ? 'linear-gradient(135deg, #10b981 0%, #34d399 100%)' 
                : notification.type === 'error' 
                ? 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)'
                : 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '1.25rem',
              flexShrink: 0
            }}>
              {notification.type === 'success' ? '✓' : notification.type === 'error' ? '✕' : 'ℹ'}
            </div>
            
            {/* Contenu */}
            <div style={{ flex: 1 }}>
              <h4 style={{
                margin: '0 0 0.5rem 0',
                fontSize: '1rem',
                fontWeight: '700',
                color: '#1e293b'
              }}>
                {notification.type === 'success' ? 'Succès' : notification.type === 'error' ? 'Erreur' : 'Information'}
              </h4>
              <p style={{
                margin: 0,
                fontSize: '0.9rem',
                color: '#64748b',
                lineHeight: '1.4'
              }}>
                {notification.message}
              </p>
            </div>
            
            {/* Bouton fermer */}
            <button
              onClick={() => setNotification(null)}
              style={{
                background: 'none',
                border: 'none',
                color: '#94a3b8',
                cursor: 'pointer',
                fontSize: '1.25rem',
                padding: '0.25rem',
                borderRadius: '4px',
                transition: 'all 0.2s',
                flexShrink: 0
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#f1f5f9';
                e.target.style.color = '#64748b';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'none';
                e.target.style.color = '#94a3b8';
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* MODAL DE MODIFICATION */}
      {showEditModal && selectedUser && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '2rem',
            width: '90%',
            maxWidth: '500px',
            maxHeight: '90vh',
            overflow: 'auto',
            boxShadow: '0 20px 40px rgba(0,0,0,0.15)'
          }}>
            {/* Header de la modal */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.5rem',
              paddingBottom: '1rem',
              borderBottom: '2px solid #f1f5f9'
            }}>
              <h3 style={{
                fontSize: '1.5rem',
                fontWeight: '700',
                color: '#1e293b',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}>
                <HiPencil style={{ color: '#7c3aed' }} />
                Modifier l'utilisateur
              </h3>
              <button 
                onClick={() => setShowEditModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.5rem',
                  color: '#64748b',
                  cursor: 'pointer',
                  padding: '0.5rem',
                  borderRadius: '8px',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = '#f1f5f9';
                  e.target.style.color = '#1e293b';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'none';
                  e.target.style.color = '#64748b';
                }}
              >
                <HiX />
              </button>
            </div>

            {/* Formulaire de modification */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Prénom */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '0.5rem'
                }}>
                  Prénom
                </label>
                <input
                  type="text"
                  value={editFormData.firstName}
                  onChange={(e) => handleEditFormChange('firstName', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.875rem 1rem',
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

              {/* Nom */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '0.5rem'
                }}>
                  Nom
                </label>
                <input
                  type="text"
                  value={editFormData.lastName}
                  onChange={(e) => handleEditFormChange('lastName', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.875rem 1rem',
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

              {/* Email (désactivé car vérifié) */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '0.5rem'
                }}>
                  Email (non modifiable)
                </label>
                <input
                  type="email"
                  value={editFormData.email}
                  disabled
                  style={{
                    width: '100%',
                    padding: '0.875rem 1rem',
                    border: '2px solid #e2e8f0',
                    borderRadius: '12px',
                    fontSize: '0.95rem',
                    outline: 'none',
                    backgroundColor: '#f8fafc',
                    color: '#64748b',
                    cursor: 'not-allowed'
                  }}
                />
                <p style={{
                  fontSize: '0.75rem',
                  color: '#64748b',
                  margin: '0.25rem 0 0',
                  fontStyle: 'italic'
                }}>
                  L'email ne peut pas être modifié car il est vérifié
                </p>
              </div>

              {/* Rôle */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '0.5rem'
                }}>
                  Rôle {isMainAdmin(selectedUser) && '(non modifiable)'}
                </label>
                <select
                  value={editFormData.role}
                  onChange={(e) => handleEditFormChange('role', e.target.value)}
                  disabled={isMainAdmin(selectedUser)}
                  style={{
                    width: '100%',
                    padding: '0.875rem 1rem',
                    border: '2px solid #e2e8f0',
                    borderRadius: '12px',
                    fontSize: '0.95rem',
                    outline: 'none',
                    transition: 'border-color 0.2s',
                    cursor: isMainAdmin(selectedUser) ? 'not-allowed' : 'pointer',
                    backgroundColor: isMainAdmin(selectedUser) ? '#f8fafc' : 'white',
                    color: isMainAdmin(selectedUser) ? '#64748b' : '#1e293b'
                  }}
                  onFocus={(e) => !isMainAdmin(selectedUser) && (e.target.style.borderColor = '#7c3aed')}
                  onBlur={(e) => !isMainAdmin(selectedUser) && (e.target.style.borderColor = '#e2e8f0')}
                >
                  <option value="etudiant">🎓 Étudiant</option>
                  <option value="enseignant">👨‍🏫 Enseignant</option>
                  <option value="admin">🛡️ Administrateur</option>
                </select>
                {isMainAdmin(selectedUser) && (
                  <p style={{
                    fontSize: '0.75rem',
                    color: '#64748b',
                    margin: '0.25rem 0 0',
                    fontStyle: 'italic'
                  }}>
                    Le rôle de l'administrateur principal ne peut pas être modifié
                  </p>
                )}
              </div>

              {/* Nouveau mot de passe (optionnel) */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '0.5rem'
                }}>
                  Nouveau mot de passe (optionnel)
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={editFormData.password}
                    onChange={(e) => handleEditFormChange('password', e.target.value)}
                    placeholder="Laisser vide pour ne pas changer"
                    style={{
                      width: '100%',
                      padding: '0.875rem 3rem 0.875rem 1rem',
                      border: '2px solid #e2e8f0',
                      borderRadius: '12px',
                      fontSize: '0.95rem',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#7c3aed'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '1rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: '#64748b',
                      cursor: 'pointer',
                      fontSize: '1.25rem',
                      padding: '0.25rem',
                      borderRadius: '4px',
                      transition: 'color 0.2s'
                    }}
                    onMouseEnter={(e) => e.target.style.color = '#7c3aed'}
                    onMouseLeave={(e) => e.target.style.color = '#64748b'}
                  >
                    {showPassword ? <HiEyeOff /> : <HiEye />}
                  </button>
                </div>
                <p style={{
                  fontSize: '0.75rem',
                  color: '#64748b',
                  margin: '0.25rem 0 0',
                  fontStyle: 'italic'
                }}>
                  Minimum 6 caractères. Laisser vide pour conserver le mot de passe actuel.
                </p>
              </div>

              {/* Confirmer le mot de passe */}
              {editFormData.password && (
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '0.5rem'
                  }}>
                    Confirmer le nouveau mot de passe
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={editFormData.confirmPassword}
                    onChange={(e) => handleEditFormChange('confirmPassword', e.target.value)}
                    placeholder="Confirmer le nouveau mot de passe"
                    style={{
                      width: '100%',
                      padding: '0.875rem 1rem',
                      border: `2px solid ${editFormData.password && editFormData.confirmPassword && editFormData.password !== editFormData.confirmPassword ? '#ef4444' : '#e2e8f0'}`,
                      borderRadius: '12px',
                      fontSize: '0.95rem',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#7c3aed'}
                    onBlur={(e) => e.target.style.borderColor = editFormData.password && editFormData.confirmPassword && editFormData.password !== editFormData.confirmPassword ? '#ef4444' : '#e2e8f0'}
                  />
                  {editFormData.password && editFormData.confirmPassword && editFormData.password !== editFormData.confirmPassword && (
                    <p style={{
                      fontSize: '0.75rem',
                      color: '#ef4444',
                      margin: '0.25rem 0 0',
                      fontWeight: '500'
                    }}>
                      Les mots de passe ne correspondent pas
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Boutons d'action */}
            <div style={{
              display: 'flex',
              gap: '1rem',
              marginTop: '2rem',
              paddingTop: '1.5rem',
              borderTop: '2px solid #f1f5f9'
            }}>
              <button 
                onClick={() => setShowEditModal(false)}
                disabled={editLoading}
                style={{
                  flex: 1,
                  padding: '0.875rem 1.5rem',
                  background: '#f8fafc',
                  color: '#64748b',
                  border: '2px solid #e2e8f0',
                  borderRadius: '12px',
                  cursor: editLoading ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  fontSize: '0.95rem',
                  transition: 'all 0.2s',
                  opacity: editLoading ? 0.5 : 1
                }}
                onMouseEnter={(e) => {
                  if (!editLoading) {
                    e.target.style.background = '#e2e8f0';
                    e.target.style.color = '#1e293b';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!editLoading) {
                    e.target.style.background = '#f8fafc';
                    e.target.style.color = '#64748b';
                  }
                }}
              >
                Annuler
              </button>
              <button 
                onClick={handleSaveUser}
                disabled={editLoading || !editFormData.firstName || !editFormData.lastName || (editFormData.password && editFormData.password !== editFormData.confirmPassword) || (editFormData.password && editFormData.password.length < 6)}
                style={{
                  flex: 1,
                  padding: '0.875rem 1.5rem',
                  background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  cursor: (editLoading || !editFormData.firstName || !editFormData.lastName || (editFormData.password && editFormData.password !== editFormData.confirmPassword) || (editFormData.password && editFormData.password.length < 6)) ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  fontSize: '0.95rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  transition: 'all 0.2s',
                  opacity: (editLoading || !editFormData.firstName || !editFormData.lastName || (editFormData.password && editFormData.password !== editFormData.confirmPassword) || (editFormData.password && editFormData.password.length < 6)) ? 0.5 : 1,
                  boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)'
                }}
                onMouseEnter={(e) => {
                  if (!editLoading && editFormData.firstName && editFormData.lastName && (!editFormData.password || (editFormData.password === editFormData.confirmPassword && editFormData.password.length >= 6))) {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 20px rgba(124, 58, 237, 0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!editLoading) {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 12px rgba(124, 58, 237, 0.3)';
                  }
                }}
              >
                {editLoading ? (
                  <>
                    <div style={{
                      width: '1rem',
                      height: '1rem',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTop: '2px solid white',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite'
                    }}></div>
                    Modification...
                  </>
                ) : (
                  <>
                    <HiCheckCircle />
                    Enregistrer
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE SUPPRESSION AMÉLIORÉE */}
      {showDeleteModal && selectedUser && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(4px)'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '0',
            width: '90%',
            maxWidth: '500px',
            overflow: 'hidden',
            boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
            animation: 'slideInRight 0.3s ease-out'
          }}>
            {/* Header rouge avec icône */}
            <div style={{
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              padding: '2rem',
              textAlign: 'center',
              color: 'white'
            }}>
              <div style={{
                width: '4rem',
                height: '4rem',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem',
                fontSize: '2rem'
              }}>
                <HiTrash />
              </div>
              <h3 style={{
                fontSize: '1.5rem',
                fontWeight: '700',
                margin: 0,
                textShadow: '0 2px 4px rgba(0,0,0,0.2)'
              }}>
                Confirmer la suppression
              </h3>
            </div>

            {/* Corps de la modal */}
            <div style={{ padding: '2rem' }}>
              {/* Informations utilisateur */}
              <div style={{
                background: '#f8fafc',
                borderRadius: '12px',
                padding: '1.5rem',
                marginBottom: '1.5rem',
                border: '1px solid #e2e8f0'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  marginBottom: '1rem'
                }}>
                  <div style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #64748b 0%, #94a3b8 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '1.25rem',
                    fontWeight: '700'
                  }}>
                    {selectedUser.firstName?.charAt(0)}{selectedUser.lastName?.charAt(0)}
                  </div>
                  <div>
                    <h4 style={{
                      fontSize: '1.1rem',
                      fontWeight: '700',
                      color: '#1e293b',
                      margin: 0
                    }}>
                      {selectedUser.fullName}
                    </h4>
                    <p style={{
                      fontSize: '0.9rem',
                      color: '#64748b',
                      margin: '0.25rem 0 0'
                    }}>
                      {selectedUser.email} • {selectedUser.role === 'admin' ? '🛡️ Admin' : selectedUser.role === 'enseignant' ? '👨‍🏫 Enseignant' : '🎓 Étudiant'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Message d'avertissement */}
              <div style={{
                background: '#fef3c7',
                border: '1px solid #f59e0b',
                borderRadius: '12px',
                padding: '1rem',
                marginBottom: '1.5rem'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem'
                }}>
                  <div style={{
                    color: '#d97706',
                    fontSize: '1.25rem',
                    marginTop: '0.125rem'
                  }}>
                    ⚠️
                  </div>
                  <div>
                    <h5 style={{
                      fontSize: '0.9rem',
                      fontWeight: '700',
                      color: '#92400e',
                      margin: '0 0 0.5rem'
                    }}>
                      Attention : Cette action est irréversible
                    </h5>
                    <p style={{
                      fontSize: '0.85rem',
                      color: '#a16207',
                      margin: 0,
                      lineHeight: '1.4'
                    }}>
                      Toutes les données associées à cet utilisateur seront définitivement supprimées de la base de données.
                    </p>
                  </div>
                </div>
              </div>

              <p style={{
                textAlign: 'center',
                fontSize: '1rem',
                color: '#374151',
                margin: '0 0 1.5rem',
                fontWeight: '500'
              }}>
                Êtes-vous absolument sûr de vouloir supprimer cet utilisateur ?
              </p>

              {/* Boutons d'action */}
              <div style={{
                display: 'flex',
                gap: '1rem'
              }}>
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  style={{
                    flex: 1,
                    padding: '0.875rem 1.5rem',
                    background: '#f8fafc',
                    color: '#64748b',
                    border: '2px solid #e2e8f0',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '0.95rem',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = '#e2e8f0';
                    e.target.style.color = '#1e293b';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = '#f8fafc';
                    e.target.style.color = '#64748b';
                  }}
                >
                  Annuler
                </button>
                <button 
                  onClick={confirmDeleteUser}
                  style={{
                    flex: 1,
                    padding: '0.875rem 1.5rem',
                    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '0.95rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    transition: 'all 0.2s',
                    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 20px rgba(239, 68, 68, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
                  }}
                >
                  <HiTrash />
                  Supprimer définitivement
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* AI Assistant Bubble */}
      <AIAssistantBubble />
    </div>
  );
}