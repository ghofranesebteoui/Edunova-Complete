const express = require("express");
const router = express.Router();
const { getCourseQuestions, answerQuestion } = require("./teacher.controller");

const authMiddleware = require("../../middlewares/authMiddleware");

router.use(authMiddleware);

// Middleware de vérification du rôle enseignant/admin
const checkTeacherRole = (req, res, next) => {
  if (req.user.role !== "enseignant" && req.user.role !== "admin") {
    return res.status(403).json({ message: "Accès refusé" });
  }
  next();
};

router.use(checkTeacherRole);

// Routes pour les questions
router.get("/questions", getCourseQuestions);
router.post("/questions/:questionId/answer", answerQuestion);

module.exports = router;
