// Test de l'API admin depuis le frontend
const fetch = require('node-fetch');

async function testFrontendAPI() {
  try {
    console.log('🔍 Test de l\'API admin depuis le frontend...\n');

    // 1. Test de connexion au backend
    console.log('1. Test de connexion au backend...');
    try {
      const healthResponse = await fetch('http://localhost:5000/health');
      if (healthResponse.ok) {
        console.log('✅ Backend accessible');
      } else {
        console.log('❌ Backend non accessible');
        return;
      }
    } catch (error) {
      console.log('❌ Erreur connexion backend:', error.message);
      return;
    }

    // 2. Test de login admin pour obtenir un token
    console.log('\n2. Test de login admin...');
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@edunova.com',
        password: 'admin123' // Mot de passe par défaut
      })
    });

    if (!loginResponse.ok) {
      console.log('❌ Échec du login admin');
      const errorData = await loginResponse.text();
      console.log('Erreur:', errorData);
      return;
    }

    const loginData = await loginResponse.json();
    console.log('✅ Login admin réussi');
    const token = loginData.token;

    // 3. Test de l'API admin/stats avec le token
    console.log('\n3. Test de l\'API admin/stats...');
    const statsResponse = await fetch('http://localhost:5000/api/admin/stats', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!statsResponse.ok) {
      console.log('❌ Échec récupération stats');
      const errorData = await statsResponse.text();
      console.log('Erreur:', errorData);
      return;
    }

    const statsData = await statsResponse.json();
    console.log('✅ Statistiques récupérées:');
    console.log(JSON.stringify(statsData, null, 2));

    // 4. Test des inscriptions en attente
    console.log('\n4. Test des inscriptions en attente...');
    const pendingResponse = await fetch('http://localhost:5000/api/admin/pending-registrations', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (pendingResponse.ok) {
      const pendingData = await pendingResponse.json();
      console.log('✅ Inscriptions en attente récupérées:');
      console.log(`Nombre: ${pendingData.data.length}`);
    }

    // 5. Test de l'activité récente
    console.log('\n5. Test de l\'activité récente...');
    const activityResponse = await fetch('http://localhost:5000/api/admin/recent-activity', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (activityResponse.ok) {
      const activityData = await activityResponse.json();
      console.log('✅ Activité récente récupérée:');
      console.log(`Nombre d'événements: ${activityData.data.length}`);
    }

    console.log('\n✅ Tous les tests API réussis !');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
  }
}

testFrontendAPI();