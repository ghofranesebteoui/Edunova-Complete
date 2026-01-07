import { useState, useEffect, useRef } from "react";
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
  HiSparkles,
  HiFolder,
  HiUserCircle,
  HiChat,
  HiUpload,
  HiLink,
  HiTrash,
  HiUsers,
  HiChartBar,
  HiCalendar,
  HiChevronLeft,
  HiChevronRight,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import { courseService } from "../../services/courseService";
import "./TeacherDashboard.css";

const API_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || "http://localhost:5000";

export default function TeacherCourseDetail({ handleLogout }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("courses");
  const [activeTab, setActiveTab] = useState("resources");
  const [user, setUser] = useState(null);
  const [course, setCourse] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  
  // États pour la pagination des ressources
  const [currentPage, setCurrentPage] = useState(1);
  const resourcesPerPage = 6;
  
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkTitle, setLinkTitle] = useState("");
  const [answeringQuestionId, setAnsweringQuestionId] = useState(null);
  const [answerText, setAnswerText] = useState("");
  
  const fileInputRef = useRef(null);

  const logoutAndRedirect = () => {
    handleLogout();
    navigate("/login");
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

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
    const fetchCourseDetail = async () => {
      try {
        const token = localStorage.getItem("token");
        
        // Récupérer les détails du cours
        const courseData = await courseService.getById(id);
        setCourse(courseData);

        // Récupérer les quiz du cours
        const quizzesResponse = await fetch(`http://localhost:5000/api/assignments?courseId=${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (quizzesResponse.ok) {
          const quizzesData = await quizzesResponse.json();
          setQuizzes(quizzesData.filter(q => q.course_id === parseInt(id)));
        }

        // Récupérer les questions du cours
        const questionsResponse = await fetch(`http://localhost:5000/api/teacher/questions?courseId=${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (questionsResponse.ok) {
          const questionsData = await questionsResponse.json();
          setQuestions(questionsData);
        }

        // Récupérer les étudiants inscrits
        const studentsResponse = await fetch(`http://localhost:5000/api/courses/${id}/students`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        console.log("Students response status:", studentsResponse.status);
        if (studentsResponse.ok) {
          const studentsData = await studentsResponse.json();
          console.log("Students data received:", studentsData);
          setStudents(studentsData.students || []);
          console.log("Students set:", studentsData.students || []);
        } else {
          console.error("Students response error:", studentsResponse.status, studentsResponse.statusText);
        }

      } catch (error) {
        console.error("Erreur:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourseDetail();
  }, [id]);

  const getInitials = () => {
    if (!user) return "EN";
    const firstName = user.first_name || "";
    const lastName = user.last_name || "";
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getFullName = () => {
    if (!user) return "Enseignant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim();
  };

  const getEmail = () => {
    if (!user) return "enseignant@edunova.tn";
    return user.email || "";
  };

  const menuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/enseignant" },
    { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/enseignant/courses" },
    { id: "assignments", label: "Quiz", icon: HiClipboardList, path: "/enseignant/assignments" },
    { id: "planning", label: "Sessions", icon: HiCalendar, path: "/enseignant/planning" },
    { id: "messaging", label: "Messagerie", icon: HiChatAlt2, path: "/enseignant/messaging" },
    { id: "statistics", label: "Statistiques", icon: HiChartBar, path: "/enseignant/statistics" },
    { id: "resources", label: "Ressources", icon: HiDocumentText, path: "/enseignant/resources" },
  ];

  const handleMenuClick = (item) => {
    setActiveMenu(item.id);
    setSidebarOpen(false);
    if (item.path) {
      navigate(item.path);
    }
  };

  const getContentIcon = (contentType) => {
    switch (contentType) {
      case "pdf":
        return <HiDocumentText />;
      case "video":
        return <HiPlay />;
      default:
        return <HiDocumentText />;
    }
  };

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (const file of files) {
        await courseService.uploadContent(id, file, file.name);
      }
      const updatedCourse = await courseService.getById(id);
      setCourse(updatedCourse);
    } catch (err) {
      alert("Erreur lors de l'upload: " + err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAddLink = async () => {
    if (!linkUrl.trim()) {
      alert("Veuillez entrer une URL");
      return;
    }

    try {
      await courseService.addLink(id, linkUrl, linkTitle);
      setShowLinkModal(false);
      setLinkUrl("");
      setLinkTitle("");
      const updatedCourse = await courseService.getById(id);
      setCourse(updatedCourse);
    } catch (err) {
      alert("Erreur: " + err.message);
    }
  };

  const handleDeleteContent = async (contentId, e) => {
    e.stopPropagation();
    if (!window.confirm("Supprimer ce contenu ?")) return;
    
    try {
      await courseService.deleteContent(id, contentId);
      const updatedCourse = await courseService.getById(id);
      setCourse(updatedCourse);
    } catch (err) {
      alert("Erreur: " + err.message);
    }
  };

  const handleDownload = (content) => {
    if (content.file_path) {
      window.location.href = `http://localhost:5000/download/${content.file_path}`;
    } else if (content.url) {
      window.open(content.url, "_blank");
    }
  };

  const handleViewPdfInNewTab = (content) => {
    if (content.file_path) {
      window.open(`http://localhost:5000/uploads/${content.file_path}`, "_blank");
    }
  };

  const handleAnswerQuestion = async (questionId) => {
    if (!answerText.trim()) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:5000/api/teacher/questions/${questionId}/answer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          answer: answerText,
        }),
      });

      if (response.ok) {
        const updatedQuestion = await response.json();
        setQuestions(questions.map(q => q.id === questionId ? updatedQuestion : q));
        setAnsweringQuestionId(null);
        setAnswerText("");
      }
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const renderResourcesTab = () => {
    // Calculs pour la pagination
    const totalResources = course.contents?.length || 0;
    const totalPages = Math.ceil(totalResources / resourcesPerPage);
    const startIndex = (currentPage - 1) * resourcesPerPage;
    const endIndex = startIndex + resourcesPerPage;
    const currentResources = course.contents?.slice(startIndex, endIndex) || [];

    const handlePageChange = (newPage) => {
      setCurrentPage(newPage);
    };

    return (
      <div className="student-content-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
          <h2 className="content-card-title">
            Ressources du cours ({totalResources})
          </h2>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              style={{
                padding: "0.5rem 1rem",
                background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
                color: "white",
                border: "none",
                borderRadius: "0.375rem",
                cursor: uploading ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.875rem",
                fontWeight: "500",
              }}
            >
              <HiUpload /> {uploading ? "Upload..." : "Ajouter fichier"}
            </button>
            <button
              onClick={() => setShowLinkModal(true)}
              style={{
                padding: "0.5rem 1rem",
                background: "white",
                color: "#7c3aed",
                border: "2px solid #7c3aed",
                borderRadius: "0.375rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.875rem",
                fontWeight: "500",
              }}
            >
              <HiLink /> Ajouter lien
            </button>
            <input ref={fileInputRef} type="file" multiple hidden onChange={handleFileUpload} />
          </div>
        </div>

        {totalResources === 0 ? (
          <div style={{ textAlign: "center", padding: "2rem" }}>
            <HiDocumentText style={{ fontSize: "3rem", color: "#cbd5e1", margin: "0 auto 1rem" }} />
            <p style={{ color: "#64748b" }}>Aucune ressource disponible pour le moment</p>
          </div>
        ) : (
          <>
            {/* Grille des ressources */}
            <div style={{ 
              display: "grid", 
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", 
              gap: "1rem",
              marginBottom: "2rem"
            }}>
              {currentResources.map((content) => (
                <div
                  key={content.id}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    padding: "1.5rem",
                    border: "1px solid #e2e8f0",
                    borderRadius: "0.75rem",
                    transition: "all 0.2s",
                    background: "white",
                    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#7c3aed";
                    e.currentTarget.style.boxShadow = "0 4px 12px rgba(124, 58, 237, 0.15)";
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#e2e8f0";
                    e.currentTarget.style.boxShadow = "0 1px 3px rgba(0, 0, 0, 0.1)";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  {/* En-tête avec icône */}
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}>
                    <div
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "0.75rem",
                        background: "#f1f5f9",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.5rem",
                        color: "#7c3aed",
                        flexShrink: 0
                      }}
                    >
                      {getContentIcon(content.content_type)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={{ 
                        fontSize: "1rem", 
                        fontWeight: "600", 
                        marginBottom: "0.25rem",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      }}>
                        {content.title}
                      </h3>
                      <p style={{ fontSize: "0.875rem", color: "#94a3b8", margin: 0 }}>
                        {content.content_type === "pdf" && "Document PDF"}
                        {content.content_type === "video" && "Vidéo"}
                        {content.content_type === "link" && "Lien externe"}
                        {content.content_type === "file" && "Fichier"}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {(content.content_type === "pdf" || content.content_type === "file") && (
                      <button
                        onClick={() => handleViewPdfInNewTab(content)}
                        style={{
                          flex: 1,
                          minWidth: "80px",
                          padding: "0.5rem 0.75rem",
                          background: "#3b82f6",
                          color: "white",
                          border: "none",
                          borderRadius: "0.375rem",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "0.5rem",
                          fontSize: "0.875rem",
                          fontWeight: "500"
                        }}
                      >
                        <HiEye /> Ouvrir
                      </button>
                    )}
                    <button
                      onClick={() => handleDownload(content)}
                      style={{
                        flex: 1,
                        minWidth: "80px",
                        padding: "0.5rem 0.75rem",
                        background: content.content_type === "video" || content.content_type === "link" ? "#3b82f6" : "#7c3aed",
                        color: "white",
                        border: "none",
                        borderRadius: "0.375rem",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.5rem",
                        fontSize: "0.875rem",
                        fontWeight: "500"
                      }}
                    >
                      {content.content_type === "video" || content.content_type === "link" ? (
                        <>
                          <HiPlay /> Ouvrir
                        </>
                      ) : (
                        <>
                          <HiDownload /> Télécharger
                        </>
                      )}
                    </button>
                    <button
                      onClick={(e) => handleDeleteContent(content.id, e)}
                      style={{
                        padding: "0.5rem 0.75rem",
                        background: "#ef4444",
                        color: "white",
                        border: "none",
                        borderRadius: "0.375rem",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.5rem",
                        fontSize: "0.875rem",
                        fontWeight: "500"
                      }}
                    >
                      <HiTrash />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1.5rem',
                background: '#f8fafc',
                borderRadius: '12px',
                border: '1px solid #e2e8f0'
              }}>
                <div style={{ color: '#6b7280', fontSize: '0.9rem', fontWeight: '500' }}>
                  Affichage de {startIndex + 1} à {Math.min(endIndex, totalResources)} sur {totalResources} ressources
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      background: 'white',
                      border: '2px solid #e5e7eb',
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
                      color: '#374151',
                      cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s',
                      fontSize: '0.9rem',
                      fontWeight: '500',
                      opacity: currentPage === 1 ? 0.5 : 1
                    }}
                    onMouseEnter={(e) => {
                      if (currentPage !== 1) {
                        e.target.style.borderColor = '#7c3aed';
                        e.target.style.color = '#7c3aed';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentPage !== 1) {
                        e.target.style.borderColor = '#e5e7eb';
                        e.target.style.color = '#374151';
                      }
                    }}
                  >
                    <HiChevronLeft /> Précédent
                  </button>
                  
                  <div style={{ display: 'flex', gap: '0.25rem', margin: '0 1rem' }}>
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const page = i + 1;
                      return (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          style={{
                            width: '2.5rem',
                            height: '2.5rem',
                            border: '2px solid #e5e7eb',
                            background: currentPage === page ? '#7c3aed' : 'white',
                            color: currentPage === page ? 'white' : '#374151',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            fontSize: '0.9rem',
                            fontWeight: '500',
                            borderColor: currentPage === page ? '#7c3aed' : '#e5e7eb'
                          }}
                          onMouseEnter={(e) => {
                            if (currentPage !== page) {
                              e.target.style.borderColor = '#7c3aed';
                              e.target.style.color = '#7c3aed';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (currentPage !== page) {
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
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      background: 'white',
                      border: '2px solid #e5e7eb',
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
                      color: '#374151',
                      cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s',
                      fontSize: '0.9rem',
                      fontWeight: '500',
                      opacity: currentPage === totalPages ? 0.5 : 1
                    }}
                    onMouseEnter={(e) => {
                      if (currentPage !== totalPages) {
                        e.target.style.borderColor = '#7c3aed';
                        e.target.style.color = '#7c3aed';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentPage !== totalPages) {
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
    );
  };

  const renderQuizzesTab = () => (
    <div className="student-content-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h2 className="content-card-title">
          Quiz disponibles ({quizzes.length})
        </h2>
        <button
          onClick={() => navigate(`/enseignant/quiz/create?courseId=${id}`)}
          style={{
            padding: "0.5rem 1rem",
            background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
            color: "white",
            border: "none",
            borderRadius: "0.375rem",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            fontSize: "0.875rem",
            fontWeight: "500",
          }}
        >
          <HiClipboardList /> Créer un quiz
        </button>
      </div>

      {quizzes.length === 0 ? (
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <HiClipboardList style={{ fontSize: "3rem", color: "#cbd5e1", margin: "0 auto 1rem" }} />
          <p style={{ color: "#64748b" }}>Aucun quiz créé pour ce cours</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {quizzes.map((quiz) => (
            <div
              key={quiz.id}
              style={{
                padding: "1.5rem",
                border: "1px solid #e2e8f0",
                borderRadius: "0.5rem",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onClick={() => navigate(`/enseignant/quiz/${quiz.id}`)}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#7c3aed";
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(124, 58, 237, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e2e8f0";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: "0.5rem" }}>
                    {quiz.title}
                  </h3>
                  {quiz.description && (
                    <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "0.75rem" }}>
                      {quiz.description}
                    </p>
                  )}
                  <div style={{ display: "flex", gap: "1rem", fontSize: "0.875rem", color: "#94a3b8" }}>
                    {quiz.due_date && (
                      <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                        <HiClock /> Date limite: {new Date(quiz.due_date).toLocaleDateString()}
                      </span>
                    )}
                    {quiz.total_points && (
                      <span>{quiz.total_points} points</span>
                    )}
                    <span>{quiz.submissions_count || 0} soumissions</span>
                  </div>
                </div>
                <div>
                  <span
                    style={{
                      padding: "0.5rem 1rem",
                      background: "#7c3aed",
                      color: "white",
                      borderRadius: "0.375rem",
                      fontSize: "0.875rem",
                    }}
                  >
                    Voir les résultats
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderQuestionsTab = () => (
    <div className="student-content-card">
      <h2 className="content-card-title">
        Questions des étudiants
      </h2>

      {questions.length === 0 ? (
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <HiQuestionMarkCircle style={{ fontSize: "3rem", color: "#cbd5e1", margin: "0 auto 1rem" }} />
          <p style={{ color: "#64748b" }}>Aucune question posée pour le moment</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {questions.map((question) => (
            <div
              key={question.id}
              style={{
                padding: "1.5rem",
                border: "1px solid #e2e8f0",
                borderRadius: "0.5rem",
                background: question.answer ? "#f0fdf4" : "white",
              }}
            >
              <div style={{ marginBottom: "1rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <HiQuestionMarkCircle style={{ color: "#7c3aed", fontSize: "1.25rem" }} />
                  <span style={{ fontWeight: "600", color: "#1e293b" }}>
                    {question.student_first_name} {question.student_last_name}
                  </span>
                  <span style={{ fontSize: "0.875rem", color: "#94a3b8" }}>
                    {new Date(question.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p style={{ color: "#475569", lineHeight: "1.6", marginLeft: "2rem" }}>
                  {question.question_text}
                </p>
              </div>

              {question.answer ? (
                <div
                  style={{
                    marginLeft: "2rem",
                    paddingLeft: "1rem",
                    borderLeft: "3px solid #10b981",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                    <span style={{ fontWeight: "600", color: "#059669" }}>
                      Votre réponse
                    </span>
                    <span style={{ fontSize: "0.875rem", color: "#94a3b8" }}>
                      {new Date(question.answered_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p style={{ color: "#475569", lineHeight: "1.6" }}>
                    {question.answer}
                  </p>
                </div>
              ) : answeringQuestionId === question.id ? (
                <div style={{ marginLeft: "2rem", marginTop: "1rem" }}>
                  <textarea
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    placeholder="Écrivez votre réponse ici..."
                    style={{
                      width: "100%",
                      minHeight: "100px",
                      padding: "0.75rem",
                      border: "1px solid #e2e8f0",
                      borderRadius: "0.375rem",
                      fontSize: "0.95rem",
                      resize: "vertical",
                      marginBottom: "0.75rem",
                    }}
                  />
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button
                      onClick={() => handleAnswerQuestion(question.id)}
                      disabled={!answerText.trim()}
                      style={{
                        padding: "0.5rem 1.5rem",
                        background: answerText.trim() ? "#10b981" : "#cbd5e1",
                        color: "white",
                        border: "none",
                        borderRadius: "0.375rem",
                        cursor: answerText.trim() ? "pointer" : "not-allowed",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        fontSize: "0.95rem",
                      }}
                    >
                      <HiPaperAirplane /> Envoyer la réponse
                    </button>
                    <button
                      onClick={() => {
                        setAnsweringQuestionId(null);
                        setAnswerText("");
                      }}
                      style={{
                        padding: "0.5rem 1.5rem",
                        background: "white",
                        color: "#64748b",
                        border: "1px solid #e2e8f0",
                        borderRadius: "0.375rem",
                        cursor: "pointer",
                        fontSize: "0.95rem",
                      }}
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ marginLeft: "2rem", marginTop: "1rem" }}>
                  <button
                    onClick={() => setAnsweringQuestionId(question.id)}
                    style={{
                      padding: "0.5rem 1.5rem",
                      background: "#7c3aed",
                      color: "white",
                      border: "none",
                      borderRadius: "0.375rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      fontSize: "0.95rem",
                    }}
                  >
                    <HiChat /> Répondre
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderStudentsTab = () => (
    <div className="student-content-card">
      <h2 className="content-card-title">
        Étudiants inscrits ({students.length})
      </h2>

      {students.length === 0 ? (
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <HiUsers style={{ fontSize: "3rem", color: "#cbd5e1", margin: "0 auto 1rem" }} />
          <p style={{ color: "#64748b" }}>Aucun étudiant inscrit pour le moment</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "1rem" }}>
          {students.map((student) => (
            <div
              key={student.id}
              style={{
                padding: "1rem",
                border: "1px solid #e2e8f0",
                borderRadius: "0.5rem",
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#7c3aed";
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(124, 58, 237, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e2e8f0";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <UserAvatar
                firstName={student.first_name}
                lastName={student.last_name}
                profileImage={student.profile_image}
                size={48}
              />
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: "0.95rem", fontWeight: "600", marginBottom: "0.25rem" }}>
                  {student.first_name} {student.last_name}
                </h3>
                <p style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
                  {student.email}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className={`teacher-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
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

        <div className="sidebar-quick-actions">
          <div className="sidebar-section-title">Actions rapides</div>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/enseignant/quiz/create"); }}>
            <HiClipboardList className="sidebar-nav-icon" />
            <span>Créer un quiz</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/enseignant/resources"); }}>
            <HiDocumentText className="sidebar-nav-icon" />
            <span>Ressources</span>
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
                    <button className="profile-dropdown-item" onClick={() => navigate("/profile/teacher")}>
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
            <button
              onClick={() => navigate("/enseignant/courses")}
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
              <HiArrowLeft /> Retour aux cours
            </button>

            {loading ? (
              <div style={{ textAlign: "center", padding: "3rem" }}>
                <div style={{
                  width: "60px",
                  height: "60px",
                  borderRadius: "50%",
                  border: "4px solid #e2e8f0",
                  borderTopColor: "#7c3aed",
                  animation: "spin 1s linear infinite",
                  margin: "0 auto 1rem"
                }} />
                <p style={{ color: "#64748b" }}>Chargement du cours...</p>
              </div>
            ) : !course ? (
              <div style={{ textAlign: "center", padding: "3rem" }}>
                <HiBookOpen style={{ fontSize: "4rem", color: "#cbd5e1", marginBottom: "1rem" }} />
                <p style={{ color: "#64748b", fontSize: "1.1rem" }}>Cours non trouvé</p>
              </div>
            ) : (
              <>
                <div className="page-header" style={{ marginBottom: "1.5rem" }}>
                  <div className="page-header-left">
                    <h1 className="page-main-title" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <HiBookOpen style={{ color: "#7c3aed" }} />
                      {course.title}
                    </h1>
                    <p className="page-main-subtitle" style={{ color: "#64748b", marginTop: "0.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <HiUserCircle style={{ color: "#94a3b8" }} />
                      Créé par <strong style={{ color: "#1e293b" }}>vous</strong>
                    </p>
                  </div>
                </div>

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
                      <HiFolder size={24} />
                    </div>
                    <div>
                      <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Ressources</span>
                      <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{course.contents?.length || 0}</p>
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
                      <HiClipboardList size={24} />
                    </div>
                    <div>
                      <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Quiz</span>
                      <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{quizzes.length}</p>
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
                      <HiChat size={24} />
                    </div>
                    <div>
                      <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Questions</span>
                      <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{questions.length}</p>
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
                      <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Étudiants</span>
                      <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{students.length}</p>
                    </div>
                  </div>
                </div>

                {course.description && (
                  <div className="student-content-card" style={{ marginBottom: "1.5rem" }}>
                    <h2 className="content-card-title" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      📝 Description du cours
                    </h2>
                    <p style={{ color: "#64748b", lineHeight: "1.7" }}>{course.description}</p>
                  </div>
                )}

                <div style={{ 
                  display: "flex", 
                  gap: "0.75rem", 
                  marginBottom: "1.5rem",
                  background: "#f1f5f9",
                  padding: "0.5rem",
                  borderRadius: "12px",
                  width: "fit-content"
                }}>
                  <button
                    onClick={() => setActiveTab("resources")}
                    style={{
                      padding: "0.75rem 1.5rem",
                      background: activeTab === "resources" ? "white" : "transparent",
                      color: activeTab === "resources" ? "#7c3aed" : "#64748b",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "0.95rem",
                      fontWeight: "600",
                      transition: "all 0.2s",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      boxShadow: activeTab === "resources" ? "0 2px 8px rgba(0,0,0,0.1)" : "none"
                    }}
                  >
                    <HiDocumentText />
                    Ressources ({course.contents?.length || 0})
                  </button>
                  <button
                    onClick={() => setActiveTab("quizzes")}
                    style={{
                      padding: "0.75rem 1.5rem",
                      background: activeTab === "quizzes" ? "white" : "transparent",
                      color: activeTab === "quizzes" ? "#7c3aed" : "#64748b",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "0.95rem",
                      fontWeight: "600",
                      transition: "all 0.2s",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      boxShadow: activeTab === "quizzes" ? "0 2px 8px rgba(0,0,0,0.1)" : "none"
                    }}
                  >
                    <HiClipboardList />
                    Quiz ({quizzes.length})
                  </button>
                  <button
                    onClick={() => setActiveTab("questions")}
                    style={{
                      padding: "0.75rem 1.5rem",
                      background: activeTab === "questions" ? "white" : "transparent",
                      color: activeTab === "questions" ? "#7c3aed" : "#64748b",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "0.95rem",
                      fontWeight: "600",
                      transition: "all 0.2s",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      boxShadow: activeTab === "questions" ? "0 2px 8px rgba(0,0,0,0.1)" : "none"
                    }}
                  >
                    <HiQuestionMarkCircle />
                    Questions ({questions.length})
                  </button>
                  <button
                    onClick={() => setActiveTab("students")}
                    style={{
                      padding: "0.75rem 1.5rem",
                      background: activeTab === "students" ? "white" : "transparent",
                      color: activeTab === "students" ? "#7c3aed" : "#64748b",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "0.95rem",
                      fontWeight: "600",
                      transition: "all 0.2s",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      boxShadow: activeTab === "students" ? "0 2px 8px rgba(0,0,0,0.1)" : "none"
                    }}
                  >
                    <HiUsers />
                    Étudiants ({students.length})
                  </button>
                </div>

                {activeTab === "resources" && renderResourcesTab()}
                {activeTab === "quizzes" && renderQuizzesTab()}
                {activeTab === "questions" && renderQuestionsTab()}
                {activeTab === "students" && renderStudentsTab()}
              </>
            )}
          </div>
        </main>

        <Footer />
      </div>
      
      <AIAssistantBubble />

      {showLinkModal && (
        <div 
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setShowLinkModal(false)}
        >
          <div 
            style={{
              background: "white",
              borderRadius: "12px",
              padding: "2rem",
              maxWidth: "500px",
              width: "90%",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.5rem", fontWeight: "700", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <HiLink style={{ color: "#7c3aed" }} /> Ajouter un lien
              </h2>
              <button 
                onClick={() => setShowLinkModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "1.5rem",
                  cursor: "pointer",
                  color: "#94a3b8",
                }}
              >
                <HiX />
              </button>
            </div>
            <div style={{ marginBottom: "1rem" }}>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500", color: "#475569" }}>
                URL *
              </label>
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  border: "1px solid #e2e8f0",
                  borderRadius: "0.375rem",
                  fontSize: "0.95rem",
                }}
              />
            </div>
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500", color: "#475569" }}>
                Titre (optionnel)
              </label>
              <input
                type="text"
                value={linkTitle}
                onChange={(e) => setLinkTitle(e.target.value)}
                placeholder="Ex: Introduction au cours"
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  border: "1px solid #e2e8f0",
                  borderRadius: "0.375rem",
                  fontSize: "0.95rem",
                }}
              />
            </div>
            <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
              <button 
                onClick={() => setShowLinkModal(false)}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: "white",
                  color: "#64748b",
                  border: "1px solid #e2e8f0",
                  borderRadius: "0.375rem",
                  cursor: "pointer",
                  fontSize: "0.95rem",
                }}
              >
                Annuler
              </button>
              <button 
                onClick={handleAddLink}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "0.375rem",
                  cursor: "pointer",
                  fontSize: "0.95rem",
                  fontWeight: "500",
                }}
              >
                Ajouter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
