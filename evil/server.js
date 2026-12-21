const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 4000;
const PAGE = path.join(__dirname, 'index.html');

const server = http.createServer((req, res) => {
  fs.readFile(PAGE, (err, contenu) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('index.html introuvable');
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(contenu);
  });
});

server.listen(PORT, 'localhost', () => {
  console.log(`Client lancé sur http://localhost:${PORT}`);
});