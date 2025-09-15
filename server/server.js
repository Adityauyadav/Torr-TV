const express = require('express');
const WebTorrent = require('webtorrent');
const cors = require('cors');

const app = express();
const client = new WebTorrent();

app.use(cors());
app.use(express.json());

let torrents = {}; // store active torrents by infoHash

// Add a torrent via magnet link
app.post('/api/add', (req, res) => {
  const { magnetURI } = req.body;
  if (!magnetURI) return res.status(400).json({ error: 'magnetURI required' });

  const torrent = client.add(magnetURI, { path: 'downloads' });
  torrents[torrent.infoHash] = torrent;

  torrent.on('done', () => {
    console.log(`Torrent done: ${torrent.name}`);
  });

  res.json({ id: torrent.infoHash, name: torrent.name, files: torrent.files.map(f => f.name) });
});

// List active torrents
app.get('/api/list', (req, res) => {
  const list = Object.values(torrents).map(t => ({
    id: t.infoHash,
    name: t.name,
    progress: Math.round(t.progress * 10000) / 100,
    files: t.files.map(f => f.name)
  }));
  res.json(list);
});

// Stream a file while downloading
app.get('/stream/:id/:fileIndex', (req, res) => {
  const { id, fileIndex } = req.params;
  const torrent = torrents[id];
  if (!torrent) return res.status(404).send('Torrent not found');

  const file = torrent.files[fileIndex];
  if (!file) return res.status(404).send('File not found');

  const range = req.headers.range;
  if (range) {
    const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
    const start = parseInt(startStr, 10);
    const end = endStr ? parseInt(endStr, 10) : file.length - 1;
    const chunkSize = (end - start) + 1;

    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${file.length}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': 'video/mp4'
    });

    const stream = file.createReadStream({ start, end });

res.on('close', () => stream.destroy());

stream.on('error', (err) => {
  console.log('Stream error:', err.message);
});

stream.pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': file.length,
      'Content-Type': 'video/mp4'
    });
    file.createReadStream().pipe(res);
  }
});

const PORT = 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
