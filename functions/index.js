const functions = require('firebase-functions');
const { execFile } = require('child_process');
const { promisify } = require('util');

const execFileAsync = promisify(execFile);

// Configure for faster performance
const runtimeOpts = {
  timeoutSeconds: 60,
  memory: '1GB',
  minInstances: 1, // Keep 1 instance warm to avoid cold starts
};

// Search function with optimized settings
exports.search = functions
  .runWith(runtimeOpts)
  .https.onRequest(async (req, res) => {
  // Enable CORS
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  try {
    const query = req.query.q;

    if (!query) {
      res.status(400).json({ error: 'Query parameter is required' });
      return;
    }

    const args = [
      'ytsearch15:' + query,
      '--dump-single-json',
      '--no-warnings',
      '--no-call-home',
      '--skip-download',
      '--flat-playlist',
      '--no-playlist',
    ];

    const { stdout } = await execFileAsync('yt-dlp', args, { 
      maxBuffer: 50 * 1024 * 1024,
      timeout: 15000
    });
    
    const data = JSON.parse(stdout);

    const videos = (data.entries || []).map((video) => ({
      id: video.id,
      title: video.title,
      artist: video.uploader || video.channel || 'Unknown',
      duration: formatDuration(video.duration || 0),
      durationSeconds: video.duration || 0,
      thumbnail: video.thumbnail || video.thumbnails?.[0]?.url || '',
      url: video.webpage_url || `https://www.youtube.com/watch?v=${video.id}`,
    }));

    res.json({ videos });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Stream function with optimized settings
exports.stream = functions
  .runWith(runtimeOpts)
  .https.onRequest(async (req, res) => {
  // Enable CORS
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  try {
    const videoId = req.query.id;

    if (!videoId) {
      res.status(400).json({ error: 'Video ID is required' });
      return;
    }

    const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

    const args = [
      '--dump-single-json',
      '--no-warnings',
      '--no-call-home',
      '--no-check-certificate',
      '--skip-download',
      '--format', 'bestaudio[ext=m4a]/bestaudio/best',
      '--no-playlist',
      videoUrl,
    ];

    const { stdout } = await execFileAsync('yt-dlp', args, { 
      maxBuffer: 50 * 1024 * 1024,
      timeout: 10000
    });
    
    const info = JSON.parse(stdout);

    const formats = info.formats || [];
    const audioFormat =
      formats.find((f) => f.acodec && f.acodec !== 'none' && (!f.vcodec || f.vcodec === 'none') && f.ext === 'm4a') ||
      formats.find((f) => f.acodec && f.acodec !== 'none' && (!f.vcodec || f.vcodec === 'none')) ||
      info;

    if (!audioFormat?.url) {
      res.status(404).json({ error: 'No audio format found' });
      return;
    }

    res.json({
      url: audioFormat.url,
      title: info.title,
      artist: info.uploader || info.channel || 'Unknown Artist',
      duration: info.duration,
      thumbnail: info.thumbnail,
    });
  } catch (error) {
    console.error('Stream error:', error);
    res.status(500).json({ error: 'Failed to get stream URL' });
  }
});

function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}
