require('dotenv').config();
const mysql = require('mysql2/promise');

// Configuration des données à générer
const CONFIG = {
  DAYS_BACK: 90, // Générer des données sur les 90 derniers jours
  NUM_STUDENTS: 50,
  NUM_STUDENTS_THIS_MONTH: 20, // Nouveaux étudiants ce mois-ci
  NUM_TEACHERS: 10,
  NUM_COURSES: 20,
  NUM_QUIZZES_PER_COURSE: 5,
  NUM_MESSAGES: 200,
  NUM_SESSIONS_PER_DAY: 30
};

// Catégories de cours
const CATEGORIES = [
  'Mathématiques', 'Informatique', 'Langues', 'Sciences', 
  'Arts', 'Histoire-Géographie', 'Économie', 'Philosophie'
];

// Noms de cours par catégorie
const COURSE_NAMES = {
  'Mathématiques': ['Algèbre Linéaire', 'Calcul Différentiel', 'Géométrie', 'Statistiques'],
  'Informatique': ['Programmation Web', 'Bases de Données', 'Intelligence Artificielle', 'Cybersécurité'],
  'Langues': ['Anglais Avancé', 'Français Littéraire', 'Arabe Classique', 'Espagnol'],
  'Sciences': ['Physique Quantique', 'Chimie Organique', 'Biologie Moléculaire', 'Astronomie'],
  'Arts': ['Histoire de l\'Art', 'Design Graphique', 'Photographie', 'Musique'],
  'Histoire-Géographie': ['Histoire Moderne', 'Géographie Économique', 'Civilisations', 'Géopolitique'],
  'Économie': ['Microéconomie', 'Macroéconomie', 'Finance', 'Marketing'],
  'Philosophie': ['Éthique', 'Logique', 'Métaphysique', 'Philosophie Politique']
};

// Prénoms et noms pour générer des utilisateurs
const FIRST_NAMES = [
  'Ahmed', 'Fatima', 'Mohamed', 'Amira', 'Youssef', 'Salma', 'Omar', 'Nour',
  'Ali', 'Leila', 'Karim', 'Yasmine', 'Mehdi', 'Sara', 'Rami', 'Hiba',
  'Tarek', 'Ines', 'Bilal', 'Marwa', 'Sami', 'Dalia', 'Fares', 'Lina'
];

const LAST_NAMES = [
  'Ben Ali', 'Trabelsi', 'Gharbi', 'Mansour', 'Khelifi', 'Bouazizi',
  'Hamdi', 'Jebali', 'Maaloul', 'Sassi', 'Dridi', 'Karoui', 'Mejri'
];

// Fonction pour générer une date aléatoire dans le passé
function randomDate(daysBack) {
  const now = new Date();
  const randomDays = Math.floor(Math.random() * daysBack);
  const date = new Date(now.getTime() - randomDays * 24 * 60 * 60 * 1000);
  return date;
}

// Fonction pour générer une date entre deux dates
function randomDateBetween(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// Fonction pour formater la date pour MySQL
function formatDate(date) {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

async function seedDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'edunova'
  });

  try {
    console.log('🌱 Début du seed de la base de données avec données temporelles...\n');

    // 1. Créer des étudiants (anciens - inscrits il y a 30-90 jours)
    console.log('👥 Création des étudiants anciens...');
    const studentIds = [];
    for (let i = 0; i < CONFIG.NUM_STUDENTS; i++) {
      const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
      const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase().replace(' ', '')}${i}@student.edunova.tn`;
      // Inscrits entre 30 et 90 jours
      const daysBack = 30 + Math.floor(Math.random() * 60);
      const createdAt = formatDate(randomDate(daysBack));
      
      const [result] = await connection.query(`
        INSERT INTO users (name, email, password, role, created_at)
        VALUES (?, ?, ?, 'student', ?)
        ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)
      `, [`${firstName} ${lastName}`, email, '$2b$10$defaulthash', createdAt]);
      
      studentIds.push(result.insertId);
    }
    console.log(`✅ ${studentIds.length} étudiants anciens créés\n`);

    // 1b. Créer des étudiants inscrits CE MOIS-CI (à différentes dates)
    console.log('🆕 Création des nouveaux étudiants de ce mois...');
    const newStudentIds = [];
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const daysInMonth = now.getDate(); // Nombre de jours écoulés ce mois
    
    for (let i = 0; i < CONFIG.NUM_STUDENTS_THIS_MONTH; i++) {
      const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
      const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
      const email = `nouveau.${firstName.toLowerCase()}.${lastName.toLowerCase().replace(' ', '')}${i}@student.edunova.tn`;
      
      // Répartir les inscriptions sur tout le mois
      const dayOfMonth = Math.floor(Math.random() * daysInMonth) + 1;
      const registrationDate = new Date(now.getFullYear(), now.getMonth(), dayOfMonth);
      registrationDate.setHours(8 + Math.floor(Math.random() * 12)); // Entre 8h et 20h
      registrationDate.setMinutes(Math.floor(Math.random() * 60));
      
      const [result] = await connection.query(`
        INSERT INTO users (name, email, password, role, created_at)
        VALUES (?, ?, ?, 'student', ?)
        ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)
      `, [`${firstName} ${lastName}`, email, '$2b$10$defaulthash', formatDate(registrationDate)]);
      
      newStudentIds.push({ id: result.insertId, registeredAt: registrationDate });
      studentIds.push(result.insertId);
    }
    console.log(`✅ ${newStudentIds.length} nouveaux étudiants créés ce mois\n`);

    // 2. Créer des enseignants
    console.log('👨‍🏫 Création des enseignants...');
    const teacherIds = [];
    for (let i = 0; i < CONFIG.NUM_TEACHERS; i++) {
      const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
      const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
      const email = `prof.${firstName.toLowerCase()}.${lastName.toLowerCase().replace(' ', '')}${i}@edunova.tn`;
      const createdAt = formatDate(randomDate(CONFIG.DAYS_BACK));
      
      const [result] = await connection.query(`
        INSERT INTO users (name, email, password, role, created_at)
        VALUES (?, ?, ?, 'teacher', ?)
        ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)
      `, [`Prof. ${firstName} ${lastName}`, email, '$2b$10$defaulthash', createdAt]);
      
      teacherIds.push(result.insertId);
    }
    console.log(`✅ ${teacherIds.length} enseignants créés\n`);

    // 3. Créer des cours
    console.log('📚 Création des cours...');
    const courseIds = [];
    let courseCount = 0;
    
    for (const category of CATEGORIES) {
      const courseNames = COURSE_NAMES[category];
      const numCoursesInCategory = Math.min(courseNames.length, Math.ceil(CONFIG.NUM_COURSES / CATEGORIES.length));
      
      for (let i = 0; i < numCoursesInCategory && courseCount < CONFIG.NUM_COURSES; i++) {
        const teacherId = teacherIds[Math.floor(Math.random() * teacherIds.length)];
        const courseName = courseNames[i];
        const createdAt = formatDate(randomDate(CONFIG.DAYS_BACK));
        
        const [result] = await connection.query(`
          INSERT INTO courses (title, description, teacher_id, category, status, created_at)
          VALUES (?, ?, ?, ?, 'active', ?)
        `, [
          courseName,
          `Cours complet de ${courseName} avec exercices pratiques et théorie approfondie.`,
          teacherId,
          category,
          createdAt
        ]);
        
        courseIds.push({ id: result.insertId, teacherId, category });
        courseCount++;
      }
    }
    console.log(`✅ ${courseIds.length} cours créés\n`);

    // 4. Inscrire des étudiants aux cours (avec dates variées)
    console.log('📝 Inscription des étudiants aux cours...');
    let enrollmentCount = 0;
    
    for (const student of studentIds) {
      // Chaque étudiant s'inscrit à 3-8 cours
      const numCourses = 3 + Math.floor(Math.random() * 6);
      const selectedCourses = [...courseIds].sort(() => 0.5 - Math.random()).slice(0, numCourses);
      
      // Vérifier si c'est un nouvel étudiant de ce mois
      const newStudent = newStudentIds.find(s => s.id === student);
      
      for (const course of selectedCourses) {
        let enrolledAt, progress, lastAccessed;
        
        if (newStudent) {
          // Pour les nouveaux étudiants: inscription après leur date de création
          const enrollDate = new Date(newStudent.registeredAt);
          enrollDate.setDate(enrollDate.getDate() + Math.floor(Math.random() * 3)); // 0-3 jours après inscription
          enrolledAt = formatDate(enrollDate);
          progress = Math.floor(Math.random() * 30); // Moins de progrès (0-30%)
          lastAccessed = formatDate(randomDate(3)); // Actif récemment
        } else {
          // Pour les anciens étudiants
          enrolledAt = formatDate(randomDate(CONFIG.DAYS_BACK - 10));
          progress = Math.floor(Math.random() * 100);
          lastAccessed = formatDate(randomDate(7));
        }
        
        await connection.query(`
          INSERT IGNORE INTO course_enrollments 
          (course_id, student_id, status, enrolled_at, progress, last_accessed)
          VALUES (?, ?, 'active', ?, ?, ?)
        `, [course.id, student, enrolledAt, progress, lastAccessed]);
        
        enrollmentCount++;
      }
    }
    console.log(`✅ ${enrollmentCount} inscriptions créées\n`);

    // 5. Créer des quiz pour chaque cours
    console.log('📋 Création des quiz...');
    const quizIds = [];
    
    for (const course of courseIds) {
      for (let i = 0; i < CONFIG.NUM_QUIZZES_PER_COURSE; i++) {
        const createdAt = formatDate(randomDate(CONFIG.DAYS_BACK - 20));
        const dueDate = formatDate(randomDateBetween(new Date(createdAt), new Date()));
        
        const [result] = await connection.query(`
          INSERT INTO assignments 
          (course_id, title, description, type, status, due_date, time_limit, max_attempts, passing_score, total_points, created_at)
          VALUES (?, ?, ?, 'quiz', 'published', ?, ?, ?, ?, ?, ?)
        `, [
          course.id,
          `Quiz ${i + 1} - ${course.category}`,
          `Évaluation des connaissances du chapitre ${i + 1}`,
          dueDate,
          30 + Math.floor(Math.random() * 30), // 30-60 minutes
          3,
          60 + Math.floor(Math.random() * 20), // 60-80%
          100,
          createdAt
        ]);
        
        quizIds.push({ id: result.insertId, courseId: course.id, createdAt });
        
        // Créer 5-10 questions par quiz
        const numQuestions = 5 + Math.floor(Math.random() * 6);
        for (let q = 0; q < numQuestions; q++) {
          await connection.query(`
            INSERT INTO quiz_questions 
            (assignment_id, question_text, question_type, options, correct_answer, points, order_index)
            VALUES (?, ?, 'multiple_choice', ?, ?, ?, ?)
          `, [
            result.insertId,
            `Question ${q + 1}: Quelle est la bonne réponse?`,
            JSON.stringify(['Option A', 'Option B', 'Option C', 'Option D']),
            'Option A',
            10,
            q
          ]);
        }
      }
    }
    console.log(`✅ ${quizIds.length} quiz créés avec questions\n`);

    // 6. Créer des soumissions de quiz (avec scores variés dans le temps)
    console.log('✍️  Création des soumissions de quiz...');
    let submissionCount = 0;
    
    for (const quiz of quizIds) {
      // 60-90% des étudiants inscrits font le quiz
      const [enrolledStudents] = await connection.query(`
        SELECT student_id FROM course_enrollments WHERE course_id = ?
      `, [quiz.courseId]);
      
      const numSubmissions = Math.floor(enrolledStudents.length * (0.6 + Math.random() * 0.3));
      const selectedStudents = enrolledStudents.sort(() => 0.5 - Math.random()).slice(0, numSubmissions);
      
      for (const student of selectedStudents) {
        const submittedAt = formatDate(randomDateBetween(new Date(quiz.createdAt), new Date()));
        const score = 40 + Math.floor(Math.random() * 60); // Score entre 40 et 100
        const timeSpent = 15 + Math.floor(Math.random() * 45); // 15-60 minutes
        
        await connection.query(`
          INSERT INTO assignment_submissions 
          (assignment_id, student_id, status, score, submitted_at, graded_at, time_spent, created_at)
          VALUES (?, ?, 'graded', ?, ?, ?, ?, ?)
        `, [
          quiz.id,
          student.student_id,
          score,
          submittedAt,
          submittedAt,
          timeSpent,
          submittedAt
        ]);
        
        submissionCount++;
      }
    }
    console.log(`✅ ${submissionCount} soumissions créées\n`);

    // 7. Créer des sessions utilisateurs (activité quotidienne)
    console.log('🔄 Création des sessions utilisateurs...');
    let sessionCount = 0;
    
    for (let day = 0; day < CONFIG.DAYS_BACK; day++) {
      const date = new Date();
      date.setDate(date.getDate() - day);
      
      // Plus d'activité en semaine qu'en weekend
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      const sessionsToday = isWeekend ? 
        Math.floor(CONFIG.NUM_SESSIONS_PER_DAY * 0.3) : 
        CONFIG.NUM_SESSIONS_PER_DAY;
      
      for (let s = 0; s < sessionsToday; s++) {
        const userId = [...studentIds, ...teacherIds][Math.floor(Math.random() * (studentIds.length + teacherIds.length))];
        const sessionTime = new Date(date);
        sessionTime.setHours(8 + Math.floor(Math.random() * 14)); // 8h-22h
        sessionTime.setMinutes(Math.floor(Math.random() * 60));
        
        await connection.query(`
          INSERT INTO user_sessions (user_id, last_activity, created_at)
          VALUES (?, ?, ?)
        `, [userId, formatDate(sessionTime), formatDate(sessionTime)]);
        
        sessionCount++;
      }
    }
    
    // Sessions supplémentaires pour les nouveaux étudiants (plus actifs)
    console.log('🔄 Ajout de sessions pour les nouveaux étudiants...');
    for (const newStudent of newStudentIds) {
      const daysSinceRegistration = Math.floor((new Date() - newStudent.registeredAt) / (1000 * 60 * 60 * 24));
      
      // Créer 2-5 sessions par jour depuis leur inscription
      for (let day = 0; day <= daysSinceRegistration; day++) {
        const numSessions = 2 + Math.floor(Math.random() * 4);
        
        for (let s = 0; s < numSessions; s++) {
          const sessionDate = new Date(newStudent.registeredAt);
          sessionDate.setDate(sessionDate.getDate() + day);
          sessionDate.setHours(8 + Math.floor(Math.random() * 14));
          sessionDate.setMinutes(Math.floor(Math.random() * 60));
          
          await connection.query(`
            INSERT INTO user_sessions (user_id, last_activity, created_at)
            VALUES (?, ?, ?)
          `, [newStudent.id, formatDate(sessionDate), formatDate(sessionDate)]);
          
          sessionCount++;
        }
      }
    }
    console.log(`✅ ${sessionCount} sessions créées (dont activité récente des nouveaux)\n`);

    // 8. Créer des messages entre étudiants et enseignants
    console.log('💬 Création des messages...');
    let messageCount = 0;
    
    for (let i = 0; i < CONFIG.NUM_MESSAGES; i++) {
      const student = studentIds[Math.floor(Math.random() * studentIds.length)];
      const teacher = teacherIds[Math.floor(Math.random() * teacherIds.length)];
      const sentAt = formatDate(randomDate(CONFIG.DAYS_BACK));
      
      // Message de l'étudiant
      await connection.query(`
        INSERT INTO messages (sender_id, receiver_id, content, created_at)
        VALUES (?, ?, ?, ?)
      `, [student, teacher, `Question concernant le cours ${i + 1}`, sentAt]);
      
      // Réponse de l'enseignant (70% du temps)
      if (Math.random() > 0.3) {
        const replyDate = new Date(sentAt);
        replyDate.setHours(replyDate.getHours() + 1 + Math.floor(Math.random() * 24));
        
        await connection.query(`
          INSERT INTO messages (sender_id, receiver_id, content, created_at)
          VALUES (?, ?, ?, ?)
        `, [teacher, student, `Réponse à votre question ${i + 1}`, formatDate(replyDate)]);
        
        messageCount += 2;
      } else {
        messageCount++;
      }
    }
    console.log(`✅ ${messageCount} messages créés\n`);

    // 9. Créer des notifications
    console.log('🔔 Création des notifications...');
    let notificationCount = 0;
    
    for (const student of studentIds) {
      // Notifications de nouveaux cours
      const numNotifications = 3 + Math.floor(Math.random() * 7);
      for (let i = 0; i < numNotifications; i++) {
        const createdAt = formatDate(randomDate(CONFIG.DAYS_BACK));
        const isRead = Math.random() > 0.4; // 60% lues
        
        await connection.query(`
          INSERT INTO notifications (user_id, title, message, type, is_read, created_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [
          student,
          'Nouveau contenu disponible',
          `Un nouveau quiz a été publié dans votre cours`,
          'course',
          isRead,
          createdAt
        ]);
        
        notificationCount++;
      }
    }
    console.log(`✅ ${notificationCount} notifications créées\n`);

    // 10. Attribuer des badges
    console.log('🏆 Attribution des badges...');
    let badgeCount = 0;
    
    for (const student of studentIds) {
      const [submissions] = await connection.query(`
        SELECT COUNT(*) as count, AVG(score) as avg_score
        FROM assignment_submissions
        WHERE student_id = ? AND status = 'graded'
      `, [student]);
      
      const quizCount = submissions[0].count;
      const avgScore = submissions[0].avg_score || 0;
      
      // Badge First Steps
      if (quizCount >= 1) {
        await connection.query(`
          INSERT IGNORE INTO student_badges (student_id, badge_id, earned_at)
          VALUES (?, 1, ?)
        `, [student, formatDate(randomDate(CONFIG.DAYS_BACK - 30))]);
        badgeCount++;
      }
      
      // Badge Quiz Master
      if (quizCount >= 5) {
        await connection.query(`
          INSERT IGNORE INTO student_badges (student_id, badge_id, earned_at)
          VALUES (?, 2, ?)
        `, [student, formatDate(randomDate(CONFIG.DAYS_BACK - 20))]);
        badgeCount++;
      }
      
      // Badge High Achiever
      if (avgScore >= 90) {
        await connection.query(`
          INSERT IGNORE INTO student_badges (student_id, badge_id, earned_at)
          VALUES (?, 5, ?)
        `, [student, formatDate(randomDate(CONFIG.DAYS_BACK - 10))]);
        badgeCount++;
      }
    }
    console.log(`✅ ${badgeCount} badges attribués\n`);

    // Statistiques finales
    console.log('========================================');
    console.log('✨ SEED TERMINÉ AVEC SUCCÈS!');
    console.log('========================================\n');
    
    const [stats] = await connection.query(`
      SELECT 
        (SELECT COUNT(*) FROM users WHERE role = 'student') as students,
        (SELECT COUNT(*) FROM users WHERE role = 'teacher') as teachers,
        (SELECT COUNT(*) FROM courses) as courses,
        (SELECT COUNT(*) FROM assignments) as quizzes,
        (SELECT COUNT(*) FROM course_enrollments) as enrollments,
        (SELECT COUNT(*) FROM assignment_submissions) as submissions,
        (SELECT COUNT(*) FROM user_sessions) as sessions,
        (SELECT COUNT(*) FROM messages) as messages,
        (SELECT COUNT(*) FROM notifications) as notifications,
        (SELECT COUNT(*) FROM student_badges) as badges
    `);
    
    console.log('📊 Résumé des données créées:');
    console.log(`   👥 Étudiants: ${stats[0].students}`);
    console.log(`   👨‍🏫 Enseignants: ${stats[0].teachers}`);
    console.log(`   📚 Cours: ${stats[0].courses}`);
    console.log(`   📋 Quiz: ${stats[0].quizzes}`);
    console.log(`   📝 Inscriptions: ${stats[0].enrollments}`);
    console.log(`   ✍️  Soumissions: ${stats[0].submissions}`);
    console.log(`   🔄 Sessions: ${stats[0].sessions}`);
    console.log(`   💬 Messages: ${stats[0].messages}`);
    console.log(`   🔔 Notifications: ${stats[0].notifications}`);
    console.log(`   🏆 Badges: ${stats[0].badges}`);
    console.log('\n✅ Vos statistiques sont maintenant remplies avec des données variées sur 90 jours!\n');

  } catch (error) {
    console.error('❌ Erreur lors du seed:', error.message);
    console.error(error);
  } finally {
    await connection.end();
  }
}

seedDatabase();
