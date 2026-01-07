import { useMemo } from 'react';
import { generateAutoAvatar, getInitials } from '../utils/avatarUtils';
import './UserAvatar.css';

/**
 * Composant Avatar utilisateur - Affiche les initiales ou la photo de profil
 * @param {Object} props
 * @param {string} props.firstName - Prénom
 * @param {string} props.lastName - Nom
 * @param {string} props.gender - Genre ('male', 'female', 'neutral', ou null pour auto-détection)
 * @param {string} props.profileImage - URL de l'image de profil (optionnel)
 * @param {number} props.size - Taille de l'avatar (défaut: 40)
 * @param {string} props.className - Classes CSS additionnelles
 * @param {Function} props.onClick - Fonction de clic
 * @param {boolean} props.useGeneratedAvatar - Forcer l'utilisation d'un avatar généré (défaut: false)
 */
export default function UserAvatar({ 
  firstName = '', 
  lastName = '',
  gender = null,
  profileImage = null,
  size = 40,
  className = '',
  onClick,
  useGeneratedAvatar = false
}) {
  // Générer l'URL de l'avatar automatique avec détection du genre (si activé)
  const generatedAvatarUrl = useMemo(() => {
    return generateAutoAvatar(firstName, lastName, gender);
  }, [firstName, lastName, gender]);

  const initials = useMemo(() => getInitials(firstName, lastName), [firstName, lastName]);

  const avatarStyle = {
    width: `${size}px`,
    height: `${size}px`,
    fontSize: `${size * 0.4}px`,
  };

  // Priorité : profileImage > avatar généré (si activé) > initiales
  const avatarImageUrl = profileImage || (useGeneratedAvatar ? generatedAvatarUrl : null);

  console.log('🖼️ UserAvatar render:', { 
    firstName, 
    lastName, 
    profileImage, 
    useGeneratedAvatar,
    generatedAvatarUrl,
    avatarImageUrl,
    hasImage: !!avatarImageUrl,
    willShowImage: !!avatarImageUrl,
    willShowInitials: !avatarImageUrl
  });

  return (
    <div 
      className={`user-avatar ${className}`} 
      style={avatarStyle}
      onClick={onClick}
      title={`${firstName} ${lastName}`.trim() || 'Utilisateur'}
    >
      {avatarImageUrl ? (
        <>
          <img 
            src={avatarImageUrl} 
            alt={`${firstName} ${lastName}`} 
            className="user-avatar-image"
            style={{ display: 'block' }}
            onError={(e) => {
              console.error('❌ Image load error:', avatarImageUrl);
              // Fallback en cas d'erreur de chargement
              e.target.style.display = 'none';
              if (e.target.nextSibling) {
                e.target.nextSibling.style.display = 'flex';
              }
            }}
            onLoad={() => {
              console.log('✅ Image loaded successfully:', avatarImageUrl);
            }}
          />
          <span 
            className="user-avatar-initials" 
            style={{ display: 'none' }}
          >
            {initials}
          </span>
        </>
      ) : (
        <span 
          className="user-avatar-initials" 
          style={{ display: 'flex' }}
        >
          {initials}
        </span>
      )}
    </div>
  );
}
