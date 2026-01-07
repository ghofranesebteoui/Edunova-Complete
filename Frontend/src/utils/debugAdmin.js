// Script de débogage pour le dashboard admin
export const debugAdminDashboard = () => {
  console.log('🔍 DEBUG ADMIN DASHBOARD');
  console.log('========================');
  
  // 1. Vérifier le token
  const token = localStorage.getItem('token');
  console.log('1. Token présent:', !!token);
  if (token) {
    console.log('   Token (50 premiers chars):', token.substring(0, 50) + '...');
    
    // Décoder le token JWT pour voir son contenu
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      console.log('   Token payload:', payload);
      console.log('   Rôle utilisateur:', payload.role);
      console.log('   Token expiré:', payload.exp < Date.now() / 1000);
    } catch (error) {
      console.log('   ❌ Erreur décodage token:', error);
    }
  }
  
  // 2. Vérifier l'utilisateur
  const user = localStorage.getItem('user');
  console.log('2. Utilisateur présent:', !!user);
  if (user) {
    try {
      const userData = JSON.parse(user);
      console.log('   Utilisateur:', userData);
      console.log('   Rôle:', userData.role);
    } catch (error) {
      console.log('   ❌ Erreur parsing utilisateur:', error);
    }
  }
  
  // 3. Tester la connexion API
  console.log('3. Test connexion API...');
  fetch('http://localhost:5000/health')
    .then(response => response.json())
    .then(data => {
      console.log('   ✅ Backend accessible:', data);
    })
    .catch(error => {
      console.log('   ❌ Backend inaccessible:', error);
    });
  
  // 4. Tester l'API admin avec le token
  if (token) {
    console.log('4. Test API admin...');
    fetch('http://localhost:5000/api/admin/stats', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    .then(response => {
      console.log('   Statut réponse:', response.status);
      return response.json();
    })
    .then(data => {
      console.log('   ✅ Réponse API admin:', data);
    })
    .catch(error => {
      console.log('   ❌ Erreur API admin:', error);
    });
  }
};

// Fonction pour forcer le rechargement des données admin
export const forceReloadAdminData = async () => {
  console.log('🔄 FORCE RELOAD ADMIN DATA');
  
  const token = localStorage.getItem('token');
  if (!token) {
    console.log('❌ Pas de token');
    return;
  }
  
  try {
    // Test direct de l'API
    const response = await fetch('http://localhost:5000/api/admin/stats', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Statut:', response.status);
    const data = await response.json();
    console.log('Données reçues:', data);
    
    return data;
  } catch (error) {
    console.error('Erreur:', error);
  }
};