import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, useParams } from "react-router-dom";
import {
  HiArrowLeft,
  HiAcademicCap,
  HiPlus,
  HiTrash,
  HiCheckCircle,
  HiLightningBolt,
  HiSave,
  HiX,
  HiExclamationCircle,
  HiMenu,
  HiHome,
  HiBookOpen,
  HiClipboardList,
  HiCalendar,
  HiChatAlt2,
  HiBell,
  HiUser,
  HiLogout,
  HiChartBar,
  HiDocumentText,
} from "react-icons/hi";
import { teacherQuizService } from "../../services/quizService";
import { courseService } from "../../services/courseService";
import Footer from "../../components/Footer";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import "./TeacherDashboard.css";
import "./QuizPages.css";
import "../dashboard-base.css";

export default function CreateQuiz() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { id: quizId } = useParams(); // Récupérer l'ID du quiz pour l'édition
  const courseIdFromUrl = searchParams.get('courseId'); // Récupérer l'ID du cours depuis l'URL
  const isEditMode = !!quizId; // Mode édition si on a un ID de quiz
  
  const [courses, setCourses] = useState([]);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [courseResources, setCourseResources] = useState([]);
  const [selectedResources, setSelectedResources] = useState([]);
  
  const [formData, setFormData] = useState({
    course_id: courseIdFromUrl || "",
    title: "",
    description: "",
    due_date: "",
  });
  const [questions, setQuestions] = useState([
    {
      question_text: "",
      question_type: "multiple_choice",
      points: 1,
      correct_answer: "",
      options: ["", "", "", ""],
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [error, setError] = useState("");
  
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
    loadCourses(); // Charger les cours au montage du composant
    
    // Si on est en mode édition, charger le quiz existant
    if (quizId) {
      loadExistingQuiz(quizId);
    }
  }, [quizId]);

  const loadExistingQuiz = async (id) => {
    try {
      setLoading(true);
      const quizData = await teacherQuizService.getById(id);
      console.log("Quiz chargé pour édition:", quizData);
      
      setFormData({
        course_id: quizData.course_id?.toString() || "",
        title: quizData.title || "",
        description: quizData.description || "",
        due_date: quizData.due_date ? quizData.due_date.split('T')[0] : "",
      });
      
      if (quizData.questions && quizData.questions.length > 0) {
        setQuestions(quizData.questions.map(q => {
          // Parser les options si c'est une chaîne JSON
          let parsedOptions = ["", "", "", ""];
          if (q.options) {
            if (typeof q.options === 'string') {
              try {
                parsedOptions = JSON.parse(q.options);
              } catch (e) {
                console.error("Erreur parsing options:", e);
              }
            } else if (Array.isArray(q.options)) {
              parsedOptions = q.options;
            }
          }
          
          return {
            id: q.id,
            question_text: q.question_text || "",
            question_type: q.question_type || "multiple_choice",
            points: q.points || 1,
            correct_answer: q.correct_answer || "",
            options: parsedOptions,
          };
        }));
      }
    } catch (err) {
      console.error("Erreur chargement quiz:", err);
      setError("Impossible de charger le quiz");
    } finally {
      setLoading(false);
    }
  };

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

  const loadCourses = async () => {
    try {
      setCoursesLoading(true);
      console.log("Chargement des cours...");
      const data = await courseService.getTeacherCourses();
      console.log("Cours chargés:", data);
      setCourses(data || []);
      
      // Si on a un courseId dans l'URL, charger les détails de ce cours
      if (courseIdFromUrl && data) {
        const course = data.find(c => c.id.toString() === courseIdFromUrl);
        if (course) {
          setCurrentCourse(course);
          await loadCourseResources(courseIdFromUrl);
        }
      }
    } catch (err) {
      console.error("Erreur chargement cours:", err);
      setError(`Impossible de charger les cours: ${err.message}`);
    } finally {
      setCoursesLoading(false);
    }
  };

  const loadCourseResources = async (courseId) => {
    try {
      const courseData = await courseService.getById(courseId);
      setCourseResources(courseData.contents || []);
    } catch (err) {
      console.error("Erreur chargement ressources:", err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Si on change de cours, charger ses ressources
    if (name === 'course_id' && value) {
      const course = courses.find(c => c.id.toString() === value);
      setCurrentCourse(course);
      loadCourseResources(value);
      setSelectedResources([]); // Réinitialiser les ressources sélectionnées
    }
  };

  const handleQuestionChange = (index, field, value) => {
    const newQuestions = [...questions];
    newQuestions[index][field] = value;
    setQuestions(newQuestions);
  };

  const handleOptionChange = (questionIndex, optionIndex, value) => {
    const newQuestions = [...questions];
    newQuestions[questionIndex].options[optionIndex] = value;
    setQuestions(newQuestions);
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        question_text: "",
        question_type: "multiple_choice",
        points: 1,
        correct_answer: "",
        options: ["", "", "", ""],
      },
    ]);
  };

  const handleResourceToggle = (resourceId) => {
    setSelectedResources(prev => {
      if (prev.includes(resourceId)) {
        return prev.filter(id => id !== resourceId);
      } else {
        return [...prev, resourceId];
      }
    });
  };

  const removeQuestion = (index) => {
    if (questions.length === 1) {
      setError("Vous devez avoir au moins une question");
      return;
    }
    setQuestions(questions.filter((_, i) => i !== index));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.course_id || !formData.title) {
      setError("Veuillez remplir tous les champs obligatoires");
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question_text || !q.correct_answer) {
        setError(`Question ${i + 1}: Veuillez remplir la question et la réponse correcte`);
        return;
      }
      if (q.question_type === "multiple_choice" && q.options.some((opt) => !opt)) {
        setError(`Question ${i + 1}: Veuillez remplir toutes les options`);
        return;
      }
    }

    setLoading(true);
    try {
      const quizData = {
        ...formData,
        questions,
        resources: selectedResources,
      };
      
      if (isEditMode) {
        await teacherQuizService.update(quizId, quizData);
      } else {
        await teacherQuizService.create(quizData);
      }
      navigate("/enseignant/quiz");
    } catch (err) {
      console.error("Erreur:", err);
      setError(isEditMode ? "Erreur lors de la modification du quiz" : "Erreur lors de la création du quiz");
    } finally {
      setLoading(false);
    }
  };

  const totalPoints = questions.reduce((sum, q) => sum + (parseInt(q.points) || 0), 0);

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
                className={`sidebar-nav-item ${item.id === "assignments" ? "active" : ""}`}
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
            <HiPlus className="sidebar-nav-icon" />
            <span>Créer un cours</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/enseignant/planning"); }}>
            <HiCalendar className="sidebar-nav-icon" />
            <span>Planifier une session</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/enseignant/resources"); }}>
            <HiDocumentText className="sidebar-nav-icon" />
            <span>Voir les ressources</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/enseignant/statistics"); }}>
            <HiChartBar className="sidebar-nav-icon" />
            <span>Voir les statistiques</span>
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
    <div className="course-detail-wrapper" style={{ background: "transparent", minHeight: "auto" }}>
      <main className="course-detail-main" style={{ padding: "2rem 0" }}>
        <div className="create-quiz-container">
          {/* Page Title */}
          <div className="create-quiz-header">
            <h1 style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <HiClipboardList style={{ color: "#7c3aed", fontSize: "2rem" }} />
              Créer un quiz
            </h1>
            <p>Créez un quiz avec correction automatique pour vos étudiants</p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="alert-error-box">
              <HiExclamationCircle />
              <span>{error}</span>
              <button onClick={() => setError("")}><HiX /></button>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Info Section */}
            <div className="form-section-card">
              <h2>Informations générales</h2>
              
              <div className="form-grid">
                <div className="form-group">
                  <label>Cours <span className="required">*</span></label>
                  <select
                    name="course_id"
                    value={formData.course_id}
                    onChange={handleInputChange}
                    required
                    disabled={coursesLoading || courseIdFromUrl} // Désactiver si le cours vient de l'URL
                  >
                    <option value="">
                      {coursesLoading ? "Chargement des cours..." : "Sélectionner un cours"}
                    </option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>{course.title}</option>
                    ))}
                  </select>
                  {courseIdFromUrl && currentCourse && (
                    <p style={{ fontSize: "0.75rem", color: "#10b981", margin: "0.25rem 0 0 0" }}>
                      ✓ Cours sélectionné automatiquement : {currentCourse.title}
                    </p>
                  )}
                  {courses.length === 0 && !coursesLoading && (
                    <div style={{ fontSize: "0.75rem", color: "#ef4444", margin: "0.25rem 0 0 0" }}>
                      <p style={{ margin: "0 0 0.5rem 0" }}>
                        Aucun cours trouvé. Créez d'abord un cours.
                      </p>
                      <button
                        type="button"
                        onClick={loadCourses}
                        style={{
                          padding: "0.25rem 0.5rem",
                          background: "#7c3aed",
                          color: "white",
                          border: "none",
                          borderRadius: "0.25rem",
                          fontSize: "0.75rem",
                          cursor: "pointer"
                        }}
                      >
                        Recharger les cours
                      </button>
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label>Titre du quiz <span className="required">*</span></label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    placeholder="Ex: Quiz Chapitre 1"
                  />
                </div>

                <div className="form-group">
                  <label>Date limite</label>
                  <input
                    type="datetime-local"
                    name="due_date"
                    value={formData.due_date}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group full-width">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Description du quiz (optionnel)..."
                  />
                </div>
              </div>
            </div>

            {/* Section Ressources */}
            {formData.course_id && courseResources.length > 0 && (
              <div className="form-section-card">
                <h2>Ressources du cours (optionnel)</h2>
                <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "1rem" }}>
                  Sélectionnez les ressources que les étudiants pourront consulter pendant le quiz
                </p>
                
                <div className="form-group">
                  <label>Ressources disponibles</label>
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value && !selectedResources.includes(parseInt(e.target.value))) {
                        handleResourceToggle(parseInt(e.target.value));
                      }
                    }}
                    style={{
                      padding: "0.75rem",
                      border: "2px solid #e2e8f0",
                      borderRadius: "0.5rem",
                      fontSize: "0.9rem",
                      background: "white",
                      cursor: "pointer"
                    }}
                  >
                    <option value="">Sélectionner une ressource à ajouter...</option>
                    {courseResources
                      .filter(resource => !selectedResources.includes(resource.id))
                      .map((resource) => (
                        <option key={resource.id} value={resource.id}>
                          {resource.content_type === "pdf" && "📄 "}
                          {resource.content_type === "video" && "🎥 "}
                          {resource.content_type === "link" && "🔗 "}
                          {resource.content_type === "file" && "📁 "}
                          {resource.title}
                        </option>
                      ))}
                  </select>
                </div>
                
                {selectedResources.length > 0 && (
                  <div style={{ marginTop: "1rem" }}>
                    <h4 style={{ 
                      fontSize: "0.9rem", 
                      fontWeight: "600", 
                      marginBottom: "0.75rem",
                      color: "#374151"
                    }}>
                      Ressources sélectionnées ({selectedResources.length})
                    </h4>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      {selectedResources.map((resourceId) => {
                        const resource = courseResources.find(r => r.id === resourceId);
                        if (!resource) return null;
                        
                        return (
                          <div
                            key={resource.id}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              padding: "0.75rem 1rem",
                              background: "#f8fafc",
                              border: "1px solid #e2e8f0",
                              borderRadius: "0.5rem"
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                              <span style={{ fontSize: "1rem" }}>
                                {resource.content_type === "pdf" && "📄"}
                                {resource.content_type === "video" && "🎥"}
                                {resource.content_type === "link" && "🔗"}
                                {resource.content_type === "file" && "📁"}
                              </span>
                              <div>
                                <h5 style={{ 
                                  fontSize: "0.9rem", 
                                  fontWeight: "500", 
                                  margin: 0,
                                  color: "#374151"
                                }}>
                                  {resource.title}
                                </h5>
                                <p style={{ 
                                  fontSize: "0.8rem", 
                                  color: "#6b7280", 
                                  margin: 0 
                                }}>
                                  {resource.content_type === "pdf" && "Document PDF"}
                                  {resource.content_type === "video" && "Vidéo"}
                                  {resource.content_type === "link" && "Lien externe"}
                                  {resource.content_type === "file" && "Fichier"}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleResourceToggle(resource.id)}
                              style={{
                                padding: "0.25rem",
                                background: "transparent",
                                border: "none",
                                cursor: "pointer",
                                color: "#ef4444",
                                fontSize: "1.25rem",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                              }}
                              title="Retirer cette ressource"
                            >
                              <HiX />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                
                {selectedResources.length === 0 && (
                  <div style={{
                    marginTop: "1rem",
                    padding: "0.75rem 1rem",
                    background: "#f9fafb",
                    border: "1px solid #e5e7eb",
                    borderRadius: "0.5rem",
                    fontSize: "0.9rem",
                    color: "#6b7280",
                    textAlign: "center"
                  }}>
                    Aucune ressource sélectionnée. Les étudiants n'auront accès à aucune ressource pendant le quiz.
                  </div>
                )}
              </div>
            )}

            {/* Questions Section */}
            <div className="questions-section-card">
              <div className="questions-header">
                <div>
                  <h2><HiLightningBolt /> Questions</h2>
                  <div className="questions-stats">
                    <span className="stat-item">{questions.length} question{questions.length > 1 ? "s" : ""}</span>
                    <span className="stat-item highlight"><HiCheckCircle /> {totalPoints} points</span>
                  </div>
                </div>
                <button type="button" onClick={addQuestion} className="btn-add-question">
                  <HiPlus /> Ajouter une question
                </button>
              </div>

              <div className="questions-list">
                {questions.map((question, qIndex) => (
                  <div key={qIndex} className="question-card">
                    <div className="question-card-header">
                      <div className="question-number">{qIndex + 1}</div>
                      <div className="question-info">
                        <span className="question-title">Question {qIndex + 1}</span>
                        <span className="question-meta">{question.points} point{question.points > 1 ? "s" : ""}</span>
                      </div>
                      {questions.length > 1 && (
                        <button type="button" onClick={() => removeQuestion(qIndex)} className="btn-delete">
                          <HiTrash />
                        </button>
                      )}
                    </div>

                    <div className="question-card-body">
                      <div className="form-group">
                        <label>Question <span className="required">*</span></label>
                        <textarea
                          value={question.question_text}
                          onChange={(e) => handleQuestionChange(qIndex, "question_text", e.target.value)}
                          required
                          rows={2}
                          placeholder="Entrez votre question..."
                        />
                      </div>

                      <div className="form-row">
                        <div className="form-group">
                          <label>Type de question</label>
                          <select
                            value={question.question_type}
                            onChange={(e) => handleQuestionChange(qIndex, "question_type", e.target.value)}
                          >
                            <option value="multiple_choice">Choix multiple</option>
                            <option value="true_false">Vrai/Faux</option>
                            <option value="short_answer">Réponse courte</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label>Points</label>
                          <input
                            type="number"
                            value={question.points}
                            onChange={(e) => handleQuestionChange(qIndex, "points", parseInt(e.target.value) || 1)}
                            min="1"
                          />
                        </div>
                      </div>

                      {question.question_type === "multiple_choice" && (
                        <div className="form-group">
                          <label>Options <span className="required">*</span></label>
                          <div className="options-list">
                            {question.options.map((option, oIndex) => (
                              <div key={oIndex} className="option-item">
                                <span className="option-letter">{String.fromCharCode(65 + oIndex)}</span>
                                <input
                                  type="text"
                                  value={option}
                                  onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                                  required
                                  placeholder={`Option ${String.fromCharCode(65 + oIndex)}`}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="form-group">
                        <label>Réponse correcte <span className="required">*</span></label>
                        {question.question_type === "multiple_choice" ? (
                          <select
                            value={question.correct_answer}
                            onChange={(e) => handleQuestionChange(qIndex, "correct_answer", e.target.value)}
                            required
                            className="select-correct"
                          >
                            <option value="">Sélectionner la bonne réponse</option>
                            {question.options.filter((opt) => opt).map((option, oIndex) => (
                              <option key={oIndex} value={option}>
                                {String.fromCharCode(65 + oIndex)} - {option}
                              </option>
                            ))}
                          </select>
                        ) : question.question_type === "true_false" ? (
                          <select
                            value={question.correct_answer}
                            onChange={(e) => handleQuestionChange(qIndex, "correct_answer", e.target.value)}
                            required
                            className="select-correct"
                          >
                            <option value="">Sélectionner</option>
                            <option value="Vrai">Vrai</option>
                            <option value="Faux">Faux</option>
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={question.correct_answer}
                            onChange={(e) => handleQuestionChange(qIndex, "correct_answer", e.target.value)}
                            required
                            placeholder="Réponse correcte attendue"
                            className="input-correct"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="form-actions">
              <button type="button" onClick={() => navigate("/enseignant/quiz")} className="btn-cancel">
                <HiX /> Annuler
              </button>

              <div className="actions-right">
                <div className="summary-badge">
                  {questions.length} question{questions.length > 1 ? "s" : ""} • {totalPoints} pts
                </div>
                <button type="submit" disabled={loading} className="btn-submit">
                  {loading ? (
                    <>
                      <span className="spinner"></span>
                      Création...
                    </>
                  ) : (
                    <>
                      <HiSave /> Créer le quiz
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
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
