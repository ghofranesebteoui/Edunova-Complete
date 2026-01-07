import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiSparkles,
  HiPaperAirplane,
  HiLightBulb,
  HiRefresh,
  HiUserGroup,
  HiChartBar,
  HiBookOpen,
  HiCog,
} from "react-icons/hi";
import AdminLayout from "../../components/AdminLayout";
import UserAvatar from "../../components/UserAvatar";
import "../teacher/TeacherAIAssistant.css";

export default function AdminAIAssistant({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error("Erreur parsing user", err);
      }
    }
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const suggestedQuestions = [
    {
      category: "Gestion des utilisateurs",
      icon: HiUserGroup,
      questions: [
        "Comment gérer efficacement les utilisateurs ?",
        "Meilleures pratiques pour les inscriptions",
        "Comment attribuer les rôles correctement ?",
        "Stratégies pour gérer les comptes inactifs",
      ]
    },
    {
      category: "Statistiques et analyses",
      icon: HiChartBar,
      questions: [
        "Comment analyser les données de la plateforme ?",
        "Indicateurs clés à surveiller",
        "Comment identifier les tendances ?",
        "Conseils pour améliorer l'engagement",
      ]
    },
    {
      category: "Gestion des cours",
      icon: HiBookOpen,
      questions: [
        "Comment assurer la qualité des cours ?",
        "Stratégies pour organiser le contenu",
        "Comment aider les enseignants ?",
        "Meilleures pratiques de modération",
      ]
    },
    {
      category: "Administration",
      icon: HiCog,
      questions: [
        "Comment optimiser la plateforme ?",
        "Sécurité et confidentialité des données",
        "Gestion des ressources système",
        "Planification et maintenance",
      ]
    }
  ];

  const generateAIResponse = (userQuestion) => {
    const lowerQuestion = userQuestion.toLowerCase();
    
    const responses = {
      users: `Pour gérer efficacement les utilisateurs :

• **Utilisez les filtres avancés** : Trouvez rapidement des utilisateurs par rôle, statut, date d'inscription
• **Vérifiez régulièrement les nouvelles inscriptions** : Validez les comptes et attribuez les rôles appropriés
• **Surveillez l'activité** : Identifiez les utilisateurs inactifs ou les comportements suspects
• **Gérez les rôles avec précaution** :
  - Étudiant : Accès aux cours et quiz
  - Enseignant : Création de contenu et évaluation
  - Admin : Gestion complète de la plateforme
• **Désactivez les comptes inactifs** : Après 6 mois d'inactivité, envoyez un rappel puis désactivez
• **Communiquez clairement** : Utilisez la messagerie pour informer les utilisateurs

💡 Astuce : Créez des groupes d'utilisateurs pour faciliter la gestion et la communication !`,
      
      statistics: `Pour analyser efficacement les statistiques :

• **Consultez le tableau de bord quotidiennement** : Vue d'ensemble des métriques clés
• **Indicateurs clés à surveiller** :
  - Taux d'inscription (nouveaux utilisateurs/jour)
  - Taux d'engagement (utilisateurs actifs/total)
  - Taux de complétion des cours
  - Satisfaction des étudiants (notes, feedbacks)
  - Performance des enseignants
• **Identifiez les tendances** :
  - Heures de pointe d'utilisation
  - Cours les plus populaires
  - Taux d'abandon par cours
• **Utilisez les données pour décider** :
  - Investir dans les cours populaires
  - Améliorer les cours avec faible engagement
  - Optimiser les ressources serveur
• **Exportez les rapports** : PDF pour les présentations, CSV pour l'analyse approfondie

📊 Conseil : Comparez les données mois par mois pour identifier les tendances saisonnières !`,
      
      courses: `Pour gérer efficacement les cours :

• **Vérifiez la qualité régulièrement** :
  - Contenu à jour et pertinent
  - Ressources pédagogiques complètes
  - Quiz et évaluations bien conçus
• **Organisez le catalogue** :
  - Catégories claires et logiques
  - Tags pour faciliter la recherche
  - Archivez les cours obsolètes
• **Surveillez les métriques** :
  - Taux d'inscription par cours
  - Taux de complétion
  - Notes et feedbacks des étudiants
• **Aidez les enseignants** :
  - Fournissez des templates et guides
  - Organisez des formations
  - Partagez les meilleures pratiques
• **Modérez le contenu** :
  - Vérifiez les nouveaux cours avant publication
  - Assurez-vous du respect des standards
  - Gérez les signalements

🎓 Astuce : Créez un guide de bonnes pratiques pour les enseignants !`,
      
      administration: `Pour optimiser l'administration de la plateforme :

• **Sécurité et confidentialité** :
  - Mettez à jour régulièrement le système
  - Surveillez les tentatives de connexion suspectes
  - Sauvegardez les données quotidiennement
  - Respectez le RGPD et les lois locales
• **Performance système** :
  - Surveillez l'utilisation des ressources
  - Optimisez la base de données
  - Utilisez le cache efficacement
  - Planifiez la scalabilité
• **Maintenance** :
  - Planifiez les mises à jour hors heures de pointe
  - Testez en environnement de staging
  - Communiquez les maintenances à l'avance
  - Gardez un journal des changements
• **Support utilisateur** :
  - Répondez rapidement aux questions
  - Créez une FAQ complète
  - Formez une équipe de support
  - Collectez les feedbacks

🔧 Conseil : Automatisez les tâches répétitives pour gagner du temps !`,
      
      default: `Je suis là pour vous aider dans l'administration de la plateforme ! 👨‍💼

Voici ce que je peux faire pour vous :

• **Gestion des utilisateurs** : Conseils pour gérer étudiants, enseignants et admins
• **Analyse des données** : Interprétation des statistiques et métriques
• **Gestion des cours** : Qualité, organisation et modération du contenu
• **Administration système** : Sécurité, performance et maintenance
• **Support** : Meilleures pratiques et résolution de problèmes

💡 Posez-moi une question spécifique ou choisissez parmi les suggestions ci-dessous !

🚀 Astuce : Utilisez le tableau de bord admin pour avoir une vue d'ensemble :
   • Statistiques en temps réel
   • Gestion centralisée des utilisateurs
   • Surveillance des cours et du contenu
   • Outils d'analyse et de reporting`
    };

    if (lowerQuestion.includes("utilisateur") || lowerQuestion.includes("user") || lowerQuestion.includes("compte") || lowerQuestion.includes("inscription")) {
      return responses.users;
    } else if (lowerQuestion.includes("statistique") || lowerQuestion.includes("analyse") || lowerQuestion.includes("données") || lowerQuestion.includes("métrique")) {
      return responses.statistics;
    } else if (lowerQuestion.includes("cours") || lowerQuestion.includes("contenu") || lowerQuestion.includes("qualité") || lowerQuestion.includes("modér")) {
      return responses.courses;
    } else if (lowerQuestion.includes("admin") || lowerQuestion.includes("sécurité") || lowerQuestion.includes("performance") || lowerQuestion.includes("maintenance") || lowerQuestion.includes("optimis")) {
      return responses.administration;
    }
    return responses.default;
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

  const handleSuggestionClick = (suggestionText) => {
    setQuestion(suggestionText);
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <AdminLayout handleLogout={handleLogout}>
      <div className="ai-assistant-container">
        {/* HEADER */}
        <div className="ai-assistant-header">
          <div className="ai-header-content">
            <div className="ai-header-icon">
              <HiSparkles />
            </div>
            <div className="ai-header-text">
              <h1>Assistant IA Administrateur</h1>
              <p>Votre assistant pour gérer efficacement la plateforme eduNova</p>
            </div>
          </div>
          {messages.length > 0 && (
            <button className="ai-clear-btn" onClick={clearChat}>
              <HiRefresh /> Nouvelle conversation
            </button>
          )}
        </div>

        {/* CHAT AREA */}
        <div className="ai-chat-area">
          {messages.length === 0 ? (
            <div className="ai-welcome">
              <div className="ai-welcome-icon">
                <HiSparkles />
              </div>
              <h2>Bonjour ! Comment puis-je vous aider aujourd'hui ?</h2>
              <p>Je suis votre assistant IA spécialisé en administration de plateforme. Posez-moi vos questions sur la gestion des utilisateurs, l'analyse des données, ou l'administration système.</p>

              {/* SUGGESTIONS */}
              <div className="ai-suggestions-grid">
                {suggestedQuestions.map((category, idx) => {
                  const Icon = category.icon;
                  return (
                    <div key={idx} className="ai-suggestion-category">
                      <div className="category-header">
                        <Icon />
                        <h3>{category.category}</h3>
                      </div>
                      <div className="category-questions">
                        {category.questions.map((q, qIdx) => (
                          <button
                            key={qIdx}
                            className="ai-suggestion-btn"
                            onClick={() => handleSuggestionClick(q)}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="ai-messages">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`ai-message ${msg.type}`}
                >
                  {msg.type === "ai" && (
                    <div className="ai-message-avatar">
                      <HiSparkles />
                    </div>
                  )}
                  <div className="ai-message-content">
                    {msg.content}
                  </div>
                  {msg.type === "user" && (
                    <UserAvatar
                      firstName={user?.first_name}
                      lastName={user?.last_name}
                      profileImage={user?.profile_image}
                      size={36}
                      className="ai-message-avatar-user"
                    />
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="ai-message ai">
                  <div className="ai-message-avatar">
                    <HiSparkles />
                  </div>
                  <div className="ai-message-content typing">
                    <span>●</span><span>●</span><span>●</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        {/* INPUT AREA */}
        <div className="ai-input-area">
          <div className="ai-input-wrapper">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Posez votre question d'administration..."
              className="ai-input"
            />
            <button
              onClick={handleSend}
              disabled={!question.trim() || isLoading}
              className="ai-send-btn"
            >
              <HiPaperAirplane />
            </button>
          </div>
          <p className="ai-input-hint">
            💡 Astuce : Soyez précis dans vos questions pour obtenir des réponses plus pertinentes
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}
