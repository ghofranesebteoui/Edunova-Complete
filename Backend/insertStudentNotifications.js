/**
 * Script pour ajouter des notifications de test pour les étudiants
 */

const { pool } = require("./src/config/db");

async function insertStudentNotifications() {
  try {
    // Récupérer tous les étudiants
    const [students] = await pool.query(`
      SELECT id, first_name, last_name, email 
      FROM users 
      WHERE role = 'etudiant' OR role = 'student'
    `);

    console.log(`Trouvé ${students.length} étudiant(s)`);

    for (const student of students) {
      console.log(
        `\nAjout de notifications pour ${student.first_name} ${student.last_name} (${student.email})`
      );

      // Supprimer les anciennes notifications de démo
      await pool.query("DELETE FROM notifications WHERE user_id = ?", [
        student.id,
      ]);

      // Insérer des notifications personnalisées
      const notifications = [
        {
          type: "info",
          title: "Nouveau contenu disponible",
          message:
            'Un nouveau module a été ajouté au cours "Développement Web Avancé"',
          is_read: false,
          created_at: "DATE_SUB(NOW(), INTERVAL 10 MINUTE)",
        },
        {
          type: "warning",
          title: "Devoir à rendre",
          message: 'Le devoir "Projet JavaScript" doit être rendu dans 2 jours',
          is_read: false,
          created_at: "DATE_SUB(NOW(), INTERVAL 30 MINUTE)",
        },
        {
          type: "success",
          title: "Résultat de quiz",
          message: 'Vous avez obtenu 90% au quiz "HTML & CSS Basics"',
          is_read: false,
          created_at: "DATE_SUB(NOW(), INTERVAL 2 HOUR)",
        },
        {
          type: "info",
          title: "Message de l'enseignant",
          message: "Ghofrane Sebteoui vous a envoyé un message",
          is_read: false,
          created_at: "DATE_SUB(NOW(), INTERVAL 5 HOUR)",
        },
        {
          type: "info",
          title: "Examen programmé",
          message: "Examen final de JavaScript le 15 janvier à 09h00",
          is_read: true,
          created_at: "DATE_SUB(NOW(), INTERVAL 1 DAY)",
        },
        {
          type: "success",
          title: "Badge obtenu",
          message:
            'Félicitations ! Vous avez obtenu le badge "Premier Quiz Réussi"',
          is_read: true,
          created_at: "DATE_SUB(NOW(), INTERVAL 2 DAY)",
        },
        {
          type: "info",
          title: "Nouveau cours disponible",
          message:
            'Le cours "Python pour l\'Analyse de Données" est maintenant disponible',
          is_read: true,
          created_at: "DATE_SUB(NOW(), INTERVAL 3 DAY)",
        },
      ];

      for (const notif of notifications) {
        await pool.query(
          `
          INSERT INTO notifications (user_id, type, title, message, is_read, created_at)
          VALUES (?, ?, ?, ?, ?, ${notif.created_at})
        `,
          [student.id, notif.type, notif.title, notif.message, notif.is_read]
        );
      }

      console.log(`  ✓ ${notifications.length} notifications ajoutées`);
    }

    console.log("\n✅ Notifications ajoutées avec succès !");
    process.exit(0);
  } catch (error) {
    console.error("Erreur:", error);
    process.exit(1);
  }
}

insertStudentNotifications();
