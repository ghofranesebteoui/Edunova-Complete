const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const authMiddleware = require("../../middlewares/authmiddleware");
const adminMiddleware = require("../../middlewares/adminMiddleware");
const {
  getAdminStats,
  getPendingRegistrations,
  getRecentActivity,
  approveUser,
  rejectUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  toggleUserStatus,
  getAllCourses,
  getCourseCategories,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  uploadCourseContent,
  getAllQuizzes,
  getQuizById,
  getQuizStats,
  deleteQuiz,
  toggleQuizStatus,
  createQuiz,
  updateQuiz,
  getAllConversations,
  getAllUsersForMessaging,
  getConversationMessages,
  sendAdminMessage,
  createAdminConversation,
  markConversationAsRead,
} = require("./admin.controller");

// Configuration de multer pour l'upload de fichiers
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../../../uploads"));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
});

// Toutes les routes admin nécessitent une authentification et le rôle admin
router.use(authMiddleware);
router.use(adminMiddleware);

// Statistiques du dashboard admin
router.get("/stats", getAdminStats);

// Gestion des inscriptions en attente
router.get("/pending-registrations", getPendingRegistrations);
router.post("/approve-user/:userId", approveUser);
router.post("/reject-user/:userId", rejectUser);

// Activité récente du système
router.get("/recent-activity", getRecentActivity);

// Gestion des utilisateurs
router.get("/users", getAllUsers);
router.get("/users/:userId", getUserById);
router.put("/users/:userId", updateUser);
router.delete("/users/:userId", deleteUser);
router.post("/users/:userId/toggle-status", toggleUserStatus);

// Gestion des cours
router.get("/courses", getAllCourses);
router.get("/courses/categories", getCourseCategories);
router.post("/courses", createCourse);
router.get("/courses/:courseId", getCourseById);
router.put("/courses/:courseId", updateCourse);
router.delete("/courses/:courseId", deleteCourse);
router.post(
  "/courses/:courseId/contents",
  upload.single("file"),
  uploadCourseContent
);

// Gestion des quiz
router.get("/quizzes", getAllQuizzes);
router.get("/quizzes/stats", getQuizStats);
router.post("/quizzes", createQuiz);
router.get("/quizzes/:quizId", getQuizById);
router.put("/quizzes/:quizId", updateQuiz);
router.delete("/quizzes/:quizId", deleteQuiz);
router.post("/quizzes/:quizId/toggle-status", toggleQuizStatus);

// Gestion de la messagerie
router.get("/conversations", getAllConversations);
router.get("/users-for-messaging", getAllUsersForMessaging);
router.get("/conversations/:conversationId/messages", getConversationMessages);
router.post("/messages", sendAdminMessage);
router.post("/conversations", createAdminConversation);
router.put("/conversations/:conversationId/read", markConversationAsRead);

module.exports = router;
