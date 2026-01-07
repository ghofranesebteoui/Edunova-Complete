const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// Fonction helper pour déterminer le type de fichier
function getFileType(filename) {
  const ext = filename.split(".").pop().toLowerCase();
  const typeMap = {
    pdf: "pdf",
    doc: "document",
    docx: "document",
    ppt: "presentation",
    pptx: "presentation",
    xls: "spreadsheet",
    xlsx: "spreadsheet",
    jpg: "image",
    jpeg: "image",
    png: "image",
    gif: "image",
    mp4: "video",
    avi: "video",
    mov: "video",
    mp3: "audio",
    wav: "audio",
    zip: "archive",
    rar: "archive",
  };
  return typeMap[ext] || "document";
}

class AdminService {
  // Récupérer les statistiques du dashboard admin
  async getStats() {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(`${API_BASE_URL}/admin/stats`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.error || "Erreur lors de la récupération des statistiques"
        );
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.getStats:", error);
      throw error;
    }
  }

  // Récupérer les inscriptions en attente
  async getPendingRegistrations() {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/pending-registrations`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.error || "Erreur lors de la récupération des inscriptions"
        );
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.getPendingRegistrations:", error);
      throw error;
    }
  }

  // Récupérer l'activité récente
  async getRecentActivity() {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(`${API_BASE_URL}/admin/recent-activity`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.error || "Erreur lors de la récupération de l'activité"
        );
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.getRecentActivity:", error);
      throw error;
    }
  }

  // Approuver un utilisateur
  async approveUser(userId) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/approve-user/${userId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors de l'approbation");
      }

      return data;
    } catch (error) {
      console.error("Erreur AdminService.approveUser:", error);
      throw error;
    }
  }

  // Rejeter un utilisateur
  async rejectUser(userId) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/reject-user/${userId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors du rejet");
      }

      return data;
    } catch (error) {
      console.error("Erreur AdminService.rejectUser:", error);
      throw error;
    }
  }

  // ==================== GESTION DES UTILISATEURS ====================

  // Récupérer tous les utilisateurs avec filtres et pagination
  async getAllUsers(params = {}) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const queryParams = new URLSearchParams(params).toString();
      const url = `${API_BASE_URL}/admin/users${
        queryParams ? `?${queryParams}` : ""
      }`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.error || "Erreur lors de la récupération des utilisateurs"
        );
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.getAllUsers:", error);
      throw error;
    }
  }

  // Récupérer un utilisateur par ID
  async getUserById(userId) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.error || "Erreur lors de la récupération de l'utilisateur"
        );
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.getUserById:", error);
      throw error;
    }
  }

  // Mettre à jour un utilisateur
  async updateUser(userId, userData) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors de la mise à jour");
      }

      return data;
    } catch (error) {
      console.error("Erreur AdminService.updateUser:", error);
      throw error;
    }
  }

  // Supprimer un utilisateur
  async deleteUser(userId) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors de la suppression");
      }

      return data;
    } catch (error) {
      console.error("Erreur AdminService.deleteUser:", error);
      throw error;
    }
  }

  // Activer/Désactiver un utilisateur
  async toggleUserStatus(userId) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/users/${userId}/toggle-status`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors du changement de statut");
      }

      return data;
    } catch (error) {
      console.error("Erreur AdminService.toggleUserStatus:", error);
      throw error;
    }
  }

  // ==================== GESTION DES COURS ====================

  // Récupérer tous les cours avec filtres et pagination
  async getAllCourses(params = {}) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const queryParams = new URLSearchParams(params).toString();
      const url = `${API_BASE_URL}/admin/courses${
        queryParams ? `?${queryParams}` : ""
      }`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.error || "Erreur lors de la récupération des cours"
        );
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.getAllCourses:", error);
      throw error;
    }
  }

  // Récupérer les catégories de cours
  async getCourseCategories() {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(`${API_BASE_URL}/admin/courses/categories`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.error || "Erreur lors de la récupération des catégories"
        );
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.getCourseCategories:", error);
      throw error;
    }
  }

  // Récupérer un cours par ID
  async getCourseById(courseId) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/courses/${courseId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.error || "Erreur lors de la récupération du cours"
        );
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.getCourseById:", error);
      throw error;
    }
  }

  // Supprimer un cours
  async deleteCourse(courseId) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/courses/${courseId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors de la suppression du cours");
      }

      return data;
    } catch (error) {
      console.error("Erreur AdminService.deleteCourse:", error);
      throw error;
    }
  }

  // Créer un nouveau cours
  async createCourse(courseData) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(`${API_BASE_URL}/admin/courses`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(courseData),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors de la création du cours");
      }

      return data;
    } catch (error) {
      console.error("Erreur AdminService.createCourse:", error);
      throw error;
    }
  }

  // Mettre à jour un cours
  async updateCourse(courseId, courseData) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/courses/${courseId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(courseData),
        }
      );

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors de la mise à jour du cours");
      }

      return data;
    } catch (error) {
      console.error("Erreur AdminService.updateCourse:", error);
      throw error;
    }
  }

  // Uploader un fichier pour un cours
  async uploadCourseFile(courseId, file) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", file.name);
      formData.append("type", getFileType(file.name));

      const response = await fetch(
        `${API_BASE_URL}/admin/courses/${courseId}/contents`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors de l'upload du fichier");
      }

      return data;
    } catch (error) {
      console.error("Erreur AdminService.uploadCourseFile:", error);
      throw error;
    }
  }

  // ==================== GESTION DES QUIZ ====================

  // Récupérer tous les quiz avec filtres et pagination
  async getAllQuizzes(params = {}) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const queryParams = new URLSearchParams(params).toString();
      const url = `${API_BASE_URL}/admin/quizzes${
        queryParams ? `?${queryParams}` : ""
      }`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.error || "Erreur lors de la récupération des quiz"
        );
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.getAllQuizzes:", error);
      throw error;
    }
  }

  // Récupérer un quiz par ID
  async getQuizById(quizId) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(`${API_BASE_URL}/admin/quizzes/${quizId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors de la récupération du quiz");
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.getQuizById:", error);
      throw error;
    }
  }

  // Récupérer les statistiques des quiz
  async getQuizStats() {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(`${API_BASE_URL}/admin/quizzes/stats`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.error ||
            "Erreur lors de la récupération des statistiques des quiz"
        );
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.getQuizStats:", error);
      throw error;
    }
  }

  // Supprimer un quiz
  async deleteQuiz(quizId) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(`${API_BASE_URL}/admin/quizzes/${quizId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors de la suppression du quiz");
      }

      return data;
    } catch (error) {
      console.error("Erreur AdminService.deleteQuiz:", error);
      throw error;
    }
  }

  // Activer/Désactiver un quiz
  async toggleQuizStatus(quizId) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/quizzes/${quizId}/toggle-status`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors du changement de statut");
      }

      return data;
    } catch (error) {
      console.error("Erreur AdminService.toggleQuizStatus:", error);
      throw error;
    }
  }

  // Créer un quiz (admin)
  async createQuiz(quizData) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(`${API_BASE_URL}/admin/quizzes`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(quizData),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors de la création du quiz");
      }

      return data;
    } catch (error) {
      console.error("Erreur AdminService.createQuiz:", error);
      throw error;
    }
  }

  // Mettre à jour un quiz (admin)
  async updateQuiz(quizId, quizData) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(`${API_BASE_URL}/admin/quizzes/${quizId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(quizData),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors de la mise à jour du quiz");
      }

      return data;
    } catch (error) {
      console.error("Erreur AdminService.updateQuiz:", error);
      throw error;
    }
  }
  // ==================== GESTION DE LA MESSAGERIE ====================

  // Récupérer toutes les conversations pour l'admin
  async getAllConversations(params = {}) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const queryParams = new URLSearchParams(params).toString();
      const url = `${API_BASE_URL}/admin/conversations${
        queryParams ? `?${queryParams}` : ""
      }`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.error || "Erreur lors de la récupération des conversations"
        );
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.getAllConversations:", error);
      throw error;
    }
  }

  // Récupérer tous les utilisateurs pour créer une conversation
  async getAllUsersForMessaging(params = {}) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const queryParams = new URLSearchParams(params).toString();
      const url = `${API_BASE_URL}/admin/users-for-messaging${
        queryParams ? `?${queryParams}` : ""
      }`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.error || "Erreur lors de la récupération des utilisateurs"
        );
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.getAllUsersForMessaging:", error);
      throw error;
    }
  }

  // Récupérer les messages d'une conversation
  async getConversationMessages(conversationId) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/conversations/${conversationId}/messages`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.error || "Erreur lors de la récupération des messages"
        );
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.getConversationMessages:", error);
      throw error;
    }
  }

  // Envoyer un message en tant qu'admin
  async sendAdminMessage(conversationId, receiverId, message) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(`${API_BASE_URL}/admin/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          conversation_id: conversationId,
          receiver_id: receiverId,
          message,
        }),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors de l'envoi du message");
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.sendAdminMessage:", error);
      throw error;
    }
  }

  // Créer une nouvelle conversation en tant qu'admin
  async createAdminConversation(userId, message) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(`${API_BASE_URL}/admin/conversations`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          message,
        }),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.error || "Erreur lors de la création de la conversation"
        );
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.createAdminConversation:", error);
      throw error;
    }
  }

  // Marquer une conversation comme lue
  async markConversationAsRead(conversationId) {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/conversations/${conversationId}/read`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Erreur lors du marquage comme lu");
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.markConversationAsRead:", error);
      throw error;
    }
  }

  // Récupérer les statistiques de messagerie
  async getMessagingStats() {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const response = await fetch(`${API_BASE_URL}/admin/messaging/stats`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          data.error || "Erreur lors de la récupération des statistiques"
        );
      }

      return data.data;
    } catch (error) {
      console.error("Erreur AdminService.getMessagingStats:", error);
      throw error;
    }
  }
}

export default new AdminService();
