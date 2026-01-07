import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
  HiUserGroup,
  HiBookOpen,
  HiChartBar,
  HiCog,
  HiLogout,
  HiUser,
  HiQuestionMarkCircle,
} from "react-icons/hi";
import adminService from "../../services/adminService";
import Footer from "../../components/Footer";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import "../teacher/TeacherDashboard.css";
import "../teacher/QuizPages.css";
import "../dashboard-base.css";

export default function AdminQuizCreate({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const { id: quizId } = useParams();
  const isEditMode = !!quizId;
  
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    course_id: "",
    title: "",
    description: "",
    due_date: "",
    duration: 30,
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
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  const adminMenuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/admin/dashboard" },
    { id: "users", label: "Utilisateurs", icon: HiUserGroup, path: "/admin/users" },
    { id: "courses", label: "Cours", icon: HiBookOpen, path: "/admin/courses" },
    { id: "quiz", label: "Quiz", icon: HiQuestionMarkCircle, path: "/admin/quiz" },
    { id: "statistics", label: "Statistiques", icon: HiChartBar, path: "/admin/statistics" },
    { id: "settings", label: "Paramètres", icon: HiCog, path: "/admin/settings" },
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
    };
    loadUserProfile();
    loadCourses();
    
    if (quizId) {
      loadExistingQuiz(quizId);
    }
  }, [quizId]);

  const loadExistingQuiz = async (id) => {
    try {
      setLoading(true);
      const quizData = await adminService.getQuizById(id);
      
      setFormData({
        course_id: quizData.course_id?.toString() || "",
        title: quizData.title || "",
        description: quizData.description || "",
        due_date: quizData.due_date ? quizData.due_date.split('T')[0] : "",
        duration: quizData.duration || 30,
      });
      
      if (quizData.questions && quizData.questions.length > 0) {
        setQuestions(quizData.questions.map(q => {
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

  const loadCourses = async () => {
    try {
      setCoursesLoading(true);
      const data = await adminService.getAllCourses({ limit: 100 });
      setCourses(data.courses || []);
    } catch (err) {
      console.error("Erreur chargement cours:", err);
      setError(`Impossible de charger les cours: ${err.message}`);
    } finally {
      setCoursesLoading(false);
    }
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

  const logoutAndRedirect = () => {
    handleLogout();
    navigate("/login");
  };

  const getFullName = () => {
    if (!user) return "Administrateur";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Administrateur";
  };

  const getEmail = () => user?.email || "admin@edunova.tn";

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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
      };
      
      if (isEditMode) {
        await adminService.updateQuiz(quizId, quizData);
      } else {
        await adminService.createQuiz(quizData);
      }
      navigate("/admin/quiz");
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

      <aside className={`sidebar-drawer ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo">
            <div className="edunova-icon"><HiAcademicCap /></div>
            <span className="edunova-text">eduNova</span>
          </div>
          <button className="sidebar-close-btn" onClick={toggleSidebar}><HiX /></button>
        </div>
        <nav className="sidebar-nav">
          {adminMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`sidebar-nav-item ${item.id === "quiz" ? "active" : ""}`}
                onClick={() => { setSidebarOpen(false); navigate(item.path); }}
              >
                <Icon className="sidebar-nav-icon" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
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
                  onClick={toggleProfileMenu}
                />
                {profileMenuOpen && (
                  <div className="header-profile-dropdown">
                    <div className="profile-dropdown-header">
                      <UserAvatar firstName={user?.first_name} lastName={user?.last_name} profileImage={user?.profile_image} size={48} />
                      <div>
                        <p className="profile-dropdown-name">{getFullName()}</p>
                        <p className="profile-dropdown-email">{getEmail()}</p>
                      </div>
                    </div>
                    <div className="profile-dropdown-divider" />
                    <button className="profile-dropdown-item" onClick={() => navigate("/profile/admin")}>
                      <HiUser /> Mon Profil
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

        <main className="student-main-content">
          <div className="student-container">
            <div className="course-detail-wrapper" style={{ background: "transparent", minHeight: "auto" }}>
              <main className="course-detail-main" style={{ padding: "2rem 0" }}>
                <div className="create-quiz-container">
                  <div className="create-quiz-header">
                    <button
                      onClick={() => navigate("/admin/quiz")}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        background: "transparent",
                        border: "none",
                        color: "#7c3aed",
                        fontSize: "1rem",
                        cursor: "pointer",
                        marginBottom: "1rem"
                      }}
                    >
                      <HiArrowLeft /> Retour
                    </button>
                    <h1 style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <HiQuestionMarkCircle style={{ color: "#7c3aed", fontSize: "2rem" }} />
                      {isEditMode ? "Modifier le quiz" : "Créer un quiz"}
                    </h1>
                    <p>Créez un quiz avec correction automatique</p>
                  </div>

                  {error && (
                    <div className="alert-error-box">
                      <HiExclamationCircle />
                      <span>{error}</span>
                      <button onClick={() => setError("")}><HiX /></button>
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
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
                            disabled={coursesLoading}
                          >
                            <option value="">
                              {coursesLoading ? "Chargement..." : "Sélectionner un cours"}
                            </option>
                            {courses.map((course) => (
                              <option key={course.id} value={course.id}>{course.title}</option>
                            ))}
                          </select>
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
                          <label>Durée (minutes)</label>
                          <input
                            type="number"
                            name="duration"
                            value={formData.duration}
                            onChange={handleInputChange}
                            min="5"
                            max="180"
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
                                <div className="options-grid">
                                  {question.options.map((option, oIndex) => (
                                    <div key={oIndex} className="form-group">
                                      <label>Option {oIndex + 1}</label>
                                      <input
                                        type="text"
                                        value={option}
                                        onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                                        placeholder={`Option ${oIndex + 1}`}
                                      />
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="form-group">
                                <label>Réponse correcte <span className="required">*</span></label>
                                {question.question_type === "multiple_choice" ? (
                                  <select
                                    value={question.correct_answer}
                                    onChange={(e) => handleQuestionChange(qIndex, "correct_answer", e.target.value)}
                                    required
                                  >
                                    <option value="">Sélectionner la bonne réponse</option>
                                    {question.options.map((opt, i) => (
                                      <option key={i} value={opt} disabled={!opt}>
                                        {opt || `Option ${i + 1} (vide)`}
                                      </option>
                                    ))}
                                  </select>
                                ) : question.question_type === "true_false" ? (
                                  <select
                                    value={question.correct_answer}
                                    onChange={(e) => handleQuestionChange(qIndex, "correct_answer", e.target.value)}
                                    required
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
                                    placeholder="Réponse attendue"
                                  />
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="form-actions">
                      <button type="button" onClick={() => navigate("/admin/quiz")} className="btn-cancel">
                        Annuler
                      </button>
                      <button type="submit" disabled={loading} className="btn-submit">
                        <HiSave />
                        {loading ? "Enregistrement..." : (isEditMode ? "Modifier le quiz" : "Créer le quiz")}
                      </button>
                    </div>
                  </form>
                </div>
              </main>
            </div>
          </div>
        </main>

        <Footer />
        <AIAssistantBubble />
      </div>
    </div>
  );
}
