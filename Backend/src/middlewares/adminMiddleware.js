// Middleware pour vérifier que l'utilisateur est admin
const adminMiddleware = (req, res, next) => {
  try {
    // L'utilisateur doit être authentifié (vérifié par authMiddleware)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentification requise'
      });
    }

    // Vérifier le rôle admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Accès refusé. Droits administrateur requis.'
      });
    }

    console.log(`✅ Accès admin autorisé pour: ${req.user.email}`);
    next();

  } catch (error) {
    console.error('❌ Erreur middleware admin:', error);
    return res.status(500).json({
      success: false,
      error: 'Erreur serveur'
    });
  }
};

module.exports = adminMiddleware;