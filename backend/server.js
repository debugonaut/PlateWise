/**
 * PlateWise backend: Express + MongoDB (MERN).
 */
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { connectDB } = require('./config/db');
const { getApiKeys } = require('./config/groq');

const authRoutes = require('./routes/authRoutes');
const { ensureDemoUser } = require('./controllers/authController');
const recommendationRoutes = require('./routes/recommendationRoutes');
const visionRoutes = require('./routes/visionRoutes');
const auditRoutes = require('./routes/auditRoutes');
const vaultRoutes = require('./routes/vaultRoutes');

const requestLogger = require('./middleware/logger');
const errorHandler = require('./middleware/errorHandler');

const app = express();

const parsedPort = Number.parseInt(process.env.PORT ?? '', 10);
const PORT = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 5001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(requestLogger);

// Cached web-fetched recipe photos (see config/recipePhotos.js)
const recipeImagesDir = path.join(__dirname, 'cache', 'recipe-images');
fs.mkdirSync(recipeImagesDir, { recursive: true });
app.use('/api/recipe-images', express.static(recipeImagesDir, { maxAge: '7d' }));

app.use('/api/auth', authRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/vision-scan', visionRoutes);
app.use('/api/audit-ingredients', auditRoutes);
app.use('/api/vault', vaultRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    groqKeys: getApiKeys().length,
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Cannot ${req.method} ${req.originalUrl}. Route not found on PlateWise API.`,
  });
});

app.use(errorHandler);

(async () => {
  console.log(`[Groq] ${getApiKeys().length} API key(s) configured`);
  await connectDB();
  await ensureDemoUser();
  app.listen(PORT, () => {
    console.log(`[PlateWise Server] Running on http://localhost:${PORT}`);
  });
})();

module.exports = app;
