import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiAcademicCap,
  HiMenu,
  HiHome,
  HiBookOpen,
  HiClipboardList,
  HiCheckCircle,
  HiChatAlt2,
  HiBell,
  HiUser,
  HiX,
  HiLogout,
  HiPlus,
  HiTrash,
  HiPencil,
  HiClock,
  HiCalendar,
  HiFilter,
  HiRefresh,
  HiExclamation,
  HiSortAscending,
  HiSparkles,
  HiDownload,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import "./StudentDashboard.css";
import "../dashboard-base.css";

export default function TeacherTodos() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState("");
  const [newTodoPriority, setNewTodoPriority] = useState("medium");
  const [newTodoCategory, setNewTodoCategory] = useState("general");
  const [newTodoDueDate, setNewTodoDueDate] = useState("");
  const [filter, setFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editPriority, setEditPriority] = useState("medium");
  const [editCategory, setEditCategory] = useState("general");
  const [editDueDate, setEditDueDate] = useState("");

  const priorities = [
    { id: "low", label: "Basse", color: "#10b981" },
    { id: "medium", label: "Moyenne", color: "#f59e0b" },
    { id: "high", label: "Haute", color: "#ef4444" },
  ];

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

    // Charger les todos depuis localStorage
    const storedTodos = localStorage.getItem("student_todos");
    if (storedTodos) {
      try {
        const parsedTodos = JSON.parse(storedTodos);
        if (parsedTodos.length > 0) {
          setTodos(parsedTodos);
        } else {
          // Ajouter des tâches de démonstration si la liste est vide
          const demoTodos = getDefaultTodos();
          setTodos(demoTodos);
          localStorage.setItem("student_todos", JSON.stringify(demoTodos));
        }
      } catch (err) {
        console.error("Erreur parsing todos", err);
        const demoTodos = getDefaultTodos();
        setTodos(demoTodos);
        localStorage.setItem("student_todos", JSON.stringify(demoTodos));
      }
    } else {
      // Ajouter des tâches de démonstration si aucune n'existe
      const demoTodos = getDefaultTodos();
      setTodos(demoTodos);
      localStorage.setItem("student_todos", JSON.stringify(demoTodos));
    }
  }, []);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setSidebarOpen(false);
        setProfileMenuOpen(false);
        setEditingId(null);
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
    if (!user) return "ET";
    return `${(user.first_name || "").charAt(0)}${(user.last_name || "").charAt(0)}`.toUpperCase();
  };

  const getFullName = () => {
    if (!user) return "Étudiant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Étudiant";
  };

  const getEmail = () => user?.email || "etudiant@edunova.tn";

  const menuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/etudiant" },
    { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/etudiant/courses" },
    { id: "quiz", label: "Quiz", icon: HiClipboardList, path: "/etudiant/quiz" },
    { id: "todos", label: "To-Do Liste", icon: HiCheckCircle, path: "/etudiant/todos" },
    { id: "messages", label: "Messagerie", icon: HiChatAlt2, path: "/etudiant/messages" },
  ];

  const categories = [
    { id: "general", label: "Général", icon: "📋", color: "#64748b" },
    { id: "cours", label: "Cours", icon: "📚", color: "#3b82f6" },
    { id: "devoirs", label: "Devoirs", icon: "✏️", color: "#8b5cf6" },
    { id: "revision", label: "Révision", icon: "📖", color: "#f59e0b" },
    { id: "projet", label: "Projet", icon: "🎯", color: "#10b981" },
    { id: "personnel", label: "Personnel", icon: "🏠", color: "#ec4899" },
  ];

  // Fonction pour générer des tâches de démonstration
  const getDefaultTodos = () => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    const in3Days = new Date(today);
    in3Days.setDate(in3Days.getDate() + 3);
    const in5Days = new Date(today);
    in5Days.setDate(in5Days.getDate() + 5);

    return [
      {
        id: Date.now() + 1,
        text: "Réviser le chapitre 3 de JavaScript",
        completed: false,
        priority: "high",
        category: "revision",
        dueDate: tomorrow.toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
      },
      {
        id: Date.now() + 2,
        text: "Terminer le projet React",
        completed: false,
        priority: "high",
        category: "projet",
        dueDate: in3Days.toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
      },
      {
        id: Date.now() + 3,
        text: "Rendre le devoir de base de données",
        completed: false,
        priority: "medium",
        category: "devoirs",
        dueDate: in5Days.toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
      },
      {
        id: Date.now() + 4,
        text: "Regarder les vidéos du cours Python",
        completed: false,
        priority: "medium",
        category: "cours",
        dueDate: nextWeek.toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
      },
      {
        id: Date.now() + 5,
        text: "Préparer les questions pour le prochain cours",
        completed: false,
        priority: "low",
        category: "cours",
        dueDate: in3Days.toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
      },
      {
        id: Date.now() + 6,
        text: "Organiser mes notes de cours",
        completed: true,
        priority: "low",
        category: "general",
        dueDate: null,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        completedAt: new Date().toISOString(),
      },
      {
        id: Date.now() + 7,
        text: "Faire les exercices du quiz",
        completed: true,
        priority: "medium",
        category: "revision",
        dueDate: today.toISOString().split('T')[0],
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        completedAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ];
  };

  const saveTodos = (updatedTodos) => {
    setTodos(updatedTodos);
    localStorage.setItem("student_todos", JSON.stringify(updatedTodos));
  };

  const getPriorityIcon = (priority) => {
    const p = priorities.find(pr => pr.id === priority);
    return p ? p.icon : "➡️";
  };

  const getCategoryIcon = (category) => {
    const c = categories.find(cat => cat.id === category);
    return c ? c.icon : "📋";
  };

  const getPriorityColor = (priority) => {
    const p = priorities.find(pr => pr.id === priority);
    return p ? p.color : "#64748b";
  };

  const getCategoryColor = (category) => {
    const c = categories.find(cat => cat.id === category);
    return c ? c.color : "#64748b";
  };

  const getCategoryLabel = (category) => {
    const c = categories.find(cat => cat.id === category);
    return c ? c.label : "Général";
  };

  const addTodo = () => {
    if (!newTodo.trim()) return;
    
    // Vérifier que la date n'est pas dans le passé
    if (newTodoDueDate) {
      const selectedDate = new Date(newTodoDueDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        alert("La date limite ne peut pas être dans le passé");
        return;
      }
    }
    
    const todo = {
      id: Date.now(),
      text: newTodo.trim(),
      completed: false,
      priority: newTodoPriority,
      category: newTodoCategory,
      dueDate: newTodoDueDate || null,
      createdAt: new Date().toISOString(),
    };
    
    saveTodos([todo, ...todos]);
    setNewTodo("");
    setNewTodoPriority("medium");
    setNewTodoCategory("general");
    setNewTodoDueDate("");
  };

  const toggleTodo = (id) => {
    saveTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed, completedAt: !todo.completed ? new Date().toISOString() : null } : todo
    ));
  };

  const deleteTodo = (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette tâche ?")) {
      saveTodos(todos.filter(todo => todo.id !== id));
    }
  };

  const startEdit = (todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
    setEditPriority(todo.priority || "medium");
    setEditCategory(todo.category || "general");
    setEditDueDate(todo.dueDate || "");
  };

  const saveEdit = () => {
    if (!editText.trim()) return;
    
    // Vérifier que la date n'est pas dans le passé
    if (editDueDate) {
      const selectedDate = new Date(editDueDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        alert("La date limite ne peut pas être dans le passé");
        return;
      }
    }
    
    saveTodos(todos.map(todo => 
      todo.id === editingId ? { 
        ...todo, 
        text: editText.trim(),
        priority: editPriority,
        category: editCategory,
        dueDate: editDueDate || null,
      } : todo
    ));
    setEditingId(null);
    setEditText("");
    setEditPriority("medium");
    setEditCategory("general");
    setEditDueDate("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
    setEditPriority("medium");
    setEditCategory("general");
    setEditDueDate("");
  };

  const clearCompleted = () => {
    if (window.confirm("Supprimer toutes les tâches terminées ?")) {
      saveTodos(todos.filter(todo => !todo.completed));
    }
  };

  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date() && new Date(dueDate).toDateString() !== new Date().toDateString();
  };

  const isDueToday = (dueDate) => {
    if (!dueDate) return false;
    return new Date(dueDate).toDateString() === new Date().toDateString();
  };

  let filteredTodos = todos.filter(todo => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    if (filter === "overdue") return !todo.completed && isOverdue(todo.dueDate);
    if (filter === "today") return !todo.completed && isDueToday(todo.dueDate);
    return true;
  });

  if (categoryFilter !== "all") {
    filteredTodos = filteredTodos.filter(todo => todo.category === categoryFilter);
  }

  // Tri
  filteredTodos.sort((a, b) => {
    if (sortBy === "date") {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else if (sortBy === "priority") {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return (priorityOrder[b.priority] || 2) - (priorityOrder[a.priority] || 2);
    } else if (sortBy === "dueDate") {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    }
    return 0;
  });

  const activeCount = todos.filter(t => !t.completed).length;
  const completedCount = todos.filter(t => t.completed).length;
  const overdueCount = todos.filter(t => !t.completed && isOverdue(t.dueDate)).length;
  const todayCount = todos.filter(t => !t.completed && isDueToday(t.dueDate)).length;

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
                className={`sidebar-nav-item ${item.id === "todos" ? "active" : ""}`}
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

        {/* Quick Actions */}
        <div className="sidebar-quick-actions">
          <div className="sidebar-section-title">Actions rapides</div>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/etudiant/ask"); }}>
            <HiSparkles className="sidebar-nav-icon" />
            <span>Assistant IA</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/etudiant/downloads"); }}>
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
                    <button className="profile-dropdown-item" onClick={() => { setProfileMenuOpen(false); navigate("/profile/student"); }}>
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

        {/* MAIN CONTENT */}
        <main className="student-main-content">
          <div className="student-container">
            {/* Page Header */}
            <div className="page-header" style={{ marginBottom: "1.5rem" }}>
              <div className="page-header-left">
                <h1 className="page-main-title" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <HiCheckCircle style={{ color: "#7c3aed" }} />
                  Ma To-Do Liste
                </h1>
                <p className="page-main-subtitle" style={{ color: "#64748b", marginTop: "0.25rem" }}>
                  Organisez vos tâches et restez productif
                </p>
              </div>
              <div className="page-header-actions">
                
              </div>
            </div>

            {/* STATISTIQUES TO-DO */}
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
                  <HiClock size={24} />
                </div>
                <div>
                  <span style={{ fontSize: "0.875rem", color: "#64748b" }}>En cours</span>
                  <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{activeCount}</p>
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
                  <HiCheckCircle size={24} />
                </div>
                <div>
                  <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Terminées</span>
                  <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{completedCount}</p>
                </div>
              </div>
              <div className="student-content-card" style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: "1rem", 
                padding: "1rem 1.5rem" 
              }}>
                <div style={{ 
                  background: overdueCount > 0 ? "linear-gradient(135deg, #ef4444 0%, #f87171 100%)" : "linear-gradient(135deg, #94a3b8 0%, #cbd5e1 100%)", 
                  borderRadius: "12px", 
                  padding: "0.75rem",
                  color: "white"
                }}>
                  <HiExclamation size={24} />
                </div>
                <div>
                  <span style={{ fontSize: "0.875rem", color: "#64748b" }}>En retard</span>
                  <p style={{ fontSize: "1.5rem", fontWeight: "700", color: overdueCount > 0 ? "#ef4444" : "#1e293b" }}>{overdueCount}</p>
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
                  <HiCalendar size={24} />
                </div>
                <div>
                  <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Aujourd'hui</span>
                  <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{todayCount}</p>
                </div>
              </div>
            </div>

            {/* Add Todo */}
            <div className="student-content-card" style={{ marginBottom: "1.5rem" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: "1rem", color: "#1e293b" }}>
                <HiPlus style={{ display: "inline", marginRight: "0.5rem" }} />
                Nouvelle tâche
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <input
                  type="text"
                  value={newTodo}
                  onChange={(e) => setNewTodo(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && addTodo()}
                  placeholder="Que devez-vous faire ?"
                  style={{
                    padding: "1rem",
                    border: "2px solid #e2e8f0",
                    borderRadius: "0.75rem",
                    fontSize: "1rem",
                    outline: "none"
                  }}
                />
                <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                  <div style={{ flex: "1", minWidth: "150px" }}>
                    <label style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: "0.25rem", display: "block" }}>
                      Priorité
                    </label>
                    <select
                      value={newTodoPriority}
                      onChange={(e) => setNewTodoPriority(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.75rem",
                        border: "2px solid #e2e8f0",
                        borderRadius: "0.5rem",
                        fontSize: "0.95rem",
                        outline: "none"
                      }}
                    >
                      {priorities.map(p => (
                        <option key={p.id} value={p.id}>{p.icon} {p.label}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ flex: "1", minWidth: "150px" }}>
                    <label style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: "0.25rem", display: "block" }}>
                      Catégorie
                    </label>
                    <select
                      value={newTodoCategory}
                      onChange={(e) => setNewTodoCategory(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.75rem",
                        border: "2px solid #e2e8f0",
                        borderRadius: "0.5rem",
                        fontSize: "0.95rem",
                        outline: "none"
                      }}
                    >
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.icon} {c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ flex: "1", minWidth: "150px" }}>
                    <label style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: "0.25rem", display: "block" }}>
                      Date limite
                    </label>
                    <input
                      type="date"
                      value={newTodoDueDate}
                      onChange={(e) => setNewTodoDueDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      style={{
                        width: "100%",
                        padding: "0.75rem",
                        border: "2px solid #e2e8f0",
                        borderRadius: "0.5rem",
                        fontSize: "0.95rem",
                        outline: "none"
                      }}
                    />
                  </div>
                  <div style={{ minWidth: "120px", display: "flex", flexDirection: "column" }}>
                    <label style={{ fontSize: "0.85rem", color: "transparent", marginBottom: "0.25rem", display: "block" }}>
                      Action
                    </label>
                    <button
                      onClick={addTodo}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.4rem",
                        padding: "0.75rem 1.25rem",
                        background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
                        color: "white",
                        border: "none",
                        borderRadius: "0.5rem",
                        fontSize: "0.95rem",
                        fontWeight: "600",
                        cursor: "pointer",
                        transition: "all 0.2s",
                        boxShadow: "0 2px 8px rgba(124, 58, 237, 0.25)",
                        height: "calc(0.75rem * 2 + 1rem + 4px)"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-1px)";
                        e.currentTarget.style.boxShadow = "0 4px 12px rgba(124, 58, 237, 0.35)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "0 2px 8px rgba(124, 58, 237, 0.25)";
                      }}
                    >
                      <HiPlus style={{ fontSize: "1rem" }} /> Ajouter
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Filters and Sort */}
            <div className="student-content-card" style={{ padding: "1rem 1.25rem", marginBottom: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {[
                    { key: "all", label: "Toutes", count: todos.length, color: "#7c3aed" },
                    { key: "active", label: "En cours", count: activeCount, color: "#3b82f6" },
                    { key: "completed", label: "Terminées", count: completedCount, color: "#10b981" },
                  ].map((f) => (
                    <button
                      key={f.key}
                      onClick={() => setFilter(f.key)}
                      style={{
                        padding: "0.4rem 0.85rem",
                        background: filter === f.key ? f.color : "white",
                        color: filter === f.key ? "white" : "#64748b",
                        border: `1.5px solid ${filter === f.key ? f.color : "#e2e8f0"}`,
                        borderRadius: "0.5rem",
                        fontSize: "0.8rem",
                        fontWeight: "600",
                        cursor: "pointer",
                        transition: "all 0.15s",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.35rem"
                      }}
                      onMouseEnter={(e) => {
                        if (filter !== f.key) {
                          e.currentTarget.style.borderColor = f.color;
                          e.currentTarget.style.color = f.color;
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (filter !== f.key) {
                          e.currentTarget.style.borderColor = "#e2e8f0";
                          e.currentTarget.style.color = "#64748b";
                        }
                      }}
                    >
                      {f.label}
                      <span style={{
                        background: filter === f.key ? "rgba(255,255,255,0.25)" : "#f1f5f9",
                        padding: "0.1rem 0.4rem",
                        borderRadius: "0.25rem",
                        fontSize: "0.7rem"
                      }}>{f.count}</span>
                    </button>
                  ))}
                  {overdueCount > 0 && (
                    <button
                      onClick={() => setFilter("overdue")}
                      style={{
                        padding: "0.4rem 0.85rem",
                        background: filter === "overdue" ? "#ef4444" : "white",
                        color: filter === "overdue" ? "white" : "#ef4444",
                        border: `1.5px solid #ef4444`,
                        borderRadius: "0.5rem",
                        fontSize: "0.8rem",
                        fontWeight: "600",
                        cursor: "pointer",
                        transition: "all 0.15s",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.35rem"
                      }}
                    >
                      ⚠️ En retard
                      <span style={{
                        background: filter === "overdue" ? "rgba(255,255,255,0.25)" : "#fef2f2",
                        padding: "0.1rem 0.4rem",
                        borderRadius: "0.25rem",
                        fontSize: "0.7rem"
                      }}>{overdueCount}</span>
                    </button>
                  )}
                  {todayCount > 0 && (
                    <button
                      onClick={() => setFilter("today")}
                      style={{
                        padding: "0.4rem 0.85rem",
                        background: filter === "today" ? "#f59e0b" : "white",
                        color: filter === "today" ? "white" : "#f59e0b",
                        border: `1.5px solid #f59e0b`,
                        borderRadius: "0.5rem",
                        fontSize: "0.8rem",
                        fontWeight: "600",
                        cursor: "pointer",
                        transition: "all 0.15s",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.35rem"
                      }}
                    >
                      📅 Aujourd'hui
                      <span style={{
                        background: filter === "today" ? "rgba(255,255,255,0.25)" : "#fffbeb",
                        padding: "0.1rem 0.4rem",
                        borderRadius: "0.25rem",
                        fontSize: "0.7rem"
                      }}>{todayCount}</span>
                    </button>
                  )}
                </div>
              
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "#94a3b8" }}>
                    <HiFilter style={{ fontSize: "0.9rem" }} />
                  </div>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    style={{
                      padding: "0.4rem 0.75rem",
                      border: "1.5px solid #e2e8f0",
                      borderRadius: "0.4rem",
                      fontSize: "0.8rem",
                      outline: "none",
                      background: "white",
                      color: "#475569",
                      cursor: "pointer"
                    }}
                  >
                    <option value="all">Toutes catégories</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.icon} {c.label}</option>
                    ))}
                  </select>
                  
                  <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "#94a3b8" }}>
                    <HiSortAscending style={{ fontSize: "0.9rem" }} />
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    style={{
                      padding: "0.4rem 0.75rem",
                      border: "1.5px solid #e2e8f0",
                      borderRadius: "0.4rem",
                      fontSize: "0.8rem",
                      outline: "none",
                      background: "white",
                      color: "#475569",
                      cursor: "pointer"
                    }}
                  >
                    <option value="date">Date création</option>
                    <option value="priority">Priorité</option>
                    <option value="dueDate">Date limite</option>
                  </select>
                  
                  {completedCount > 0 && (
                    <button
                      onClick={clearCompleted}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.35rem",
                        padding: "0.4rem 0.75rem",
                        background: "white",
                        border: "1.5px solid #fecaca",
                        borderRadius: "0.4rem",
                        fontSize: "0.8rem",
                        color: "#ef4444",
                        cursor: "pointer",
                        fontWeight: "500",
                        transition: "all 0.15s"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "#fef2f2";
                        e.currentTarget.style.borderColor = "#ef4444";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "white";
                        e.currentTarget.style.borderColor = "#fecaca";
                      }}
                    >
                      <HiTrash style={{ fontSize: "0.85rem" }} />
                      Effacer
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Todos List */}
            <div className="student-content-card">
              {filteredTodos.length === 0 ? (
                <div style={{ textAlign: "center", padding: "3rem", color: "#94a3b8" }}>
                  <HiCheckCircle style={{ fontSize: "4rem", marginBottom: "1rem" }} />
                  <p style={{ fontSize: "1.1rem" }}>
                    {filter === "active" ? "Aucune tâche en cours" : 
                     filter === "completed" ? "Aucune tâche terminée" :
                     filter === "overdue" ? "Aucune tâche en retard" :
                     filter === "today" ? "Aucune tâche pour aujourd'hui" :
                     "Aucune tâche. Ajoutez-en une !"}
                  </p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {filteredTodos.map((todo) => (
                    <div
                      key={todo.id}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "1rem",
                        padding: "1.25rem",
                        background: todo.completed ? "#f8fafc" : "white",
                        border: "2px solid",
                        borderColor: isOverdue(todo.dueDate) && !todo.completed ? "#fecaca" : todo.completed ? "#e2e8f0" : "#f1f5f9",
                        borderRadius: "0.75rem",
                        transition: "all 0.2s ease",
                        boxShadow: isOverdue(todo.dueDate) && !todo.completed ? "0 2px 8px rgba(239, 68, 68, 0.1)" : "none"
                      }}
                    >
                      <button
                        onClick={() => toggleTodo(todo.id)}
                        style={{
                          width: "24px",
                          height: "24px",
                          minWidth: "24px",
                          marginTop: "2px",
                          border: "2px solid",
                          borderColor: todo.completed ? "#10b981" : "#cbd5e1",
                          borderRadius: "50%",
                          background: todo.completed ? "#10b981" : "white",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          transition: "all 0.2s ease"
                        }}
                      >
                        {todo.completed && <HiCheckCircle style={{ color: "white", fontSize: "1rem" }} />}
                      </button>

                      {editingId === todo.id ? (
                        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1rem" }}>
                          <input
                            type="text"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            onKeyPress={(e) => e.key === "Enter" && saveEdit()}
                            style={{
                              padding: "0.75rem",
                              border: "2px solid #7c3aed",
                              borderRadius: "0.5rem",
                              fontSize: "1rem",
                              outline: "none"
                            }}
                            autoFocus
                          />
                          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                            <select
                              value={editPriority}
                              onChange={(e) => setEditPriority(e.target.value)}
                              style={{
                                padding: "0.5rem",
                                border: "1px solid #e2e8f0",
                                borderRadius: "0.5rem",
                                fontSize: "0.9rem"
                              }}
                            >
                              {priorities.map(p => (
                                <option key={p.id} value={p.id}>{p.label}</option>
                              ))}
                            </select>
                            <select
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value)}
                              style={{
                                padding: "0.5rem",
                                border: "1px solid #e2e8f0",
                                borderRadius: "0.5rem",
                                fontSize: "0.9rem"
                              }}
                            >
                              {categories.map(c => (
                                <option key={c.id} value={c.id}>{c.label}</option>
                              ))}
                            </select>
                            <input
                              type="date"
                              value={editDueDate}
                              onChange={(e) => setEditDueDate(e.target.value)}
                              min={new Date().toISOString().split('T')[0]}
                              style={{
                                padding: "0.5rem",
                                border: "1px solid #e2e8f0",
                                borderRadius: "0.5rem",
                                fontSize: "0.9rem"
                              }}
                            />
                          </div>
                          <div style={{ display: "flex", gap: "0.5rem" }}>
                            <button
                              onClick={saveEdit}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "0.35rem",
                                padding: "0.45rem 0.9rem",
                                background: "linear-gradient(135deg, #10b981, #059669)",
                                color: "white",
                                border: "none",
                                borderRadius: "0.4rem",
                                fontSize: "0.8rem",
                                fontWeight: "600",
                                cursor: "pointer",
                                transition: "all 0.15s"
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-1px)"}
                              onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
                            >
                              <HiCheckCircle style={{ fontSize: "0.9rem" }} />
                              Sauvegarder
                            </button>
                            <button
                              onClick={cancelEdit}
                              style={{
                                padding: "0.45rem 0.9rem",
                                background: "white",
                                border: "1.5px solid #e2e8f0",
                                borderRadius: "0.4rem",
                                fontSize: "0.8rem",
                                fontWeight: "500",
                                color: "#64748b",
                                cursor: "pointer",
                                transition: "all 0.15s"
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = "#94a3b8";
                                e.currentTarget.style.color = "#475569";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = "#e2e8f0";
                                e.currentTarget.style.color = "#64748b";
                              }}
                            >
                              Annuler
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem", flexWrap: "wrap" }}>
                              <span
                                style={{
                                  fontSize: "1rem",
                                  color: todo.completed ? "#94a3b8" : "#1e293b",
                                  textDecoration: todo.completed ? "line-through" : "none",
                                  fontWeight: "500"
                                }}
                              >
                                {todo.text}
                              </span>
                              
                              {/* Priority Badge */}
                              <span style={{
                                padding: "0.25rem 0.75rem",
                                background: getPriorityColor(todo.priority || "medium") + "20",
                                color: getPriorityColor(todo.priority || "medium"),
                                borderRadius: "1rem",
                                fontSize: "0.75rem",
                                fontWeight: "600",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "0.25rem",
                                border: `1.5px solid ${getPriorityColor(todo.priority || "medium")}40`
                              }}>
                                <span style={{ fontSize: "1rem" }}>{getPriorityIcon(todo.priority || "medium")}</span>
                                {priorities.find(p => p.id === (todo.priority || "medium"))?.label}
                              </span>
                              
                              {/* Category Badge */}
                              <span style={{
                                padding: "0.25rem 0.75rem",
                                background: getCategoryColor(todo.category || "general") + "20",
                                color: getCategoryColor(todo.category || "general"),
                                borderRadius: "1rem",
                                fontSize: "0.75rem",
                                fontWeight: "600",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "0.25rem",
                                border: `1.5px solid ${getCategoryColor(todo.category || "general")}40`
                              }}>
                                <span style={{ fontSize: "1rem" }}>{getCategoryIcon(todo.category || "general")}</span>
                                {getCategoryLabel(todo.category || "general")}
                              </span>
                            </div>
                            
                            {/* Due Date */}
                            {todo.dueDate && (
                              <div style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "0.5rem",
                                fontSize: "0.85rem",
                                color: isOverdue(todo.dueDate) && !todo.completed ? "#ef4444" : 
                                       isDueToday(todo.dueDate) && !todo.completed ? "#10b981" : "#64748b",
                                marginTop: "0.5rem"
                              }}>
                                <HiCalendar />
                                <span>
                                  {isOverdue(todo.dueDate) && !todo.completed && "⚠️ En retard - "}
                                  {isDueToday(todo.dueDate) && !todo.completed && "📅 Aujourd'hui - "}
                                  {new Date(todo.dueDate).toLocaleDateString('fr-FR', { 
                                    day: 'numeric', 
                                    month: 'long',
                                    year: 'numeric'
                                  })}
                                </span>
                              </div>
                            )}
                            
                            {/* Created/Completed Date */}
                            <div style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "0.5rem" }}>
                              {todo.completed && todo.completedAt ? (
                                <>Terminée le {new Date(todo.completedAt).toLocaleDateString('fr-FR')}</>
                              ) : (
                                <>Créée le {new Date(todo.createdAt).toLocaleDateString('fr-FR')}</>
                              )}
                            </div>
                          </div>
                          
                          <div style={{ display: "flex", gap: "0.25rem" }}>
                            <button
                              onClick={() => startEdit(todo)}
                              style={{
                                padding: "0.4rem",
                                background: "white",
                                border: "1.5px solid #e2e8f0",
                                borderRadius: "0.35rem",
                                color: "#64748b",
                                cursor: "pointer",
                                fontSize: "1rem",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                transition: "all 0.15s"
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = "#7c3aed";
                                e.currentTarget.style.color = "#7c3aed";
                                e.currentTarget.style.background = "#faf5ff";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = "#e2e8f0";
                                e.currentTarget.style.color = "#64748b";
                                e.currentTarget.style.background = "white";
                              }}
                              title="Modifier"
                            >
                              <HiPencil />
                            </button>
                            <button
                              onClick={() => deleteTodo(todo.id)}
                              style={{
                                padding: "0.4rem",
                                background: "white",
                                border: "1.5px solid #e2e8f0",
                                borderRadius: "0.35rem",
                                color: "#94a3b8",
                                cursor: "pointer",
                                fontSize: "1rem",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                transition: "all 0.15s"
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = "#ef4444";
                                e.currentTarget.style.color = "#ef4444";
                                e.currentTarget.style.background = "#fef2f2";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = "#e2e8f0";
                                e.currentTarget.style.color = "#94a3b8";
                                e.currentTarget.style.background = "white";
                              }}
                              title="Supprimer"
                            >
                              <HiTrash />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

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
                💡 Conseils pour une bonne gestion des tâches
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
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Définissez des priorités claires pour vos tâches</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>📅</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Fixez des dates limites réalistes</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>✅</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Cochez vos tâches dès qu'elles sont terminées</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>🗂️</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Utilisez les catégories pour mieux organiser</p>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* FOOTER */}
        <Footer />
      </div>
      
      {/* AI Assistant Bubble */}
      <AIAssistantBubble />
    </div>
  );
}
