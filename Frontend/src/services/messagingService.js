const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const getToken = () => {
  try {
    let token = localStorage.getItem("token");
    if (!token) {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const user = JSON.parse(userStr);
        token = user.token;
      }
    }
    return token;
  } catch (err) {
    console.error("Erreur récupération token:", err);
    return null;
  }
};

export const messagingService = {
  // Récupérer toutes les conversations
  async getConversations() {
    const token = getToken();
    if (!token) throw new Error("Non authentifié");

    const res = await fetch(`${API_URL}/messaging/conversations`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) throw new Error("Erreur chargement conversations");
    const conversations = await res.json();
    
    // Ajouter une conversation avec l'admin par défaut si elle n'existe pas
    const adminConversation = await this.ensureAdminConversation();
    
    // Vérifier si une conversation avec l'admin existe déjà
    const hasAdminConv = conversations.some(conv => 
      conv.first_name === 'Admin' && conv.last_name === 'eduNova'
    );
    
    if (!hasAdminConv && adminConversation) {
      // Ajouter la conversation admin en haut de la liste
      conversations.unshift(adminConversation);
    }
    
    return conversations;
  },

  // S'assurer qu'une conversation avec l'admin existe
  async ensureAdminConversation() {
    try {
      const token = getToken();
      if (!token) return null;

      // Récupérer les informations de l'utilisateur connecté
      const userStr = localStorage.getItem("user");
      if (!userStr) return null;
      
      const user = JSON.parse(userStr);
      
      // Ne pas créer de conversation admin pour les admins eux-mêmes
      if (user.role === 'admin') return null;

      console.log("🔍 Vérification conversation admin existante...");

      // Vérifier si une conversation avec l'admin existe déjà
      const res = await fetch(`${API_URL}/messaging/admin-conversation`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (res.ok) {
        const adminConv = await res.json();
        console.log("✅ Conversation admin existante trouvée:", adminConv);
        
        // Vérifier que la conversation a un ID valide
        if (adminConv && adminConv.id) {
          return adminConv;
        } else {
          console.log("⚠️ Conversation admin sans ID valide");
          return null;
        }
      } else if (res.status === 404) {
        console.log("ℹ️ Aucune conversation admin existante (404)");
        return null;
      } else {
        console.error("❌ Erreur lors de la vérification:", res.status);
        return null;
      }

    } catch (error) {
      console.error("❌ Erreur vérification conversation admin:", error);
      return null;
    }
  },

  // Récupérer les enseignants des cours de l'étudiant
  async getMyTeachers() {
    const token = getToken();
    if (!token) throw new Error("Non authentifié");

    const res = await fetch(`${API_URL}/messaging/my-teachers`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) throw new Error("Erreur chargement enseignants");
    return res.json();
  },

  // Récupérer les messages d'une conversation
  async getMessages(conversationId) {
    const token = getToken();
    if (!token) throw new Error("Non authentifié");

    // Vérifier que l'ID de conversation est valide
    if (!conversationId || conversationId === null || conversationId === 'null') {
      console.warn("⚠️ Tentative de récupération de messages avec ID invalide:", conversationId);
      return [];
    }

    const res = await fetch(
      `${API_URL}/messaging/conversations/${conversationId}/messages`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!res.ok) throw new Error("Erreur chargement messages");
    return res.json();
  },

  // Envoyer un message
  async sendMessage(conversationId, receiverId, message) {
    const token = getToken();
    if (!token) throw new Error("Non authentifié");

    const res = await fetch(`${API_URL}/messaging/messages`, {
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

    if (!res.ok) throw new Error("Erreur envoi message");
    return res.json();
  },

  // Créer une nouvelle conversation
  async createConversation(teacherId, studentId = null, courseId = null) {
    const token = getToken();
    if (!token) throw new Error("Non authentifié");

    const body = { course_id: courseId };
    if (teacherId) body.teacher_id = teacherId;
    if (studentId) body.student_id = studentId;

    const res = await fetch(`${API_URL}/messaging/conversations`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) throw new Error("Erreur création conversation");
    return res.json();
  },

  // Créer une nouvelle conversation avec l'admin
  async createAdminConversation() {
    try {
      const token = getToken();
      if (!token) throw new Error("Non authentifié");

      console.log("🆕 Création conversation admin...");

      const res = await fetch(`${API_URL}/messaging/admin-conversation`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: "Bonjour ! J'aimerais vous contacter."
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Erreur création conversation admin");
      }
      
      const result = await res.json();
      console.log("✅ Conversation admin créée:", result);
      
      // Vérifier que la conversation créée a un ID valide
      if (!result || !result.id) {
        throw new Error("Conversation créée sans ID valide");
      }
      
      return result;
    } catch (error) {
      console.error("❌ Erreur création conversation admin:", error);
      throw error;
    }
  },
  async markAsRead(conversationId) {
    const token = getToken();
    if (!token) throw new Error("Non authentifié");

    const res = await fetch(
      `${API_URL}/messaging/conversations/${conversationId}/read`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!res.ok) throw new Error("Erreur marquage lecture");
    return res.json();
  },
};
