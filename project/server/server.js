const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Configuration
// IMPORTANT: Replace with your actual MongoDB connection string
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/learnoverse';

// YouTube API Configuration
// IMPORTANT: Replace with your actual YouTube Data API key
const YOUTUBE_API_KEY =
  process.env.YOUTUBE_API_KEY || 'AIzaSyBugnYb-9Q1zCRM__O9PaQMXsJgAZH0DbE';

let db;

// Connect to MongoDB
async function connectToDatabase() {
  try {
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    db = client.db('learnoverse');
    console.log('Connected to MongoDB successfully');

    // Seed data if collection is empty
    await seedVideoData();
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
}

// Seed initial video data (YouTube video IDs only)
async function seedVideoData() {
  try {
    const collection = db.collection('videos');
    const existingCount = await collection.countDocuments();

    if (existingCount === 0) {
      console.log('Seeding video data...');

      // Sample YouTube video IDs - you can replace these with your preferred videos
      const videoIds = [
        'dQw4w9WgXcQ', // Rick Astley - Never Gonna Give You Up
        'kJQP7kiw5Fk', // Despacito
        'YQHsXMglC9A', // Hello - Adele
        'hT_nvWreIhg', // Counting Stars - OneRepublic
        'fRh_vgS2dFE', // Sorry - Justin Bieber
        'CevxZvSJLk8', // Katy Perry - Roar
        'RgKAFK5djSk', // Wiz Khalifa - See You Again
        'pRpeEdMmmQ0', // Shakira - Waka Waka
        'LOZuxwVk7TU', // Bruno Mars - Count on Me
        'nfs8NYg7yQM', // Maroon 5 - Sugar
      ];

      const videosData = videoIds.map((videoId) => ({
        videoId: videoId,
        createdAt: new Date(),
      }));

      await collection.insertMany(videosData);
      console.log(`Seeded ${videosData.length} videos`);
    }
  } catch (error) {
    console.error('Error seeding data:', error);
  }
}

// Format duration from YouTube API format (PT4M13S) to readable format (4:13)
function formatDuration(duration) {
  if (!duration) return '';

  const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
  if (!match) return '';

  const hours = (match[1] || '').replace('H', '');
  const minutes = (match[2] || '').replace('M', '');
  const seconds = (match[3] || '').replace('S', '').padStart(2, '0');

  if (hours) {
    return `${hours}:${minutes.padStart(2, '0')}:${seconds}`;
  } else {
    return `${minutes || '0'}:${seconds}`;
  }
}

// API endpoint to get all videos with enriched metadata
app.get('/api/videos', async (req, res) => {
  try {
    console.log('Fetching videos from database...');

    // Get video IDs from MongoDB
    const collection = db.collection('videos');
    const videos = await collection.find({}).toArray();

    if (videos.length === 0) {
      return res.status(404).json({ error: 'No videos found' });
    }

    console.log(`Found ${videos.length} videos in database`);

    // Extract video IDs
    const videoIds = videos.map((video) => video.videoId).join(',');

    // Fetch metadata from YouTube API (include status for embeddable check)
    console.log('Fetching metadata from YouTube API...');
    const youtubeResponse = await axios.get(
      `https://www.googleapis.com/youtube/v3/videos?id=${videoIds}&part=snippet,statistics,contentDetails,status&key=${YOUTUBE_API_KEY}`
    );

    if (!youtubeResponse.data.items) {
      throw new Error('No video data returned from YouTube API');
    }

    console.log(
      `Retrieved metadata for ${youtubeResponse.data.items.length} videos`
    );

    // Filter out non-embeddable videos
    const embeddableItems = youtubeResponse.data.items.filter(
      (item) => item.status && item.status.embeddable
    );

    // Combine MongoDB data with YouTube metadata (only embeddable)
    const enrichedVideos = videos
      .map((video) => {
        const ytVideo = embeddableItems.find(
          (item) => item.id === video.videoId
        );

        if (!ytVideo) {
          console.warn(
            `No embeddable YouTube data found for video ID: ${video.videoId}`
          );
          return null;
        }

        return {
          _id: video._id,
          videoId: video.videoId,
          title: ytVideo.snippet.title,
          channelTitle: ytVideo.snippet.channelTitle,
          thumbnailUrl:
            ytVideo.snippet.thumbnails.medium?.url ||
            ytVideo.snippet.thumbnails.default?.url ||
            '',
          duration: formatDuration(ytVideo.contentDetails.duration),
          viewCount: ytVideo.statistics.viewCount || '0',
          publishedAt: ytVideo.snippet.publishedAt,
        };
      })
      .filter(Boolean); // Remove nulls (non-embeddable)

    console.log('Successfully enriched video data');
    res.json(enrichedVideos);
  } catch (error) {
    console.error('Error fetching videos:', error.message);

    if (error.response?.status === 403) {
      return res.status(500).json({
        error: 'YouTube API key invalid or quota exceeded',
      });
    }

    res.status(500).json({
      error: 'Failed to fetch videos',
      details: error.message,
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    mongodb: db ? 'connected' : 'disconnected',
  });
});

// Start server
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await connectToDatabase();
});
