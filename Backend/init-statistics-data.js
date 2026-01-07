require('dotenv').config();
const mysql = require('mysql2/promise');

async function initStatisticsData() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'edunova'
  });

  try {
    console.log('🚀 Initialisation des données pour les statistiques...\n');

    // 1. Créer la table user_sessions si elle n'existe pas
    console.log('1️⃣  Création de la table user_sessions...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        session_token VARCHAR(255),
        last_activity DATETIME DEFAULT CURRENT_TIMESTAMP,
        ip_address VARCHAR(45),
        user_agent TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id),
        INDEX idx_last_activity (last_activity)
      )
    `);
    console.log('✅ Table user_sessions créée\n');

    // 2. Ajouter la colonne category aux cours
    console.log('2️⃣  Ajout de la colonne category aux cours...');
    const [categoryColumn] = await connection.query(`
      SHOW COLUMNS FROM courses LIKE 'category'
    `);
    
    if (categoryColumn.length === 0) {
      await connection.query(`
        ALTER TABLE courses 
        ADD COLUMN category VARCHAR(100) DEFAULT 'Général'
      `);
      console.log('✅ Colonne category ajoutée\n');
    } else {
      console.log('ℹ️  Colonne category existe déjà\n');
    }

    // 3. Ajouter la colonne status aux cours
    console.log('3️⃣  Ajout de la colonne status aux cours...');
    const [statusColumn] = await connection.query(`
      SHOW COLUMNS FROM courses LIKE 'status'
    `);
    
    if (statusColumn.length === 0) {
      await connection.query(`
        ALTER TABLE courses 
        ADD COLUMN status VARCHAR(20) DEFAULT 'active'
      `);
      console.log('✅ Colonne status ajoutée\n');
    } else {
      console.log('ℹ️  Colonne status existe déjà\n');
    }

    // 4. Mettre à jour les catégories des cours existants
    console.log('4️⃣  Mise à jour des catégories des cours...');
    await connection.query(`
      UPDATE courses 
      SET category = CASE 
        WHEN title LIKE '%Math%' OR title LIKE '%Calcul%' OR title LIKE '%Algèbre%' THEN 'Mathématiques'
        WHEN title LIKE '%Info%' OR title LIKE '%Program%' OR title LIKE '%Code%' OR title LIKE '%Web%' THEN 'Informatique'
        WHEN title LIKE '%Langue%' OR title LIKE '%Français%' OR title LIKE '%Anglais%' OR title LIKE '%Arabe%' THEN 'Langues'
        WHEN title LIKE '%Science%' OR title LIKE '%Physique%' OR title LIKE '%Chimie%' OR title LIKE '%Biologie%' THEN 'Sciences'
        WHEN title LIKE '%Art%' OR title LIKE '%Design%' OR title LIKE '%Dessin%' THEN 'Arts'
        WHEN title LIKE '%Histoire%' OR title LIKE '%Géo%' THEN 'Histoire-Géographie'
        ELSE 'Général'
      END
      WHERE category = 'Général' OR category IS NULL
    `);
    console.log('✅ Catégories mises à jour\n');

    // 5. Insérer des sessions utilisateurs pour les tests
    console.log('5️⃣  Insertion de sessions utilisateurs de test...');
    const [users] = await connection.query(`SELECT id FROM users LIMIT 20`);
    
    for (const user of users) {
      const randomDays = Math.floor(Math.random() * 7);
      await connection.query(`
        INSERT IGNORE INTO user_sessions (user_id, last_activity) 
        VALUES (?, DATE_SUB(NOW(), INTERVAL ? DAY))
      `, [user.id, randomDays]);
    }
    console.log(`✅ ${users.length} sessions créées\n`);

    // 6. Ajouter la colonne status aux quizzes si nécessaire
    console.log('6️⃣  Vérification de la colonne status dans quizzes...');
    const [quizStatusColumn] = await connection.query(`
      SHOW COLUMNS FROM quizzes LIKE 'status'
    `);
    
    if (quizStatusColumn.length === 0) {
      await connection.query(`
        ALTER TABLE quizzes 
        ADD COLUMN status VARCHAR(20) DEFAULT 'active'
      `);
      console.log('✅ Colonne status ajoutée aux quizzes\n');
    } else {
      console.log('ℹ️  Colonne status existe déjà dans quizzes\n');
    }

    console.log('========================================');
    console.log('✨ Initialisation terminée avec succès!');
    console.log('========================================');
    console.log('\n📊 Vous pouvez maintenant:');
    console.log('1. Démarrer le backend: npm run dev');
    console.log('2. Accéder aux statistiques: http://localhost:3000/admin/statistics\n');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
  } finally {
    await connection.end();
  }
}

initStatisticsData();
