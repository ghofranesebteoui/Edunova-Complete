require('dotenv').config();
const mysql = require('mysql2/promise');

async function createUserSessionsTable() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'edunova'
  });

  try {
    console.log('Création de la table user_sessions...');

    // Créer la table user_sessions si elle n'existe pas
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

    console.log('✅ Table user_sessions créée avec succès');

    // Insérer quelques données de test
    console.log('Insertion de données de test...');
    
    await connection.query(`
      INSERT INTO user_sessions (user_id, last_activity) 
      SELECT id, DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 7) DAY)
      FROM users
      WHERE id <= 10
      ON DUPLICATE KEY UPDATE last_activity = VALUES(last_activity)
    `);

    console.log('✅ Données de test insérées');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await connection.end();
  }
}

createUserSessionsTable();
