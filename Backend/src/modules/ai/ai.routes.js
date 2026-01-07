const express = require("express");
const router = express.Router();
const aiController = require("./ai.controller");
const authMiddleware = require("../../middlewares/authmiddleware");

// Route pour générer des flashcards basées sur le contenu du cours
router.post(
  "/generate-flashcards",
  authMiddleware,
  aiController.generateFlashcards
);

// Route pour générer un résumé basé sur le contenu du cours
router.post("/generate-summary", authMiddleware, aiController.generateSummary);

module.exports = router;
