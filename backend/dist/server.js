"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const database_1 = require("./utils/database");
const auth_1 = __importDefault(require("./routes/auth"));
const users_1 = __importDefault(require("./routes/users"));
const leaves_1 = __importDefault(require("./routes/leaves"));
const errorHandler_1 = require("./middleware/errorHandler");
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
// Middleware de sécurité
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
// Route de santé (accessible sans authentification)
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Serveur de gestion de congés opérationnel',
        timestamp: new Date().toISOString()
    });
});
// Routes API (avec authentification)
app.use('/api/auth', auth_1.default);
app.use('/api/users', users_1.default);
app.use('/api/leaves', leaves_1.default);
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
app.use(express_1.default.static(path_1.default.join(__dirname, '../../frontend/build')));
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
    res.sendFile(path_1.default.join(__dirname, '../../frontend/build/index.html'));
});
// Middleware de gestion d'erreurs
app.use(errorHandler_1.errorHandler);
// Initialisation et démarrage
async function startServer() {
    try {
        await (0, database_1.initializeDatabase)();
        console.log('✅ Base de données initialisée avec succès');
        app.listen(PORT, () => {
            console.log(`🚀 Serveur monolithique démarré sur le port ${PORT}`);
            console.log(`🌐 Application complète accessible sur : http://localhost:${PORT}`);
            console.log(`🔗 API disponible sur : http://localhost:${PORT}/api`);
            console.log(`📋 Route /requests disponible sur : http://localhost:${PORT}/requests`);
        });
    }
    catch (error) {
        console.error('❌ Erreur lors du démarrage du serveur:', error);
        process.exit(1);
    }
}
startServer();
//# sourceMappingURL=server.js.map