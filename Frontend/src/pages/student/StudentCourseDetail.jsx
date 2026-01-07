import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  HiMenu,
  HiHome,
  HiBookOpen,
  HiClipboardList,
  HiCheckCircle,
  HiChatAlt2,
  HiUser,
  HiLogout,
  HiX,
  HiDocumentText,
  HiAcademicCap,
  HiArrowLeft,
  HiDownload,
  HiPlay,
  HiClock,
  HiQuestionMarkCircle,
  HiPaperAirplane,
  HiEye,
  HiChevronLeft,
  HiChevronRight,
  HiCalendar,
  HiLightningBolt,
  HiRefresh,
  HiSparkles,
  HiLockClosed,
  HiUsers,
  HiPlus,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import NotificationDropdown from "../../components/NotificationDropdown";
import ThemeToggle from "../../components/ThemeToggle";
import UserAvatar from "../../components/UserAvatar";
import useUserProfile from "../../hooks/useUserProfile";
import API_BASE_URL from "../../config/api";
import "./StudentDashboard.css";

const SERVER_URL = API_BASE_URL.replace('/api', '');

export default function StudentCourseDetail({ handleLogout }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useUserProfile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("courses");
  const [activeTab, setActiveTab] = useState("resources");
  const [course, setCourse] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newQuestion, setNewQuestion] = useState("");
  const [isEnrolled, setIsEnrolled] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [currentResourcePage, setCurrentResourcePage] = useState(1);
  const [startingCourse, setStartingCourse] = useState(false);
  const [submittingQuestion, setSubmittingQuestion] = useState(false);
  const resourcesPerPage = 6;

  const logoutAndRedirect = () => {
    handleLogout();
    navigate("/login");
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

  const getFullName = () => {
    if (!user) return "Étudiant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim();
  };

  const getEmail = () => {
    if (!user) return "etudiant@edunova.tn";
    return user.email || "";
  };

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
    if (item.path) navigate(item.path);
  };

  // Close menus on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      const profileMenu = document.querySelector(".header-user-menu");
      if (profileMenu && !profileMenu.contains(event.target) && profileMenuOpen) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [profileMenuOpen]);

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

  // Fetch course details
  const fetchCourseDetail = async () => {
    try {
      const token = localStorage.getItem("token");
      
      // D'abord essayer de récupérer le cours en tant qu'inscrit
      const courseResponse = await fetch(`${API_BASE_URL}/student/courses/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (courseResponse.ok) {
        const courseData = await courseResponse.json();
        setCourse(courseData);
        setIsEnrolled(true);

        // Fetch quizzes
        const quizzesResponse = await fetch(`${API_BASE_URL}/student/quizzes?courseId=${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (quizzesResponse.ok) {
          const quizzesData = await quizzesResponse.json();
          setQuizzes(quizzesData.filter(q => q.course_id === parseInt(id)));
        }

        // Fetch questions
        const questionsResponse = await fetch(`${API_BASE_URL}/student/questions?courseId=${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (questionsResponse.ok) {
          setQuestions(await questionsResponse.json());
        }
      } else if (courseResponse.status === 403) {
        // Non inscrit - utiliser la route preview
        const previewResponse = await fetch(`${API_BASE_URL}/student/courses/${id}/preview`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (previewResponse.ok) {
          const previewData = await previewResponse.json();
          setCourse(previewData);
          setIsEnrolled(false);
        }
      }
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCourseDetail(); }, [id]);

  // Progress calculations
  const calculateProgress = () => {
    if (!course?.contents?.length) return 0;
    const completed = course.contents.filter(c => c.completed).length;
    return Math.round((completed / course.contents.length) * 100);
  };

  const getCompletedCount = () => course?.contents?.filter(c => c.completed).length || 0;
  const getTotalCount = () => course?.contents?.length || 0;

  // Actions
  const handleStartCourse = async () => {
    setStartingCourse(true);
    try {
      const token = localStorage.getItem("token");
      await fetch(`${API_BASE_URL}/student/courses/${id}/start`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      await fetchCourseDetail();
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setStartingCourse(false);
    }
  };

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/student/courses/${id}/enroll`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      if (response.ok) {
        setIsEnrolled(true);
        window.location.reload();
      } else {
        const data = await response.json();
        alert(data.message || 'Erreur lors de l\'inscription');
      }
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setEnrolling(false);
    }
  };

  const handleMarkContentComplete = async (contentId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/student/courses/${id}/contents/${contentId}/complete`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      if (response.ok) {
        const data = await response.json();
        setCourse(prev => ({
          ...prev,
          progress: data.progress,
          contents: prev.contents.map(c => c.id === contentId ? { ...c, completed: true, completed_at: new Date().toISOString() } : c)
        }));
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const handleUnenroll = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir vous désinscrire ?')) return;
    setEnrolling(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/student/courses/${id}/enroll`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) navigate('/etudiant/courses');
    } catch (err) {
      console.error('Erreur:', err);
    } finally {
      setEnrolling(false);
    }
  };

  const getContentIcon = (type) => type === "video" ? <HiPlay /> : <HiDocumentText />;

  const handleDownload = (content) => {
    if (content.file_path) window.location.href = `${SERVER_URL}/download/${content.file_path}`;
    else if (content.url) window.open(content.url, "_blank");
  };

  const handleViewPdf = (content) => {
    // Ouvrir dans le viewer intégré avec flashcards
    navigate(`/etudiant/course/${id}/view/${content.id}`);
  };

  const handleSubmitQuestion = async () => {
    if (!newQuestion.trim() || submittingQuestion) return;
    setSubmittingQuestion(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/student/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ course_id: parseInt(id), question_text: newQuestion }),
      });
      if (response.ok) {
        const newQ = await response.json();
        setQuestions([newQ, ...questions]);
        setNewQuestion("");
      } else {
        const errorData = await response.json();
        console.error("Erreur API:", errorData);
        alert(errorData.message || "Erreur lors de l'envoi de la question");
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert("Erreur de connexion au serveur");
    } finally {
      setSubmittingQuestion(false);
    }
  };

  // Course Header Component
  const renderCourseHeader = () => {
    const progress = calculateProgress();
    const completedCount = getCompletedCount();
    const totalCount = getTotalCount();
    const hasStarted = completedCount > 0 || course.last_accessed;
    const isCompleted = progress === 100;

    return (
      <div style={{
        background: "linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)",
        borderRadius: "1rem",
        padding: "2rem",
        marginBottom: "2rem",
        color: "white",
        position: "relative",
        overflow: "hidden"
      }}>
        <div style={{ position: "absolute", top: "-50px", right: "-50px", width: "200px", height: "200px", background: "rgba(255,255,255,0.1)", borderRadius: "50%" }} />
        
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ marginBottom: "1.5rem" }}>
            <h1 style={{ fontSize: "1.75rem", fontWeight: "700", marginBottom: "0.5rem" }}>{course.title}</h1>
            <p style={{ opacity: 0.9, display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <HiAcademicCap /> Enseignant: {course.first_name} {course.last_name}
            </p>
          </div>

          <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: "0.75rem", padding: "1.25rem", marginBottom: "1.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
              <span style={{ fontWeight: "600" }}>
                {isCompleted ? "🎉 Cours terminé !" : hasStarted ? "📚 En cours" : "🚀 Prêt à commencer"}
              </span>
              <span style={{ fontWeight: "700", fontSize: "1.25rem" }}>{progress}%</span>
            </div>
            
            <div style={{ height: "12px", background: "rgba(255,255,255,0.3)", borderRadius: "6px", overflow: "hidden", marginBottom: "0.75rem" }}>
              <div style={{ height: "100%", width: `${progress}%`, background: isCompleted ? "#10b981" : "#fbbf24", borderRadius: "6px", transition: "width 0.5s ease" }} />
            </div>
            
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", opacity: 0.9 }}>
              <span>{completedCount} / {totalCount} modules complétés</span>
              <span>{totalCount - completedCount} restants</span>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
            <div style={{ display: "flex", gap: "1.5rem", fontSize: "0.9rem" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}><HiBookOpen /> {totalCount} ressources</span>
              <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}><HiClipboardList /> {quizzes.length} quiz</span>
              {course.enrolled_at && (
                <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <HiCalendar /> Inscrit le {new Date(course.enrolled_at).toLocaleDateString()}
                </span>
              )}
            </div>
            
            <div style={{ display: "flex", gap: "0.75rem" }}>
              {!hasStarted && totalCount > 0 && (
                <button onClick={handleStartCourse} disabled={startingCourse} style={{
                  padding: "0.75rem 1.5rem", background: "#fbbf24", color: "#1e293b", border: "none",
                  borderRadius: "0.5rem", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem"
                }}>
                  <HiLightningBolt /> {startingCourse ? "Démarrage..." : "Commencer"}
                </button>
              )}
              {hasStarted && !isCompleted && (
                <button onClick={() => setActiveTab("resources")} style={{
                  padding: "0.75rem 1.5rem", background: "#fbbf24", color: "#1e293b", border: "none",
                  borderRadius: "0.5rem", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem"
                }}>
                  <HiPlay /> Continuer
                </button>
              )}
              <button onClick={handleUnenroll} disabled={enrolling} style={{
                padding: "0.75rem 1.5rem", background: "rgba(255,255,255,0.2)", color: "white",
                border: "1px solid rgba(255,255,255,0.3)", borderRadius: "0.5rem", cursor: "pointer"
              }}>
                Se désinscrire
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Resources Tab
  const renderResourcesTab = () => {
    const resources = course.contents || [];
    const totalPages = Math.ceil(resources.length / resourcesPerPage);
    const startIndex = (currentResourcePage - 1) * resourcesPerPage;
    const currentResources = resources.slice(startIndex, startIndex + resourcesPerPage);

    return (
      <div className="student-content-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
          <h2 className="content-card-title">📚 Ressources ({resources.length})</h2>
          <button onClick={fetchCourseDetail} style={{
            padding: "0.5rem 1rem", background: "#f1f5f9", border: "none", borderRadius: "0.5rem",
            cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem", color: "#64748b"
          }}>
            <HiRefresh /> Actualiser
          </button>
        </div>

        {resources.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem" }}>
            <HiDocumentText style={{ fontSize: "4rem", color: "#cbd5e1" }} />
            <p style={{ color: "#64748b", marginTop: "1rem" }}>Aucune ressource disponible</p>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {currentResources.map((content, index) => (
                <div key={content.id} style={{
                  display: "flex", alignItems: "center", gap: "1rem", padding: "1.25rem",
                  border: content.completed ? "2px solid #10b981" : "1px solid #e2e8f0",
                  borderRadius: "0.75rem", background: content.completed ? "#f0fdf4" : "white"
                }}>
                  <div style={{
                    width: "40px", height: "40px", borderRadius: "50%",
                    background: content.completed ? "#10b981" : "#7c3aed", color: "white",
                    display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", flexShrink: 0
                  }}>
                    {content.completed ? <HiCheckCircle size={20} /> : startIndex + index + 1}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{ fontSize: "1rem", fontWeight: "600", marginBottom: "0.25rem" }}>{content.title}</h3>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem", fontSize: "0.875rem", color: "#64748b" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                        {getContentIcon(content.content_type)}
                        {content.content_type === "pdf" && "PDF"}
                        {content.content_type === "video" && "Vidéo"}
                        {content.content_type === "link" && "Lien"}
                        {content.content_type === "file" && "Fichier"}
                      </span>
                      {content.completed && <span style={{ color: "#10b981" }}>✓ Complété</span>}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
                    {(content.content_type === "pdf" || content.content_type === "file") && (
                      <button onClick={() => handleViewPdf(content)} className="btn-primary" style={{
                        padding: "0.5rem 1rem", background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)", color: "white", border: "none",
                        borderRadius: "0.5rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem"
                      }}>
                        <HiSparkles /> Voir + Flashcards
                      </button>
                    )}
                    <button onClick={() => handleDownload(content)} style={{
                      padding: "0.5rem 1rem", background: "#6366f1", color: "white", border: "none",
                      borderRadius: "0.5rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem"
                    }}>
                      {content.content_type === "video" || content.content_type === "link" ? <><HiPlay /> Ouvrir</> : <><HiDownload /> Télécharger</>}
                    </button>
                    <button onClick={() => handleMarkContentComplete(content.id)} disabled={content.completed} style={{
                      padding: "0.5rem 1rem", background: content.completed ? "#10b981" : "#f59e0b", color: "white",
                      border: "none", borderRadius: "0.5rem", cursor: content.completed ? "default" : "pointer",
                      display: "flex", alignItems: "center", gap: "0.5rem", opacity: content.completed ? 0.8 : 1
                    }}>
                      <HiCheckCircle /> {content.completed ? "Terminé" : "Terminer"}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginTop: '2rem' }}>
                <button onClick={() => setCurrentResourcePage(p => p - 1)} disabled={currentResourcePage === 1}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'white', border: '2px solid #e5e7eb',
                    padding: '0.5rem 1rem', borderRadius: '8px', cursor: currentResourcePage === 1 ? 'not-allowed' : 'pointer',
                    opacity: currentResourcePage === 1 ? 0.5 : 1 }}>
                  <HiChevronLeft /> Précédent
                </button>
                <span style={{ padding: "0 1rem", color: "#64748b" }}>Page {currentResourcePage} / {totalPages}</span>
                <button onClick={() => setCurrentResourcePage(p => p + 1)} disabled={currentResourcePage === totalPages}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'white', border: '2px solid #e5e7eb',
                    padding: '0.5rem 1rem', borderRadius: '8px', cursor: currentResourcePage === totalPages ? 'not-allowed' : 'pointer',
                    opacity: currentResourcePage === totalPages ? 0.5 : 1 }}>
                  Suivant <HiChevronRight />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  // Quizzes Tab
  const renderQuizzesTab = () => (
    <div className="student-content-card">
      <h2 className="content-card-title">📝 Quiz disponibles ({quizzes.length})</h2>
      {quizzes.length === 0 ? (
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <HiClipboardList style={{ fontSize: "4rem", color: "#cbd5e1" }} />
          <p style={{ color: "#64748b", marginTop: "1rem" }}>Aucun quiz disponible</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
          {quizzes.map((quiz) => (
            <div key={quiz.id} onClick={() => navigate(`/etudiant/quiz/${quiz.id}`)} style={{
              padding: "1.25rem", border: quiz.status === "completed" ? "2px solid #10b981" : "1px solid #e2e8f0",
              borderRadius: "0.75rem", cursor: "pointer", background: quiz.status === "completed" ? "#f0fdf4" : "white"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                <div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: "0.5rem" }}>{quiz.title}</h3>
                  {quiz.description && <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "0.5rem" }}>{quiz.description}</p>}
                  <div style={{ display: "flex", gap: "1rem", fontSize: "0.875rem", color: "#94a3b8" }}>
                    {quiz.due_date && <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}><HiClock /> {new Date(quiz.due_date).toLocaleDateString()}</span>}
                    {quiz.total_points && <span>{quiz.total_points} points</span>}
                  </div>
                </div>
                <span style={{
                  padding: "0.5rem 1rem", background: quiz.status === "completed" ? "#10b981" : "#f59e0b",
                  color: "white", borderRadius: "0.5rem", fontSize: "0.875rem", display: "flex", alignItems: "center", gap: "0.5rem"
                }}>
                  {quiz.status === "completed" ? <><HiCheckCircle /> {quiz.score}%</> : "À faire"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // Questions Tab
  const renderQuestionsTab = () => (
    <div className="student-content-card">
      <h2 className="content-card-title">💬 Questions & Réponses</h2>
      <div style={{ marginBottom: "2rem", marginTop: "1rem", padding: "1.25rem", background: "#f8fafc", borderRadius: "0.75rem" }}>
        <h3 style={{ fontSize: "1rem", fontWeight: "600", marginBottom: "0.75rem" }}>Poser une question</h3>
        <textarea value={newQuestion} onChange={(e) => setNewQuestion(e.target.value)} placeholder="Écrivez votre question..."
          style={{ width: "100%", minHeight: "100px", padding: "0.75rem", border: "1px solid #e2e8f0", borderRadius: "0.5rem", marginBottom: "0.75rem", resize: "vertical" }} />
        <button onClick={handleSubmitQuestion} disabled={!newQuestion.trim() || submittingQuestion} style={{
          padding: "0.5rem 1.5rem", background: (newQuestion.trim() && !submittingQuestion) ? "#7c3aed" : "#cbd5e1", color: "white",
          border: "none", borderRadius: "0.5rem", cursor: (newQuestion.trim() && !submittingQuestion) ? "pointer" : "not-allowed",
          display: "flex", alignItems: "center", gap: "0.5rem"
        }}>
          <HiPaperAirplane /> {submittingQuestion ? "Envoi..." : "Envoyer"}
        </button>
      </div>

      {questions.length === 0 ? (
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <HiQuestionMarkCircle style={{ fontSize: "3rem", color: "#cbd5e1" }} />
          <p style={{ color: "#64748b", marginTop: "1rem" }}>Aucune question posée</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {questions.map((q) => (
            <div key={q.id} style={{ padding: "1.25rem", border: "1px solid #e2e8f0", borderRadius: "0.75rem", background: q.answer ? "#f0fdf4" : "white" }}>
              <div style={{ marginBottom: q.answer ? "1rem" : 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <HiQuestionMarkCircle style={{ color: "#7c3aed" }} />
                  <span style={{ fontWeight: "600" }}>Votre question</span>
                  <span style={{ fontSize: "0.875rem", color: "#94a3b8" }}>{new Date(q.created_at).toLocaleDateString()}</span>
                </div>
                <p style={{ color: "#475569", marginLeft: "1.5rem" }}>{q.question_text}</p>
              </div>
              {q.answer ? (
                <div style={{ marginLeft: "1.5rem", paddingLeft: "1rem", borderLeft: "3px solid #10b981" }}>
                  <span style={{ fontWeight: "600", color: "#059669" }}>Réponse de l'enseignant</span>
                  <p style={{ color: "#475569", marginTop: "0.5rem" }}>{q.answer}</p>
                </div>
              ) : (
                <div style={{ marginLeft: "1.5rem", padding: "0.75rem", background: "#fef3c7", borderRadius: "0.5rem" }}>
                  <p style={{ fontSize: "0.875rem", color: "#92400e" }}>⏳ En attente de réponse</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // Not enrolled view - with course preview
  const renderNotEnrolledView = () => (
    <>
      {/* Course Header Preview */}
      <div style={{
        background: "linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)",
        borderRadius: "1rem",
        padding: "2rem",
        marginBottom: "2rem",
        color: "white",
        position: "relative",
        overflow: "hidden"
      }}>
        <div style={{ position: "absolute", top: "-50px", right: "-50px", width: "200px", height: "200px", background: "rgba(255,255,255,0.1)", borderRadius: "50%" }} />
        
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ marginBottom: "1.5rem" }}>
            <span style={{ background: "rgba(255,255,255,0.2)", padding: "0.25rem 0.75rem", borderRadius: "1rem", fontSize: "0.8rem", marginBottom: "0.5rem", display: "inline-block" }}>
              Aperçu du cours
            </span>
            <h1 style={{ fontSize: "1.75rem", fontWeight: "700", marginBottom: "0.5rem", marginTop: "0.5rem" }}>{course.title}</h1>
            <p style={{ opacity: 0.9, display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <HiAcademicCap /> Enseignant: {course.instructor || `${course.first_name} ${course.last_name}`}
            </p>
          </div>

          <div style={{ display: "flex", gap: "1.5rem", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}><HiBookOpen /> {course.total_modules || course.contents?.length || 0} ressources</span>
            <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}><HiClipboardList /> {course.quiz_count || 0} quiz</span>
            <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}><HiUsers /> {course.students_count || 0} étudiants inscrits</span>
          </div>

          <button onClick={handleEnroll} disabled={enrolling} style={{
            padding: "0.75rem 2rem", background: "#fbbf24", color: "#1e293b", border: "none",
            borderRadius: "0.5rem", fontSize: "1rem", fontWeight: "600", cursor: "pointer",
            display: "inline-flex", alignItems: "center", gap: "0.5rem"
          }}>
            <HiPlus /> {enrolling ? "Inscription..." : "S'inscrire à ce cours"}
          </button>
        </div>
      </div>

      {/* Course Description */}
      {course.description && (
        <div className="student-content-card" style={{ marginBottom: "1.5rem" }}>
          <h2 className="content-card-title">📖 Description du cours</h2>
          <p style={{ color: "#475569", lineHeight: "1.7", marginTop: "1rem" }}>{course.description}</p>
        </div>
      )}

      {/* Course Contents Preview */}
      {course.contents && course.contents.length > 0 && (
        <div className="student-content-card">
          <h2 className="content-card-title">📚 Contenu du cours ({course.contents.length} ressources)</h2>
          <p style={{ color: "#64748b", marginBottom: "1rem", marginTop: "0.5rem" }}>
            Inscrivez-vous pour accéder au contenu complet
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "1rem" }}>
            {course.contents.map((content, index) => (
              <div key={content.id} style={{
                display: "flex", alignItems: "center", gap: "1rem", padding: "1rem",
                background: "#f8fafc", borderRadius: "0.5rem", border: "1px solid #e2e8f0"
              }}>
                <div style={{
                  width: "36px", height: "36px", borderRadius: "50%", background: "#e2e8f0",
                  display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b", fontWeight: "600"
                }}>
                  {index + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: "0.95rem", fontWeight: "500", color: "#1e293b" }}>{content.title}</h4>
                  <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
                    {content.content_type === "pdf" && "📄 Document PDF"}
                    {content.content_type === "video" && "🎥 Vidéo"}
                    {content.content_type === "link" && "🔗 Lien"}
                    {content.content_type === "file" && "📁 Fichier"}
                  </span>
                </div>
                <HiLockClosed style={{ color: "#94a3b8", fontSize: "1.25rem" }} />
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );

  // Main render
  return (
    <div className={`student-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

      {/* Sidebar */}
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
              <button key={item.id} className={`sidebar-nav-item ${activeMenu === item.id ? "active" : ""}`} onClick={() => handleMenuClick(item)}>
                <Icon className="sidebar-nav-icon" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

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

      {/* Main Content */}
      <div className="main-content-wrapper">
        {/* Header */}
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
              <ThemeToggle />
              <NotificationDropdown />

              <div className="header-user-menu">
                <UserAvatar firstName={user?.first_name} lastName={user?.last_name} profileImage={user?.profile_image}
                  size={40} className="header-user-avatar" onClick={toggleProfileMenu} />

                {profileMenuOpen && (
                  <div className="header-profile-dropdown">
                    <div className="profile-dropdown-header">
                      <UserAvatar firstName={user?.first_name} lastName={user?.last_name} profileImage={user?.profile_image}
                        size={48} className="profile-dropdown-avatar" />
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

        {/* Main Content */}
        <main className="student-main-content">
          <div className="student-container">
            {/* Back button */}
            <button onClick={() => navigate("/etudiant/courses")} style={{
              display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.6rem 1.25rem",
              marginBottom: "1.5rem", cursor: "pointer", background: "white", border: "1px solid #e2e8f0",
              borderRadius: "0.5rem", color: "#64748b", fontWeight: "500"
            }}>
              <HiArrowLeft /> Retour aux cours
            </button>

            {loading ? (
              <div style={{ textAlign: "center", padding: "3rem" }}>
                <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>⏳</div>
                <p>Chargement du cours...</p>
              </div>
            ) : !course ? (
              <div style={{ textAlign: "center", padding: "3rem" }}><p>Cours non trouvé</p></div>
            ) : !isEnrolled ? (
              renderNotEnrolledView()
            ) : (
              <>
                {renderCourseHeader()}
                
                {/* Tabs */}
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
                  {[
                    { id: "resources", label: "📚 Ressources", count: getTotalCount() },
                    { id: "quizzes", label: "📝 Quiz", count: quizzes.length },
                    { id: "questions", label: "💬 Questions", count: questions.length }
                  ].map(tab => (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                      padding: "0.75rem 1.5rem", background: activeTab === tab.id ? "#7c3aed" : "white",
                      color: activeTab === tab.id ? "white" : "#64748b",
                      border: activeTab === tab.id ? "none" : "1px solid #e2e8f0",
                      borderRadius: "0.5rem", cursor: "pointer", fontWeight: "500"
                    }}>
                      {tab.label} ({tab.count})
                    </button>
                  ))}
                </div>

                {activeTab === "resources" && renderResourcesTab()}
                {activeTab === "quizzes" && renderQuizzesTab()}
                {activeTab === "questions" && renderQuestionsTab()}
              </>
            )}
          </div>
        </main>
        <Footer />
      </div>
      <AIAssistantBubble />
    </div>
  );
}
