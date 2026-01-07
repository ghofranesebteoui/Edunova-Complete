const db = require("../../config/db");

/**
 * Génère des flashcards basées sur le contenu du cours
 * Utilise le contenu PDF extrait si disponible
 */
exports.generateFlashcards = async (req, res) => {
  try {
    const {
      courseId,
      contentId,
      contentTitle,
      courseTitle,
      pdfContent,
      contentType,
    } = req.body;
    const userId = req.user.id;

    // Vérifier que l'étudiant est inscrit au cours
    const [enrollment] = await db.query(
      "SELECT * FROM enrollments WHERE student_id = ? AND course_id = ?",
      [userId, courseId]
    );

    if (enrollment.length === 0) {
      return res
        .status(403)
        .json({ message: "Vous n'êtes pas inscrit à ce cours" });
    }

    // Récupérer les informations du contenu
    const [content] = await db.query(
      "SELECT * FROM course_contents WHERE id = ? AND course_id = ?",
      [contentId, courseId]
    );

    if (content.length === 0) {
      return res.status(404).json({ message: "Contenu non trouvé" });
    }

    // Générer des flashcards basées sur le contenu PDF si disponible
    const flashcards = pdfContent
      ? generatePDFBasedFlashcards(
          contentTitle,
          courseTitle,
          pdfContent,
          content[0]
        )
      : generateSmartFlashcards(contentTitle, courseTitle, content[0]);

    res.json({
      success: true,
      flashcards,
      contentId,
      courseId,
      hasPDFContent: !!pdfContent,
    });
  } catch (error) {
    console.error("Erreur génération flashcards:", error);
    res
      .status(500)
      .json({ message: "Erreur lors de la génération des flashcards" });
  }
};

/**
 * Génère un résumé basé sur le contenu du cours
 */
exports.generateSummary = async (req, res) => {
  try {
    const {
      courseId,
      contentId,
      contentTitle,
      courseTitle,
      pdfContent,
      contentType,
    } = req.body;
    const userId = req.user.id;

    // Vérifier que l'étudiant est inscrit au cours
    const [enrollment] = await db.query(
      "SELECT * FROM enrollments WHERE student_id = ? AND course_id = ?",
      [userId, courseId]
    );

    if (enrollment.length === 0) {
      return res
        .status(403)
        .json({ message: "Vous n'êtes pas inscrit à ce cours" });
    }

    // Récupérer les informations du contenu
    const [content] = await db.query(
      "SELECT * FROM course_contents WHERE id = ? AND course_id = ?",
      [contentId, courseId]
    );

    if (content.length === 0) {
      return res.status(404).json({ message: "Contenu non trouvé" });
    }

    // Générer un résumé basé sur le contenu PDF si disponible
    const summary = pdfContent
      ? generatePDFBasedSummary(
          contentTitle,
          courseTitle,
          pdfContent,
          content[0]
        )
      : generateSmartSummary(contentTitle, courseTitle, content[0]);

    res.json({
      success: true,
      summary,
      contentId,
      courseId,
      hasPDFContent: !!pdfContent,
    });
  } catch (error) {
    console.error("Erreur génération résumé:", error);
    res.status(500).json({ message: "Erreur lors de la génération du résumé" });
  }
};

/**
 * Génère des flashcards basées sur le contenu PDF extrait
 */
function generatePDFBasedFlashcards(
  contentTitle,
  courseTitle,
  pdfContent,
  content
) {
  const title = contentTitle || "ce module";
  const course = courseTitle || "ce cours";

  // Analyser le contenu PDF
  const words = pdfContent.split(/\s+/).filter((word) => word.length > 4);
  const keyTerms = [...new Set(words)].slice(0, 20);
  const contentPreview = pdfContent.substring(0, 300);

  // Identifier des phrases importantes (celles qui contiennent des mots-clés)
  const sentences = pdfContent.split(/[.!?]+/).filter((s) => s.length > 20);
  const importantSentences = sentences
    .filter((sentence) =>
      keyTerms.some((term) =>
        sentence.toLowerCase().includes(term.toLowerCase())
      )
    )
    .slice(0, 5);

  const pdfBasedTemplates = [
    {
      question: `Quels sont les concepts principaux abordés dans "${title}" selon le document ?`,
      answer: `D'après le contenu du document, les concepts principaux incluent : ${keyTerms
        .slice(0, 5)
        .join(
          ", "
        )}. Ces éléments sont essentiels pour comprendre "${title}" dans le cadre de ${course}.`,
    },
    {
      question: `Résumez les premières informations importantes de "${title}".`,
      answer: `Le document commence par : "${contentPreview}...". Cette introduction établit le contexte et les objectifs du module dans ${course}.`,
    },
    {
      question: `Quels termes techniques sont définis dans "${title}" ?`,
      answer: `Le document contient plusieurs termes techniques importants : ${keyTerms
        .slice(5, 10)
        .join(
          ", "
        )}. Chacun de ces termes est crucial pour maîtriser les concepts de ${course}.`,
    },
    {
      question: `Quelles sont les idées clés développées dans "${title}" ?`,
      answer:
        importantSentences.length > 0
          ? `Le document développe plusieurs idées importantes : "${importantSentences[0]}". Ces concepts sont fondamentaux pour votre formation en ${course}.`
          : `Le document développe des idées importantes liées aux concepts de ${course}. Analysez le contenu pour identifier les points essentiels.`,
    },
    {
      question: `Comment le contenu de "${title}" s'organise-t-il ?`,
      answer: `Le document est structuré de manière logique pour faciliter l'apprentissage dans ${course}. Il présente les concepts de base avant d'aborder les applications plus complexes, avec des termes clés comme : ${keyTerms
        .slice(10, 15)
        .join(", ")}.`,
    },
    {
      question: `Quelles informations spécifiques trouve-t-on dans "${title}" ?`,
      answer:
        importantSentences.length > 1
          ? `Le document contient des informations spécifiques telles que : "${importantSentences[1]}". Ces détails enrichissent votre compréhension de ${course}.`
          : `Le document contient des informations spécifiques importantes pour votre formation en ${course}. Étudiez attentivement chaque section.`,
    },
  ];

  // Sélectionner 5-6 flashcards
  return pdfBasedTemplates.slice(0, 6).map((card, index) => ({
    id: index + 1,
    question: card.question,
    answer: card.answer,
  }));
}

/**
 * Génère un résumé basé sur le contenu PDF extrait
 */
function generatePDFBasedSummary(
  contentTitle,
  courseTitle,
  pdfContent,
  content
) {
  const title = contentTitle || "ce module";
  const course = courseTitle || "ce cours";

  // Analyser le contenu PDF
  const words = pdfContent.split(/\s+/).filter((word) => word.length > 4);
  const keyTerms = [...new Set(words)].slice(0, 15);
  const contentPreview = pdfContent.substring(0, 500);
  const wordCount = words.length;

  // Identifier des phrases importantes
  const sentences = pdfContent.split(/[.!?]+/).filter((s) => s.length > 30);
  const importantSentences = sentences.slice(0, 3);

  return `## 📚 Résumé basé sur le contenu : ${title}

### 🎯 Analyse du document
**Cours :** ${course}  
**Module :** ${title}  
**Contenu analysé :** ${wordCount} mots, ${sentences.length} phrases principales

### 📖 Contenu principal du document
${contentPreview}...

### 💡 Concepts clés identifiés
Les termes et concepts importants abordés dans ce module incluent :
${keyTerms
  .map((term) => `• **${term}** : Concept fondamental pour ${course}`)
  .join("\n")}

### 🔍 Points essentiels du document
${importantSentences
  .map((sentence, idx) => `${idx + 1}. ${sentence.trim()}.`)
  .join("\n")}

### 🚀 Structure et organisation
Ce module "${title}" s'organise de manière progressive pour faciliter votre apprentissage dans ${course}. Le contenu est structuré pour vous permettre de :
- Comprendre les concepts de base présentés
- Assimiler les définitions et termes techniques
- Appliquer les connaissances dans des contextes pratiques
- Établir des liens avec les autres modules du cours

### 📊 Conseils pour étudier ce module
- Concentrez-vous sur les termes clés identifiés : ${keyTerms
    .slice(0, 5)
    .join(", ")}
- Reliez le contenu spécifique aux objectifs généraux de ${course}
- Utilisez les flashcards pour mémoriser les concepts importants
- Pratiquez avec des exemples concrets du domaine
- Révisez régulièrement les points essentiels identifiés

### 🎓 Intégration dans votre formation
Ce module contribue directement à votre formation en ${course} en apportant des connaissances spécifiques et pratiques. Les concepts abordés vous préparent aux modules suivants et renforcent votre compréhension globale du domaine.`;
}

/**
 * Génère un résumé intelligent basé sur le contexte (fallback)
 */
function generateSmartSummary(contentTitle, courseTitle, content) {
  const title = contentTitle || "ce module";
  const course = courseTitle || "ce cours";

  return `## 📚 Résumé du module : ${title}

### 🎯 Contexte du module
**Cours :** ${course}  
**Module :** ${title}  
**Type de contenu :** ${content.content_type || "document"}

### 📖 Objectifs pédagogiques
Ce module "${title}" fait partie intégrante de votre formation en ${course}. Il vise à vous faire acquérir des compétences spécifiques qui s'articulent avec les autres modules du cours pour construire une expertise complète dans le domaine.

### 💡 Points clés du module
• **Concepts fondamentaux** : Les bases théoriques spécifiques à ce module de ${course}
• **Applications pratiques** : Comment utiliser ces connaissances dans le contexte de ${course}
• **Méthodologies** : Les approches et techniques spécifiques abordées dans ce module
• **Liens interdisciplinaires** : Connexions avec les autres modules de ${course}

### 🚀 Conseils pour réussir
- Reliez les concepts de "${title}" aux autres modules de ${course}
- Pratiquez avec des exemples spécifiques au domaine
- Identifiez les applications dans votre futur professionnel
- Utilisez les flashcards pour mémoriser les points clés
- Participez activement aux discussions et exercices

### 📊 Méthodes d'évaluation recommandées
- Auto-évaluation avec les flashcards générées
- Application pratique des concepts appris
- Résolution de problèmes concrets
- Synthèse et analyse critique du contenu`;
}
/**
 * Génère des flashcards intelligentes basées sur le contexte (fallback)
 */
function generateSmartFlashcards(contentTitle, courseTitle, content) {
  const title = contentTitle || "ce module";
  const course = courseTitle || "ce cours";

  // Templates de questions variées
  const templates = [
    {
      question: `Quels sont les concepts fondamentaux abordés dans "${title}" ?`,
      answer: `Ce module couvre les principes de base et les fondements théoriques essentiels. Identifiez les définitions clés et les concepts principaux pour une meilleure compréhension.`,
    },
    {
      question: `Comment résumeriez-vous les points essentiels de "${title}" en quelques phrases ?`,
      answer: `Concentrez-vous sur les idées principales, les objectifs d'apprentissage et les conclusions importantes. Un bon résumé capture l'essence sans les détails superflus.`,
    },
    {
      question: `Quelles sont les applications pratiques des connaissances de "${title}" ?`,
      answer: `Ces connaissances peuvent être appliquées dans des contextes professionnels, des projets pratiques et des situations réelles. Pensez à des exemples concrets.`,
    },
    {
      question: `Quels liens pouvez-vous établir entre "${title}" et les autres modules de "${course}" ?`,
      answer: `Cherchez les connexions avec les concepts précédents et anticipez comment ces connaissances serviront dans les modules suivants.`,
    },
    {
      question: `Quelles questions pourrait-on vous poser lors d'un examen sur "${title}" ?`,
      answer: `Anticipez les questions de compréhension, d'application et d'analyse. Préparez des réponses structurées avec des exemples.`,
    },
    {
      question: `Quels sont les termes techniques importants à maîtriser dans "${title}" ?`,
      answer: `Identifiez le vocabulaire spécialisé, les acronymes et les définitions précises. La maîtrise du vocabulaire est essentielle.`,
    },
    {
      question: `Comment expliquer "${title}" à quelqu'un qui ne connaît pas le sujet ?`,
      answer: `Utilisez des analogies simples, des exemples du quotidien et évitez le jargon technique. La vulgarisation aide à vérifier votre compréhension.`,
    },
    {
      question: `Quelles sont les erreurs courantes à éviter concernant "${title}" ?`,
      answer: `Les erreurs fréquentes incluent les confusions de concepts, les généralisations hâtives et l'oubli des exceptions. Soyez précis et nuancé.`,
    },
  ];

  // Sélectionner 5-6 flashcards aléatoirement
  const shuffled = templates.sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, Math.min(6, templates.length));

  return selected.map((card, index) => ({
    id: index + 1,
    question: card.question,
    answer: card.answer,
  }));
}
