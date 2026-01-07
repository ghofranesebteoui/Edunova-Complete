import { useState, useEffect } from 'react';
import { quizService } from '../services/quizService';

export default function QuizDebugger({ quizId }) {
  const [debugInfo, setDebugInfo] = useState({
    loading: false,
    error: null,
    quiz: null,
    submitResult: null
  });

  const testQuizLoad = async () => {
    setDebugInfo(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      console.log("🔍 Test de chargement du quiz...");
      const quiz = await quizService.getById(quizId);
      console.log("✅ Quiz chargé:", quiz);
      
      setDebugInfo(prev => ({ 
        ...prev, 
        quiz, 
        loading: false 
      }));
    } catch (error) {
      console.error("❌ Erreur chargement quiz:", error);
      setDebugInfo(prev => ({ 
        ...prev, 
        error: error.message, 
        loading: false 
      }));
    }
  };

  const testQuizSubmit = async () => {
    if (!debugInfo.quiz || !debugInfo.quiz.questions) {
      alert("Chargez d'abord le quiz");
      return;
    }

    setDebugInfo(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      // Préparer des réponses de test réalistes
      const answers = {};
      debugInfo.quiz.questions.forEach(question => {
        switch (question.question_type) {
          case 'multiple_choice':
            // Prendre la première option disponible
            const options = JSON.parse(question.options || '[]');
            answers[question.id] = options[0] || "Option A";
            break;
          case 'true_false':
            answers[question.id] = "Vrai";
            break;
          case 'short_answer':
            answers[question.id] = "Réponse de test";
            break;
          default:
            answers[question.id] = "Test answer";
        }
      });

      console.log("📤 Test de soumission du quiz...");
      console.log("Réponses:", answers);
      
      const result = await quizService.submit(quizId, answers);
      console.log("✅ Quiz soumis:", result);
      
      setDebugInfo(prev => ({ 
        ...prev, 
        submitResult: result, 
        loading: false 
      }));
    } catch (error) {
      console.error("❌ Erreur soumission quiz:", error);
      setDebugInfo(prev => ({ 
        ...prev, 
        error: error.message, 
        loading: false 
      }));
    }
  };

  const checkToken = () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    console.log("🔑 Token:", token ? "Présent" : "Absent");
    console.log("👤 User:", user ? JSON.parse(user) : "Absent");
    
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        console.log("📋 Token payload:", payload);
        console.log("⏰ Token expire:", new Date(payload.exp * 1000));
      } catch (e) {
        console.error("❌ Token invalide:", e);
      }
    }
  };

  useEffect(() => {
    checkToken();
  }, []);

  return (
    <div style={{
      position: 'fixed',
      top: '10px',
      right: '10px',
      background: 'white',
      border: '2px solid #7c3aed',
      borderRadius: '8px',
      padding: '15px',
      maxWidth: '350px',
      zIndex: 9999,
      fontSize: '12px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
    }}>
      <h4 style={{ margin: '0 0 10px 0', color: '#7c3aed' }}>🔧 Quiz Debugger</h4>
      
      <div style={{ marginBottom: '10px' }}>
        <button 
          onClick={checkToken} 
          style={{ 
            marginRight: '5px', 
            padding: '5px 10px', 
            background: '#f3f4f6', 
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Vérifier Token
        </button>
        <button 
          onClick={testQuizLoad} 
          disabled={debugInfo.loading}
          style={{ 
            padding: '5px 10px', 
            background: debugInfo.loading ? '#e5e7eb' : '#7c3aed', 
            color: debugInfo.loading ? '#6b7280' : 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: debugInfo.loading ? 'not-allowed' : 'pointer'
          }}
        >
          Charger Quiz
        </button>
      </div>

      {debugInfo.quiz && (
        <div style={{ marginBottom: '10px' }}>
          <button 
            onClick={testQuizSubmit} 
            disabled={debugInfo.loading}
            style={{ 
              padding: '5px 10px', 
              background: debugInfo.loading ? '#e5e7eb' : '#10b981', 
              color: debugInfo.loading ? '#6b7280' : 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: debugInfo.loading ? 'not-allowed' : 'pointer'
            }}
          >
            Soumettre Quiz
          </button>
        </div>
      )}

      {debugInfo.loading && <p style={{ color: '#f59e0b' }}>⏳ Chargement...</p>}
      
      {debugInfo.error && (
        <div style={{ color: 'red', marginBottom: '10px', padding: '8px', background: '#fef2f2', borderRadius: '4px' }}>
          <strong>❌ Erreur:</strong><br/>
          {debugInfo.error}
        </div>
      )}

      {debugInfo.quiz && (
        <div style={{ marginBottom: '10px', padding: '8px', background: '#f0fdf4', borderRadius: '4px' }}>
          <strong>✅ Quiz:</strong> {debugInfo.quiz.title}<br/>
          <strong>Questions:</strong> {debugInfo.quiz.questions?.length || 0}<br/>
          <strong>Soumis:</strong> {debugInfo.quiz.submission_id ? 'Oui' : 'Non'}
        </div>
      )}

      {debugInfo.submitResult && (
        <div style={{ color: 'green', padding: '8px', background: '#f0fdf4', borderRadius: '4px' }}>
          <strong>✅ Soumis:</strong> Score {debugInfo.submitResult.score}%<br/>
          <strong>Badges:</strong> {debugInfo.submitResult.badges?.length || 0}
        </div>
      )}
    </div>
  );
}