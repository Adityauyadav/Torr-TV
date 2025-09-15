import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:4000';

export default function App() {
  const [magnet, setMagnet] = useState('');
  const [torrents, setTorrents] = useState([]);
  const [expandedTorrent, setExpandedTorrent] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      axios.get(`${API}/api/list`).then(res => setTorrents(res.data));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  async function addTorrent(e) {
    e.preventDefault();
    if (!magnet) return;
    try {
      await axios.post(`${API}/api/add`, { magnetURI: magnet });
      setMagnet('');
    } catch (err) {
      alert(err.response?.data?.error || err.message);
    }
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans flex flex-col items-center justify-start p-8">
      {/* Header */}
      <header className="w-full max-w-5xl mb-8 text-center">
        <h1 className="text-5xl font-bold mb-2 tracking-wide">Torr TV</h1>
      </header>

      {/* Add Torrent Form */}
      <form onSubmit={addTorrent} className="w-full max-w-3xl flex flex-col md:flex-row items-center gap-4 mb-10">
        <input
          type="text"
          placeholder="Paste magnet link"
          value={magnet}
          onChange={e => setMagnet(e.target.value)}
          className="flex-1 p-3 mb-2 md:mb-0 border border-gray-400 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-600"
        />
        <button className="bg-red-600 text-white px-6 py-2 rounded-lg font-semibold shadow hover:bg-red-700 transition">Add Torrent</button>
      </form>

      {/* Torrent List */}
      <main className="w-full max-w-5xl flex flex-col items-center space-y-8">
        {torrents.map(t => (
          <div key={t.id} className="w-full bg-gray-900 border border-gray-700 rounded-xl p-6 flex flex-col items-center">
            <div className="flex flex-col  items-center mb-3">
              <h2 className="text-2xl mb-2 text-center font-semibold break-words">{t.name}</h2>
              <button
                onClick={() => setExpandedTorrent(expandedTorrent === t.id ? null : t.id)}
                className="text-sm text-gray-400 hover:text-white transition"
              >
                {expandedTorrent === t.id ? 'Hide Details' : 'View Details'}
              </button>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-700 h-3 rounded-full mb-4 overflow-hidden">
              <div className="bg-red-600 h-3 rounded-full transition-all duration-500" style={{ width: `${t.progress}%` }}></div>
            </div>

            {/* Expanded Details */}
            {expandedTorrent === t.id && (
              <div className="text-gray-300 mb-4 space-y-1 text-center">
                <p>Overall Progress: {t.progress}%</p>
                {t.files.map((f, i) => (
                  <p key={i} className="truncate">{f}</p>
                ))}
              </div>
            )}

            {/* Video Playback */}
{/* Media Playback */}
<div className="w-full flex flex-col items-center space-y-6">
  {t.files.map((f, i) => {
    const ext = f.split(".").pop().toLowerCase();
    const isAudio = ["mp3", "wav", "flac", "ogg"].includes(ext);
    const isVideo = ["mp4", "mkv", "avi", "webm", "mov"].includes(ext);
    const isImage = ["jpg", "jpeg", "png", "gif", "webp"].includes(ext);

    return (
      <div
        key={i}
        className="w-full rounded-lg overflow-hidden border border-gray-700 flex flex-col items-center"
      >
        <p className="bg-gray-900 px-3 py-1 font-light truncate w-full text-center">
          {f}
        </p>

        {isVideo ? (
          <video
            controls
            width="100%"
            className="rounded-b-lg bg-black"
            src={`${API}/stream/${t.id}/${i}`}
          ></video>
        ) : isAudio ? (
          <audio
            controls
            className="w-full bg-black rounded-b-lg"
            src={`${API}/stream/${t.id}/${i}`}
          ></audio>
        ) : isImage ? (
          <img
            src={`${API}/stream/${t.id}/${i}`}
            alt={f}
            className="rounded-b-lg bg-black w-full object-contain"
          />
        ) : (
          <a
            href={`${API}/stream/${t.id}/${i}`}
            target="_blank"
            rel="noreferrer"
            className="text-blue-400 underline p-2"
          >
            Download {f}
          </a>
        )}
      </div>
    );
  })}
</div>
          </div>
        ))}
      </main>
    </div>
  );
}