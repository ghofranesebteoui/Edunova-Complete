const express = require("express");
const router = express.Router();
const {
  getStudentCourses,
  getStudentCourseById,
  startCourse,
  markContentComplete,
  getStudentQuestions,
  askQuestion,
  getStudentQuizzes,
  getQuizById,
  submitQuiz,
  getStudentBadges,
  getAvailableCourses,
  enrollInCourse,
  unenrollFromCourse,
  previewCourse,
} = require("./student.controller");

const authMiddleware = require("../../middlewares/authMiddleware");

router.use(authMiddleware);

// Middleware de vérification du rôle étudiant
const checkStudentRole = (req, res, next) => {
  if (req.user.role !== "etudiant" && req.user.role !== "admin") {
    return res.status(403).json({ message: "Accès refusé" });
  }
  next();
};

router.use(checkStudentRole);

router.get("/courses", getStudentCourses);
router.post("/courses/:id/start", startCourse);
router.get("/courses/available", getAvailableCourses);
router.get("/courses/:id/preview", previewCourse);
router.get("/courses/:id", getStudentCourseById);
router.post("/courses/:courseId/enroll", enrollInCourse);
router.delete("/courses/:courseId/enroll", unenrollFromCourse);
router.post("/courses/:id/contents/:contentId/complete", markContentComplete);
router.get("/questions", getStudentQuestions);
router.post("/questions", askQuestion);
router.get("/quizzes", getStudentQuizzes);
router.get("/quizzes/:id", getQuizById);
router.post("/quizzes/:id/submit", submitQuiz);
router.get("/badges", getStudentBadges);

module.exports = router;
