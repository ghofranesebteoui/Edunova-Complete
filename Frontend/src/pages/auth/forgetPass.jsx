import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaBookOpen } from 'react-icons/fa';
import { HiAcademicCap } from 'react-icons/hi';
import AuthHeader from '../../components/AuthHeader';
import Footer from '../../components/Footer';
import './LoginPage.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
// Fonction pour aller à la landing page
  const goToHome = () => {
    navigate('/'); // ou '/home' selon ta route
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    // Basic email validation
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Veuillez entrer un email valide');
      return;
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/auth/forgot-password`, { email });
      setMessage(res.data.message); // e.g., "Email de réinitialisation envoyé"
      setTimeout(() => navigate('/login'), 3000); // Redirect to login after 3 seconds
    } catch (err) {
      console.error('Forgot Password Error:', err);
      setError(err.response?.data?.error || 'Une erreur s’est produite');
    }
  };

  return (
    <>
      <AuthHeader />
      <div className="login-page-wrapper">
      <motion.div
        className="page-content"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <motion.div
          className="form-section"
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <div className="login-form">
            <div 
              className="logo" 
              onClick={goToHome}
              style={{ cursor: 'pointer' }} // indique visuellement que c'est cliquable
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  goToHome();
                }
              }}
            >
                            <HiAcademicCap className="logo-icon" />
                            <h1>eduNova</h1>
                          </div>
            <h2>Réinitialiser le mot de passe</h2>

            {message && <p style={{ color: 'green', textAlign: 'center' }}>{message}</p>}
            {error && <p className="error-msg">{error}</p>}

            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="abc@xyz.com"
                  required
                  autoComplete="email"
                />
              </div>
              <button type="submit" className="login-btn">
                Envoyer le lien
              </button>
            </form>

            <div className="switch-under-form">
              <p>Retour à la connexion</p>
              <button
                type="button"
                className="switch-btn under-form"
                onClick={() => navigate('/login')}
              >
                Se connecter
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
    <Footer />
    </>
  );
};

export default ForgotPassword;