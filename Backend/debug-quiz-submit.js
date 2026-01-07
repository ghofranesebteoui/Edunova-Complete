require("dotenv").config();
const axios = require("axios");

const API_URL = "http://localhost:5000/api";

// Token d'un étudiant (Khrishu Robinson)
const STUDENT_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MjIsImVtYWlsIjoia2hyaXNodTk5OUBnbWFpbC5jb20iLCJyb2xlIjoic3R1ZGVudCIsImlhdCI6MTc2NzcyOTU0NCwiZXhwIjoxNzY3ODE1OTQ0fQ.Ej7Ej7Ej7Ej7Ej7Ej7Ej7Ej7Ej7Ej7Ej7Ej7Ej7E";

async function debugQuizSubmit() {
  console.log("🧪 Debug de soumission de quiz...\n");

  try {
    // 1. Test de connexion au serveur
    console.log("1️⃣ Test de connexion au serveur...");
    const healthResponse = await axios.get("http://localhost:5000/health");
    console.log("✅ Serveur OK:", healthResponse.data.message);

    // 2. Test d'authentification
    console.log("\n2️⃣ Test d'authentification...");
    const authHeaders = { Authorization: `Bearer ${STUDENT_TOKEN}` };

    try {
      const profileResponse = await axios.get(`${API_URL}/profile/me`, {
        headers: authHeaders,
      });
      console.log(
        "✅ Auth OK:",
        profileResponse.data.first_name,
        profileResponse.data.last_name
      );
    } catch (authError) {
      console.log(
        "❌ Erreur auth:",
        authError.response?.data || authError.message
      );
      return;
    }

    // 3. Test de récupération des quiz
    console.log("\n3️⃣ Test de récupération des quiz...");
    const quizzesResponse = await axios.get(`${API_URL}/student/quizzes`, {
      headers: authHeaders,
    });
    console.log("✅ Quiz trouvés:", quizzesResponse.data.length);

    if (quizzesResponse.data.length === 0) {
      console.log("❌ Aucun quiz disponible");
      return;
    }

    const firstQuiz = quizzesResponse.data[0];
    console.log("📝 Premier quiz:", firstQuiz.title, "- ID:", firstQuiz.id);

    // 4. Test de récupération d'un quiz spécifique
    console.log("\n4️⃣ Test de récupération du quiz spécifique...");
    const quizResponse = await axios.get(
      `${API_URL}/student/quizzes/${firstQuiz.id}`,
      { headers: authHeaders }
    );
    console.log("✅ Quiz chargé:", quizResponse.data.title);
    console.log("❓ Questions:", quizResponse.data.questions?.length || 0);

    if (
      !quizResponse.data.questions ||
      quizResponse.data.questions.length === 0
    ) {
      console.log("❌ Aucune question trouvée");
      return;
    }

    // 5. Préparer les réponses
    console.log("\n5️⃣ Préparation des réponses...");
    const answers = {};
    quizResponse.data.questions.forEach((question, index) => {
      console.log(`Question ${index + 1}: ${question.question_text}`);
      console.log(`Type: ${question.question_type}`);

      if (question.question_type === "multiple_choice") {
        const options = JSON.parse(question.options || "[]");
        answers[question.id] = options[0]; // Première option
        console.log(`Réponse: ${options[0]}`);
      } else if (question.question_type === "true_false") {
        answers[question.id] = "Vrai";
        console.log(`Réponse: Vrai`);
      } else if (question.question_type === "short_answer") {
        answers[question.id] = "Test réponse";
        console.log(`Réponse: Test réponse`);
      }
    });

    console.log("\n📋 Réponses préparées:", answers);

    // 6. Test de soumission
    console.log("\n6️⃣ Test de soumission...");
    const submitResponse = await axios.post(
      `${API_URL}/student/quizzes/${firstQuiz.id}/submit`,
      { answers },
      { headers: authHeaders }
    );

    console.log("✅ Soumission réussie!");
    console.log("📊 Résultat:", {
      score: submitResponse.data.score + "%",
      points: `${submitResponse.data.totalScore}/${submitResponse.data.totalPoints}`,
      badges: submitResponse.data.badges?.length || 0,
    });
  } catch (error) {
    console.error("\n❌ ERREUR:", error.message);

    if (error.response) {
      console.error("Status:", error.response.status);
      console.error("Data:", error.response.data);
      console.error("Headers:", error.response.headers);
    } else if (error.request) {
      console.error("Pas de réponse du serveur");
      console.error("Request:", error.request);
    } else {
      console.error("Erreur de configuration:", error.message);
    }
  }
}

// Générer un token étudiant valide
async function generateStudentToken() {
  try {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: "khrishu999@gmail.com",
      password: "123456",
    });

    console.log("🔑 Token étudiant généré:");
    console.log(response.data.token);
    return response.data.token;
  } catch (error) {
    console.error(
      "❌ Erreur génération token:",
      error.response?.data || error.message
    );
    return null;
  }
}

async function main() {
  console.log("🔑 Génération du token étudiant...");
  const token = await generateStudentToken();

  if (token) {
    // Remplacer le token dans le script
    const newToken = token;
    console.log("\n" + "=".repeat(50));

    // Relancer le debug avec le bon token
    const authHeaders = { Authorization: `Bearer ${newToken}` };

    try {
      console.log("🧪 Debug de soumission de quiz avec token valide...\n");

      // Test direct de soumission
      const quizzesResponse = await axios.get(`${API_URL}/student/quizzes`, {
        headers: authHeaders,
      });

      if (quizzesResponse.data.length > 0) {
        const quiz = quizzesResponse.data[0];
        console.log("📝 Quiz sélectionné:", quiz.title);

        // Récupérer les détails
        const quizDetails = await axios.get(
          `${API_URL}/student/quizzes/${quiz.id}`,
          { headers: authHeaders }
        );

        if (
          quizDetails.data.questions &&
          quizDetails.data.questions.length > 0
        ) {
          const answers = {};
          quizDetails.data.questions.forEach((q) => {
            if (q.question_type === "true_false") {
              answers[q.id] = "Vrai";
            } else if (q.question_type === "multiple_choice") {
              const options = JSON.parse(q.options || "[]");
              answers[q.id] = options[0];
            } else {
              answers[q.id] = "Test";
            }
          });

          console.log("📋 Réponses:", answers);

          // Soumission
          const result = await axios.post(
            `${API_URL}/student/quizzes/${quiz.id}/submit`,
            { answers },
            { headers: authHeaders }
          );

          console.log("✅ SUCCÈS! Score:", result.data.score + "%");
        }
      }
    } catch (err) {
      console.error("❌ ERREUR FINALE:", err.response?.data || err.message);
    }
  }
}

main();
