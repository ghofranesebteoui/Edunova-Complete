/**
 * Script pour ajouter ThemeToggle à toutes les pages
 * Exécuter avec: node add-theme-to-all-pages.js
 */

const fs = require('fs');
const path = require('path');

// Liste de tous les fichiers à modifier
const filesToUpdate = [
  // Student pages
  'src/pages/student/StudentCourses.jsx',
  'src/pages/student/StudentCourseDetail.jsx',
  'src/pages/student/StudentMessaging.jsx',
  'src/pages/student/StudentProfile.jsx',
  'src/pages/student/StudentQuizzes.jsx',
  'src/pages/student/TakeQuiz.jsx',
  'src/pages/student/StudentTodos.jsx',
  'src/pages/student/StudentDownloads.jsx',
  'src/pages/student/StudentAskQuestion.jsx',
  
  // Teacher pages
  'src/pages/teacher/TeacherCourses.jsx',
  'src/pages/teacher/TeacherCourseDetail.jsx',
  'src/pages/teacher/TeacherMessaging.jsx',
  'src/pages/teacher/TeacherProfile.jsx',
  'src/pages/teacher/TeacherAssignments.jsx',
  'src/pages/teacher/TeacherAssignmentDetail.jsx',
  'src/pages/teacher/TeacherAssignmentCreate.jsx',
  'src/pages/teacher/CreateQuiz.jsx',
  'src/pages/teacher/QuizResults.jsx',
  'src/pages/teacher/TeacherPlanning.jsx',
  'src/pages/teacher/TeacherQuestions.jsx',
  'src/pages/teacher/TeacherResources.jsx',
  'src/pages/teacher/TeacherNotifications.jsx',
  'src/pages/teacher/TeacherStatistics.jsx',
  'src/pages/teacher/TeacherStudents.jsx',
  'src/pages/teacher/TeacherTodos.jsx',
  
  // Admin pages
  'src/pages/admin/AdminDashboard.jsx',
  'src/pages/admin/AdminCourses.jsx',
  'src/pages/admin/AdminQuiz.jsx',
  'src/pages/admin/AdminMessaging.jsx',
  'src/pages/admin/UserManagement.jsx',
  
  // Shared pages
  'src/pages/shared/CoursesList.jsx',
];

function addThemeToggleImport(content) {
  // Vérifier si ThemeToggle est déjà importé
  if (content.includes('import ThemeToggle')) {
    console.log('  ✓ ThemeToggle déjà importé');
    return content;
  }

  // Trouver la ligne avec NotificationDropdown ou UserAvatar
  const notificationImportRegex = /import NotificationDropdown from ['"].*NotificationDropdown['"];/;
  const userAvatarImportRegex = /import UserAvatar from ['"].*UserAvatar['"];/;
  
  if (notificationImportRegex.test(content)) {
    content = content.replace(
      notificationImportRegex,
      (match) => `${match}\nimport ThemeToggle from "../../components/ThemeToggle";`
    );
    console.log('  ✓ Import ThemeToggle ajouté après NotificationDropdown');
  } else if (userAvatarImportRegex.test(content)) {
    content = content.replace(
      userAvatarImportRegex,
      (match) => `${match}\nimport ThemeToggle from "../../components/ThemeToggle";`
    );
    console.log('  ✓ Import ThemeToggle ajouté après UserAvatar');
  } else {
    // Ajouter après le dernier import de composant
    const lastImportRegex = /(import .* from ['"]\.\.\/.*['"];)/g;
    const matches = content.match(lastImportRegex);
    if (matches && matches.length > 0) {
      const lastImport = matches[matches.length - 1];
      content = content.replace(
        lastImport,
        `${lastImport}\nimport ThemeToggle from "../../components/ThemeToggle";`
      );
      console.log('  ✓ Import ThemeToggle ajouté après le dernier import');
    }
  }
  
  return content;
}

function addThemeToggleToHeader(content) {
  // Vérifier si ThemeToggle est déjà dans le header
  if (content.includes('<ThemeToggle />')) {
    console.log('  ✓ ThemeToggle déjà dans le header');
    return content;
  }

  // Pattern pour trouver <div className="header-actions">
  const headerActionsRegex = /<div className="header-actions">\s*<NotificationDropdown \/>/g;
  
  if (headerActionsRegex.test(content)) {
    content = content.replace(
      /<div className="header-actions">\s*<NotificationDropdown \/>/g,
      `<div className="header-actions">
              <ThemeToggle />
              <NotificationDropdown />`
    );
    console.log('  ✓ ThemeToggle ajouté dans header-actions');
  } else {
    console.log('  ⚠ Pattern header-actions non trouvé');
  }
  
  return content;
}

function updateFile(filePath) {
  const fullPath = path.join(__dirname, filePath);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`❌ Fichier non trouvé: ${filePath}`);
    return;
  }

  console.log(`\n📝 Traitement: ${filePath}`);
  
  let content = fs.readFileSync(fullPath, 'utf8');
  const originalContent = content;
  
  // Ajouter l'import
  content = addThemeToggleImport(content);
  
  // Ajouter le composant dans le header
  content = addThemeToggleToHeader(content);
  
  // Sauvegarder si modifié
  if (content !== originalContent) {
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`✅ Fichier mis à jour: ${filePath}`);
  } else {
    console.log(`⏭️  Aucune modification nécessaire: ${filePath}`);
  }
}

// Exécuter pour tous les fichiers
console.log('🚀 Début de l\'ajout de ThemeToggle à toutes les pages...\n');

filesToUpdate.forEach(updateFile);

console.log('\n✨ Terminé! ThemeToggle a été ajouté à toutes les pages.');
console.log('\n📋 Prochaines étapes:');
console.log('1. Vérifiez que l\'application compile sans erreurs');
console.log('2. Testez le bouton de thème sur différentes pages');
console.log('3. Ajustez les styles CSS si nécessaire');
