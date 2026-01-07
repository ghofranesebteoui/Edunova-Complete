import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  HiArrowLeft,
  HiAcademicCap,
  HiCheckCircle,
  HiXCircle,
  HiBadgeCheck,
  HiMenu,
  HiHome,
  HiBookOpen,
  HiClipboardList,
  HiChatAlt2,
  HiUser,
  HiX,
  HiLogout,
  HiClock,
  HiDownload,
  HiSparkles,
  HiStar,
} from "react-icons/hi";
import { quizService } from "../../services/quizService";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import "../teacher/TeacherDashboard.css";
import "../dashboard-base.css";
import "./StudentDashboard.css";

export default function TakeQuiz() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  
  // États pour le header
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
  }, [id]);

  useEffect(() => {
    if (id) {
      loadQuiz();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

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

  const loadQuiz = async () => {
    try {
      const data = await quizService.getById(id);
      setQuiz(data);
      
      // Si déjà complété, afficher les résultats
      if (data.submission_id) {
        const answersObj = {};
        if (data.questions && Array.isArray(data.questions)) {
          data.questions.forEach(q => {
            answersObj[q.id] = q.answer_text;
          });
        }
        setAnswers(answersObj);
      }
    } catch (err) {
      console.error("Erreur:", err);
      const errorMessage = err.message || "Erreur lors du chargement du quiz";
      alert(errorMessage);
      navigate("/etudiant/quiz");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId, value) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSubmit = async () => {
    if (!quiz || !quiz.questions || Object.keys(answers).length < quiz.questions.length) {
      alert("Veuillez répondre à toutes les questions");
      return;
    }

    if (!window.confirm("Êtes-vous sûr de vouloir soumettre ce quiz ? Vous ne pourrez plus modifier vos réponses.")) {
      return;
    }

    setSubmitting(true);
    try {
      console.log("🔄 Soumission du quiz...", { quizId: id, answers });
      const resultData = await quizService.submit(id, answers);
      console.log("✅ Résultat reçu:", resultData);
      setResult(resultData);
      
      // Recharger le quiz pour voir les réponses correctes
      await loadQuiz();
    } catch (err) {
      console.error("❌ Erreur complète:", err);
      console.error("❌ Réponse serveur:", err.response?.data);
      console.error("❌ Status:", err.response?.status);
      
      let errorMessage = "Erreur lors de la soumission du quiz";
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      // Afficher une erreur plus détaillée
      alert(`❌ ${errorMessage}\n\nDétails techniques:\nStatus: ${err.response?.status || 'N/A'}\nVeuillez réessayer ou contacter le support.`);
    } finally {
      setSubmitting(false);
    }
  };

  const renderQuestion = (question, index) => {
    const isCompleted = quiz.submission_id;
    const userAnswer = answers[question.id] || "";
    
    return (
      <div key={question.id} className="student-content-card" style={{
        padding: "1.25rem",
        marginBottom: "1rem",
        transition: "all 0.2s ease"
      }}>
        <div style={{ display: "flex", alignItems: "start", gap: "0.75rem" }}>
          <div style={{
            width: "32px",
            height: "32px",
            minWidth: "32px",
            background: isCompleted 
              ? (question.is_correct ? "linear-gradient(135deg, #10b981, #059669)" : "linear-gradient(135deg, #ef4444, #dc2626)")
              : "linear-gradient(135deg, #7c3aed, #6d28d9)",
            borderRadius: "0.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontWeight: "600",
            fontSize: "0.9rem"
          }}>
            {isCompleted ? (question.is_correct ? <HiCheckCircle /> : <HiXCircle />) : index + 1}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "start", justifyContent: "space-between", marginBottom: "0.75rem", gap: "0.5rem" }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: "600", color: "#1e293b", lineHeight: "1.5" }}>
                {question.question_text}
              </h3>
              <span style={{
                padding: "0.2rem 0.5rem",
                background: "#f1f5f9",
                borderRadius: "0.375rem",
                fontSize: "0.75rem",
                fontWeight: "600",
                color: "#64748b",
                whiteSpace: "nowrap"
              }}>
                {question.points} pt{question.points > 1 ? 's' : ''}
              </span>
            </div>

            {question.question_type === "multiple_choice" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {JSON.parse(question.options || "[]").map((option, idx) => (
                  <label 
                    key={idx} 
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      padding: "0.65rem 0.85rem",
                      borderRadius: "0.5rem",
                      border: "1px solid",
                      borderColor: isCompleted 
                        ? option === question.correct_answer 
                          ? "#10b981"
                          : option === userAnswer && option !== question.correct_answer
                            ? "#ef4444"
                            : "#e2e8f0"
                        : userAnswer === option
                          ? "#7c3aed"
                          : "#e2e8f0",
                      background: isCompleted 
                        ? option === question.correct_answer 
                          ? "#f0fdf4"
                          : option === userAnswer && option !== question.correct_answer
                            ? "#fef2f2"
                            : "white"
                        : userAnswer === option
                          ? "#faf5ff"
                          : "white",
                      cursor: isCompleted ? "default" : "pointer",
                      transition: "all 0.15s ease",
                      fontSize: "0.875rem"
                    }}
                  >
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={option}
                      checked={userAnswer === option}
                      onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                      disabled={isCompleted}
                      style={{ width: "16px", height: "16px", cursor: isCompleted ? "default" : "pointer", accentColor: "#7c3aed" }}
                    />
                    <span style={{ flex: 1, color: "#1e293b" }}>{option}</span>
                    {isCompleted && option === question.correct_answer && (
                      <HiCheckCircle style={{ color: "#10b981", fontSize: "1.1rem" }} />
                    )}
                    {isCompleted && option === userAnswer && option !== question.correct_answer && (
                      <HiXCircle style={{ color: "#ef4444", fontSize: "1.1rem" }} />
                    )}
                  </label>
                ))}
              </div>
            )}

            {question.question_type === "true_false" && (
              <div style={{ display: "flex", gap: "0.5rem", maxWidth: "280px" }}>
                {["Vrai", "Faux"].map((option) => (
                  <label 
                    key={option} 
                    style={{
                      flex: 1,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.35rem",
                      padding: "0.4rem 0.75rem",
                      borderRadius: "0.4rem",
                      border: "1px solid",
                      borderColor: isCompleted 
                        ? option === question.correct_answer 
                          ? "#10b981"
                          : option === userAnswer && option !== question.correct_answer
                            ? "#ef4444"
                            : "#e2e8f0"
                        : userAnswer === option
                          ? "#7c3aed"
                          : "#e2e8f0",
                      background: isCompleted 
                        ? option === question.correct_answer 
                          ? "#f0fdf4"
                          : option === userAnswer && option !== question.correct_answer
                            ? "#fef2f2"
                            : "white"
                        : userAnswer === option
                          ? "#faf5ff"
                          : "white",
                      cursor: isCompleted ? "default" : "pointer",
                      transition: "all 0.15s ease",
                      fontSize: "0.8rem",
                      fontWeight: "500"
                    }}
                  >
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={option}
                      checked={userAnswer === option}
                      onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                      disabled={isCompleted}
                      style={{ display: "none" }}
                    />
                    {isCompleted && option === question.correct_answer && (
                      <HiCheckCircle style={{ color: "#10b981", fontSize: "0.9rem" }} />
                    )}
                    {isCompleted && option === userAnswer && option !== question.correct_answer && (
                      <HiXCircle style={{ color: "#ef4444", fontSize: "0.9rem" }} />
                    )}
                    <span style={{ color: "#1e293b" }}>{option}</span>
                  </label>
                ))}
              </div>
            )}

            {question.question_type === "short_answer" && (
              <div>
                <input
                  type="text"
                  value={userAnswer}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                  disabled={isCompleted}
                  placeholder="Votre réponse..."
                  style={{
                    width: "100%",
                    padding: "0.65rem 0.85rem",
                    border: "1px solid #e2e8f0",
                    borderRadius: "0.5rem",
                    fontSize: "0.875rem",
                    outline: "none",
                    transition: "all 0.15s ease"
                  }}
                  onFocus={(e) => !isCompleted && (e.target.style.borderColor = "#7c3aed")}
                  onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                />
                {isCompleted && (
                  <div style={{
                    marginTop: "0.5rem",
                    padding: "0.5rem 0.75rem",
                    background: question.is_correct ? "#f0fdf4" : "#fef2f2",
                    borderRadius: "0.375rem",
                    fontSize: "0.8rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}>
                    {question.is_correct ? (
                      <><HiCheckCircle style={{ color: "#10b981" }} /> <span style={{ color: "#10b981" }}>Correct</span></>
                    ) : (
                      <><HiXCircle style={{ color: "#ef4444" }} /> <span style={{ color: "#ef4444" }}>Incorrect</span> <span style={{ color: "#64748b" }}>- Réponse: <strong style={{ color: "#10b981" }}>{question.correct_answer}</strong></span></>
                    )}
                  </div>
                )}
              </div>
            )}

            {isCompleted && (
              <div style={{
                marginTop: "0.5rem",
                paddingTop: "0.5rem",
                borderTop: "1px solid #f1f5f9",
                fontSize: "0.8rem",
                color: "#64748b"
              }}>
                Points: <span style={{ color: question.is_correct ? "#10b981" : "#ef4444", fontWeight: "600" }}>
                  {question.points_earned || 0}/{question.points}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Chargement...</p>
      </div>
    );
  }

  if (!quiz) {
    return null;
  }

  const isCompleted = quiz.submission_id;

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
                className={`sidebar-nav-item ${item.id === "quiz" ? "active" : ""}`}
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
            {/* Bouton retour stylé */}
            <button
              onClick={() => navigate("/etudiant/quiz")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.6rem 1.25rem",
                background: "white",
                border: "2px solid #e2e8f0",
                borderRadius: "10px",
                cursor: "pointer",
                marginBottom: "1.5rem",
                fontSize: "0.95rem",
                color: "#64748b",
                fontWeight: "500",
                transition: "all 0.2s",
                boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#7c3aed";
                e.currentTarget.style.color = "#7c3aed";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e2e8f0";
                e.currentTarget.style.color = "#64748b";
              }}
            >
              <HiArrowLeft /> Retour aux quiz
            </button>

            {/* Score Badge si complété */}
            {isCompleted && (
              <div style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.4rem 0.85rem",
                background: quiz.score >= 80 ? "#f0fdf4" : quiz.score >= 50 ? "#fefce8" : "#fef2f2",
                border: `1px solid ${quiz.score >= 80 ? "#10b981" : quiz.score >= 50 ? "#eab308" : "#ef4444"}`,
                borderRadius: "0.5rem",
                fontSize: "0.85rem",
                fontWeight: "600",
                color: quiz.score >= 80 ? "#10b981" : quiz.score >= 50 ? "#ca8a04" : "#ef4444",
                marginBottom: "1rem"
              }}>
                {quiz.score >= 80 ? <HiCheckCircle /> : quiz.score >= 50 ? <HiStar /> : <HiXCircle />}
                Score: {quiz.score}%
              </div>
            )}

            {/* Quiz Info Card - Plus large */}
            <div className="student-content-card" style={{ padding: "1.5rem", marginBottom: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "start", gap: "1.25rem", flexWrap: "wrap" }}>
                <div style={{
                  width: "56px",
                  height: "56px",
                  background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
                  borderRadius: "0.85rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontSize: "1.75rem",
                  flexShrink: 0,
                  boxShadow: "0 4px 12px rgba(124, 58, 237, 0.25)"
                }}>
                  <HiClipboardList />
                </div>
                <div style={{ flex: 1, minWidth: "200px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.8rem", color: "#7c3aed", fontWeight: "600", background: "#faf5ff", padding: "0.25rem 0.65rem", borderRadius: "0.35rem" }}>
                      {quiz.course_title}
                    </span>
                    {isCompleted && (
                      <span style={{ fontSize: "0.8rem", color: "#10b981", fontWeight: "600", background: "#f0fdf4", padding: "0.25rem 0.65rem", borderRadius: "0.35rem" }}>
                        ✓ Complété
                      </span>
                    )}
                  </div>
                  <h1 style={{ fontSize: "1.4rem", fontWeight: "700", color: "#1e293b", marginBottom: "0.5rem" }}>
                    {quiz.title}
                  </h1>
                  {quiz.description && (
                    <p style={{ fontSize: "0.9rem", color: "#64748b", marginBottom: "0.65rem", lineHeight: "1.6" }}>
                      {quiz.description}
                    </p>
                  )}
                  <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", fontSize: "0.85rem", color: "#64748b", flexWrap: "wrap" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      <HiClipboardList style={{ color: "#7c3aed", fontSize: "1rem" }} /> {quiz.questions?.length || 0} questions
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      <HiStar style={{ color: "#f59e0b", fontSize: "1rem" }} /> {quiz.total_points} points
                    </span>
                    {quiz.due_date && (
                      <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                        <HiClock style={{ color: "#ef4444", fontSize: "1rem" }} /> {new Date(quiz.due_date).toLocaleDateString('fr-FR')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Result Banner - Compact */}
            {result && (
              <div className="student-content-card" style={{
                padding: "1rem 1.25rem",
                marginBottom: "1.25rem",
                background: "linear-gradient(135deg, #10b981, #059669)",
                color: "white"
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <span style={{ fontSize: "1.5rem" }}>🎉</span>
                    <div>
                      <p style={{ fontWeight: "600", marginBottom: "0.15rem" }}>Quiz soumis avec succès !</p>
                      <p style={{ fontSize: "0.85rem", opacity: 0.9 }}>
                        Score: <strong>{result.score}%</strong> ({result.totalScore}/{result.totalPoints} pts)
                      </p>
                    </div>
                  </div>
                  {result.badges && result.badges.length > 0 && (
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "rgba(255,255,255,0.2)", padding: "0.5rem 0.75rem", borderRadius: "0.5rem" }}>
                      <HiBadgeCheck style={{ fontSize: "1.25rem" }} />
                      <span style={{ fontSize: "0.8rem" }}>+{result.badges.length} badge{result.badges.length > 1 ? 's' : ''}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Progress Bar - si pas complété */}
            {!isCompleted && (
              <div className="student-content-card" style={{ padding: "0.75rem 1rem", marginBottom: "1rem" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.35rem" }}>
                      <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Progression</span>
                      <span style={{ fontSize: "0.8rem", fontWeight: "600", color: "#7c3aed" }}>
                        {Object.keys(answers).length}/{quiz.questions?.length || 0}
                      </span>
                    </div>
                    <div style={{ height: "6px", background: "#e2e8f0", borderRadius: "3px", overflow: "hidden" }}>
                      <div style={{
                        height: "100%",
                        width: `${(Object.keys(answers).length / (quiz.questions?.length || 1)) * 100}%`,
                        background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
                        borderRadius: "3px",
                        transition: "width 0.3s ease"
                      }} />
                    </div>
                  </div>
                  <button
                    onClick={handleSubmit}
                    disabled={submitting || Object.keys(answers).length < (quiz.questions?.length || 0)}
                    style={{
                      padding: "0.5rem 1rem",
                      background: Object.keys(answers).length < (quiz.questions?.length || 0) ? "#e2e8f0" : "linear-gradient(135deg, #7c3aed, #6d28d9)",
                      color: Object.keys(answers).length < (quiz.questions?.length || 0) ? "#94a3b8" : "white",
                      border: "none",
                      borderRadius: "0.5rem",
                      fontSize: "0.85rem",
                      fontWeight: "600",
                      cursor: Object.keys(answers).length < (quiz.questions?.length || 0) ? "not-allowed" : "pointer",
                      transition: "all 0.2s"
                    }}
                  >
                    {submitting ? "..." : "Soumettre"}
                  </button>
                </div>
              </div>
            )}

            {/* Questions */}
            <div style={{ marginBottom: "1.5rem" }}>
              {quiz.questions?.map((question, index) => renderQuestion(question, index))}
            </div>

            {/* Bouton retour si complété */}
            {isCompleted && !result && (
              <div style={{ textAlign: "center", paddingTop: "0.5rem" }}>
                
              </div>
            )}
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
