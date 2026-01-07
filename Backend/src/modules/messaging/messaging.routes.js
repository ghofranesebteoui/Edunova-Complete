const express = require("express");
const router = express.Router();
const messagingController = require("./messaging.controller");
const authenticate = require("../../middlewares/authmiddleware");

// Toutes les routes nécessitent l'authentification
router.use(authenticate);

// Récupérer toutes les conversations (enseignant ou étudiant)
router.get("/conversations", messagingController.getTeacherConversations);

// Récupérer les enseignants des cours de l'étudiant
router.get("/my-teachers", messagingController.getMyTeachers);

// Récupérer les messages d'une conversation
router.get(
  "/conversations/:conversationId/messages",
  messagingController.getConversationMessages
);

// Envoyer un message
router.post("/messages", messagingController.sendMessage);

// Créer une nouvelle conversation
router.post("/conversations", messagingController.createConversation);

// Marquer une conversation comme lue
router.put(
  "/conversations/:conversationId/read",
  messagingController.markAsRead
);

// Récupérer ou créer une conversation avec l'admin
router.get("/admin-conversation", messagingController.getAdminConversation);
router.post("/admin-conversation", messagingController.createAdminConversation);

module.exports = router;
