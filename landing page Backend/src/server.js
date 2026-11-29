import { app } from './app.js';
import { ENV } from './config/env.js';
import { seedDatabase } from './db/seed.js';

async function startServer() {
  try {
    // Seed database on startup
    await seedDatabase();

    const server = app.listen(ENV.PORT, () => {
      console.log('====================================================');
      console.log(`⚡ FUTURE AI BACKEND SERVER RUNNING`);
      console.log(`🌐 Base URL:        http://localhost:${ENV.PORT}`);
      console.log(`🛡️ Admin Portal:    http://localhost:${ENV.PORT}/admin`);
      console.log(`📊 Health Endpoint: http://localhost:${ENV.PORT}/api/health`);
      console.log(`📁 Uploads Root:    ${ENV.UPLOAD_DIR}`);
      console.log(`💾 Database:        ${ENV.DB_PATH}`);
      console.log('====================================================');
    });

    // Graceful shutdown handling
    const shutdown = () => {
      console.log('\nGracefully shutting down Future AI backend...');
      server.close(() => {
        console.log('Future AI server terminated.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);

  } catch (err) {
    console.error('Fatal server startup failure:', err);
    process.exit(1);
  }
}

startServer();
