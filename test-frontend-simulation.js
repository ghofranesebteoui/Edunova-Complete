// Test de simulation du frontend pour identifier l'erreur de soumission
const axios = require("axios");

const API_URL = "http://localhost:5000/api";

// Simuler un token d'étudiant valide
const jwt = require("jsonwebtoken");

async function testFrontendSimulation() {
  try {
    console.log("🧪 Test de simulation frontend...\n");

    // 1. Récupérer un étudiant de test
    const mysql = require("mysql2/promise");
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "edunova",
    });

    const [students] = await connection.query(`
      SELECT u.id, u.email, u.first_name, u.last_name
      FROM users u
      WHERE u.role = 'etudiant'
      LIMIT 1
    `);

    if (students.length === 0) {
      console.log("❌ Aucun étudiant trouvé");
      return;
    }

    const student = students[0];
    console.log(`👤 Étudiant: ${student.first_name} ${student.last_name}`);

    // 2. Générer un token JWT valide
    const token = jwt.sign(
      {
        id: student.id,
        email: student.email,
        role: "etudiant",
      },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "1h" }
    );

    console.log("🔑 Token généré");

    // 3. Récupérer un quiz
    const [quizzes] = await connection.query(`
      SELECT a.id, a.title
      FROM assignments a
      WHERE a.type = 'quiz'
      LIMIT 1
    `);

    if (quizzes.length === 0) {
      console.log("❌ Aucun quiz trouvé");
      return;
    }

    const quiz = quizzes[0];
    console.log(`📝 Quiz: ${quiz.title} (ID: ${quiz.id})`);

    // 4. Supprimer toute soumission existante
    const [existing] = await connection.query(
      `
      SELECT id FROM assignment_submissions 
      WHERE assignment_id = ? AND student_id = ?
    `,
      [quiz.id, student.id]
    );

    if (existing.length > 0) {
      console.log("🗑️ Suppression de la soumission existante...");
      await connection.query(
        `DELETE FROM quiz_answers WHERE submission_id = ?`,
        [existing[0].id]
      );
      await connection.query(
        `DELETE FROM assignment_submissions WHERE id = ?`,
        [existing[0].id]
      );
    }

    await connection.end();

    // 5. Test de chargement du quiz via API (comme le frontend)
    console.log("\n🔍 Test de chargement du quiz via API...");
    try {
      const quizResponse = await axios.get(
        `${API_URL}/student/quizzes/${quiz.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("✅ Quiz chargé avec succès");
      console.log(`   - Titre: ${quizResponse.data.title}`);
      console.log(
        `   - Questions: ${quizResponse.data.questions?.length || 0}`
      );

      const quizData = quizResponse.data;

      if (!quizData.questions || quizData.questions.length === 0) {
        console.log("❌ Aucune question dans le quiz");
        return;
      }

      // 6. Préparer les réponses (comme le frontend)
      const answers = {};
      quizData.questions.forEach((question) => {
        switch (question.question_type) {
          case "multiple_choice":
            // Prendre la première option disponible
            const options = JSON.parse(question.options || "[]");
            answers[question.id] = options[0] || "Option A";
            break;
          case "true_false":
            answers[question.id] = "Vrai";
            break;
          case "short_answer":
            answers[question.id] = "Réponse test";
            break;
          default:
            answers[question.id] = "Test";
        }
      });

      console.log("\n📋 Réponses préparées:", answers);

      // 7. Test de soumission via API (exactement comme le frontend)
      console.log("\n📤 Test de soumission via API...");

      const submitResponse = await axios.post(
        `${API_URL}/student/quizzes/${quiz.id}/submit`,
        { answers },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("✅ Quiz soumis avec succès!");
      console.log(`   - Score: ${submitResponse.data.score}%`);
      console.log(`   - Message: ${submitResponse.data.message}`);
    } catch (apiError) {
      console.error("❌ Erreur API:", apiError.message);
      if (apiError.response) {
        console.error("   - Status:", apiError.response.status);
        console.error("   - Data:", apiError.response.data);
      } else if (apiError.request) {
        console.error("   - Pas de réponse du serveur");
      } else {
        console.error("   - Erreur de configuration:", apiError.message);
      }
    }

    console.log("\n✅ Test terminé!");
  } catch (error) {
    console.error("❌ Erreur générale:", error);
  }
}

// Charger les variables d'environnement
require("dotenv").config({ path: "./Backend/.env" });

testFrontendSimulation();
