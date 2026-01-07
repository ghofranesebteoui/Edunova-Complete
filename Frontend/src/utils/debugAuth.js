// Utilitaire de débogage pour l'authentification
export const debugAuth = () => {
  console.log('🔍 Debug Authentification:');
  
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  
  console.log('Token:', token ? 'Présent' : 'Absent');
  if (token) {
    console.log('Token value:', token.substring(0, 50) + '...');
  }
  
  console.log('User:', user ? 'Présent' : 'Absent');
  if (user) {
    try {
      const parsedUser = JSON.parse(user);
      console.log('User data:', parsedUser);
      console.log('User role:', parsedUser.role);
    } catch (error) {
      console.error('Erreur parsing user:', error);
    }
  }
  
  // Test de décodage du token
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      console.log('Token payload:', payload);
      console.log('Token expiry:', new Date(payload.exp * 1000));
      console.log('Token expired:', Date.now() > payload.exp * 1000);
    } catch (error) {
      console.error('Erreur décodage token:', error);
    }
  }
};