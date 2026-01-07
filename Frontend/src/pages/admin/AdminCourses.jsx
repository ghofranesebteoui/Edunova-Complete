import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiBookOpen,
  HiSearch,
  HiUser,
  HiEye,
  HiClock,
  HiUsers,
  HiCalendar,
  HiFilter,
  HiRefresh,
  HiCheckCircle,
  HiExclamationCircle,
  HiAcademicCap,
  HiCog,
  HiPlus,
  HiFolder,
  HiTrendingUp,
  HiChevronLeft,
  HiChevronRight,
  HiTrash,
  HiPencil,
  HiClipboardList,
  HiUpload,
  HiDocument,
  HiX,
} from "react-icons/hi";
import AdminLayout from "../../components/AdminLayout";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import adminService from "../../services/adminService";

export default function AdminCourses({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  // États pour les cours
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [activeTab, setActiveTab] = useState("all");
  
  // États pour la suppression
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // États pour le modal de création/modification
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseFormData, setCourseFormData] = useState({
    title: "",
    description: "",
    teacherId: "",
    is_active: true
  });
  const [courseFiles, setCourseFiles] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [savingCourse, setSavingCourse] = useState(false);
  
  // États pour les filtres
  const [filters, setFilters] = useState({
    page: 1,
    limit: 12,
    search: '',
    sortBy: 'created_at',
    sortOrder: 'DESC'
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCourses: 0,
    hasNext: false,
    hasPrev: false
  });



  // Charger les cours
  const loadCourses = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page: filters.page,
        limit: filters.limit,
        search: searchTerm,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder
      };

      console.log('📚 Chargement des cours avec params:', params);
      const response = await adminService.getAllCourses(params);
      console.log('✅ Réponse reçue:', response);
      
      setCourses(response.courses || []);
      setPagination({
        currentPage: response.pagination?.currentPage || 1,
        totalPages: response.pagination?.totalPages || 1,
        totalCourses: response.pagination?.totalCourses || 0,
        hasNext: response.pagination?.hasNext || false,
        hasPrev: response.pagination?.hasPrev || false
      });

    } catch (error) {
      console.error('❌ Erreur chargement cours:', error);
      setError(error.message);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, [filters, searchTerm]);

  // Ces fonctions ne sont plus nécessaires car AdminLayout gère l'utilisateur

  const formatDate = (dateString) => {
    if (!dateString) return 'Non spécifié';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handlePageChange = (newPage) => {
    setFilters(prev => ({
      ...prev,
      page: newPage
    }));
  };

  // Fonction pour supprimer un cours
  const handleDeleteCourse = (course) => {
    setCourseToDelete(course);
    setShowDeleteModal(true);
  };

  // Confirmer la suppression
  const confirmDeleteCourse = async () => {
    if (!courseToDelete) return;

    try {
      setDeleteLoading(true);
      await adminService.deleteCourse(courseToDelete.id);
      
      // Recharger la liste des cours
      await loadCourses();
      
      // Fermer le modal
      setShowDeleteModal(false);
      setCourseToDelete(null);
      
      alert(`Cours "${courseToDelete.title}" supprimé avec succès !`);
      
    } catch (error) {
      console.error('Erreur suppression cours:', error);
      alert('Erreur lors de la suppression : ' + error.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  // Charger les enseignants pour le formulaire
  const loadTeachers = async () => {
    try {
      const response = await adminService.getAllUsers({ role: 'enseignant', limit: 100 });
      setTeachers(response.users || []);
    } catch (error) {
      console.error('Erreur chargement enseignants:', error);
    }
  };

  // Ouvrir le modal pour créer un cours
  const openCreateModal = () => {
    setEditingCourse(null);
    setCourseFormData({
      title: "",
      description: "",
      teacherId: "",
      is_active: true
    });
    setCourseFiles([]);
    loadTeachers();
    setShowCourseModal(true);
  };

  // Ouvrir le modal pour modifier un cours
  const openEditModal = (course) => {
    setEditingCourse(course);
    setCourseFormData({
      title: course.title || "",
      description: course.description || "",
      teacherId: course.instructor_id || course.teacherId || "",
      is_active: course.is_active !== false
    });
    setCourseFiles([]);
    loadTeachers();
    setShowCourseModal(true);
  };

  // Fermer le modal
  const closeCourseModal = () => {
    setShowCourseModal(false);
    setEditingCourse(null);
    setCourseFormData({
      title: "",
      description: "",
      teacherId: "",
      is_active: true
    });
    setCourseFiles([]);
  };

  // Gérer l'ajout de fichiers
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setCourseFiles(prev => [...prev, ...files]);
  };

  // Supprimer un fichier de la liste
  const removeFile = (index) => {
    setCourseFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Formater la taille du fichier
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Sauvegarder le cours (création ou modification)
  const handleSaveCourse = async () => {
    if (!courseFormData.title.trim()) {
      alert("Le titre du cours est obligatoire");
      return;
    }
    if (!courseFormData.teacherId) {
      alert("Veuillez sélectionner un enseignant");
      return;
    }

    try {
      setSavingCourse(true);
      
      let courseId;
      
      if (editingCourse) {
        // Modification
        await adminService.updateCourse(editingCourse.id, courseFormData);
        courseId = editingCourse.id;
      } else {
        // Création
        const result = await adminService.createCourse(courseFormData);
        courseId = result.data?.id;
      }
      
      // Upload des fichiers si présents
      if (courseFiles.length > 0 && courseId) {
        for (const file of courseFiles) {
          try {
            await adminService.uploadCourseFile(courseId, file);
          } catch (uploadError) {
            console.error('Erreur upload fichier:', uploadError);
          }
        }
      }
      
      alert(`Cours "${courseFormData.title}" ${editingCourse ? 'modifié' : 'créé'} avec succès !`);
      closeCourseModal();
      await loadCourses();
      
    } catch (error) {
      console.error('Erreur sauvegarde cours:', error);
      alert('Erreur : ' + error.message);
    } finally {
      setSavingCourse(false);
    }
  };

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.instructor_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === "all") return matchesSearch;
    if (filterStatus === "active") return matchesSearch && course.is_active;
    if (filterStatus === "inactive") return matchesSearch && !course.is_active;
    
    return matchesSearch;
  });

  return (
    <AdminLayout handleLogout={handleLogout}>
      <div className="page-header" style={{ marginBottom: "1.5rem" }}>
        <div className="page-header-left">
          <h1 className="page-main-title" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <HiBookOpen style={{ color: "#7c3aed" }} />
            Gestion des Cours
          </h1>
          <p className="page-main-subtitle" style={{ color: "#64748b", marginTop: "0.25rem" }}>
            Gérez tous les cours disponibles sur la plateforme
          </p>
        </div>
      </div>
            {!loading && courses.length > 0 && (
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
                    <HiBookOpen size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Total Cours</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{pagination.totalCourses}</p>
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
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Actifs</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>
                      {courses.filter(c => c.is_active).length}
                    </p>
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
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Inscriptions</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>
                      {courses.reduce((sum, c) => sum + (c.enrollmentCount || 0), 0)}
                    </p>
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
                    <HiAcademicCap size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Enseignants</span>
                    <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>
                      {new Set(courses.map(c => c.instructor_id)).size}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div style={{ 
              display: 'flex', 
              gap: '0.75rem', 
              marginBottom: '1.5rem',
              background: '#f1f5f9',
              padding: '0.5rem',
              borderRadius: '12px',
              width: 'fit-content'
            }}>
              <button
                onClick={() => setActiveTab("all")}
                style={{
                  padding: '0.75rem 1.5rem',
                  border: 'none',
                  background: activeTab === "all" ? 'white' : 'transparent',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  color: activeTab === "all" ? '#7c3aed' : '#64748b',
                  borderRadius: '8px',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: activeTab === "all" ? '0 2px 8px rgba(0,0,0,0.1)' : 'none'
                }}
              >
                <HiBookOpen />
                Tous les cours ({pagination.totalCourses})
              </button>
              <button
                onClick={() => setActiveTab("manage")}
                style={{
                  padding: '0.75rem 1.5rem',
                  border: 'none',
                  background: activeTab === "manage" ? 'white' : 'transparent',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  color: activeTab === "manage" ? '#7c3aed' : '#64748b',
                  borderRadius: '8px',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: activeTab === "manage" ? '0 2px 8px rgba(0,0,0,0.1)' : 'none'
                }}
              >
                <HiCog />
                Gestion avancée
              </button>
            </div>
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
                  placeholder="Rechercher un cours ou un enseignant..."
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

              <div style={{ 
                display: 'flex', 
                gap: '0.5rem', 
                alignItems: 'center',
                background: 'white',
                padding: '0.5rem 1rem',
                borderRadius: '12px',
                border: '2px solid #e2e8f0'
              }}>
                <HiFilter style={{ color: '#7c3aed', fontSize: '1.25rem' }} />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  style={{
                    padding: '0.5rem',
                    border: 'none',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    outline: 'none',
                    background: 'transparent',
                    color: '#475569',
                    fontWeight: '500'
                  }}
                >
                  <option value="all">📚 Tous les cours</option>
                  <option value="active">✅ Cours actifs</option>
                  <option value="inactive">⏸️ Cours inactifs</option>
                </select>
              </div>
            </div>

            <div className="student-content-card">
              {activeTab === "all" ? (
                <>
                  {loading ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                      <p>Chargement des cours...</p>
                    </div>
                  ) : error ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                      <HiExclamationCircle style={{ fontSize: '4rem', color: '#ef4444', margin: '0 auto 1rem' }} />
                      <p style={{ fontSize: '1.1rem', color: '#ef4444', marginBottom: '0.5rem' }}>
                        Erreur de chargement
                      </p>
                      <p style={{ color: '#64748b', marginBottom: '1rem' }}>{error}</p>
                      <button
                        onClick={loadCourses}
                        style={{
                          padding: '0.75rem 1.5rem',
                          background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '500'
                        }}
                      >
                        <HiRefresh style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                        Réessayer
                      </button>
                    </div>
                  ) : filteredCourses.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                      <HiBookOpen style={{ fontSize: '4rem', color: '#cbd5e1', margin: '0 auto 1rem' }} />
                      <p style={{ fontSize: '1.1rem', color: '#64748b' }}>
                        {searchTerm || filterStatus !== "all" 
                          ? "Aucun cours ne correspond à votre recherche"
                          : "Aucun cours disponible pour le moment"}
                      </p>
                    </div>
                  ) : (
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                      gap: '1.25rem'
                    }}>
                      {filteredCourses.map((course, index) => {
                        const colors = [
                          { bg: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)', light: '#f3e8ff' },
                          { bg: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)', light: '#dbeafe' },
                          { bg: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)', light: '#d1fae5' },
                          { bg: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)', light: '#fef3c7' },
                          { bg: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)', light: '#fce7f3' },
                          { bg: 'linear-gradient(135deg, #06b6d4 0%, #22d3ee 100%)', light: '#cffafe' },
                        ];
                        const colorSet = colors[index % colors.length];
                        
                        return (
                          <div 
                            key={course.id} 
                            className="course-card-enhanced"
                            onClick={() => navigate(`/admin/courses/${course.id}`)}
                          >
                            <div className="course-card-header" style={{ background: colorSet.bg }}>
                              <div className="course-card-header-content">
                                <HiBookOpen className="course-header-icon" />
                                <span className="course-progress-badge-top">
                                  ID: {course.id}
                                </span>
                              </div>
                            </div>
                            
                            <div className="course-card-body">
                              <h3 className="course-card-title-enhanced">{course.title}</h3>
                              <p className="course-card-instructor">
                                <HiUser className="instructor-icon" />
                                {course.instructor_name || 'Enseignant non assigné'}
                              </p>
                              
                              {course.description && (
                                <p style={{ 
                                  fontSize: '0.85rem', 
                                  color: '#94a3b8',
                                  marginBottom: '1rem',
                                  lineHeight: '1.5',
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden'
                                }}>
                                  {course.description}
                                </p>
                              )}
                              
                              <div className="course-progress-section">
                                <div className="progress-header">
                                  <span className="progress-label">Statistiques</span>
                                  <span className="progress-value">{course.enrollmentCount || 0} inscrits</span>
                                </div>
                                <div style={{ 
                                  display: 'flex', 
                                  gap: '1rem', 
                                  fontSize: '0.8rem', 
                                  color: '#64748b',
                                  marginTop: '0.5rem'
                                }}>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <HiCalendar /> {formatDate(course.created_at)}
                                  </span>
                                </div>
                              </div>
                              
                              <div className="course-card-footer-enhanced">
                                <span className={`course-status-badge ${course.is_active ? 'completed' : 'not-started'}`}>
                                  {course.is_active ? "✓ Actif" : "⏸️ Inactif"}
                                </span>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                  <button 
                                    className="course-continue-btn-enhanced" 
                                    style={{ background: colorSet.bg, flex: 1 }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(`/admin/courses/${course.id}`);
                                    }}
                                  >
                                    <HiEye /> Voir détails
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openEditModal(course);
                                    }}
                                    style={{
                                      width: '2.5rem',
                                      height: '2.5rem',
                                      border: 'none',
                                      borderRadius: '8px',
                                      background: '#dbeafe',
                                      color: '#2563eb',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      transition: 'all 0.2s',
                                      fontSize: '1rem'
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.background = '#bfdbfe';
                                      e.currentTarget.style.transform = 'scale(1.05)';
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.background = '#dbeafe';
                                      e.currentTarget.style.transform = 'scale(1)';
                                    }}
                                    title="Modifier le cours"
                                  >
                                    <HiPencil />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteCourse(course);
                                    }}
                                    style={{
                                      width: '2.5rem',
                                      height: '2.5rem',
                                      border: 'none',
                                      borderRadius: '8px',
                                      background: '#fee2e2',
                                      color: '#dc2626',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      transition: 'all 0.2s',
                                      fontSize: '1rem'
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.background = '#fecaca';
                                      e.currentTarget.style.transform = 'scale(1.05)';
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.background = '#fee2e2';
                                      e.currentTarget.style.transform = 'scale(1)';
                                    }}
                                    title="Supprimer le cours"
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
                  )}
                </>
              ) : (
                <>
                  <div style={{ textAlign: 'center', padding: '3rem' }}>
                    <HiCog style={{ fontSize: '4rem', color: '#7c3aed', margin: '0 auto 1rem' }} />
                    <p style={{ fontSize: '1.1rem', color: '#64748b', marginBottom: '1.5rem' }}>
                      Fonctionnalités de gestion avancée
                    </p>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: '1rem',
                      maxWidth: '800px',
                      margin: '0 auto'
                    }}>
                      <button
                        onClick={openCreateModal}
                        style={{
                          padding: '1.5rem',
                          background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.5rem',
                          transition: 'transform 0.2s, box-shadow 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.3)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = 'none';
                        }}
                      >
                        <HiPlus size={24} />
                        Créer un cours
                        <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>Nouveau cours</span>
                      </button>
                      <button
                        onClick={() => navigate("/admin/statistics")}
                        style={{
                          padding: '1.5rem',
                          background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.5rem',
                          transition: 'transform 0.2s, box-shadow 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 8px 20px rgba(245, 158, 11, 0.3)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = 'none';
                        }}
                      >
                        <HiTrendingUp size={24} />
                        Statistiques
                        <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>Analytiques des cours</span>
                      </button>
                      <button
                        onClick={() => navigate("/admin/users")}
                        style={{
                          padding: '1.5rem',
                          background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.5rem',
                          transition: 'transform 0.2s, box-shadow 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 8px 20px rgba(59, 130, 246, 0.3)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = 'none';
                        }}
                      >
                        <HiUsers size={24} />
                        Gestion utilisateurs
                        <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>Enseignants & Étudiants</span>
                      </button>
                      <button
                        onClick={() => navigate("/admin/quiz")}
                        style={{
                          padding: '1.5rem',
                          background: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.5rem',
                          transition: 'transform 0.2s, box-shadow 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 8px 20px rgba(139, 92, 246, 0.3)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = 'none';
                        }}
                      >
                        <HiClipboardList size={24} />
                        Gestion des Quiz
                        <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>Tous les quiz</span>
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* PAGINATION */}
              {activeTab === "all" && pagination.totalPages > 1 && (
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
                    Affichage de {((pagination.currentPage - 1) * filters.limit) + 1} à {Math.min(pagination.currentPage * filters.limit, pagination.totalCourses)} sur {pagination.totalCourses} cours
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
            </div>
            
            <div className="student-content-card" style={{ marginTop: "1.5rem" }}>
              <h3 style={{ 
                fontSize: "1.1rem", 
                fontWeight: "600", 
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem"
              }}>
                💡 Conseils de gestion des cours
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
                  <span style={{ fontSize: "1.25rem" }}>📊</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Surveillez les statistiques d'inscription</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>👥</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Assurez-vous que chaque cours a un enseignant</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>📝</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Vérifiez régulièrement le contenu des cours</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>🎯</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Analysez les cours les plus populaires</p>
                </div>
              </div>
            </div>
            
      {/* AI Assistant Bubble */}
      <AIAssistantBubble />

      {/* MODAL DE SUPPRESSION */}
      {showDeleteModal && (
        <div 
          onClick={() => setShowDeleteModal(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
            boxSizing: 'border-box'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'white',
              borderRadius: '20px',
              width: '100%',
              maxWidth: '450px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              overflow: 'hidden'
            }}
          >
            {/* Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '20px 24px',
              borderBottom: '1px solid #e5e7eb',
              background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)'
            }}>
              <h2 style={{
                fontSize: '1.15rem',
                fontWeight: '700',
                color: 'white',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <HiTrash />
                Confirmer la suppression
              </h2>
              <button 
                onClick={() => setShowDeleteModal(false)}
                style={{
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  color: 'white',
                  fontSize: '1.5rem'
                }}
              >
                ×
              </button>
            </div>
            
            {/* Body */}
            <div style={{ padding: '24px', textAlign: 'center' }}>
              <div style={{
                width: '70px',
                height: '70px',
                background: '#fee2e2',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                color: '#dc2626',
                fontSize: '2rem'
              }}>
                <HiTrash />
              </div>
              
              <h3 style={{ 
                fontSize: '1.15rem', 
                fontWeight: '600', 
                color: '#1e293b',
                marginBottom: '8px'
              }}>
                Supprimer le cours
              </h3>
              
              <p style={{ 
                color: '#64748b', 
                marginBottom: '16px',
                lineHeight: '1.5'
              }}>
                Êtes-vous sûr de vouloir supprimer le cours <strong style={{ color: '#1e293b' }}>"{courseToDelete?.title}"</strong> ?
              </p>
              
              <div style={{
                background: '#fef3c7',
                border: '1px solid #fbbf24',
                borderRadius: '10px',
                padding: '12px 16px',
                textAlign: 'left'
              }}>
                <p style={{ 
                  color: '#92400e', 
                  fontSize: '0.85rem',
                  margin: 0,
                  fontWeight: '500',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px'
                }}>
                  <span>⚠️</span>
                  <span>Cette action est irréversible. Tous les contenus, inscriptions et données associées seront définitivement supprimés.</span>
                </p>
              </div>
            </div>
            
            {/* Footer */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px',
              padding: '16px 24px',
              borderTop: '1px solid #e5e7eb',
              background: '#f8fafc'
            }}>
              <button 
                onClick={() => setShowDeleteModal(false)}
                disabled={deleteLoading}
                style={{
                  padding: '12px 24px',
                  border: '2px solid #e2e8f0',
                  borderRadius: '10px',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  cursor: deleteLoading ? 'not-allowed' : 'pointer',
                  background: 'white',
                  color: '#475569'
                }}
              >
                Annuler
              </button>
              <button 
                onClick={confirmDeleteCourse}
                disabled={deleteLoading}
                style={{
                  padding: '12px 24px',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  cursor: deleteLoading ? 'not-allowed' : 'pointer',
                  background: deleteLoading ? '#fca5a5' : 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <HiTrash />
                {deleteLoading ? 'Suppression...' : 'Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE CRÉATION/MODIFICATION DE COURS */}
      {showCourseModal && (
        <div 
          onClick={closeCourseModal}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
            boxSizing: 'border-box'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'white',
              borderRadius: '20px',
              width: '100%',
              maxWidth: '600px',
              maxHeight: '85vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              overflow: 'hidden'
            }}
          >
            {/* Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '20px 24px',
              borderBottom: '1px solid #e5e7eb',
              background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
              flexShrink: 0
            }}>
              <h2 style={{
                fontSize: '1.25rem',
                fontWeight: '700',
                color: 'white',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <HiBookOpen />
                {editingCourse ? 'Modifier le cours' : 'Créer un nouveau cours'}
              </h2>
              <button 
                onClick={closeCourseModal}
                style={{
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  color: 'white',
                  fontSize: '1.5rem'
                }}
              >
                ×
              </button>
            </div>
            
            {/* Body avec scroll */}
            <div style={{ 
              padding: '24px',
              overflowY: 'auto',
              flex: 1
            }}>
              {/* Titre */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px', 
                  fontWeight: '600',
                  color: '#374151',
                  fontSize: '0.95rem'
                }}>
                  <span style={{ color: '#7c3aed' }}>●</span> Titre du cours *
                </label>
                <input
                  type="text"
                  value={courseFormData.title}
                  onChange={(e) => setCourseFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Ex: Introduction à JavaScript"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '10px',
                    fontSize: '1rem',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#7c3aed';
                    e.target.style.boxShadow = '0 0 0 3px rgba(124, 58, 237, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e2e8f0';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              {/* Description */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px', 
                  fontWeight: '600',
                  color: '#374151',
                  fontSize: '0.95rem'
                }}>
                  <span style={{ color: '#7c3aed' }}>●</span> Description
                </label>
                <textarea
                  value={courseFormData.description}
                  onChange={(e) => setCourseFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Décrivez le contenu et les objectifs du cours..."
                  rows={4}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '10px',
                    fontSize: '1rem',
                    outline: 'none',
                    resize: 'vertical',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#7c3aed';
                    e.target.style.boxShadow = '0 0 0 3px rgba(124, 58, 237, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e2e8f0';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              {/* Enseignant */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px', 
                  fontWeight: '600',
                  color: '#374151',
                  fontSize: '0.95rem'
                }}>
                  <span style={{ color: '#7c3aed' }}>●</span> Enseignant *
                </label>
                <select
                  value={courseFormData.teacherId}
                  onChange={(e) => setCourseFormData(prev => ({ ...prev, teacherId: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '10px',
                    fontSize: '1rem',
                    outline: 'none',
                    cursor: 'pointer',
                    background: 'white',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#7c3aed';
                    e.target.style.boxShadow = '0 0 0 3px rgba(124, 58, 237, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e2e8f0';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  <option value="">-- Sélectionner un enseignant --</option>
                  {teachers.map(teacher => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.firstName || teacher.first_name} {teacher.lastName || teacher.last_name} ({teacher.email})
                    </option>
                  ))}
                </select>
                {teachers.length === 0 && (
                  <p style={{ fontSize: '0.85rem', color: '#f59e0b', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <HiExclamationCircle /> Aucun enseignant disponible.
                  </p>
                )}
              </div>

              {/* Zone de fichiers */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px', 
                  fontWeight: '600',
                  color: '#374151',
                  fontSize: '0.95rem'
                }}>
                  <span style={{ color: '#7c3aed' }}>●</span> Fichiers du cours
                </label>
                
                <div
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    border: '2px dashed #cbd5e1',
                    borderRadius: '12px',
                    padding: '24px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: '#f8fafc'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#7c3aed';
                    e.currentTarget.style.background = '#f5f3ff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#cbd5e1';
                    e.currentTarget.style.background = '#f8fafc';
                  }}
                >
                  <div style={{
                    width: '50px',
                    height: '50px',
                    background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 12px'
                  }}>
                    <HiUpload style={{ fontSize: '1.5rem', color: 'white' }} />
                  </div>
                  <p style={{ color: '#374151', margin: '0 0 4px 0', fontWeight: '600' }}>
                    Cliquez pour ajouter des fichiers
                  </p>
                  <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.85rem' }}>
                    PDF, Documents, Images, Vidéos
                  </p>
                </div>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.mp4,.mp3,.zip"
                />

                {courseFiles.length > 0 && (
                  <div style={{ marginTop: '12px' }}>
                    <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '8px', fontWeight: '500' }}>
                      📎 {courseFiles.length} fichier(s) sélectionné(s)
                    </p>
                    <div style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      gap: '8px',
                      maxHeight: '120px',
                      overflowY: 'auto'
                    }}>
                      {courseFiles.map((file, index) => (
                        <div 
                          key={index}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 12px',
                            background: '#f1f5f9',
                            borderRadius: '8px',
                            fontSize: '0.9rem'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                            <HiDocument style={{ color: '#7c3aed', flexShrink: 0 }} />
                            <span style={{ 
                              color: '#374151', 
                              overflow: 'hidden', 
                              textOverflow: 'ellipsis', 
                              whiteSpace: 'nowrap'
                            }}>
                              {file.name}
                            </span>
                            <span style={{ color: '#94a3b8', fontSize: '0.8rem', flexShrink: 0 }}>
                              ({formatFileSize(file.size)})
                            </span>
                          </div>
                          <button
                            onClick={() => removeFile(index)}
                            style={{
                              background: '#fee2e2',
                              border: 'none',
                              cursor: 'pointer',
                              color: '#ef4444',
                              padding: '6px',
                              borderRadius: '6px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            <HiX />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Statut */}
              <div style={{
                background: '#f8fafc',
                padding: '16px',
                borderRadius: '10px',
                border: '1px solid #e2e8f0'
              }}>
                <label style={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  gap: '12px',
                  cursor: 'pointer'
                }}>
                  <input
                    type="checkbox"
                    checked={courseFormData.is_active}
                    onChange={(e) => setCourseFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                    style={{
                      width: '22px',
                      height: '22px',
                      cursor: 'pointer',
                      accentColor: '#7c3aed'
                    }}
                  />
                  <div>
                    <span style={{ fontWeight: '600', color: '#374151', display: 'block' }}>
                      Cours actif
                    </span>
                    <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                      Le cours sera visible pour les étudiants
                    </span>
                  </div>
                </label>
              </div>
            </div>
            
            {/* Footer */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px',
              padding: '16px 24px',
              borderTop: '1px solid #e5e7eb',
              background: '#f8fafc',
              flexShrink: 0
            }}>
              <button 
                onClick={closeCourseModal}
                disabled={savingCourse}
                style={{
                  padding: '12px 24px',
                  border: '2px solid #e2e8f0',
                  borderRadius: '10px',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  cursor: savingCourse ? 'not-allowed' : 'pointer',
                  background: 'white',
                  color: '#475569'
                }}
              >
                Annuler
              </button>
              <button 
                onClick={handleSaveCourse}
                disabled={savingCourse || !courseFormData.title.trim() || !courseFormData.teacherId}
                style={{
                  padding: '12px 24px',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  cursor: (savingCourse || !courseFormData.title.trim() || !courseFormData.teacherId) ? 'not-allowed' : 'pointer',
                  background: (savingCourse || !courseFormData.title.trim() || !courseFormData.teacherId) 
                    ? '#cbd5e1' 
                    : 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                {editingCourse ? <HiPencil /> : <HiPlus />}
                {savingCourse 
                  ? 'Enregistrement...' 
                  : editingCourse 
                    ? 'Modifier le cours' 
                    : 'Créer le cours'
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

