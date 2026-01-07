import { useState, useEffect, useRef } from "react";
import {
  HiSparkles,
  HiX,
  HiPaperAirplane,
  HiLightBulb,
  HiQuestionMarkCircle,
} from "react-icons/hi";
import "./LandingChatbot.css";

export default function LandingChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);
  const bubbleWindowRef = useRef(null);
  const bubbleBtnRef = useRef(null);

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

  const suggestedQuestions = [
    "Qu'est-ce qu'eduNova ?",
    "Comment fonctionne la plateforme ?",
    "Quels types de cours proposez-vous ?",
    "Comment devenir enseignant ?",
  ];

  const generateResponse = (userQuestion) => {
    const lowerQuestion = userQuestion.toLowerCase();
    
    const responses = {
      about: `🎓 **eduNova** est votre plateforme d'apprentissage en ligne tunisienne !

**Notre mission :**
Démocratiser l'éducation de qualité en Tunisie et dans le monde francophone.

**Ce qui nous rend uniques :**
• Plateforme 100% gratuite
• Cours créés par des enseignants locaux experts
• Interface moderne et intuitive
• Assistant IA intégré pour vous accompagner
• Suivi de progression personnalisé
• Quiz interactifs avec correction automatique

**Nos chiffres :**
• 100+ étudiants actifs
• 20+ cours disponibles
• 15+ enseignants experts
• 51% de taux de satisfaction

Rejoignez notre communauté d'apprenants dès aujourd'hui ! 🚀`,

      fonctionnement: `⚙️ **Comment fonctionne eduNova ?**

**Pour les étudiants :**
1. Créez votre compte gratuitement
2. Parcourez notre catalogue de cours
3. Inscrivez-vous aux cours qui vous intéressent
4. Suivez les leçons à votre rythme
5. Passez les quiz pour valider vos acquis
6. Obtenez des badges et certificats

**Pour les enseignants :**
1. Inscrivez-vous en tant qu'enseignant
2. Créez vos cours avec notre éditeur intuitif
3. Ajoutez du contenu multimédia (PDF, vidéos, liens)
4. Créez des quiz et évaluations
5. Suivez la progression de vos étudiants
6. Communiquez via la messagerie intégrée

**Fonctionnalités clés :**
• Tableau de bord personnalisé
• Notifications en temps réel
• Messagerie instantanée
• Statistiques détaillées
• Assistant IA disponible 24/7`,

      cours: `📚 **Nos types de cours sur eduNova**

**Catégories disponibles :**
• **Informatique** : Programmation, développement web, bases de données
• **Sciences** : Mathématiques, physique, chimie
• **Langues** : Français, anglais, arabe
• **Business** : Marketing, gestion, entrepreneuriat
• **Design** : Graphisme, UI/UX, multimédia

**Format des cours :**
• Leçons structurées en modules
• Contenu multimédia (vidéos, PDF, présentations)
• Quiz interactifs après chaque module
• Ressources téléchargeables
• Exercices pratiques

**Niveaux :**
• Débutant
• Intermédiaire
• Avancé

Tous nos cours sont créés par des enseignants experts et validés par notre équipe pédagogique ! 🌟`,

      enseignant: `👨‍🏫 **Devenir enseignant sur eduNova**

**Pourquoi enseigner sur eduNova ?**
• Partagez votre expertise avec des milliers d'étudiants
• Plateforme gratuite, pas de frais d'inscription
• Outils de création de cours intuitifs
• Statistiques détaillées sur vos étudiants
• Assistant IA pour vous aider dans votre pédagogie
• Communauté d'enseignants active

**Comment commencer :**
1. Cliquez sur "S'inscrire" en haut de la page
2. Sélectionnez le rôle "Enseignant"
3. Remplissez votre profil professionnel
4. Attendez la validation de votre compte
5. Commencez à créer vos cours !

**Outils à votre disposition :**
• Éditeur de cours complet
• Création de quiz automatisés
• Gestion des inscriptions
• Messagerie avec vos étudiants
• Tableau de bord analytique
• Planification de sessions

Rejoignez notre équipe d'enseignants passionnés ! 🎯`,

      inscription: `📝 **S'inscrire sur eduNova**

**C'est simple et gratuit !**

**Étapes d'inscription :**
1. Cliquez sur "Se connecter" en haut à droite
2. Choisissez "Créer un compte"
3. Sélectionnez votre rôle :
   • **Étudiant** : Pour suivre des cours
   • **Enseignant** : Pour créer et partager des cours
4. Remplissez vos informations (nom, email, mot de passe)
5. Validez votre inscription
6. Connectez-vous et explorez !

**Avantages immédiats :**
• Accès à tous les cours gratuits
• Tableau de bord personnalisé
• Suivi de votre progression
• Messagerie avec les enseignants
• Assistant IA disponible

⏱️ L'inscription prend moins de 2 minutes !`,

      quiz: `📊 **Les quiz sur eduNova**

**Types de questions :**
• QCM (Questions à choix multiples)
• Vrai/Faux
• Questions ouvertes
• Questions à réponses courtes

**Fonctionnalités :**
• Correction automatique instantanée
• Feedback détaillé après chaque réponse
• Score et pourcentage de réussite
• Possibilité de repasser les quiz
• Historique de vos tentatives

**Pour les enseignants :**
• Création facile de quiz
• Banque de questions réutilisables
• Statistiques sur les performances
• Identification des difficultés des étudiants

Les quiz sont un excellent moyen de valider vos acquis ! 💪`,

      badges: `🏆 **Système de badges eduNova**

**Gagnez des badges en :**
• Complétant des cours
• Réussissant des quiz avec excellence
• Participant activement
• Atteignant des objectifs d'apprentissage

**Types de badges :**
• 🥉 Bronze : Premiers pas
• 🥈 Argent : Progression constante
• 🥇 Or : Excellence académique
• 💎 Diamant : Maîtrise complète

**Avantages :**
• Motivation et gamification
• Reconnaissance de vos efforts
• Profil enrichi
• Partage sur les réseaux sociaux

Collectionnez vos badges et montrez votre progression ! 🌟`,

      messagerie: `💬 **Messagerie eduNova**

**Fonctionnalités :**
• Communication directe avec les enseignants
• Discussions en temps réel
• Notifications instantanées
• Historique des conversations
• Partage de fichiers

**Pour les étudiants :**
• Posez vos questions aux enseignants
• Demandez des clarifications
• Recevez des conseils personnalisés

**Pour les enseignants :**
• Répondez aux questions des étudiants
• Envoyez des annonces
• Accompagnez individuellement

La communication est la clé de l'apprentissage ! 📧`,

      securite: `🔒 **Sécurité sur eduNova**

**Protection de vos données :**
• Chiffrement SSL/TLS
• Mots de passe hashés et sécurisés
• Authentification sécurisée
• Sauvegardes régulières

**Confidentialité :**
• Respect du RGPD
• Données personnelles protégées
• Pas de partage avec des tiers
• Contrôle total de vos informations

**Bonnes pratiques :**
• Utilisez un mot de passe fort
• Ne partagez jamais vos identifiants
• Déconnectez-vous après utilisation

Votre sécurité est notre priorité ! ✅`,

      contact: `📞 **Nous contacter**

**Support eduNova :**
• Email : support@edunova.tn
• Messagerie intégrée (une fois inscrit)
• Assistant IA disponible 24/7

**Temps de réponse :**
• Email : Sous 24h
• Messagerie : Sous 2h en semaine
• Assistant IA : Instantané

**FAQ :**
Consultez notre section "Questions fréquentes" sur la page d'accueil pour des réponses rapides.

Notre équipe est là pour vous aider ! 💪`,

      gratuit: `💰 **eduNova est 100% GRATUIT !**

**Accès gratuit inclut :**
• Inscription sans frais
• Tous les cours disponibles
• Quiz et évaluations
• Messagerie avec les enseignants
• Assistant IA
• Badges et certificats
• Suivi de progression

**Pourquoi gratuit ?**
Notre mission est de rendre l'éducation accessible à tous. Nous croyons que le savoir ne devrait pas avoir de prix.

**Pas de frais cachés :**
• Pas d'abonnement
• Pas de publicités intrusives
• Pas de limitations

Commencez votre apprentissage dès maintenant ! 🎉`,

      default: `👋 **Bienvenue sur eduNova !**

Je suis l'assistant virtuel de la plateforme, spécialisé pour répondre à toutes vos questions sur eduNova.

**Je peux vous aider avec :**
• Présentation de la plateforme
• Processus d'inscription
• Fonctionnement des cours
• Système de quiz et badges
• Devenir enseignant
• Messagerie et communication
• Sécurité et confidentialité
• Tarification (spoiler : c'est gratuit !)

**Questions populaires :**
• "Qu'est-ce qu'eduNova ?"
• "Comment fonctionne la plateforme ?"
• "Quels types de cours proposez-vous ?"
• "Comment devenir enseignant ?"

💡 Posez-moi n'importe quelle question sur eduNova !`
    };

    // Détection des mots-clés améliorée
    if (lowerQuestion.includes("c'est quoi") || lowerQuestion.includes("qu'est-ce") || lowerQuestion.includes("présent") || (lowerQuestion.includes("edunova") && !lowerQuestion.includes("comment"))) {
      return responses.about;
    } else if (lowerQuestion.includes("fonctionne") || lowerQuestion.includes("marche") || lowerQuestion.includes("utiliser")) {
      return responses.fonctionnement;
    } else if (lowerQuestion.includes("cours") || lowerQuestion.includes("formation") || lowerQuestion.includes("apprendre") || lowerQuestion.includes("catégorie")) {
      return responses.cours;
    } else if (lowerQuestion.includes("enseignant") || lowerQuestion.includes("professeur") || lowerQuestion.includes("enseigner") || lowerQuestion.includes("créer un cours")) {
      return responses.enseignant;
    } else if (lowerQuestion.includes("inscr") || lowerQuestion.includes("créer un compte") || lowerQuestion.includes("rejoindre") || lowerQuestion.includes("commencer")) {
      return responses.inscription;
    } else if (lowerQuestion.includes("quiz") || lowerQuestion.includes("évaluation") || lowerQuestion.includes("test") || lowerQuestion.includes("examen")) {
      return responses.quiz;
    } else if (lowerQuestion.includes("badge") || lowerQuestion.includes("récompense") || lowerQuestion.includes("certificat") || lowerQuestion.includes("diplôme")) {
      return responses.badges;
    } else if (lowerQuestion.includes("message") || lowerQuestion.includes("contact") || lowerQuestion.includes("communiquer") || lowerQuestion.includes("discuter")) {
      return responses.messagerie;
    } else if (lowerQuestion.includes("sécur") || lowerQuestion.includes("protég") || lowerQuestion.includes("confidentiel") || lowerQuestion.includes("données") || lowerQuestion.includes("privé")) {
      return responses.securite;
    } else if (lowerQuestion.includes("prix") || lowerQuestion.includes("coût") || lowerQuestion.includes("gratuit") || lowerQuestion.includes("payant") || lowerQuestion.includes("tarif") || lowerQuestion.includes("abonnement")) {
      return responses.gratuit;
    } else if (lowerQuestion.includes("aide") || lowerQuestion.includes("support") || lowerQuestion.includes("joindre") || lowerQuestion.includes("email")) {
      return responses.contact;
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
        content: generateResponse(userMsg.content)
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsLoading(false);
    }, 800);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        ref={bubbleBtnRef}
        className={`landing-chatbot-btn ${isOpen ? "hidden" : ""}`}
        onClick={() => setIsOpen(true)}
        title="Besoin d'aide ?"
      >
        <HiQuestionMarkCircle />
        <span className="chatbot-pulse"></span>
      </button>

      {/* Chat Window */}
      <div ref={bubbleWindowRef} className={`landing-chatbot-window ${isOpen ? "open" : ""}`}>
        {/* Header */}
        <div className="landing-chatbot-header">
          <div className="chatbot-header-content">
            <div className="chatbot-avatar">
              <HiSparkles />
            </div>
            <div className="chatbot-header-text">
              <span className="chatbot-title">Assistant eduNova</span>
              <span className="chatbot-status">
                <span className="status-dot"></span>
                En ligne
              </span>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="chatbot-close-btn" title="Fermer">
            <HiX />
          </button>
        </div>

        {/* Messages */}
        <div className="landing-chatbot-messages">
          {messages.length === 0 ? (
            <div className="chatbot-welcome">
              <div className="chatbot-welcome-icon">
                <HiLightBulb />
              </div>
              <h3>Bonjour ! 👋</h3>
              <p>Je suis là pour répondre à toutes vos questions sur eduNova.</p>
              <div className="chatbot-suggestions">
                {suggestedQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => setQuestion(q)}
                    className="chatbot-suggestion"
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
                  className={`chatbot-message ${msg.type}`}
                >
                  {msg.type === "ai" && (
                    <div className="chatbot-message-avatar">
                      <HiSparkles />
                    </div>
                  )}
                  <div className="chatbot-message-content">
                    {msg.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="chatbot-message ai">
                  <div className="chatbot-message-avatar">
                    <HiSparkles />
                  </div>
                  <div className="chatbot-message-content typing">
                    <span>●</span><span>●</span><span>●</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </>
          )}
        </div>

        {/* Input */}
        <div className="landing-chatbot-input">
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
            className="chatbot-send"
          >
            <HiPaperAirplane />
          </button>
        </div>

        {/* Footer */}
        <div className="landing-chatbot-footer">
          <span>Propulsé par eduNova AI</span>
        </div>
      </div>
    </>
  );
}
