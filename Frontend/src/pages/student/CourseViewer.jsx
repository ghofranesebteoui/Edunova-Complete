import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  HiArrowLeft,
  HiChevronLeft,
  HiChevronRight,
  HiDownload,
  HiCheckCircle,
  HiSparkles,
  HiRefresh,
  HiLightBulb,
  HiX,
  HiBookOpen,
  HiAcademicCap,
  HiMenu,
  HiLogout,
  HiHome,
  HiClipboardList,
  HiChatAlt2,
  HiUser,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import NotificationDropdown from "../../components/NotificationDropdown";
import ThemeToggle from "../../components/ThemeToggle";
import UserAvatar from "../../components/UserAvatar";
import useUserProfile from "../../hooks/useUserProfile";
import API_BASE_URL from "../../config/api";
import "./StudentDashboard.css";
import "./CourseViewer.css";

const SERVER_URL = API_BASE_URL.replace('/api', '');

// Function to extract text from PDF
const extractTextFromPDF = async (pdfUrl) => {
  try {
    // Import PDF.js dynamically
    const pdfjsLib = await import('pdfjs-dist/webpack');
    
    // Configure PDF.js worker
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
    
    const pdf = await pdfjsLib.getDocument(pdfUrl).promise;
    let fullText = '';
    
    // Extract text from all pages (limit to first 10 pages for performance)
    const maxPages = Math.min(pdf.numPages, 10);
    
    for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
      try {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += pageText + '\n\n';
      } catch (pageError) {
        console.warn(`Erreur page ${pageNum}:`, pageError);
        continue;
      }
    }
    
    return fullText.trim();
  } catch (error) {
    console.error('Erreur extraction PDF:', error);
    return null;
  }
};

export default function CourseViewer({ handleLogout }) {
  const navigate = useNavigate();
  const { courseId, contentId } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useUserProfile();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [course, setCourse] = useState(null);
  const [currentContent, setCurrentContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [contentIndex, setContentIndex] = useState(0);
  
  // Flashcards state
  const [flashcards, setFlashcards] = useState([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [generatingCards, setGeneratingCards] = useState(false);
  const [savedCards, setSavedCards] = useState([]);
  const [showFlashcards, setShowFlashcards] = useState(true);
  const [extractingPDF, setExtractingPDF] = useState(false);

  // AI Summary state
  const [summary, setSummary] = useState("");
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [summaryExpanded, setSummaryExpanded] = useState(false);

  const logoutAndRedirect = () => {
    handleLogout();
    navigate("/login");
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

  const getFullName = () => {
    if (!user) return "Étudiant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim();
  };

  const getEmail = () => {
    if (!user) return "etudiant@edunova.tn";
    return user.email || "";
  };

  // Load saved flashcards from localStorage
  const loadSavedFlashcards = useCallback((contentId) => {
    const saved = localStorage.getItem(`flashcards_${courseId}_${contentId}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      setSavedCards(parsed);
      setFlashcards(parsed);
    }
  }, [courseId]);

  // Fetch course and content
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(`${API_BASE_URL}/student/courses/${courseId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const courseData = await response.json();
          setCourse(courseData);
          
          // Find current content
          const contents = courseData.contents || [];
          const idx = contents.findIndex(c => c.id === parseInt(contentId));
          if (idx !== -1) {
            setContentIndex(idx);
            setCurrentContent(contents[idx]);
          } else if (contents.length > 0) {
            setCurrentContent(contents[0]);
          }
          
          // Load saved flashcards for this content
          loadSavedFlashcards(contentId);
        }
      } catch (error) {
        console.error("Erreur:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [courseId, contentId, loadSavedFlashcards]);

  // Save flashcard to saved list
  const saveFlashcard = (card) => {
    const cardWithContext = {
      ...card,
      courseTitle: course?.title,
      contentTitle: currentContent?.title,
      savedAt: new Date().toISOString()
    };
    const newSaved = [...savedCards, cardWithContext];
    setSavedCards(newSaved);
    localStorage.setItem(`flashcards_${courseId}_${contentId}`, JSON.stringify(newSaved));
  };

  // Generate flashcards with AI
  const generateFlashcards = async () => {
    setGeneratingCards(true);
    try {
      const token = localStorage.getItem("token");
      
      // Extract PDF content if it's a PDF file
      let pdfContent = null;
      if (currentContent?.content_type === "pdf" || currentContent?.content_type === "file") {
        const pdfUrl = getContentUrl();
        if (pdfUrl) {
          setExtractingPDF(true);
          pdfContent = await extractTextFromPDF(pdfUrl);
          setExtractingPDF(false);
        }
      }
      
      // Call AI endpoint to generate flashcards based on course content
      const response = await fetch(`${API_BASE_URL}/ai/generate-flashcards`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          courseId: parseInt(courseId),
          contentId: parseInt(contentId),
          contentTitle: currentContent?.title,
          courseTitle: course?.title,
          pdfContent: pdfContent, // Include extracted PDF content
          contentType: currentContent?.content_type,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setFlashcards(data.flashcards || []);
        setCurrentCardIndex(0);
        setIsFlipped(false);
      } else {
        // Fallback: generate sample flashcards based on content
        generateSampleFlashcards(pdfContent);
      }
    } catch (error) {
      console.error("Erreur génération flashcards:", error);
      generateSampleFlashcards();
    } finally {
      setGeneratingCards(false);
      setExtractingPDF(false);
    }
  };

  // Generate sample flashcards as fallback
  const generateSampleFlashcards = (pdfContent = null) => {
    // Questions spécifiques au cours et contenu actuels
    const courseTitle = course?.title || 'ce cours';
    const contentTitle = currentContent?.title || 'ce contenu';
    const contentType = currentContent?.content_type || 'document';
    
    // If we have PDF content, generate more specific questions
    if (pdfContent && pdfContent.length > 100) {
      const contentPreview = pdfContent.substring(0, 500);
      const words = pdfContent.split(/\s+/).filter(word => word.length > 3);
      const keyTerms = [...new Set(words)].slice(0, 10);
      
      const contentBasedQuestions = [
        {
          question: `Quels sont les concepts principaux abordés dans "${contentTitle}" ?`,
          answer: `D'après le contenu du document, les concepts principaux incluent : ${keyTerms.slice(0, 5).join(', ')}. Ces éléments sont essentiels pour comprendre le module "${contentTitle}" dans le cadre de ${courseTitle}.`,
        },
        {
          question: `Résumez les premières informations importantes de "${contentTitle}".`,
          answer: `Le document commence par : "${contentPreview}...". Cette introduction établit le contexte et les objectifs du module dans ${courseTitle}.`,
        },
        {
          question: `Quels termes techniques sont définis dans "${contentTitle}" ?`,
          answer: `Le document contient plusieurs termes techniques importants : ${keyTerms.slice(5, 10).join(', ')}. Chacun de ces termes est crucial pour maîtriser les concepts de ${courseTitle}.`,
        },
        {
          question: `Comment le contenu de "${contentTitle}" s'organise-t-il ?`,
          answer: `Le document est structuré de manière logique pour faciliter l'apprentissage dans ${courseTitle}. Il présente les concepts de base avant d'aborder les applications plus complexes.`,
        },
        {
          question: `Quelles sont les applications pratiques mentionnées dans "${contentTitle}" ?`,
          answer: `Le document présente plusieurs applications pratiques liées à ${courseTitle}. Ces exemples vous aident à comprendre comment appliquer la théorie dans des situations réelles.`,
        }
      ];
      
      setFlashcards(contentBasedQuestions.map((q, idx) => ({
        id: idx + 1,
        question: q.question,
        answer: q.answer
      })));
      setCurrentCardIndex(0);
      setIsFlipped(false);
      return;
    }
    
    const questionPools = [
      // Pool 1: Questions spécifiques au contenu actuel
      [
        {
          question: `Quel est l'objectif principal du module "${contentTitle}" dans le cours ${courseTitle} ?`,
          answer: `Ce module "${contentTitle}" vise à vous faire acquérir des compétences spécifiques dans le cadre du cours ${courseTitle}. Il couvre les aspects essentiels que vous devez maîtriser pour progresser dans votre formation.`,
        },
        {
          question: `Quels sont les concepts clés abordés dans "${contentTitle}" ?`,
          answer: `Les concepts clés de ce module incluent les définitions fondamentales, les méthodologies spécifiques au domaine de ${courseTitle}, et leurs applications pratiques dans votre domaine d'étude.`,
        },
        {
          question: `Comment le contenu "${contentTitle}" s'intègre-t-il dans l'ensemble du cours ${courseTitle} ?`,
          answer: `Ce module fait partie intégrante de votre parcours dans ${courseTitle}. Il établit des bases importantes pour les modules suivants et renforce les acquis des modules précédents.`,
        }
      ],
      // Pool 2: Questions de compréhension spécifiques
      [
        {
          question: `Quelles compétences développez-vous en étudiant "${contentTitle}" dans ${courseTitle} ?`,
          answer: `En étudiant ce module, vous développez des compétences analytiques, techniques et pratiques directement liées aux objectifs pédagogiques de ${courseTitle}. Ces compétences vous seront utiles dans votre parcours professionnel.`,
        },
        {
          question: `Quelles sont les applications pratiques de "${contentTitle}" dans le domaine de ${courseTitle} ?`,
          answer: `Ce contenu trouve des applications directes dans les situations professionnelles liées à ${courseTitle}. Les concepts étudiés vous permettront de résoudre des problèmes concrets dans votre domaine.`,
        },
        {
          question: `Quels prérequis sont nécessaires pour bien comprendre "${contentTitle}" ?`,
          answer: `Pour maîtriser ce module, une bonne compréhension des modules précédents de ${courseTitle} est recommandée, ainsi qu'une pratique régulière des concepts abordés.`,
        }
      ],
      // Pool 3: Questions d'analyse du contenu
      [
        {
          question: `Comment évaluer votre compréhension du module "${contentTitle}" ?`,
          answer: `Testez votre compréhension en expliquant les concepts de "${contentTitle}" avec vos propres mots, en identifiant les liens avec d'autres modules de ${courseTitle}, et en appliquant les connaissances à des exemples concrets.`,
        },
        {
          question: `Quel est le lien entre "${contentTitle}" et les objectifs globaux de ${courseTitle} ?`,
          answer: `Ce module contribue directement aux objectifs pédagogiques de ${courseTitle} en vous apportant des connaissances et compétences spécifiques qui s'intègrent dans votre formation globale.`,
        },
        {
          question: `Comment ce module "${contentTitle}" prépare-t-il aux évaluations de ${courseTitle} ?`,
          answer: `Les concepts étudiés dans ce module sont essentiels pour réussir les évaluations de ${courseTitle}. Assurez-vous de maîtriser les points clés et de savoir les appliquer dans différents contextes.`,
        }
      ],
      // Pool 4: Questions de révision spécifiques au cours
      [
        {
          question: `Quelles méthodes d'étude sont les plus efficaces pour maîtriser "${contentTitle}" dans ${courseTitle} ?`,
          answer: `Pour ce type de contenu (${contentType}), alternez entre lecture active, prise de notes structurées, révisions espacées et mise en pratique des concepts spécifiques à ${courseTitle}.`,
        },
        {
          question: `Comment organiser vos révisions pour le module "${contentTitle}" ?`,
          answer: `Créez un planning de révision spécifique à ce module, identifiez les points clés de "${contentTitle}", et testez régulièrement vos connaissances en lien avec les autres modules de ${courseTitle}.`,
        },
        {
          question: `Quelles ressources complémentaires peuvent enrichir votre compréhension de "${contentTitle}" ?`,
          answer: `Explorez des ressources additionnelles liées au domaine de ${courseTitle}, consultez des exemples pratiques, et n'hésitez pas à approfondir les aspects qui vous intéressent le plus dans ce module.`,
        }
      ],
      // Pool 5: Questions de synthèse du cours
      [
        {
          question: `Résumez les trois points les plus importants du module "${contentTitle}" pour votre formation en ${courseTitle}.`,
          answer: `Les points essentiels de ce module sont : 1) Les concepts fondamentaux spécifiques à ${courseTitle}, 2) Leur application pratique dans votre domaine d'étude, 3) Leur intégration dans votre parcours de formation global.`,
        },
        {
          question: `Comment expliquer le contenu de "${contentTitle}" à un collègue qui suit aussi ${courseTitle} ?`,
          answer: `Utilisez des exemples concrets liés au domaine de ${courseTitle}, établissez des liens avec les autres modules du cours, et mettez l'accent sur les applications pratiques de ce module spécifique.`,
        },
        {
          question: `Quelles questions vous posez-vous encore sur "${contentTitle}" dans le contexte de ${courseTitle} ?`,
          answer: `Identifiez les aspects de ce module qui nécessitent un approfondissement, cherchez des liens avec d'autres concepts de ${courseTitle}, et n'hésitez pas à explorer les applications avancées de ces connaissances.`,
        }
      ]
    ];

    // Sélectionner aléatoirement des questions de différents pools
    const selectedCards = [];
    const usedQuestions = new Set();
    
    // Mélanger les pools
    const shuffledPools = [...questionPools].sort(() => Math.random() - 0.5);
    
    // Sélectionner 5-7 questions aléatoirement
    const targetCount = Math.floor(Math.random() * 3) + 5; // Entre 5 et 7 cartes
    
    for (let i = 0; i < targetCount && selectedCards.length < targetCount; i++) {
      const poolIndex = i % shuffledPools.length;
      const pool = shuffledPools[poolIndex];
      const availableQuestions = pool.filter(q => !usedQuestions.has(q.question));
      
      if (availableQuestions.length > 0) {
        const randomQuestion = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
        selectedCards.push({
          id: selectedCards.length + 1,
          question: randomQuestion.question,
          answer: randomQuestion.answer
        });
        usedQuestions.add(randomQuestion.question);
      }
    }

    // Si pas assez de cartes, compléter avec des questions génériques spécifiques au cours
    while (selectedCards.length < 5) {
      const genericQuestions = [
        {
          question: `Que retenez-vous de "${contentTitle}" dans votre parcours ${courseTitle} ?`,
          answer: `Réfléchissez aux concepts principaux de ce module et à leur importance dans votre formation en ${courseTitle}. Identifiez comment ces connaissances enrichissent votre compréhension globale du domaine.`,
        },
        {
          question: `Comment ce module "${contentTitle}" enrichit-il vos connaissances en ${courseTitle} ?`,
          answer: `Ce module apporte des compétences spécifiques qui complètent votre formation en ${courseTitle}. Analysez les nouvelles perspectives qu'il vous offre et leur utilité pour vos objectifs d'apprentissage.`,
        },
        {
          question: `Quels défis avez-vous rencontrés en étudiant "${contentTitle}" et comment les avez-vous surmontés ?`,
          answer: `Identifiez les difficultés spécifiques à ce module de ${courseTitle} et les stratégies que vous avez développées pour les surmonter. Cette réflexion vous aidera à progresser plus efficacement.`,
        }
      ];
      
      const randomGeneric = genericQuestions[Math.floor(Math.random() * genericQuestions.length)];
      if (!usedQuestions.has(randomGeneric.question)) {
        selectedCards.push({
          id: selectedCards.length + 1,
          question: randomGeneric.question,
          answer: randomGeneric.answer
        });
        usedQuestions.add(randomGeneric.question);
      } else {
        break;
      }
    }

    setFlashcards(selectedCards);
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  // Generate AI summary of the course content
  const generateAISummary = async () => {
    setGeneratingSummary(true);
    try {
      const token = localStorage.getItem("token");
      
      // Extract PDF content if it's a PDF file
      let pdfContent = null;
      if (currentContent?.content_type === "pdf" || currentContent?.content_type === "file") {
        const pdfUrl = getContentUrl();
        if (pdfUrl) {
          setExtractingPDF(true);
          pdfContent = await extractTextFromPDF(pdfUrl);
          setExtractingPDF(false);
        }
      }
      
      // Call AI endpoint to generate summary based on course content
      const response = await fetch(`${API_BASE_URL}/ai/generate-summary`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          courseId: parseInt(courseId),
          contentId: parseInt(contentId),
          contentTitle: currentContent?.title,
          courseTitle: course?.title,
          pdfContent: pdfContent, // Include extracted PDF content
          contentType: currentContent?.content_type,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setSummary(data.summary || "");
        setShowSummary(true);
      } else {
        // Fallback: generate sample summary based on content
        generateSampleSummary(pdfContent);
      }
    } catch (error) {
      console.error("Erreur génération résumé:", error);
      generateSampleSummary();
    } finally {
      setGeneratingSummary(false);
      setExtractingPDF(false);
    }
  };

  // Generate sample summary as fallback
  const generateSampleSummary = (pdfContent = null) => {
    const courseTitle = course?.title || 'votre formation';
    const contentTitle = currentContent?.title || 'ce contenu';
    const contentType = currentContent?.content_type || 'document';
    const moduleNumber = contentIndex + 1;
    const totalModules = course?.contents?.length || 0;
    
    // If we have PDF content, generate a content-based summary
    if (pdfContent && pdfContent.length > 100) {
      const contentPreview = pdfContent.substring(0, 1000);
      const words = pdfContent.split(/\s+/).filter(word => word.length > 4);
      const keyTerms = [...new Set(words)].slice(0, 15);
      
      const contentBasedSummary = `## 📚 Résumé basé sur le contenu : ${contentTitle}

### 🎯 Contexte du module
**Cours :** ${courseTitle}  
**Module :** ${moduleNumber}/${totalModules} - ${contentTitle}  
**Type de contenu :** ${contentType}

### 📖 Contenu principal du document
Le document "${contentTitle}" présente les informations suivantes :

${contentPreview}...

### 💡 Concepts clés identifiés
Les termes et concepts importants abordés dans ce module incluent :
${keyTerms.map(term => `• **${term}** : Concept fondamental pour ${courseTitle}`).join('\n')}

### 🚀 Structure du document
Ce module s'organise de manière progressive pour faciliter votre apprentissage dans ${courseTitle}. Le contenu est structuré pour vous permettre de :
- Comprendre les concepts de base
- Assimiler les définitions importantes
- Appliquer les connaissances dans des contextes pratiques
- Établir des liens avec les autres modules du cours

### 📊 Conseils pour étudier ce module
- Concentrez-vous sur les termes clés identifiés
- Reliez le contenu aux objectifs de ${courseTitle}
- Utilisez les flashcards pour mémoriser les concepts importants
- Pratiquez avec des exemples concrets du domaine`;

      setSummary(contentBasedSummary);
      setShowSummary(true);
      return;
    }
    
    const summaryTemplates = [
      `## 📚 Résumé du module : ${contentTitle}

### 🎯 Contexte du module
**Cours :** ${courseTitle}  
**Module :** ${moduleNumber}/${totalModules} - ${contentTitle}  
**Type de contenu :** ${contentType}

### 📖 Objectifs spécifiques de ce module
Ce module "${contentTitle}" fait partie intégrante de votre formation en ${courseTitle}. Il vise à vous faire acquérir des compétences spécifiques qui s'articulent avec les autres modules du cours pour construire une expertise complète dans le domaine.

### 💡 Points clés du module "${contentTitle}"
• **Concepts fondamentaux** : Les bases théoriques spécifiques à ce module de ${courseTitle}
• **Applications pratiques** : Comment utiliser ces connaissances dans le contexte de ${courseTitle}
• **Méthodologies** : Les approches et techniques spécifiques abordées dans ce module
• **Liens interdisciplinaires** : Connexions avec les autres modules de ${courseTitle}

### 🚀 Intégration dans votre parcours ${courseTitle}
Ce module ${moduleNumber} s'inscrit dans la progression pédagogique de ${courseTitle} :
- **Prérequis** : Connaissances des modules précédents (1-${moduleNumber-1})
- **Contribution** : Apports spécifiques à votre formation en ${courseTitle}
- **Préparation** : Bases pour les modules suivants (${moduleNumber+1}-${totalModules})

### 📊 Conseils pour réussir ce module
- Reliez les concepts de "${contentTitle}" aux autres modules de ${courseTitle}
- Pratiquez avec des exemples spécifiques au domaine
- Identifiez les applications dans votre futur professionnel
- Utilisez les flashcards pour mémoriser les points clés`,

      `## 🔍 Analyse approfondie : ${contentTitle} (${courseTitle})

### 📋 Vue d'ensemble du module
**Position dans le cours :** Module ${moduleNumber} sur ${totalModules} de ${courseTitle}  
**Objectif pédagogique :** Développer des compétences spécifiques dans le cadre de votre formation

### 🏗️ Structure et progression
Ce module "${contentTitle}" s'organise selon la logique pédagogique de ${courseTitle} :
• **Fondements** : Concepts de base spécifiques à ce module
• **Développement** : Approfondissement des notions clés
• **Applications** : Mise en pratique dans le contexte de ${courseTitle}
• **Évaluation** : Vérification des acquis pour ce module

### 🎓 Compétences développées dans ce module
À l'issue de "${contentTitle}", vous devriez maîtriser :
- Les concepts spécifiques abordés dans ce module de ${courseTitle}
- Leur application pratique dans votre domaine d'étude
- Les liens avec les autres modules du cours
- Les méthodes d'analyse appropriées à ce contenu

### 📈 Progression dans ${courseTitle}
**Modules précédents :** Ont établi les bases nécessaires  
**Ce module :** Développe des compétences spécifiques  
**Modules suivants :** S'appuieront sur ces acquis  

### 🌟 Stratégies de réussite pour ce module
- Connectez "${contentTitle}" aux objectifs globaux de ${courseTitle}
- Identifiez les applications concrètes dans votre domaine
- Pratiquez régulièrement avec les outils du cours
- Préparez-vous aux évaluations spécifiques à ce module`,

      `## 💭 Synthèse personnalisée : ${contentTitle}

### 🧠 Analyse cognitive de ce module
Le module "${contentTitle}" dans ${courseTitle} stimule plusieurs types d'apprentissage spécifiques à votre domaine d'étude. Il développe votre capacité à traiter l'information de manière structurée dans le contexte particulier de ce cours.

### 🔗 Interconnexions spécifiques
Les concepts de "${contentTitle}" s'articulent avec :
• Les modules ${moduleNumber > 1 ? `précédents (1-${moduleNumber-1})` : 'suivants'} de ${courseTitle}
• Les compétences transversales de votre formation
• Les applications professionnelles de votre domaine
• Les enjeux contemporains liés à ${courseTitle}

### 📈 Votre progression dans ${courseTitle}
**Étape actuelle :** Module ${moduleNumber}/${totalModules} - "${contentTitle}"  
**Acquis :** Compétences spécifiques à ce module  
**Objectif :** Intégration dans votre parcours global de ${courseTitle}  

### 🎯 Impact sur votre formation en ${courseTitle}
Ce module contribue spécifiquement à :
- Votre expertise dans le domaine de ${courseTitle}
- Vos compétences analytiques spécialisées
- Votre préparation aux défis professionnels du secteur
- Votre capacité à résoudre des problèmes spécifiques

### 🔮 Perspectives d'approfondissement
Pour aller plus loin avec "${contentTitle}" :
- Explorez les applications avancées dans ${courseTitle}
- Recherchez des cas d'étude spécifiques à votre domaine
- Connectez-vous avec d'autres étudiants de ${courseTitle}
- Préparez les modules suivants en consolidant ces acquis`
    ];

    // Sélectionner aléatoirement un template
    const randomTemplate = summaryTemplates[Math.floor(Math.random() * summaryTemplates.length)];
    setSummary(randomTemplate);
    setShowSummary(true);
  };

  // Navigation between contents
  const goToPreviousContent = () => {
    if (contentIndex > 0 && course?.contents) {
      const newIndex = contentIndex - 1;
      const newContent = course.contents[newIndex];
      setContentIndex(newIndex);
      setCurrentContent(newContent);
      navigate(`/etudiant/course/${courseId}/view/${newContent.id}`);
      loadSavedFlashcards(newContent.id);
      setFlashcards([]);
    }
  };

  const goToNextContent = () => {
    if (course?.contents && contentIndex < course.contents.length - 1) {
      const newIndex = contentIndex + 1;
      const newContent = course.contents[newIndex];
      setContentIndex(newIndex);
      setCurrentContent(newContent);
      navigate(`/etudiant/course/${courseId}/view/${newContent.id}`);
      loadSavedFlashcards(newContent.id);
      setFlashcards([]);
    }
  };

  // Mark content as complete
  const handleMarkComplete = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/student/courses/${courseId}/contents/${contentId}/complete`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      if (response.ok) {
        setCurrentContent(prev => ({ ...prev, completed: true }));
        // Update course contents
        setCourse(prev => ({
          ...prev,
          contents: prev.contents.map(c => 
            c.id === parseInt(contentId) ? { ...c, completed: true } : c
          )
        }));
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  // Flashcard navigation
  const nextCard = () => {
    if (currentCardIndex < flashcards.length - 1) {
      setCurrentCardIndex(prev => prev + 1);
      setIsFlipped(false);
    }
  };

  const prevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(prev => prev - 1);
      setIsFlipped(false);
    }
  };

  const flipCard = () => setIsFlipped(!isFlipped);

  // Get content URL for viewer
  const getContentUrl = () => {
    if (!currentContent) return null;
    if (currentContent.file_path) {
      return `${SERVER_URL}/uploads/${currentContent.file_path}`;
    }
    return currentContent.url;
  };

  const menuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/etudiant" },
    { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/etudiant/courses" },
    { id: "quiz", label: "Quiz", icon: HiClipboardList, path: "/etudiant/quiz" },
    { id: "messages", label: "Messagerie", icon: HiChatAlt2, path: "/etudiant/messages" },
  ];

  const handleMenuClick = (item) => {
    setSidebarOpen(false);
    if (item.path) navigate(item.path);
  };


  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>⏳</div>
          <p>Chargement du contenu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`student-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

      {/* Sidebar */}
      <aside className={`sidebar-drawer ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo">
            <div className="edunova-icon"><HiAcademicCap /></div>
            <span className="edunova-text">eduNova</span>
          </div>
          <button className="sidebar-close-btn" onClick={toggleSidebar}><HiX /></button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} className="sidebar-nav-item" onClick={() => handleMenuClick(item)}>
                <Icon className="sidebar-nav-icon" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-nav-item logout-item" onClick={logoutAndRedirect}>
            <HiLogout className="sidebar-nav-icon" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content-wrapper">
        {/* Header */}
        <header className="student-header">
          <div className="header-content">
            <div className="header-left">
              <button className="menu-toggle-btn" onClick={toggleSidebar}><HiMenu /></button>
              <div className="logo">
                <div className="edunova-icon"><HiAcademicCap /></div>
                <span className="edunova-text">eduNova</span>
              </div>
            </div>

            <div className="header-actions">
              <ThemeToggle />
              <NotificationDropdown />

              <div className="header-user-menu">
                <UserAvatar firstName={user?.first_name} lastName={user?.last_name} profileImage={user?.profile_image}
                  size={40} className="header-user-avatar" onClick={toggleProfileMenu} />

                {profileMenuOpen && (
                  <div className="header-profile-dropdown">
                    <div className="profile-dropdown-header">
                      <UserAvatar firstName={user?.first_name} lastName={user?.last_name} profileImage={user?.profile_image}
                        size={48} className="profile-dropdown-avatar" />
                      <div>
                        <p className="profile-dropdown-name">{getFullName()}</p>
                        <p className="profile-dropdown-email">{getEmail()}</p>
                      </div>
                    </div>
                    <div className="profile-dropdown-divider"></div>
                    <button className="profile-dropdown-item" onClick={() => navigate("/profile/student")}>
                      <HiUser /> Mon Profil
                    </button>
                    <div className="profile-dropdown-divider"></div>
                    <button className="profile-dropdown-item logout-item" onClick={logoutAndRedirect}>
                      <HiLogout /> Déconnexion
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Course Viewer Content */}
        <main className="student-main-content" style={{ padding: "1rem" }}>
          {/* Top Navigation Bar */}
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0.75rem 1rem",
            background: "white",
            borderRadius: "0.75rem",
            marginBottom: "1rem",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            flexWrap: "wrap",
            gap: "0.75rem"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <button onClick={() => navigate(`/etudiant/course/${courseId}`)} style={{
                display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem 1rem",
                background: "#f1f5f9", border: "none", borderRadius: "0.5rem", cursor: "pointer",
                color: "#64748b", fontWeight: "500"
              }}>
                <HiArrowLeft /> Retour
              </button>
              <div>
                <h1 style={{ fontSize: "1rem", fontWeight: "600", color: "#1e293b", margin: 0 }}>
                  {currentContent?.title || "Contenu"}
                </h1>
                <p style={{ fontSize: "0.8rem", color: "#64748b", margin: 0 }}>
                  {course?.title} • Module {contentIndex + 1}/{course?.contents?.length || 0}
                </p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <button onClick={goToPreviousContent} disabled={contentIndex === 0} style={{
                padding: "0.5rem", background: contentIndex === 0 ? "#f1f5f9" : "#e0e7ff",
                border: "none", borderRadius: "0.5rem", cursor: contentIndex === 0 ? "not-allowed" : "pointer",
                opacity: contentIndex === 0 ? 0.5 : 1
              }}>
                <HiChevronLeft size={20} />
              </button>
              <button onClick={goToNextContent} disabled={!course?.contents || contentIndex >= course.contents.length - 1} style={{
                padding: "0.5rem", background: (!course?.contents || contentIndex >= course.contents.length - 1) ? "#f1f5f9" : "#e0e7ff",
                border: "none", borderRadius: "0.5rem", 
                cursor: (!course?.contents || contentIndex >= course.contents.length - 1) ? "not-allowed" : "pointer",
                opacity: (!course?.contents || contentIndex >= course.contents.length - 1) ? 0.5 : 1
              }}>
                <HiChevronRight size={20} />
              </button>
              
              <button onClick={handleMarkComplete} disabled={currentContent?.completed} style={{
                display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem 1rem",
                background: currentContent?.completed ? "#10b981" : "#f59e0b", color: "white",
                border: "none", borderRadius: "0.5rem", cursor: currentContent?.completed ? "default" : "pointer",
                fontWeight: "500"
              }}>
                <HiCheckCircle /> {currentContent?.completed ? "Terminé" : "Marquer terminé"}
              </button>

              <button onClick={() => setShowFlashcards(!showFlashcards)} style={{
                display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem 1rem",
                background: showFlashcards ? "#7c3aed" : "#e0e7ff", 
                color: showFlashcards ? "white" : "#7c3aed",
                border: "none", borderRadius: "0.5rem", cursor: "pointer", fontWeight: "500"
              }}>
                <HiSparkles /> {showFlashcards ? "Masquer Flashcards" : "Afficher Flashcards"}
              </button>

              <button onClick={() => setShowSummary(!showSummary)} style={{
                display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem 1rem",
                background: showSummary ? "#059669" : "#ecfdf5", 
                color: showSummary ? "white" : "#059669",
                border: "none", borderRadius: "0.5rem", cursor: "pointer", fontWeight: "500"
              }}>
                <HiLightBulb /> {showSummary ? "Masquer Résumé" : "Résumé IA"}
              </button>
            </div>
          </div>


          {/* Main Content Area - Split View */}
          <div 
            className={`course-viewer-grid ${showFlashcards || showSummary ? 'with-panels' : 'without-panels'}`}
            style={{
              display: "flex",
              gap: "1rem",
              height: "calc(100vh - 180px)",
              minHeight: "600px",
              width: "100%"
            }}
          >
            {/* PDF/Content Viewer */}
            <div 
              className="pdf-viewer-container"
              style={{
                flex: (showFlashcards && showSummary) ? "2" : (showFlashcards || showSummary) ? "2" : "1",
                background: "#f1f5f9",
                borderRadius: "0.75rem",
                overflow: "hidden",
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                display: "flex",
                flexDirection: "column",
                position: "relative",
                height: "100%"
              }}
            >
              {/* Toolbar */}
              <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0.5rem 1rem",
                background: "white",
                borderBottom: "1px solid #e2e8f0"
              }}>
                <span style={{ fontSize: "0.875rem", color: "#64748b" }}>
                  {currentContent?.title}
                </span>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <a 
                    href={getContentUrl()} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{
                      padding: "0.375rem 0.75rem",
                      background: "#f1f5f9",
                      border: "1px solid #e2e8f0",
                      borderRadius: "0.375rem",
                      fontSize: "0.8rem",
                      color: "#64748b",
                      textDecoration: "none",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.25rem"
                    }}
                  >
                    Ouvrir ↗
                  </a>
                  <a 
                    href={`${SERVER_URL}/download/${currentContent?.file_path}`}
                    style={{
                      padding: "0.375rem 0.75rem",
                      background: "#7c3aed",
                      border: "none",
                      borderRadius: "0.375rem",
                      fontSize: "0.8rem",
                      color: "white",
                      textDecoration: "none",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.25rem"
                    }}
                  >
                    <HiDownload size={14} /> Télécharger
                  </a>
                </div>
              </div>
              
              {/* Content Area */}
              <div style={{ flex: 1, position: "relative" }}>
                {currentContent?.content_type === "pdf" || currentContent?.content_type === "file" ? (
                  <embed
                    src={`${getContentUrl()}#toolbar=1&navpanes=1&scrollbar=1`}
                    type="application/pdf"
                    style={{
                      width: "100%",
                      height: "100%",
                      border: "none"
                    }}
                    title={currentContent?.title}
                  />
                ) : currentContent?.content_type === "video" ? (
                <div style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center", 
                  height: "100%",
                  background: "#0f172a"
                }}>
                  <video
                    src={getContentUrl()}
                    controls
                    style={{ maxWidth: "100%", maxHeight: "100%" }}
                  />
                </div>
              ) : currentContent?.content_type === "link" ? (
                <iframe
                  src={currentContent?.url}
                  style={{
                    width: "100%",
                    height: "100%",
                    border: "none"
                  }}
                  title={currentContent?.title}
                />
              ) : (
                <div style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center", 
                  height: "100%",
                  flexDirection: "column",
                  gap: "1rem"
                }}>
                  <HiBookOpen style={{ fontSize: "4rem", color: "#cbd5e1" }} />
                  <p style={{ color: "#64748b" }}>Contenu non disponible pour l'affichage</p>
                  <a href={getContentUrl()} target="_blank" rel="noopener noreferrer" style={{
                    padding: "0.75rem 1.5rem",
                    background: "#7c3aed",
                    color: "white",
                    borderRadius: "0.5rem",
                    textDecoration: "none",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}>
                    <HiDownload /> Télécharger
                  </a>
                </div>
              )}
            </div>
            </div>

            {/* Flashcards Panel */}
            {showFlashcards && (
              <div 
                className="flashcards-panel"
                style={{
                  flex: "1",
                  minWidth: "350px",
                  maxWidth: "450px",
                  background: "white",
                  borderRadius: "0.75rem",
                  boxShadow: "0 4px 12px rgba(124, 58, 237, 0.15)",
                  border: "1px solid #e0e7ff",
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                  height: "100%"
                }}
              >
                {/* Flashcards Header */}
                <div style={{
                  padding: "1rem",
                  borderBottom: "1px solid #e2e8f0",
                  background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
                  color: "white"
                }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <HiSparkles size={20} />
                      <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: "600" }}>Assistant IA - Flashcards</h3>
                    </div>
                    <button onClick={() => setShowFlashcards(false)} style={{
                      background: "rgba(255,255,255,0.2)",
                      border: "none",
                      borderRadius: "0.25rem",
                      padding: "0.25rem",
                      cursor: "pointer",
                      color: "white"
                    }}>
                      <HiX size={18} />
                    </button>
                  </div>
                  <p style={{ margin: "0.5rem 0 0", fontSize: "0.8rem", opacity: 0.9 }}>
                    Cartes de révision pour "{currentContent?.title}" - {course?.title}
                  </p>
                </div>

                {/* Flashcards Content */}
                <div style={{ flex: 1, padding: "1rem", overflowY: "auto" }}>
                  {flashcards.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
                      <HiLightBulb style={{ fontSize: "3rem", color: "#fbbf24", marginBottom: "1rem" }} />
                      <h4 style={{ color: "#1e293b", marginBottom: "0.5rem" }}>Générer des Flashcards</h4>
                      <p style={{ color: "#64748b", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
                        Créez des cartes de révision spécifiques à ce module de {course?.title}
                      </p>
                      <button onClick={generateFlashcards} disabled={generatingCards || extractingPDF} style={{
                        padding: "0.75rem 1.5rem",
                        background: (generatingCards || extractingPDF) ? "#cbd5e1" : "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
                        color: "white",
                        border: "none",
                        borderRadius: "0.5rem",
                        cursor: (generatingCards || extractingPDF) ? "not-allowed" : "pointer",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        margin: "0 auto"
                      }}>
                        {extractingPDF ? (
                          <>
                            <HiRefresh className="animate-spin" /> Lecture du PDF...
                          </>
                        ) : generatingCards ? (
                          <>
                            <HiRefresh className="animate-spin" /> Génération...
                          </>
                        ) : (
                          <>
                            <HiSparkles /> Générer avec l'IA
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Current Flashcard */}
                      <div 
                        onClick={flipCard}
                        style={{
                          background: isFlipped 
                            ? "linear-gradient(135deg, #10b981 0%, #34d399 100%)" 
                            : "linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)",
                          borderRadius: "0.75rem",
                          padding: "1.5rem",
                          minHeight: "200px",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "center",
                          cursor: "pointer",
                          color: "white",
                          transition: "all 0.3s ease",
                          marginBottom: "1rem",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
                        }}
                      >
                        <div style={{ 
                          fontSize: "0.75rem", 
                          opacity: 0.8, 
                          marginBottom: "0.75rem",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem"
                        }}>
                          {isFlipped ? "💡 Réponse" : "❓ Question"}
                        </div>
                        <p style={{ 
                          fontSize: "1rem", 
                          lineHeight: "1.6",
                          margin: 0
                        }}>
                          {isFlipped 
                            ? flashcards[currentCardIndex]?.answer 
                            : flashcards[currentCardIndex]?.question}
                        </p>
                        <div style={{ 
                          fontSize: "0.75rem", 
                          opacity: 0.7, 
                          marginTop: "1rem",
                          textAlign: "center"
                        }}>
                          Cliquez pour {isFlipped ? "voir la question" : "voir la réponse"}
                        </div>
                      </div>

                      {/* Card Navigation */}
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: "1rem"
                      }}>
                        <button onClick={prevCard} disabled={currentCardIndex === 0} style={{
                          padding: "0.5rem 1rem",
                          background: currentCardIndex === 0 ? "#f1f5f9" : "#e0e7ff",
                          border: "none",
                          borderRadius: "0.5rem",
                          cursor: currentCardIndex === 0 ? "not-allowed" : "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.25rem",
                          color: "#64748b",
                          opacity: currentCardIndex === 0 ? 0.5 : 1
                        }}>
                          <HiChevronLeft /> Préc.
                        </button>
                        
                        <span style={{ color: "#64748b", fontSize: "0.875rem", fontWeight: "500" }}>
                          {currentCardIndex + 1} / {flashcards.length}
                        </span>
                        
                        <button onClick={nextCard} disabled={currentCardIndex >= flashcards.length - 1} style={{
                          padding: "0.5rem 1rem",
                          background: currentCardIndex >= flashcards.length - 1 ? "#f1f5f9" : "#e0e7ff",
                          border: "none",
                          borderRadius: "0.5rem",
                          cursor: currentCardIndex >= flashcards.length - 1 ? "not-allowed" : "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.25rem",
                          color: "#64748b",
                          opacity: currentCardIndex >= flashcards.length - 1 ? 0.5 : 1
                        }}>
                          Suiv. <HiChevronRight />
                        </button>
                      </div>

                      {/* Actions */}
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button onClick={() => saveFlashcard(flashcards[currentCardIndex])} style={{
                          flex: 1,
                          padding: "0.5rem",
                          background: "#f0fdf4",
                          border: "1px solid #10b981",
                          borderRadius: "0.5rem",
                          cursor: "pointer",
                          color: "#10b981",
                          fontWeight: "500",
                          fontSize: "0.875rem"
                        }}>
                          💾 Sauvegarder
                        </button>
                        <button onClick={generateFlashcards} disabled={generatingCards || extractingPDF} style={{
                          flex: 1,
                          padding: "0.5rem",
                          background: "#f5f3ff",
                          border: "1px solid #7c3aed",
                          borderRadius: "0.5rem",
                          cursor: (generatingCards || extractingPDF) ? "not-allowed" : "pointer",
                          color: "#7c3aed",
                          fontWeight: "500",
                          fontSize: "0.875rem"
                        }}>
                          <HiRefresh style={{ marginRight: "0.25rem" }} /> 
                          {extractingPDF ? "Lecture..." : "Régénérer"}
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* Saved Cards Section */}
                {savedCards.length > 0 && (
                  <div style={{
                    borderTop: "1px solid #e2e8f0",
                    padding: "1rem",
                    background: "#f8fafc"
                  }}>
                    <h4 style={{ 
                      margin: "0 0 0.75rem", 
                      fontSize: "0.875rem", 
                      color: "#64748b",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem"
                    }}>
                      📚 Cartes sauvegardées pour ce module ({savedCards.length})
                    </h4>
                    <div style={{ 
                      maxHeight: "150px", 
                      overflowY: "auto",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.5rem"
                    }}>
                      {savedCards.map((card, idx) => (
                        <div key={idx} style={{
                          padding: "0.75rem",
                          background: "white",
                          borderRadius: "0.5rem",
                          border: "1px solid #e2e8f0",
                          fontSize: "0.8rem",
                          color: "#475569"
                        }}>
                          <strong style={{ color: "#7c3aed" }}>Q:</strong> {card.question.substring(0, 60)}...
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* AI Summary Panel */}
            {showSummary && (
              <div 
                className="summary-panel"
                style={{
                  flex: "1",
                  minWidth: "300px",
                  maxWidth: "400px",
                  background: "white",
                  borderRadius: "0.75rem",
                  boxShadow: "0 4px 12px rgba(5, 150, 105, 0.15)",
                  border: "1px solid #d1fae5",
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                  height: "100%"
                }}
              >
                {/* Summary Header */}
                <div style={{
                  padding: "1rem",
                  borderBottom: "1px solid #e2e8f0",
                  background: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
                  color: "white"
                }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <HiLightBulb size={20} />
                      <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: "600" }}>Résumé IA</h3>
                    </div>
                    <button onClick={() => setShowSummary(false)} style={{
                      background: "rgba(255,255,255,0.2)",
                      border: "none",
                      borderRadius: "0.25rem",
                      padding: "0.25rem",
                      cursor: "pointer",
                      color: "white"
                    }}>
                      <HiX size={18} />
                    </button>
                  </div>
                  <p style={{ margin: "0.5rem 0 0", fontSize: "0.8rem", opacity: 0.9 }}>
                    Synthèse intelligente de "{currentContent?.title}" - {course?.title}
                  </p>
                </div>

                {/* Summary Content */}
                <div style={{ flex: 1, padding: "1rem", overflowY: "auto" }}>
                  {!summary ? (
                    <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
                      <HiLightBulb style={{ fontSize: "3rem", color: "#10b981", marginBottom: "1rem" }} />
                      <h4 style={{ color: "#1e293b", marginBottom: "0.5rem" }}>Générer un Résumé</h4>
                      <p style={{ color: "#64748b", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
                        Créez un résumé intelligent spécifique à ce module de {course?.title}
                      </p>
                      <button onClick={generateAISummary} disabled={generatingSummary || extractingPDF} style={{
                        padding: "0.75rem 1.5rem",
                        background: (generatingSummary || extractingPDF) ? "#cbd5e1" : "linear-gradient(135deg, #059669 0%, #10b981 100%)",
                        color: "white",
                        border: "none",
                        borderRadius: "0.5rem",
                        cursor: (generatingSummary || extractingPDF) ? "not-allowed" : "pointer",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        margin: "0 auto"
                      }}>
                        {extractingPDF ? (
                          <>
                            <HiRefresh className="animate-spin" /> Lecture du PDF...
                          </>
                        ) : generatingSummary ? (
                          <>
                            <HiRefresh className="animate-spin" /> Génération...
                          </>
                        ) : (
                          <>
                            <HiLightBulb /> Générer le résumé
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Summary Display */}
                      <div style={{
                        background: "#f8fafc",
                        borderRadius: "0.5rem",
                        padding: "1rem",
                        marginBottom: "1rem",
                        border: "1px solid #e2e8f0",
                        maxHeight: summaryExpanded ? "none" : "300px",
                        overflow: summaryExpanded ? "visible" : "hidden",
                        position: "relative"
                      }}>
                        <div 
                          style={{ 
                            fontSize: "0.875rem", 
                            lineHeight: "1.6", 
                            color: "#374151",
                            whiteSpace: "pre-wrap"
                          }}
                          dangerouslySetInnerHTML={{ 
                            __html: summary.replace(/\n/g, '<br/>').replace(/###/g, '<strong>').replace(/\*\*/g, '</strong>') 
                          }}
                        />
                        {!summaryExpanded && summary.length > 500 && (
                          <div style={{
                            position: "absolute",
                            bottom: 0,
                            left: 0,
                            right: 0,
                            height: "60px",
                            background: "linear-gradient(transparent, #f8fafc)",
                            display: "flex",
                            alignItems: "end",
                            justifyContent: "center",
                            paddingBottom: "10px"
                          }}>
                            <button onClick={() => setSummaryExpanded(true)} style={{
                              padding: "0.25rem 0.75rem",
                              background: "#059669",
                              color: "white",
                              border: "none",
                              borderRadius: "0.25rem",
                              fontSize: "0.75rem",
                              cursor: "pointer"
                            }}>
                              Voir plus
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Summary Actions */}
                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                        <button onClick={generateAISummary} disabled={generatingSummary || extractingPDF} style={{
                          flex: 1,
                          padding: "0.5rem",
                          background: "#f0fdf4",
                          border: "1px solid #10b981",
                          borderRadius: "0.5rem",
                          cursor: (generatingSummary || extractingPDF) ? "not-allowed" : "pointer",
                          color: "#10b981",
                          fontWeight: "500",
                          fontSize: "0.875rem",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "0.25rem"
                        }}>
                          <HiRefresh style={{ fontSize: "0.875rem" }} /> 
                          {extractingPDF ? "Lecture..." : "Régénérer"}
                        </button>
                        {summaryExpanded && (
                          <button onClick={() => setSummaryExpanded(false)} style={{
                            flex: 1,
                            padding: "0.5rem",
                            background: "#f5f3ff",
                            border: "1px solid #7c3aed",
                            borderRadius: "0.5rem",
                            cursor: "pointer",
                            color: "#7c3aed",
                            fontWeight: "500",
                            fontSize: "0.875rem"
                          }}>
                            Réduire
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}