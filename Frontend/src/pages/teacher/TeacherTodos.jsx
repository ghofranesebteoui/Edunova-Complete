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
  HiChartBar,
  HiDocumentText,
  HiPlus,
  HiTrash,
  HiPencil,
  HiClock,
  HiStar,
  HiCalendar,
  HiTag,
  HiFilter,
  HiSortAscending,
  HiSparkles,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import "./TeacherDashboard.css";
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

  const categories = [
    { id: "general", label: "Général", icon: "📋", color: "#64748b" },
    { id: "cours", label: "Cours", icon: "📚", color: "#3b82f6" },
    { id: "quiz", label: "Quiz", icon: "✏️", color: "#8b5cf6" },
    { id: "correction", label: "Correction", icon: "✅", color: "#f59e0b" },
    { id: "reunion", label: "Réunion", icon: "👥", color: "#10b981" },
    { id: "personnel", label: "Personnel", icon: "🏠", color: "#ec4899" },
  ];

  const priorities = [
    { id: "low", label: "Basse", icon: "⬇️", color: "#10b981" },
    { id: "medium", label: "Moyenne", icon: "➡️", color: "#f59e0b" },
    { id: "high", label: "Haute", icon: "⬆️", color: "#ef4444" },
  ];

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

    // Charger les todos depuis localStorage
    const storedTodos = localStorage.getItem("teacher_todos");
    if (storedTodos) {
      try {
        setTodos(JSON.parse(storedTodos));
      } catch (err) {
        console.error("Erreur parsing todos", err);
      }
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

  const saveTodos = (updatedTodos) => {
    setTodos(updatedTodos);
    localStorage.setItem("teacher_todos", JSON.stringify(updatedTodos));
  };

  const addTodo = () => {
    if (!newTodo.trim()) return;
    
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
          {teacherMenuItems.map((item) => {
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

        {/* MAIN CONTENT */}
        <main className="student-main-content">
          <div className="student-container">
            {/* Hero Section */}
            <div style={{
              background: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 50%, #5b21b6 100%)",
              borderRadius: "1.5rem",
              padding: "3rem",
              marginBottom: "2rem",
              color: "white",
              boxShadow: "0 10px 30px rgba(124, 58, 237, 0.3)"
            }}>
              <h1 style={{ fontSize: "2.5rem", fontWeight: "700", marginBottom: "0.75rem" }}>
                ✓ Ma To-Do Liste
              </h1>
              <p style={{ fontSize: "1.1rem", opacity: 0.9, marginBottom: "1.5rem" }}>
                Organisez vos tâches et restez productif
              </p>
              <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                <div style={{
                  background: "rgba(255,255,255,0.2)",
                  padding: "1rem 1.5rem",
                  borderRadius: "1rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  flex: "1",
                  minWidth: "150px"
                }}>
                  <HiClock style={{ fontSize: "1.5rem" }} />
                  <div>
                    <div style={{ fontSize: "1.5rem", fontWeight: "700" }}>{activeCount}</div>
                    <div style={{ fontSize: "0.85rem", opacity: 0.9 }}>En cours</div>
                  </div>
                </div>
                <div style={{
                  background: "rgba(255,255,255,0.2)",
                  padding: "1rem 1.5rem",
                  borderRadius: "1rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  flex: "1",
                  minWidth: "150px"
                }}>
                  <HiCheckCircle style={{ fontSize: "1.5rem" }} />
                  <div>
                    <div style={{ fontSize: "1.5rem", fontWeight: "700" }}>{completedCount}</div>
                    <div style={{ fontSize: "0.85rem", opacity: 0.9 }}>Terminées</div>
                  </div>
                </div>
                {overdueCount > 0 && (
                  <div style={{
                    background: "rgba(239, 68, 68, 0.3)",
                    padding: "1rem 1.5rem",
                    borderRadius: "1rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    flex: "1",
                    minWidth: "150px",
                    border: "2px solid rgba(255,255,255,0.3)"
                  }}>
                    <HiBell style={{ fontSize: "1.5rem" }} />
                    <div>
                      <div style={{ fontSize: "1.5rem", fontWeight: "700" }}>{overdueCount}</div>
                      <div style={{ fontSize: "0.85rem", opacity: 0.9 }}>En retard</div>
                    </div>
                  </div>
                )}
                {todayCount > 0 && (
                  <div style={{
                    background: "rgba(16, 185, 129, 0.3)",
                    padding: "1rem 1.5rem",
                    borderRadius: "1rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    flex: "1",
                    minWidth: "150px",
                    border: "2px solid rgba(255,255,255,0.3)"
                  }}>
                    <HiCalendar style={{ fontSize: "1.5rem" }} />
                    <div>
                      <div style={{ fontSize: "1.5rem", fontWeight: "700" }}>{todayCount}</div>
                      <div style={{ fontSize: "0.85rem", opacity: 0.9 }}>Aujourd'hui</div>
                    </div>
                  </div>
                )}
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
                  <button
                    onClick={addTodo}
                    className="student-primary-btn"
                    style={{ display: "flex", alignItems: "center", gap: "0.5rem", alignSelf: "flex-end" }}
                  >
                    <HiPlus /> Ajouter
                  </button>
                </div>
              </div>
            </div>

            {/* Filters and Sort */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", gap: "1rem", flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                <button
                  onClick={() => setFilter("all")}
                  className={`student-primary-btn ${filter !== "all" ? "outline" : ""}`}
                  style={filter !== "all" ? { background: "transparent", color: "#7c3aed", border: "1px solid #7c3aed" } : {}}
                >
                  Toutes ({todos.length})
                </button>
                <button
                  onClick={() => setFilter("active")}
                  className={`student-primary-btn ${filter !== "active" ? "outline" : ""}`}
                  style={filter !== "active" ? { background: "transparent", color: "#7c3aed", border: "1px solid #7c3aed" } : {}}
                >
                  En cours ({activeCount})
                </button>
                <button
                  onClick={() => setFilter("completed")}
                  className={`student-primary-btn ${filter !== "completed" ? "outline" : ""}`}
                  style={filter !== "completed" ? { background: "transparent", color: "#7c3aed", border: "1px solid #7c3aed" } : {}}
                >
                  Terminées ({completedCount})
                </button>
                {overdueCount > 0 && (
                  <button
                    onClick={() => setFilter("overdue")}
                    className={`student-primary-btn ${filter !== "overdue" ? "outline" : ""}`}
                    style={filter !== "overdue" ? { background: "transparent", color: "#ef4444", border: "1px solid #ef4444" } : { background: "#ef4444" }}
                  >
                    En retard ({overdueCount})
                  </button>
                )}
                {todayCount > 0 && (
                  <button
                    onClick={() => setFilter("today")}
                    className={`student-primary-btn ${filter !== "today" ? "outline" : ""}`}
                    style={filter !== "today" ? { background: "transparent", color: "#10b981", border: "1px solid #10b981" } : { background: "#10b981" }}
                  >
                    Aujourd'hui ({todayCount})
                  </button>
                )}
              </div>
              
              <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
                <HiFilter style={{ color: "#64748b" }} />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  style={{
                    padding: "0.5rem 1rem",
                    border: "1px solid #e2e8f0",
                    borderRadius: "0.5rem",
                    fontSize: "0.9rem",
                    outline: "none"
                  }}
                >
                  <option value="all">Toutes catégories</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
                
                <HiSortAscending style={{ color: "#64748b" }} />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{
                    padding: "0.5rem 1rem",
                    border: "1px solid #e2e8f0",
                    borderRadius: "0.5rem",
                    fontSize: "0.9rem",
                    outline: "none"
                  }}
                >
                  <option value="date">Date de création</option>
                  <option value="priority">Priorité</option>
                  <option value="dueDate">Date limite</option>
                </select>
                
                {completedCount > 0 && (
                  <button
                    onClick={clearCompleted}
                    style={{
                      padding: "0.5rem 1rem",
                      background: "#f1f5f9",
                      border: "none",
                      borderRadius: "0.5rem",
                      fontSize: "0.9rem",
                      color: "#64748b",
                      cursor: "pointer"
                    }}
                  >
                    <HiTrash style={{ display: "inline", marginRight: "0.25rem" }} />
                    Effacer terminées
                  </button>
                )}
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
                              className="student-primary-btn"
                              style={{ padding: "0.5rem 1rem" }}
                            >
                              Sauvegarder
                            </button>
                            <button
                              onClick={cancelEdit}
                              style={{
                                padding: "0.5rem 1rem",
                                background: "#f1f5f9",
                                border: "none",
                                borderRadius: "0.5rem",
                                cursor: "pointer"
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
                          
                          <div style={{ display: "flex", gap: "0.5rem" }}>
                            <button
                              onClick={() => startEdit(todo)}
                              style={{
                                padding: "0.5rem",
                                background: "transparent",
                                border: "none",
                                color: "#64748b",
                                cursor: "pointer",
                                fontSize: "1.25rem"
                              }}
                              title="Modifier"
                            >
                              <HiPencil />
                            </button>
                            <button
                              onClick={() => deleteTodo(todo.id)}
                              style={{
                                padding: "0.5rem",
                                background: "transparent",
                                border: "none",
                                color: "#ef4444",
                                cursor: "pointer",
                                fontSize: "1.25rem"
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
          </div>
        </main>

        {/* FOOTER */}
        <Footer />
        
        {/* AI Assistant Bubble */}
        <AIAssistantBubble />
      </div>
    </div>
  );
}
