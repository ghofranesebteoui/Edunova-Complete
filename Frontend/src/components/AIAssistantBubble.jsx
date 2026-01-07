import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  HiSparkles,
  HiX,
  HiPaperAirplane,
  HiLightBulb,
  HiExternalLink,
} from "react-icons/hi";
import "./AIAssistantBubble.css";

export default function AIAssistantBubble() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);
  const bubbleWindowRef = useRef(null);
  const bubbleBtnRef = useRef(null);

  // Détecter le rôle de l'utilisateur
  const [userRole, setUserRole] = useState("student");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        if (user.role === "admin") {
          setUserRole("admin");
        } else if (user.role === "enseignant" || user.role === "teacher") {
          setUserRole("teacher");
        } else {
          setUserRole("student");
        }
      } catch (err) {
        console.error("Erreur parsing user", err);
      }
    }
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Fermer la bulle si on clique à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isOpen &&
        bubbleWindowRef.current &&
        !bubbleWindowRef.current.contains(event.target) &&
        bubbleBtnRef.current &&
        !bubbleBtnRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Ne pas afficher sur la page de l'assistant IA ni sur la landing page
  if (location.pathname === "/etudiant/ask" || 
      location.pathname === "/enseignant/ask" || 
      location.pathname === "/admin/ask" ||
      location.pathname === "/" ||
      location.pathname === "/landing") {
    return null;
  }

  // Questions suggérées selon le rôle
  const suggestedQuestions = userRole === "admin" ? [
    "Comment gérer efficacement les utilisateurs ?",
    "Conseils pour analyser les statistiques",
    "Meilleures pratiques d'administration",
  ] : userRole === "teacher" ? [
    "Comment créer un quiz efficace ?",
    "Conseils pour engager mes étudiants",
    "Idées d'activités pédagogiques",
  ] : [
    "Comment améliorer mes notes ?",
    "Aide-moi à réviser",
    "Explique-moi un concept",
  ];

  const generateAIResponse = (userQuestion) => {
    const lowerQuestion = userQuestion.toLowerCase();
    
    if (userRole === "admin") {
      // Réponses pour les administrateurs
      const adminResponses = {
        default: `Je comprends votre question. Voici quelques conseils :

• Consultez le tableau de bord pour une vue d'ensemble
• Utilisez les statistiques pour prendre des décisions éclairées
• Gérez les utilisateurs et les cours efficacement

Pour une aide plus détaillée, visitez la page Assistant IA complète.`,
        users: `Pour gérer efficacement les utilisateurs :
• Utilisez les filtres pour trouver rapidement des utilisateurs
• Vérifiez régulièrement les nouvelles inscriptions
• Attribuez les rôles appropriés (étudiant, enseignant, admin)
• Surveillez l'activité des utilisateurs
• Désactivez les comptes inactifs si nécessaire`,
        statistics: `Pour analyser les statistiques :
• Consultez les tendances d'inscription et d'activité
• Identifiez les cours les plus populaires
• Surveillez les taux de réussite des étudiants
• Analysez l'engagement des enseignants
• Utilisez les données pour améliorer la plateforme`,
        courses: `Pour gérer les cours :
• Vérifiez la qualité du contenu régulièrement
• Assurez-vous que les cours sont à jour
• Surveillez les inscriptions et la participation
• Aidez les enseignants à créer du contenu de qualité
• Archivez les cours obsolètes`,
      };

      if (lowerQuestion.includes("utilisateur") || lowerQuestion.includes("user") || lowerQuestion.includes("gérer")) {
        return adminResponses.users;
      } else if (lowerQuestion.includes("statistique") || lowerQuestion.includes("analyse") || lowerQuestion.includes("données")) {
        return adminResponses.statistics;
      } else if (lowerQuestion.includes("cours") || lowerQuestion.includes("contenu")) {
        return adminResponses.courses;
      }
      return adminResponses.default;
    } else if (userRole === "teacher") {
      // Réponses pour les enseignants
      const teacherResponses = {
        default: `Je comprends votre question. Voici quelques conseils :

• Consultez vos statistiques pour suivre la progression
• Utilisez la messagerie pour communiquer avec vos étudiants
• Créez des quiz interactifs pour évaluer les compétences

Pour une aide plus détaillée, visitez la page Assistant IA complète.`,
        quiz: `Pour créer un quiz efficace :
• Variez les types de questions (QCM, vrai/faux, ouvertes)
• Définissez des objectifs d'apprentissage clairs
• Adaptez la difficulté au niveau des étudiants
• Donnez des feedbacks constructifs`,
        engagement: `Pour engager vos étudiants :
• Utilisez des exemples concrets et actuels
• Encouragez la participation active
• Créez des activités collaboratives
• Donnez des retours réguliers et personnalisés`,
        pedagogie: `Idées d'activités pédagogiques :
• Études de cas pratiques
• Projets en groupe
• Débats et discussions
• Quiz interactifs et gamification`,
      };

      if (lowerQuestion.includes("quiz") || lowerQuestion.includes("évaluation")) {
        return teacherResponses.quiz;
      } else if (lowerQuestion.includes("engag") || lowerQuestion.includes("motiv") || lowerQuestion.includes("étudiant")) {
        return teacherResponses.engagement;
      } else if (lowerQuestion.includes("activité") || lowerQuestion.includes("pédagog") || lowerQuestion.includes("enseign")) {
        return teacherResponses.pedagogie;
      }
      return teacherResponses.default;
    } else {
      // Réponses pour les étudiants
      const studentResponses = {
        default: `Je comprends votre question. Voici quelques conseils :

• Consultez vos cours sur la plateforme
• Utilisez la messagerie pour contacter vos enseignants
• Pratiquez régulièrement avec les quiz

Pour une aide plus détaillée, visitez la page Assistant IA complète.`,
        notes: `Pour améliorer vos notes :
• Créez un planning de révision
• Faites des fiches de révision
• Pratiquez avec les quiz disponibles
• Posez des questions à vos enseignants`,
        revision: `Conseils de révision :
• Technique Pomodoro : 25 min travail, 5 min pause
• Relisez vos cours régulièrement
• Faites des exercices pratiques
• Testez-vous avec les quiz`,
      };

      if (lowerQuestion.includes("note") || lowerQuestion.includes("améliorer")) {
        return studentResponses.notes;
      } else if (lowerQuestion.includes("révis") || lowerQuestion.includes("revis")) {
        return studentResponses.revision;
      }
      return studentResponses.default;
    }
  };

  const handleSend = () => {
    if (!question.trim()) return;

    const userMsg = {
      id: Date.now(),
      type: "user",
      content: question
    };
    setMessages(prev => [...prev, userMsg]);
    setQuestion("");
    setIsLoading(true);

    setTimeout(() => {
      const aiMsg = {
        id: Date.now() + 1,
        type: "ai",
        content: generateAIResponse(userMsg.content)
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsLoading(false);
    }, 1000);
  };

  const handleOpenFull = () => {
    const path = userRole === "admin" ? "/admin/ask" : userRole === "teacher" ? "/enseignant/ask" : "/etudiant/ask";
    navigate(path);
    setIsOpen(false);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        ref={bubbleBtnRef}
        className={`ai-bubble-btn ${isOpen ? "hidden" : ""}`}
        onClick={() => setIsOpen(true)}
        title="Assistant IA"
      >
        <HiSparkles />
      </button>

      {/* Chat Window */}
      <div ref={bubbleWindowRef} className={`ai-bubble-window ${isOpen ? "open" : ""}`}>
        {/* Header */}
        <div className="ai-bubble-header">
          <div className="ai-bubble-title">
            <HiSparkles />
            <span>Assistant IA</span>
          </div>
          <div className="ai-bubble-header-actions">
            <button onClick={handleOpenFull} title="Ouvrir en plein écran">
              <HiExternalLink />
            </button>
            <button onClick={() => setIsOpen(false)} title="Fermer">
              <HiX />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="ai-bubble-messages">
          {messages.length === 0 ? (
            <div className="ai-bubble-welcome">
              <div className="ai-bubble-welcome-icon">
                <HiLightBulb />
              </div>
              <p>Comment puis-je vous aider ?</p>
              <div className="ai-bubble-suggestions">
                {suggestedQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => setQuestion(q)}
                    className="ai-bubble-suggestion"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`ai-bubble-message ${msg.type}`}
                >
                  {msg.type === "ai" && (
                    <div className="ai-bubble-message-avatar">
                      <HiSparkles />
                    </div>
                  )}
                  <div className="ai-bubble-message-content">
                    {msg.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="ai-bubble-message ai">
                  <div className="ai-bubble-message-avatar">
                    <HiSparkles />
                  </div>
                  <div className="ai-bubble-message-content typing">
                    <span>●</span><span>●</span><span>●</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </>
          )}
        </div>

        {/* Input */}
        <div className="ai-bubble-input">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Posez votre question..."
          />
          <button
            onClick={handleSend}
            disabled={!question.trim() || isLoading}
            className="ai-bubble-send"
          >
            <HiPaperAirplane />
          </button>
        </div>
      </div>
    </>
  );
}
