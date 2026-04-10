# 🔧 Solution Problème CORS - Auth Failure

## ❌ Erreur Observée
```
Access to XMLHttpRequest at 'http://localhost:3000/auth/login' 
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header 
is present on the requested resource.
```

## 🎯 Cause
Le **backend n'envoie pas les headers CORS** requis pour accepter les requêtes du frontend sur `http://localhost:5173`.

## ✅ Solutions

### Option 1: Vérifier que le backend fonctionne
```bash
# Depuis le répertoire backend
npm run dev
# OU
node server.js
```

Assurez-vous que le backend répond sur http://localhost:3000

### Option 2: Configurer CORS au niveau du backend (NestJS/Express)

#### Si c'est **Express**:
```javascript
const cors = require('cors');

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

#### Si c'est **NestJS**:
```typescript
// main.ts
app.enableCors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
  allowedHeaders: 'Content-Type,Authorization',
});
```

### Option 3: Vérifier les variables d'environnement
```bash
# .env (frontend)
VITE_API_BASE_URL=http://localhost:3000
```

### Option 4: Tester la connectivité
1. Ouvrez le navigateur et visitez: http://localhost:3000/health
2. Vous devez voir une réponse JSON
3. Si vous voyez une erreur CORS, le backend ne l'a pas configuré

## 🚀 Après configuration CORS

1. **Recharger le frontend** (Ctrl+Shift+R pour hard refresh)
2. **Essayer la connexion** avec:
   - Email: `client@restaurant.local`
   - Mot de passe: `Client123!`

## 📊 Vérification de la requête

Dans **DevTools > Network > auth/login**:
- Cherchez l'en-tête de réponse: `Access-Control-Allow-Origin: *` ou `http://localhost:5173`
- Si absent = CORS non configuré au backend

## 🆘 Problème Persiste?

1. ✅ Frontend fixé (axios configuré pour CORS)
2. ✅ Erreurs réseau expliquées
3. ❌ Le backend DOIT être configuré côté serveur

**Contactez l'équipe backend** pour activer CORS sur l'endpoint `/auth/login`

---

**Frontend Status**: ✅ Prêt à communiquer  
**Backend Status**: ❌ CORS non configuré  
**Solution**: Configurer CORS au niveau du backend
