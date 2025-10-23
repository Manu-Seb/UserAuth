require("dotenv").config();
const app = require("./app");
const { testConnection } = require("./config/database");
const logger = require("./utils/logger");

const PORT = process.env.PORT || 3000;

// Graceful shutdown function
const gracefulShutdown = (signal) => {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);

  // Close server
  server.close(async () => {
    logger.info("HTTP server closed");

    // Close database connections
    const { pool } = require("./config/database");
    await pool.end();
    logger.info("Database connections closed");

    process.exit(0);
  });

  // Force close server after 30 seconds
  setTimeout(() => {
    logger.error("Could not close connections in time, forcefully shutting down");
    process.exit(1);
  }, 30000);
};

// Start server
const startServer = async () => {
  try {
    // Test database connection
    await testConnection();

    // Start HTTP server
    const server = app.listen(PORT, () => {
      logger.info(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
      logger.info(`Health check available at http://localhost:${PORT}/health`);
      logger.info(`API endpoints available at http://localhost:${PORT}/api`);
    });

    // Handle unhandled promise rejections
    process.on("unhandledRejection", (err, promise) => {
      logger.error("Unhandled Promise Rejection:", err);
      // Close server & exit process
      server.close(() => {
        process.exit(1);
      });
    });

    // Handle uncaught exceptions
    process.on("uncaughtException", (err) => {
      logger.error("Uncaught Exception:", err);
      process.exit(1);
    });

    // Handle termination signals
    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => gracefulShutdown("SIGINT"));

    // Store server reference for graceful shutdown
    global.server = server;
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

// Initialize server
startServer();
