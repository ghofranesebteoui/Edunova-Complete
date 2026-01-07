require('dotenv').config();
const mysql = require('mysql2/promise');

// Prénoms et noms
const FIRST_NAMES = [
  'Ahmed', 'Fatima', 'Mohamed', 'Amira', 'Youssef', 'Salma', 'Omar', 'Nour',
  'Ali', 'Leila', 'Karim', 'Yasmine', 'Mehdi', 'Sara', 'Rami', 'Hiba',
  'Tarek', 'Ines', 'Bilal', 'Marwa', 'Sami', 'Dalia', 'Fares', 'Lina'
];

const LAST_NAMES = [
  'Ben Ali', 'Trabelsi', 'Gharbi', 'Mansour', 'Khelifi', 'Bouazizi',
  'Hamdi', 'Jebali', 'Maaloul', 'Sassi', 'Dridi', 'Karoui', 'Mejri'
];

function formatDate(date) {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

async function addNewStudentsThisMonth(numStudents = 15) {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'edunova'
  });

  try {
    console.log(`🆕 Ajout de ${numStudents} nouveaux étudiants ce mois-ci...\n`);

    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const daysInMonth = now.getDate();
    
    const newStudents = [];

    // Créer les nouveaux étudiants
    for (let i = 0; i < numStudents; i++) {
      const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
      const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
      const timestamp = Date.now();
      const email = `etudiant.${firstName.toLowerCase()}.${lastName.toLowerCase().replace(' ', '')}.${timestamp}.${i}@student.edunova.tn`;
      
      // Répartir les inscriptions sur tout le mois
      const dayOfMonth = Math.floor(Math.random() * daysInMonth) + 1;
      const registrationDate = new Date(now.getFullYear(), now.getMonth(), dayOfMonth);
      registrationDate.setHours(8 + Math.floor(Math.random() * 12));
      registrationDate.setMinutes(Math.floor(Math.random() * 60));
      
      const [result] = await connection.query(`
        INSERT INTO users (name, email, password, role, created_at)
        VALUES (?, ?, ?, 'student', ?)
      `, [`${firstName} ${lastName}`, email, '$2b$10$defaulthash', formatDate(registrationDate)]);
      
      newStudents.push({
        id: result.insertId,
        name: `${firstName} ${lastName}`,
        email: email,
        registeredAt: registrationDate
      });
      
      console.log(`✅ ${i + 1}/${numStudents} - ${firstName} ${lastName} inscrit le ${registrationDate.toLocaleDateString('fr-FR')}`);
    }

    console.log(`\n📚 Inscription aux cours...`);
    
    // Récupérer les cours disponibles
    const [courses] = await connection.query('SELECT id FROM courses LIMIT 20');
    
    if (courses.length === 0) {
      console.log('⚠️  Aucun cours disponible. Les étudiants ne seront pas inscrits.');
    } else {
      let enrollmentCount = 0;
      
      for (const student of newStudents) {
        // Chaque nouvel étudiant s'inscrit à 2-5 cours
        const numCourses = 2 + Math.floor(Math.random() * 4);
        const selectedCourses = [...courses].sort(() => 0.5 - Math.random()).slice(0, numCourses);
        
        for (const course of selectedCourses) {
          // Inscription 0-2 jours après la création du compte
          const enrollDate = new Date(student.registeredAt);
          enrollDate.setDate(enrollDate.getDate() + Math.floor(Math.random() * 3));
          
          await connection.query(`
            INSERT IGNORE INTO course_enrollments 
            (course_id, student_id, status, enrolled_at, progress, last_accessed)
            VALUES (?, ?, 'active', ?, ?, ?)
          `, [
            course.id,
            student.id,
            formatDate(enrollDate),
            Math.floor(Math.random() * 25), // 0-25% de progrès
            formatDate(new Date()) // Actif récemment
          ]);
          
          enrollmentCount++;
        }
      }
      
      console.log(`✅ ${enrollmentCount} inscriptions aux cours créées\n`);
    }

    // Créer des sessions d'activité pour ces nouveaux étudiants
    console.log('🔄 Création des sessions d\'activité...');
    let sessionCount = 0;
    
    for (const student of newStudents) {
      const daysSinceRegistration = Math.floor((now - student.registeredAt) / (1000 * 60 * 60 * 24));
      
      // 2-4 sessions par jour depuis l'inscription
      for (let day = 0; day <= daysSinceRegistration; day++) {
        const numSessions = 2 + Math.floor(Math.random() * 3);
        
        for (let s = 0; s < numSessions; s++) {
          const sessionDate = new Date(student.registeredAt);
          sessionDate.setDate(sessionDate.getDate() + day);
          sessionDate.setHours(8 + Math.floor(Math.random() * 14));
          sessionDate.setMinutes(Math.floor(Math.random() * 60));
          
          await connection.query(`
            INSERT INTO user_sessions (user_id, last_activity, created_at)
            VALUES (?, ?, ?)
          `, [student.id, formatDate(sessionDate), formatDate(sessionDate)]);
          
          sessionCount++;
        }
      }
    }
    
    console.log(`✅ ${sessionCount} sessions créées\n`);

    // Créer quelques notifications pour les nouveaux étudiants
    console.log('🔔 Création des notifications de bienvenue...');
    let notificationCount = 0;
    
    for (const student of newStudents) {
      // Notification de bienvenue
      const welcomeDate = new Date(student.registeredAt);
      welcomeDate.setMinutes(welcomeDate.getMinutes() + 5);
      
      await connection.query(`
        INSERT INTO notifications (user_id, title, message, type, is_read, created_at)
        VALUES (?, ?, ?, 'system', 0, ?)
      `, [
        student.id,
        'Bienvenue sur EduNova! 🎓',
        'Nous sommes ravis de vous accueillir. Explorez nos cours et commencez votre apprentissage!',
        formatDate(welcomeDate)
      ]);
      
      notificationCount++;
      
      // Notification de cours recommandés
      const courseNotifDate = new Date(student.registeredAt);
      courseNotifDate.setHours(courseNotifDate.getHours() + 2);
      
      await connection.query(`
        INSERT INTO notifications (user_id, title, message, type, is_read, created_at)
        VALUES (?, ?, ?, 'course', 0, ?)
      `, [
        student.id,
        'Découvrez nos cours populaires',
        'Consultez notre sélection de cours les plus appréciés par les étudiants.',
        formatDate(courseNotifDate)
      ]);
      
      notificationCount++;
    }
    
    console.log(`✅ ${notificationCount} notifications créées\n`);

    console.log('========================================');
    console.log('✨ NOUVEAUX ÉTUDIANTS AJOUTÉS!');
    console.log('========================================\n');
    console.log(`📊 Résumé:`);
    console.log(`   👥 Nouveaux étudiants: ${newStudents.length}`);
    console.log(`   📝 Inscriptions aux cours: ${enrollmentCount || 0}`);
    console.log(`   🔄 Sessions d'activité: ${sessionCount}`);
    console.log(`   🔔 Notifications: ${notificationCount}`);
    console.log(`\n📅 Période: ${firstDayOfMonth.toLocaleDateString('fr-FR')} - ${now.toLocaleDateString('fr-FR')}`);
    console.log(`\n✅ Les statistiques de croissance ce mois-ci sont maintenant enrichies!\n`);

  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
  } finally {
    await connection.end();
  }
}

// Récupérer le nombre d'étudiants depuis les arguments de ligne de commande
const numStudents = parseInt(process.argv[2]) || 15;
addNewStudentsThisMonth(numStudents);
