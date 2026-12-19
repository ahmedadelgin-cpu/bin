import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const pages = {
  '/': 'index.html',
  '/index.html': 'index.html',
  '/index': 'index.html',
  '/mill.html': 'mill.html',
  '/mill': 'mill.html',
  '/tracking.html': 'tracking.html',
  '/tracking': 'tracking.html',
};

for (const [route, file] of Object.entries(pages)) {
  app.get(route, (_req, res) => {
    res.sendFile(path.join(__dirname, file));
  });
}

app.use((req, res) => {
  if (req.method === 'GET') {
    return res.sendFile(path.join(__dirname, 'index.html'));
  }
  res.status(404).send('Not found');
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
