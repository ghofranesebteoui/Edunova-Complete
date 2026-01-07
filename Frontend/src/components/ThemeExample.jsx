import React from 'react';
import { useTheme } from '../contexts/ThemeContext';
import './ThemeExample.css';

/**
 * Composant d'exemple montrant comment utiliser le système de thème
 * Ce composant peut être supprimé après avoir compris le fonctionnement
 */
const ThemeExample = () => {
  const { theme, toggleTheme, isDark } = useTheme();

  return (
    <div className="theme-example-container">
      <div className="theme-example-card">
        <h2 className="theme-example-title">
          🎨 Exemple d'utilisation du thème
        </h2>
        
        <div className="theme-example-info">
          <p><strong>Thème actuel :</strong> {theme}</p>
          <p><strong>Mode sombre :</strong> {isDark ? 'Oui' : 'Non'}</p>
        </div>

        <div className="theme-example-colors">
          <h3>Couleurs du thème</h3>
          <div className="color-grid">
            <div className="color-item">
              <div className="color-box" style={{ background: 'var(--primary-color)' }}></div>
              <span>Primary</span>
            </div>
            <div className="color-item">
              <div className="color-box" style={{ background: 'var(--bg-primary)' }}></div>
              <span>BG Primary</span>
            </div>
            <div className="color-item">
              <div className="color-box" style={{ background: 'var(--bg-secondary)' }}></div>
              <span>BG Secondary</span>
            </div>
            <div className="color-item">
              <div className="color-box" style={{ background: 'var(--text-primary)' }}></div>
              <span>Text Primary</span>
            </div>
          </div>
        </div>

        <div className="theme-example-buttons">
          <button className="theme-btn primary" onClick={toggleTheme}>
            Basculer le thème
          </button>
          <button className="theme-btn secondary">
            Bouton secondaire
          </button>
          <button className="theme-btn success">
            Bouton succès
          </button>
          <button className="theme-btn error">
            Bouton erreur
          </button>
        </div>

        <div className="theme-example-inputs">
          <h3>Inputs avec thème</h3>
          <input 
            type="text" 
            className="theme-input" 
            placeholder="Entrez du texte..."
          />
          <textarea 
            className="theme-textarea" 
            placeholder="Zone de texte..."
            rows="3"
          ></textarea>
        </div>

        <div className="theme-example-code">
          <h3>Code d'exemple</h3>
          <pre>
{`// Utiliser le thème dans un composant
import { useTheme } from '../contexts/ThemeContext';

function MonComposant() {
  const { theme, toggleTheme, isDark } = useTheme();
  
  return (
    <div className="mon-composant">
      <p>Thème : {theme}</p>
      <button onClick={toggleTheme}>
        Changer
      </button>
    </div>
  );
}`}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default ThemeExample;
