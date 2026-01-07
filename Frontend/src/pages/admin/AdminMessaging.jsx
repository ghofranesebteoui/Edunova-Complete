import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiMenu,
  HiHome,
  HiUserGroup,
  HiBookOpen,
  HiClipboardCheck,
  HiChartBar,
  HiCog,
  HiLogout,
  HiX,
  HiAcademicCap,
  HiSearch,
  HiBell,
  HiUser,
  HiChatAlt2,
  HiPaperAirplane,
  HiPlus,
  HiClock,
  HiFilter,
  HiRefresh,
  HiExclamationCircle,
  HiCheckCircle,
  HiQuestionMarkCircle,
  HiUsers,
  HiMail,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import adminService from "../../services/adminService";

export default function AdminMessaging({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("messaging");
  const [user, setUser] = useState(null);
  
  // États pour les conversations
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState(null);
  
  // États pour la messagerie
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterUnread, setFilterUnread] = useState(false);
  const [showNewConversation, setShowNewConversation] = useState(false);
  
  // États pour les utilisateurs
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newConversationMessage, setNewConversationMessage] = useState("");
  
  // États pour les statistiques
  const [stats, setStats] = useState({
    totalConversations: 0,
    unreadMessages: 0,
    todayMessages: 0,
    activeUsers: 0
  });
  
  // Références
  const messagesEndRef = useRef(null);
  const messageInputRef = useRef(null);

  // Ajouter les styles CSS pour l'animation
  const spinningStyle = `
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    .spinning {
      animation: spin 1s linear infinite;
    }
  `;

  // Injecter les styles
  React.useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.innerHTML = spinningStyle;
    document.head.appendChild(styleElement);
    return () => document.head.removeChild(styleElement);
  }, []);

  const logoutAndRedirect = () => {
    handleLogout();
    navigate("/login");
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

  // Menu spécifique Admin
  const adminMenuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/admin/dashboard" },
    { id: "users", label: "Utilisateurs", icon: HiUserGroup, path: "/admin/users" },
    { id: "courses", label: "Cours", icon: HiBookOpen, path: "/admin/courses" },
    { id: "quiz", label: "Quiz", icon: HiQuestionMarkCircle, path: "/admin/quiz" },
    { id: "messaging", label: "Messagerie", icon: HiChatAlt2, path: "/admin/messaging" },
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

  // Charger les conversations depuis l'API
  const loadConversations = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (filterUnread) params.unread_only = true;

      const response = await adminService.getAllConversations(params);
      
      setConversations(response.conversations || []);
      setStats(response.stats || {
        totalConversations: 0,
        unreadMessages: 0,
        todayMessages: 0,
        activeUsers: 0
      });

    } catch (error) {
      console.error('❌ Erreur chargement conversations:', error);
      setError(error.message);
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };

  // Charger les messages d'une conversation depuis l'API
  const loadMessages = async (conversationId) => {
    try {
      setLoadingMessages(true);
      
      const messages = await adminService.getConversationMessages(conversationId);
      setMessages(messages || []);
      
      // Marquer comme lu
      await adminService.markConversationAsRead(conversationId);
      setConversations(prev =>
        prev.map(c =>
          c.id === conversationId ? { ...c, unread_count: 0 } : c
        )
      );

    } catch (error) {
      console.error('❌ Erreur chargement messages:', error);
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, [searchTerm, filterUnread]);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id);
    }
  }, [selectedConversation]);

  // Touche Escape
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setSidebarOpen(false);
        setProfileMenuOpen(false);
        setShowNewConversation(false);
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

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "À l'instant";
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    if (diffDays === 1) return "Hier";
    if (diffDays < 7) return `Il y a ${diffDays} jours`;
    
    return date.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
    });
  };

  const formatMessageTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation || sending) return;

    setSending(true);
    
    try {
      const messageData = await adminService.sendAdminMessage(
        selectedConversation.id,
        selectedConversation.user_id,
        newMessage.trim()
      );
      
      setMessages(prev => [...prev, messageData]);
      setNewMessage("");
      messageInputRef.current?.focus();
      
      // Mettre à jour la conversation dans la liste
      setConversations(prev =>
        prev.map(c =>
          c.id === selectedConversation.id
            ? { ...c, last_message: newMessage.trim(), last_message_at: new Date() }
            : c
        )
      );

      // Scroll vers le bas
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);

    } catch (error) {
      console.error("Erreur envoi message:", error);
      alert("Erreur lors de l'envoi du message");
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter((conv) => {
    const matchesSearch = conv.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         conv.user_email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterUnread) {
      return matchesSearch && conv.unread_count > 0;
    }
    
    return matchesSearch;
  });

  // Charger les utilisateurs pour créer une nouvelle conversation
  const loadUsers = async (searchQuery = "") => {
    try {
      setLoadingUsers(true);
      const params = {};
      if (searchQuery) params.search = searchQuery;
      
      const response = await adminService.getAllUsersForMessaging(params);
      setUsers(response.users || []);
    } catch (error) {
      console.error('❌ Erreur chargement utilisateurs:', error);
      setUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  };

  // Créer une nouvelle conversation
  const handleCreateConversation = async (e) => {
    e.preventDefault();
    if (!selectedUser || !newConversationMessage.trim() || sending) return;

    setSending(true);
    
    try {
      const conversation = await adminService.createAdminConversation(
        selectedUser.id,
        newConversationMessage.trim()
      );
      
      // Recharger les conversations
      await loadConversations();
      
      // Sélectionner la nouvelle conversation
      setSelectedConversation(conversation);
      
      // Fermer le modal
      setShowNewConversation(false);
      setSelectedUser(null);
      setNewConversationMessage("");
      setUsers([]);

    } catch (error) {
      console.error("Erreur création conversation:", error);
      alert("Erreur lors de la création de la conversation");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={`student-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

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
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); setShowNewConversation(true); }}>
            <HiPlus className="sidebar-nav-icon" />
            <span>Nouvelle conversation</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/admin/users"); }}>
            <HiUserGroup className="sidebar-nav-icon" />
            <span>Gérer utilisateurs</span>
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
                    <button className="profile-dropdown-item" onClick={() => navigate("/profile/admin")}>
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
            <div className="page-header" style={{ marginBottom: "1.5rem" }}>
              <div className="page-header-left">
                <h1 className="page-main-title" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <HiChatAlt2 style={{ color: "#7c3aed" }} />
                  Messagerie Administrative
                </h1>
                <p className="page-main-subtitle" style={{ color: "#64748b", marginTop: "0.25rem" }}>
                  Communiquez avec tous les utilisateurs de la plateforme
                </p>
              </div>
            </div>

            {/* STATISTIQUES MESSAGERIE */}
            <div style={{ 
              display: "grid", 
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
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
                  <HiChatAlt2 size={24} />
                </div>
                <div>
                  <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Conversations</span>
                  <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{stats.totalConversations}</p>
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
                  <HiBell size={24} />
                </div>
                <div>
                  <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Non lus</span>
                  <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{stats.unreadMessages}</p>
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
                  <HiClock size={24} />
                </div>
                <div>
                  <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Aujourd'hui</span>
                  <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{stats.todayMessages}</p>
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
                  <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Utilisateurs actifs</span>
                  <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{stats.activeUsers}</p>
                </div>
              </div>
            </div>

            {/* BARRE DE RECHERCHE ET ACTIONS */}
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
                  placeholder="Rechercher une conversation ou un utilisateur..."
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

              <button
                onClick={() => setShowNewConversation(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.875rem 1.25rem',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                  color: 'white',
                  cursor: 'pointer',
                  fontWeight: '600',
                  transition: 'all 0.2s',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                }}
              >
                <HiPlus />
                Contacter un utilisateur
              </button>

              <button
                onClick={() => setFilterUnread(!filterUnread)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.875rem 1.25rem',
                  borderRadius: '12px',
                  border: filterUnread ? '2px solid #7c3aed' : '2px solid #e2e8f0',
                  background: filterUnread ? '#f5f3ff' : 'white',
                  color: filterUnread ? '#7c3aed' : '#64748b',
                  cursor: 'pointer',
                  fontWeight: '500',
                  transition: 'all 0.2s'
                }}
              >
                <HiFilter />
                Non lus seulement
              </button>

              <button
                onClick={loadConversations}
                disabled={loading}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.875rem 1.25rem',
                  borderRadius: '12px',
                  border: '2px solid #e2e8f0',
                  background: 'white',
                  color: '#64748b',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontWeight: '500',
                  transition: 'all 0.2s',
                  opacity: loading ? 0.7 : 1
                }}
              >
                <HiRefresh className={loading ? 'spinning' : ''} />
                Actualiser
              </button>
            </div>

            {/* INTERFACE DE MESSAGERIE */}
            <div className="student-content-card" style={{ padding: 0, overflow: "hidden", minHeight: "600px" }}>
              <div style={{ display: "flex", height: "600px" }}>
                {/* Liste des conversations */}
                <div style={{ 
                  width: "350px", 
                  borderRight: "1px solid #e2e8f0",
                  display: "flex",
                  flexDirection: "column"
                }}>
                  <div style={{ 
                    padding: "1rem", 
                    borderBottom: "1px solid #e2e8f0",
                    background: "#f8fafc"
                  }}>
                    <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: "600", color: "#1e293b" }}>
                      Conversations ({filteredConversations.length})
                    </h3>
                  </div>
                  
                  <div style={{ flex: 1, overflowY: "auto" }}>
                    {loading ? (
                      <div style={{ padding: "2rem", textAlign: "center" }}>
                        <p style={{ color: "#64748b" }}>Chargement...</p>
                      </div>
                    ) : error ? (
                      <div style={{ padding: "2rem", textAlign: "center" }}>
                        <HiExclamationCircle style={{ fontSize: "2rem", color: "#ef4444", marginBottom: "0.5rem" }} />
                        <p style={{ color: "#ef4444", fontSize: "0.9rem" }}>{error}</p>
                      </div>
                    ) : filteredConversations.length === 0 ? (
                      <div style={{ padding: "2rem", textAlign: "center" }}>
                        <HiChatAlt2 style={{ fontSize: "3rem", color: "#cbd5e1", marginBottom: "1rem" }} />
                        <p style={{ color: "#64748b", marginBottom: "1rem" }}>
                          {searchTerm || filterUnread ? "Aucune conversation trouvée" : "Aucune conversation"}
                        </p>
                      </div>
                    ) : (
                      filteredConversations.map((conv) => (
                        <div
                          key={conv.id}
                          onClick={() => setSelectedConversation(conv)}
                          style={{
                            padding: "1rem",
                            borderBottom: "1px solid #f1f5f9",
                            cursor: "pointer",
                            background: selectedConversation?.id === conv.id ? "#f5f3ff" : "white",
                            borderLeft: selectedConversation?.id === conv.id ? "3px solid #7c3aed" : "3px solid transparent",
                            transition: "all 0.2s"
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                            <UserAvatar
                              firstName={conv.user_first_name}
                              lastName={conv.user_last_name}
                              profileImage={conv.user_profile_image}
                              size={48}
                            />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.25rem" }}>
                                <h4 style={{ 
                                  margin: 0, 
                                  fontSize: "0.9rem", 
                                  fontWeight: "600", 
                                  color: "#1e293b",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap"
                                }}>
                                  {conv.user_name}
                                </h4>
                                <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
                                  {formatTime(conv.last_message_at)}
                                </span>
                              </div>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <p style={{ 
                                  margin: 0, 
                                  fontSize: "0.8rem", 
                                  color: conv.unread_count > 0 ? "#1e293b" : "#64748b",
                                  fontWeight: conv.unread_count > 0 ? "500" : "400",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                  maxWidth: "180px"
                                }}>
                                  {conv.last_message || "Aucun message"}
                                </p>
                                {conv.unread_count > 0 && (
                                  <span style={{
                                    background: "#7c3aed",
                                    color: "white",
                                    fontSize: "0.7rem",
                                    padding: "0.2rem 0.5rem",
                                    borderRadius: "10px",
                                    minWidth: "1.2rem",
                                    textAlign: "center"
                                  }}>
                                    {conv.unread_count}
                                  </span>
                                )}
                              </div>
                              <p style={{ 
                                margin: "0.25rem 0 0", 
                                fontSize: "0.7rem", 
                                color: "#94a3b8",
                                display: "flex",
                                alignItems: "center",
                                gap: "0.25rem"
                              }}>
                                <HiMail />
                                {conv.user_email}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Zone de messages */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                  {!selectedConversation ? (
                    <div style={{ 
                      flex: 1, 
                      display: "flex", 
                      flexDirection: "column", 
                      alignItems: "center", 
                      justifyContent: "center",
                      padding: "2rem"
                    }}>
                      <HiChatAlt2 style={{ fontSize: "4rem", color: "#cbd5e1", marginBottom: "1rem" }} />
                      <h3 style={{ fontSize: "1.2rem", color: "#64748b", marginBottom: "0.5rem" }}>
                        Sélectionnez une conversation
                      </h3>
                      <p style={{ color: "#94a3b8", textAlign: "center" }}>
                        Choisissez une conversation dans la liste pour commencer à discuter
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Header de la conversation */}
                      <div style={{ 
                        padding: "1rem", 
                        borderBottom: "1px solid #e2e8f0",
                        background: "#f8fafc",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between"
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                          <UserAvatar
                            firstName={selectedConversation.user_first_name}
                            lastName={selectedConversation.user_last_name}
                            profileImage={selectedConversation.user_profile_image}
                            size={48}
                          />
                          <div>
                            <h4 style={{ margin: 0, fontSize: "1rem", fontWeight: "600", color: "#1e293b" }}>
                              {selectedConversation.user_name}
                            </h4>
                            <p style={{ margin: 0, fontSize: "0.8rem", color: "#64748b" }}>
                              {selectedConversation.user_email} • {selectedConversation.user_role}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedConversation(null)}
                          style={{
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            color: "#64748b",
                            padding: "0.5rem",
                            borderRadius: "6px"
                          }}
                        >
                          <HiX />
                        </button>
                      </div>

                      {/* Liste des messages */}
                      <div style={{ 
                        flex: 1, 
                        overflowY: "auto", 
                        padding: "1rem",
                        background: "#fafbfc"
                      }}>
                        {loadingMessages ? (
                          <div style={{ textAlign: "center", padding: "2rem" }}>
                            <p style={{ color: "#64748b" }}>Chargement des messages...</p>
                          </div>
                        ) : messages.length === 0 ? (
                          <div style={{ textAlign: "center", padding: "2rem" }}>
                            <HiChatAlt2 style={{ fontSize: "3rem", color: "#cbd5e1", marginBottom: "1rem" }} />
                            <p style={{ color: "#64748b" }}>Aucun message dans cette conversation</p>
                            <p style={{ color: "#94a3b8", fontSize: "0.9rem" }}>Envoyez le premier message !</p>
                          </div>
                        ) : (
                          messages.map((msg) => (
                            <div
                              key={msg.id}
                              style={{
                                display: "flex",
                                justifyContent: msg.sender_id === user?.id ? "flex-end" : "flex-start",
                                marginBottom: "1rem"
                              }}
                            >
                              <div
                                style={{
                                  maxWidth: "70%",
                                  padding: "0.75rem 1rem",
                                  borderRadius: "18px",
                                  background: msg.sender_id === user?.id 
                                    ? "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)" 
                                    : "white",
                                  color: msg.sender_id === user?.id ? "white" : "#1e293b",
                                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                                  border: msg.sender_id === user?.id ? "none" : "1px solid #e2e8f0"
                                }}
                              >
                                <p style={{ margin: 0, lineHeight: "1.4" }}>{msg.message}</p>
                                <div style={{ 
                                  display: "flex", 
                                  alignItems: "center", 
                                  gap: "0.25rem",
                                  marginTop: "0.5rem",
                                  fontSize: "0.7rem",
                                  opacity: 0.8
                                }}>
                                  <HiClock />
                                  {formatMessageTime(msg.created_at)}
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                        <div ref={messagesEndRef} />
                      </div>

                      {/* Formulaire d'envoi */}
                      <form 
                        onSubmit={handleSendMessage}
                        style={{ 
                          padding: "1rem", 
                          borderTop: "1px solid #e2e8f0",
                          background: "white",
                          display: "flex",
                          gap: "0.75rem",
                          alignItems: "flex-end"
                        }}
                      >
                        <input
                          ref={messageInputRef}
                          type="text"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          placeholder="Écrivez votre message..."
                          disabled={sending}
                          style={{
                            flex: 1,
                            padding: "0.75rem 1rem",
                            border: "2px solid #e2e8f0",
                            borderRadius: "12px",
                            fontSize: "0.95rem",
                            outline: "none",
                            transition: "border-color 0.2s"
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#7c3aed'}
                          onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                        />
                        <button
                          type="submit"
                          disabled={!newMessage.trim() || sending}
                          style={{
                            padding: "0.75rem",
                            background: !newMessage.trim() || sending 
                              ? "#e2e8f0" 
                              : "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
                            color: !newMessage.trim() || sending ? "#94a3b8" : "white",
                            border: "none",
                            borderRadius: "12px",
                            cursor: !newMessage.trim() || sending ? "not-allowed" : "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            transition: "all 0.2s"
                          }}
                        >
                          <HiPaperAirplane />
                        </button>
                      </form>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* MODAL NOUVELLE CONVERSATION */}
            {showNewConversation && (
              <div style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: "rgba(0, 0, 0, 0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1000
              }}>
                <div style={{
                  background: "white",
                  borderRadius: "16px",
                  padding: "2rem",
                  width: "90%",
                  maxWidth: "500px",
                  maxHeight: "80vh",
                  overflowY: "auto",
                  boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)"
                }}>
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "1.5rem"
                  }}>
                    <h3 style={{
                      margin: 0,
                      fontSize: "1.25rem",
                      fontWeight: "600",
                      color: "#1e293b"
                    }}>
                      Contacter un utilisateur
                    </h3>
                    <button
                      onClick={() => {
                        setShowNewConversation(false);
                        setSelectedUser(null);
                        setNewConversationMessage("");
                        setUsers([]);
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#64748b",
                        padding: "0.5rem",
                        borderRadius: "6px"
                      }}
                    >
                      <HiX size={20} />
                    </button>
                  </div>

                  <form onSubmit={handleCreateConversation}>
                    {/* Recherche d'utilisateur */}
                    <div style={{ marginBottom: "1.5rem" }}>
                      <label style={{
                        display: "block",
                        fontSize: "0.9rem",
                        fontWeight: "500",
                        color: "#374151",
                        marginBottom: "0.5rem"
                      }}>
                        Rechercher un utilisateur
                      </label>
                      <div style={{ position: "relative" }}>
                        <HiSearch style={{
                          position: "absolute",
                          left: "1rem",
                          top: "50%",
                          transform: "translateY(-50%)",
                          color: "#94a3b8",
                          fontSize: "1.25rem"
                        }} />
                        <input
                          type="text"
                          placeholder="Nom, prénom ou email..."
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value.length >= 2) {
                              loadUsers(value);
                            } else {
                              setUsers([]);
                            }
                          }}
                          style={{
                            width: "100%",
                            padding: "0.875rem 1rem 0.875rem 3rem",
                            border: "2px solid #e2e8f0",
                            borderRadius: "12px",
                            fontSize: "0.95rem",
                            outline: "none",
                            transition: "border-color 0.2s"
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#7c3aed'}
                          onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                        />
                      </div>
                    </div>

                    {/* Liste des utilisateurs */}
                    {loadingUsers && (
                      <div style={{ textAlign: "center", padding: "1rem", color: "#64748b" }}>
                        Recherche en cours...
                      </div>
                    )}

                    {users.length > 0 && (
                      <div style={{
                        marginBottom: "1.5rem",
                        maxHeight: "200px",
                        overflowY: "auto",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px"
                      }}>
                        {users.map((user) => (
                          <div
                            key={user.id}
                            onClick={() => setSelectedUser(user)}
                            style={{
                              padding: "0.75rem",
                              borderBottom: "1px solid #f1f5f9",
                              cursor: "pointer",
                              background: selectedUser?.id === user.id ? "#f5f3ff" : "white",
                              borderLeft: selectedUser?.id === user.id ? "3px solid #7c3aed" : "3px solid transparent",
                              transition: "all 0.2s"
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                              <UserAvatar
                                firstName={user.firstName}
                                lastName={user.lastName}
                                profileImage={user.profileImage}
                                size={40}
                              />
                              <div>
                                <p style={{
                                  margin: 0,
                                  fontSize: "0.9rem",
                                  fontWeight: "600",
                                  color: "#1e293b"
                                }}>
                                  {user.fullName}
                                </p>
                                <p style={{
                                  margin: 0,
                                  fontSize: "0.8rem",
                                  color: "#64748b"
                                }}>
                                  {user.email} • {user.role}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Utilisateur sélectionné */}
                    {selectedUser && (
                      <div style={{
                        marginBottom: "1.5rem",
                        padding: "1rem",
                        background: "#f8fafc",
                        borderRadius: "8px",
                        border: "2px solid #7c3aed"
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                          <UserAvatar
                            firstName={selectedUser.firstName}
                            lastName={selectedUser.lastName}
                            profileImage={selectedUser.profileImage}
                            size={48}
                          />
                          <div>
                            <p style={{
                              margin: 0,
                              fontSize: "1rem",
                              fontWeight: "600",
                              color: "#1e293b"
                            }}>
                              {selectedUser.fullName}
                            </p>
                            <p style={{
                              margin: 0,
                              fontSize: "0.85rem",
                              color: "#64748b"
                            }}>
                              {selectedUser.email} • {selectedUser.role}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Message */}
                    <div style={{ marginBottom: "1.5rem" }}>
                      <label style={{
                        display: "block",
                        fontSize: "0.9rem",
                        fontWeight: "500",
                        color: "#374151",
                        marginBottom: "0.5rem"
                      }}>
                        Message initial
                      </label>
                      <textarea
                        value={newConversationMessage}
                        onChange={(e) => setNewConversationMessage(e.target.value)}
                        placeholder="Écrivez votre message..."
                        rows={4}
                        style={{
                          width: "100%",
                          padding: "0.875rem",
                          border: "2px solid #e2e8f0",
                          borderRadius: "12px",
                          fontSize: "0.95rem",
                          outline: "none",
                          transition: "border-color 0.2s",
                          resize: "vertical",
                          minHeight: "100px"
                        }}
                        onFocus={(e) => e.target.style.borderColor = '#7c3aed'}
                        onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                      />
                    </div>

                    {/* Boutons */}
                    <div style={{
                      display: "flex",
                      gap: "1rem",
                      justifyContent: "flex-end"
                    }}>
                      <button
                        type="button"
                        onClick={() => {
                          setShowNewConversation(false);
                          setSelectedUser(null);
                          setNewConversationMessage("");
                          setUsers([]);
                        }}
                        style={{
                          padding: "0.75rem 1.5rem",
                          border: "2px solid #e2e8f0",
                          background: "white",
                          color: "#64748b",
                          borderRadius: "12px",
                          cursor: "pointer",
                          fontWeight: "500",
                          transition: "all 0.2s"
                        }}
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        disabled={!selectedUser || !newConversationMessage.trim() || sending}
                        style={{
                          padding: "0.75rem 1.5rem",
                          border: "none",
                          background: !selectedUser || !newConversationMessage.trim() || sending
                            ? "#e2e8f0"
                            : "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
                          color: !selectedUser || !newConversationMessage.trim() || sending
                            ? "#94a3b8"
                            : "white",
                          borderRadius: "12px",
                          cursor: !selectedUser || !newConversationMessage.trim() || sending
                            ? "not-allowed"
                            : "pointer",
                          fontWeight: "600",
                          transition: "all 0.2s",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem"
                        }}
                      >
                        {sending ? (
                          <>
                            <HiRefresh className="spinning" />
                            Envoi...
                          </>
                        ) : (
                          <>
                            <HiPaperAirplane />
                            Envoyer
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* CONSEILS */}
            <div className="student-content-card" style={{ marginTop: "1.5rem" }}>
              <h3 style={{ 
                fontSize: "1.1rem", 
                fontWeight: "600", 
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem"
              }}>
                💡 Conseils pour la messagerie administrative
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
                  <span style={{ fontSize: "1.25rem" }}>🎯</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Répondez rapidement aux questions importantes</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>📋</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Gardez un ton professionnel et bienveillant</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>🔔</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Surveillez les messages non lus régulièrement</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>📞</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Dirigez vers les ressources appropriées si nécessaire</p>
                </div>
              </div>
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