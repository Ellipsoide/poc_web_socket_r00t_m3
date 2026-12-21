const express = require('express');
const http = require('http');
const path = require('path');
const { WebSocketServer } = require('ws');

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));

// Le même serveur gère la page web et le WebSocket
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Le « cerveau » du bot
function repondre(message) {
  const texte = message.toLowerCase().trim();

  if (texte.includes('bonjour') || texte.includes('salut')) {
    return 'Bonjour ! Comment ça va ?';
  }
  if (texte.includes('heure')) {
    return `Il est ${new Date().toLocaleTimeString('fr-FR')}.`;
  }
  if (texte.includes('aide')) {
    return 'Essayez : bonjour, heure, au revoir.';
  }
  if (texte.includes('secret')) {
    return 'Secret : ouistiti';
  }
  if (texte.includes('au revoir')) {
    return 'À bientôt !';
  }
  return `Je n'ai pas compris « ${message} ». Tapez « aide ».`;
}

let prochainId = 1;

function log(id, type, texte) {
  const heure = new Date().toLocaleTimeString('fr-FR');
  // JSON.stringify garde chaque message sur une seule ligne
  console.log(`[${heure}] [client ${id}] ${type} : ${JSON.stringify(texte)}`);
}

wss.on('connection', (socket, req) => {
  const id = prochainId++;
  log(id, 'CONNEXION', req.headers.origin ?? 'origine absente');

  // Envoie un message au client et l'affiche dans la console
  function envoyer(texte) {
    socket.send(texte);
    log(id, 'ENVOYÉ', texte);
  }

  envoyer('Bonjour, je suis un bot. Écrivez-moi !');

  socket.on('message', (data) => {
    const message = data.toString();
    log(id, 'REÇU', message);
    envoyer(repondre(message));
  });

  socket.on('close', (code) => {
    log(id, 'DÉCONNEXION', `code ${code}`);
  });

  socket.on('error', (err) => {
    log(id, 'ERREUR', err.message);
  });
});
server.listen(PORT, () => {
  console.log(`Serveur lancé sur http://localhost:${PORT}`);
});