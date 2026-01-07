import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
};

// Services pour les étudiants
export const quizService = {
  // Récupérer tous les quiz disponibles
  getAll: async () => {
    const response = await axios.get(`${API_URL}/student/quizzes`, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  // Récupérer un quiz par ID
  getById: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/student/quizzes/${id}`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      console.error("Erreur lors du chargement du quiz:", error);
      if (error.response) {
        // Erreur de réponse du serveur
        throw new Error(
          error.response.data.message || "Erreur lors du chargement du quiz"
        );
      } else if (error.request) {
        // Erreur de réseau
        throw new Error("Erreur de connexion au serveur");
      } else {
        // Autre erreur
        throw new Error("Erreur inattendue lors du chargement");
      }
    }
  },

  // Soumettre un quiz
  submit: async (id, answers) => {
    try {
      const response = await axios.post(
        `${API_URL}/student/quizzes/${id}/submit`,
        { answers },
        { headers: getAuthHeader() }
      );
      return response.data;
    } catch (error) {
      console.error("Erreur lors de la soumission du quiz:", error);
      if (error.response) {
        // Erreur de réponse du serveur
        throw new Error(
          error.response.data.message || "Erreur lors de la soumission du quiz"
        );
      } else if (error.request) {
        // Erreur de réseau
        throw new Error("Erreur de connexion au serveur");
      } else {
        // Autre erreur
        throw new Error("Erreur inattendue lors de la soumission");
      }
    }
  },

  // Récupérer les badges de l'étudiant
  getBadges: async () => {
    const response = await axios.get(`${API_URL}/student/badges`, {
      headers: getAuthHeader(),
    });
    return response.data;
  },
};

// Services pour les enseignants
export const teacherQuizService = {
  // Récupérer tous les quiz de l'enseignant
  getAll: async () => {
    const response = await axios.get(`${API_URL}/assignments`, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  // Récupérer un quiz avec ses soumissions
  getById: async (id) => {
    const response = await axios.get(`${API_URL}/assignments/${id}`, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  // Créer un quiz
  create: async (quizData) => {
    const response = await axios.post(`${API_URL}/assignments`, quizData, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  // Mettre à jour un quiz
  update: async (id, quizData) => {
    const response = await axios.put(`${API_URL}/assignments/${id}`, quizData, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  // Supprimer un quiz
  delete: async (id) => {
    const response = await axios.delete(`${API_URL}/assignments/${id}`, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  // Voir les détails d'une soumission
  getSubmission: async (submissionId) => {
    const response = await axios.get(
      `${API_URL}/assignments/submissions/${submissionId}/grade`,
      { headers: getAuthHeader() }
    );
    return response.data;
  },
};
