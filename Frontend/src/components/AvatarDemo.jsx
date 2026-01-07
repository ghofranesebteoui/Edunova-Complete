import UserAvatar from './UserAvatar';
import { generatePersonAvatar } from '../utils/avatarUtils';
import './AvatarDemo.css';

/**
 * Composant de démonstration des avatars
 * Affiche différents styles et tailles d'avatars
 */
export default function AvatarDemo() {
  const testUsers = [
    { firstName: "Ahmed", lastName: "Ben Ali", gender: "male" },
    { firstName: "Fatma", lastName: "Trabelsi", gender: "female" },
    { firstName: "Mohamed", lastName: "Salah", gender: "male" },
    { firstName: "Leila", lastName: "Mansour", gender: "female" },
    { firstName: "Karim", lastName: "Bouazizi", gender: "male" },
    { firstName: "Amira", lastName: "Gharbi", gender: "female" },
  ];

  const avatarStyles = [
    { name: "avataaars", label: "Avataaars (Cartoon)" },
    { name: "personas", label: "Personas (Moderne)" },
    { name: "lorelei", label: "Lorelei (Élégant)" },
    { name: "notionists", label: "Notionists (Pro)" },
  ];

  const sizes = [32, 40, 48, 64, 80, 120];

  return (
    <div className="avatar-demo">
      <h1>Démonstration des Avatars</h1>

      {/* Section : Avatars automatiques */}
      <section className="demo-section">
        <h2>Avatars Générés Automatiquement par Genre</h2>
        <p>Chaque utilisateur obtient un avatar unique basé sur son nom et son genre</p>
        <div className="avatar-grid">
          {testUsers.map((user, index) => (
            <div key={index} className="avatar-card">
              <UserAvatar
                firstName={user.firstName}
                lastName={user.lastName}
                gender={user.gender}
                size={80}
              />
              <p className="avatar-name">
                {user.firstName} {user.lastName}
              </p>
              <span className={`gender-badge ${user.gender}`}>
                {user.gender === 'male' ? '👨 Masculin' : '👩 Féminin'}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Section : Différents styles */}
      <section className="demo-section">
        <h2>Avatars Masculins vs Féminins</h2>
        <p>Comparaison des avatars selon le genre</p>
        <div className="gender-comparison">
          <div className="gender-section">
            <h3>👨 Avatars Masculins</h3>
            <div className="gender-avatars">
              {testUsers.filter(u => u.gender === 'male').map((user, index) => (
                <div key={index} className="gender-avatar-item">
                  <UserAvatar
                    firstName={user.firstName}
                    lastName={user.lastName}
                    gender="male"
                    size={80}
                  />
                  <span className="gender-avatar-label">{user.firstName}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="gender-section">
            <h3>👩 Avatars Féminins</h3>
            <div className="gender-avatars">
              {testUsers.filter(u => u.gender === 'female').map((user, index) => (
                <div key={index} className="gender-avatar-item">
                  <UserAvatar
                    firstName={user.firstName}
                    lastName={user.lastName}
                    gender="female"
                    size={80}
                  />
                  <span className="gender-avatar-label">{user.firstName}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section : Différentes tailles */}
      <section className="demo-section">
        <h2>Tailles d'Avatars</h2>
        <p>Le composant s'adapte à toutes les tailles</p>
        <div className="sizes-container">
          {sizes.map((size) => (
            <div key={size} className="size-item">
              <UserAvatar
                firstName="Ahmed"
                lastName="Ben Ali"
                size={size}
              />
              <span className="size-label">{size}px</span>
            </div>
          ))}
        </div>
      </section>

      {/* Section : Avec et sans avatar généré */}
      <section className="demo-section">
        <h2>Détection Automatique du Genre</h2>
        <p>Le système détecte automatiquement le genre basé sur le prénom</p>
        <div className="modes-grid">
          <div className="mode-card">
            <h3>Prénom Féminin</h3>
            <UserAvatar
              firstName="Fatma"
              lastName="Trabelsi"
              size={100}
            />
            <p>Genre détecté : Féminin</p>
            <p className="mode-note">Avatar féminin élégant (lorelei)</p>
          </div>
          <div className="mode-card">
            <h3>Prénom Masculin</h3>
            <UserAvatar
              firstName="Ahmed"
              lastName="Ben Ali"
              size={100}
            />
            <p>Genre détecté : Masculin</p>
            <p className="mode-note">Avatar masculin cartoon (avataaars)</p>
          </div>
        </div>
      </section>

      {/* Section : Cohérence */}
      <section className="demo-section">
        <h2>Cohérence des Avatars</h2>
        <p>Le même nom génère toujours le même avatar</p>
        <div className="consistency-grid">
          {[1, 2, 3, 4, 5].map((i) => (
            <UserAvatar
              key={i}
              firstName="Mohamed"
              lastName="Salah"
              size={64}
            />
          ))}
        </div>
        <p className="consistency-note">
          5 instances du même utilisateur → 5 avatars identiques
        </p>
      </section>
    </div>
  );
}
