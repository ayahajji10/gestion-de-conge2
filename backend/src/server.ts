import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import { initializeDatabase } from './utils/database';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import leaveRoutes from './routes/leaves';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware de sécurité
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Route de santé (accessible sans authentification)
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Serveur de gestion de congés opérationnel',
    timestamp: new Date().toISOString()
  });
});

// Routes API (avec authentification)
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/leaves', leaveRoutes);

// Route dédiée pour /requests qui retourne des données JSON (AVANT express.static)
app.get('/requests', (req, res) => {
  // Données de test pour la page des demandes
  const mockRequests = [
    {
      "nom": "test1 test1",
      "type": "Salarié", 
      "nombre": 3,
      "debut": "2021-01-02",
      "fin": "2021-04-08",
      "reponse": "en attente"
    },
    {
      "nom": "test test",
      "type": "RH",
      "nombre": 2,
      "debut": "2020-09-08", 
      "fin": "2020-09-15",
      "reponse": "refusé"
    },
    {
      "nom": "Jean Dupont",
      "type": "Manager",
      "nombre": 5,
      "debut": "2024-02-01",
      "fin": "2024-02-05",
      "reponse": "en attente"
    },
    {
      "nom": "Marie Martin",
      "type": "Salarié",
      "nombre": 2,
      "debut": "2024-01-20",
      "fin": "2024-01-21",
      "reponse": "accepté"
    },
    {
      "nom": "Pierre Durand",
      "type": "RH",
      "nombre": 1,
      "debut": "2024-01-25",
      "fin": "2024-01-25",
      "reponse": "en attente"
    },
    {
      "nom": "Sophie Leroy",
      "type": "Salarié",
      "nombre": 4,
      "debut": "2024-03-01",
      "fin": "2024-03-04",
      "reponse": "en attente"
    },
    {
      "nom": "Lucas Moreau",
      "type": "Manager",
      "nombre": 3,
      "debut": "2024-02-15",
      "fin": "2024-02-17",
      "reponse": "accepté"
    },
    {
      "nom": "Emma Petit",
      "type": "RH",
      "nombre": 2,
      "debut": "2024-02-20",
      "fin": "2024-02-21",
      "reponse": "en attente"
    }
  ];

  res.json({
    success: true,
    data: mockRequests,
    message: 'Demandes récupérées avec succès'
  });
});

// Servir les fichiers statiques du frontend (après build)
app.use(express.static(path.join(__dirname, '../../frontend/build')));

// Route catch-all pour le frontend React (doit être la dernière)
app.get('*', (req, res) => {
  // Vérifier si c'est une route API
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ 
      success: false, 
      error: 'Route API non trouvée' 
    });
  }
  
  // Sinon, servir le frontend
  res.sendFile(path.join(__dirname, '../../frontend/build/index.html'));
});

// Middleware de gestion d'erreurs
app.use(errorHandler);

// Initialisation et démarrage
async function startServer() {
  try {
    await initializeDatabase();
    console.log('✅ Base de données initialisée avec succès');
    
    app.listen(PORT, () => {
      console.log(`🚀 Serveur monolithique démarré sur le port ${PORT}`);
      console.log(`🌐 Application complète accessible sur : http://localhost:${PORT}`);
      console.log(`🔗 API disponible sur : http://localhost:${PORT}/api`);
      console.log(`📋 Route /requests disponible sur : http://localhost:${PORT}/requests`);
    });
  } catch (error) {
    console.error('❌ Erreur lors du démarrage du serveur:', error);
    process.exit(1);
  }
}

startServer(); 