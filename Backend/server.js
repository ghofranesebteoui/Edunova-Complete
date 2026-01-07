require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");

const db = require("./src/config/db");
const authRoutes = require("./src/modules/auth/auth.routes");
const courseRoutes = require("./src/modules/course/course.routes");
const profileRoutes = require("./src/modules/profile/profile.routes");
const assignmentRoutes = require("./src/modules/assignment/assignment.routes");
const teacherRoutes = require("./src/modules/teacher/teacher.routes");
const studentRoutes = require("./src/modules/student/student.routes");
const messagingRoutes = require("./src/modules/messaging/messaging.routes");
const notificationsRoutes = require("./src/modules/notifications/notifications.routes");
const adminRoutes = require("./src/modules/admin/admin.routes");
const aiRoutes = require("./src/modules/ai/ai.routes");
const statisticsRoutes = require("./src/routes/statistics-safe");
const {
  checkUpcomingDeadlines,
  checkUpcomingSessions,
} = require("./src/modules/notifications/notifications.service");
const app = express();

/* -------------------------------------------------
   1. Wait for DB before listening
   ------------------------------------------------- */
(async () => {
  try {
    await db.testConnection();
  } catch (err) {
    console.error("DB connection failed – exiting");
    process.exit(1);
  }

  /* -------------------------------------------------
     2. Middleware (order matters)
     ------------------------------------------------- */
  app.use(
    helmet({
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: false,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:", "blob:"],
          connectSrc: ["'self'"],
          fontSrc: ["'self'"],
          objectSrc: ["'self'"],
          mediaSrc: ["'self'", "blob:"],
          frameSrc: [
            "'self'",
            "http://localhost:3000",
            "http://localhost:3001",
            "http://localhost:3002",
          ],
          frameAncestors: [
            "'self'",
            "http://localhost:3000",
            "http://localhost:3001",
            "http://localhost:3002",
          ],
        },
      },
      frameguard: false,
    })
  );
  app.use(
    cors({
      origin: [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
      ],
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );
  app.use((req, res, next) => {
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
    res.setHeader("Cross-Origin-Embedder-Policy", "unsafe-none");
    next();
  });
  app.use(express.json({ limit: "500mb" }));
  app.use(express.urlencoded({ extended: true, limit: "500mb" }));
  app.use(morgan("dev"));

  /* -------------------------------------------------
     3. Health check
     ------------------------------------------------- */
  app.get("/health", (req, res) => {
    res.json({
      success: true,
      message: "Server is running",
      timestamp: new Date().toISOString(),
    });
  });

  /* -------------------------------------------------
     4. API routes - ✅ AVANT le middleware 404
     ------------------------------------------------- */
  app.use("/api/auth", authRoutes);
  app.use("/api/courses", courseRoutes);
  app.use("/api/profile", profileRoutes);
  app.use("/api/assignments", assignmentRoutes);
  app.use("/api/teacher", teacherRoutes);
  app.use("/api/student", studentRoutes);
  app.use("/api/messaging", messagingRoutes);
  app.use("/api/notifications", notificationsRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/ai", aiRoutes);
  app.use("/api", statisticsRoutes);

  // Servir les fichiers uploadés
  app.use("/uploads", express.static(path.join(__dirname, "uploads")));

  // Route pour télécharger les fichiers avec le bon en-tête
  app.get("/download/:filename", (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, "uploads", filename);

    // Vérifier si le fichier existe
    if (!require("fs").existsSync(filePath)) {
      return res.status(404).json({ message: "Fichier non trouvé" });
    }

    // Forcer le téléchargement
    res.download(filePath, filename, (err) => {
      if (err) {
        console.error("Erreur téléchargement:", err);
        res.status(500).json({ message: "Erreur lors du téléchargement" });
      }
    });
  });

  // Route spécifique pour les PDF avec les bons en-têtes pour iframe
  app.get(/^\/uploads\/(.*)/, (req, res, next) => {
    // Permettre l'affichage dans iframe depuis localhost
    res.setHeader("X-Frame-Options", "ALLOWALL");
    res.removeHeader("X-Frame-Options");
    res.setHeader(
      "Content-Security-Policy",
      "frame-ancestors 'self' http://localhost:3000 http://localhost:3001 http://localhost:3002"
    );
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("Cross-Origin-Embedder-Policy", "unsafe-none");

    const filename = req.params[0];

    // Vérifier si c'est un PDF
    if (filename.endsWith(".pdf")) {
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", "inline");
      res.setHeader("X-Content-Type-Options", "nosniff");
    }

    next();
  });

  /* -------------------------------------------------
     5. 404 – must be *after* all routes
     ------------------------------------------------- */
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: "Route not found",
    });
  });

  /* -------------------------------------------------
     6. Global error handler – **must have 4 args**
     ------------------------------------------------- */
  app.use((err, req, res, next) => {
    console.error("Unhandled error:", err);

    res.status(err.status || 500).json({
      success: false,
      message: err.message || "Internal server error",
      ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
    });
  });

  /* -------------------------------------------------
     7. Start server
     ------------------------------------------------- */
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    console.log(`Health check: http://localhost:${PORT}/health`);

    // Vérifier les deadlines et sessions au démarrage puis toutes les heures
    checkUpcomingDeadlines();
    checkUpcomingSessions();
    setInterval(checkUpcomingDeadlines, 60 * 60 * 1000); // Toutes les heures
    setInterval(checkUpcomingSessions, 60 * 60 * 1000); // Toutes les heures
    console.log(`[Notifications] Vérifications périodiques activées`);
  });
})();
