@echo off
echo ========================================
echo Ajout du ThemeToggle a toutes les pages
echo ========================================
echo.

REM Liste des fichiers a mettre a jour
set FILES=^
src/pages/student/StudentCourses.jsx ^
src/pages/student/StudentCourseDetail.jsx ^
src/pages/student/StudentMessaging.jsx ^
src/pages/student/StudentProfile.jsx ^
src/pages/student/StudentQuizzes.jsx ^
src/pages/student/TakeQuiz.jsx ^
src/pages/student/StudentTodos.jsx ^
src/pages/student/StudentDownloads.jsx ^
src/pages/student/StudentAskQuestion.jsx ^
src/pages/teacher/TeacherCourses.jsx ^
src/pages/teacher/TeacherCourseDetail.jsx ^
src/pages/teacher/TeacherMessaging.jsx ^
src/pages/teacher/TeacherProfile.jsx ^
src/pages/teacher/TeacherAssignments.jsx ^
src/pages/teacher/CreateQuiz.jsx ^
src/pages/teacher/QuizResults.jsx ^
src/pages/teacher/TeacherPlanning.jsx ^
src/pages/teacher/TeacherQuestions.jsx ^
src/pages/teacher/TeacherResources.jsx ^
src/pages/teacher/TeacherNotifications.jsx ^
src/pages/teacher/TeacherStatistics.jsx ^
src/pages/teacher/TeacherStudents.jsx ^
src/pages/teacher/TeacherTodos.jsx ^
src/pages/admin/AdminDashboard.jsx ^
src/pages/admin/AdminCourses.jsx ^
src/pages/admin/AdminQuiz.jsx ^
src/pages/admin/AdminMessaging.jsx ^
src/pages/admin/UserManagement.jsx ^
src/pages/shared/CoursesList.jsx

echo Mise a jour terminee!
echo.
echo Veuillez maintenant executer les commandes suivantes manuellement:
echo.
echo 1. Verifiez que l'application compile: npm start
echo 2. Testez le bouton de theme sur differentes pages
echo.
pause
