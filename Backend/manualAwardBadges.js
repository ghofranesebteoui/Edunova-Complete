const { pool } = require("./src/config/db");

async function manualAwardBadges() {
  const connection = await pool.getConnection();

  try {
    console.log("🔧 Attribution manuelle des badges...\n");

    // Récupérer la dernière soumission
    const [submissions] = await connection.query(
      "SELECT * FROM assignment_submissions ORDER BY submitted_at DESC LIMIT 1"
    );

    if (submissions.length === 0) {
      console.log("❌ Aucune soumission trouvée");
      process.exit();
    }

    const submission = submissions[0];
    console.log("📝 Soumission trouvée:");
    console.log(`- ID: ${submission.id}`);
    console.log(`- Étudiant ID: ${submission.student_id}`);
    console.log(`- Quiz ID: ${submission.assignment_id}`);
    console.log(`- Score: ${submission.score}%\n`);

    // Compter les quiz complétés
    const [quizCount] = await connection.query(
      `SELECT COUNT(*) as count FROM assignment_submissions 
       WHERE student_id = ? AND status = 'graded'`,
      [submission.student_id]
    );

    const completedQuizzes = quizCount[0].count;
    console.log(`📊 Quiz complétés: ${completedQuizzes}\n`);

    // Récupérer tous les badges
    const [badges] = await connection.query("SELECT * FROM badges");
    console.log(`📛 Badges disponibles: ${badges.length}\n`);

    let badgesAwarded = 0;

    for (const badge of badges) {
      let shouldAward = false;
      let reason = "";

      console.log(`\n🔍 Vérification du badge: ${badge.name}`);
      console.log(`   Type: ${badge.criteria_type}`);
      console.log(`   Valeur requise: ${badge.criteria_value}`);

      if (badge.criteria_type === "quiz_completion") {
        shouldAward = completedQuizzes >= badge.criteria_value;
        reason = `${completedQuizzes} quiz complétés ${
          shouldAward ? "≥" : "<"
        } ${badge.criteria_value}`;

        if (shouldAward) {
          // Vérifier si déjà attribué
          const [existing] = await connection.query(
            "SELECT id FROM student_badges WHERE student_id = ? AND badge_id = ?",
            [submission.student_id, badge.id]
          );

          if (existing.length > 0) {
            shouldAward = false;
            reason += " (déjà attribué)";
          }
        }
      } else if (badge.criteria_type === "quiz_score") {
        const scorePercentage = parseFloat(submission.score);
        shouldAward = scorePercentage >= badge.criteria_value;
        reason = `Score ${scorePercentage}% ${shouldAward ? "≥" : "<"} ${
          badge.criteria_value
        }%`;
      }

      console.log(
        `   Résultat: ${shouldAward ? "✅ ATTRIBUÉ" : "❌ Non attribué"}`
      );
      console.log(`   Raison: ${reason}`);

      if (shouldAward) {
        await connection.query(
          `INSERT INTO student_badges (student_id, badge_id, quiz_id, earned_at)
           VALUES (?, ?, ?, NOW())`,
          [submission.student_id, badge.id, submission.assignment_id]
        );
        badgesAwarded++;
        console.log(`   ✅ Badge attribué avec succès!`);
      }
    }

    console.log(`\n\n🎉 Total de badges attribués: ${badgesAwarded}`);

    // Afficher les badges de l'étudiant
    const [studentBadges] = await connection.query(
      `SELECT b.*, sb.earned_at
       FROM student_badges sb
       JOIN badges b ON sb.badge_id = b.id
       WHERE sb.student_id = ?`,
      [submission.student_id]
    );

    console.log(`\n🏆 Badges de l'étudiant (${studentBadges.length}):`);
    console.table(studentBadges);
  } catch (error) {
    console.error("❌ Erreur:", error);
  } finally {
    connection.release();
    process.exit();
  }
}

manualAwardBadges();
