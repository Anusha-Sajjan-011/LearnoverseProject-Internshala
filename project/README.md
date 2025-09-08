# Learnoverse YouTube Video Player

A React Native app that displays YouTube videos with metadata from MongoDB, built for the Learnoverse Software Developer Internship assignment.

## Project Structure

```
learnoverse-youtube-app/
├── app/                 # React Native app (Expo Router)
│   ├── (tabs)/
│   │   ├── _layout.tsx  # Tab navigation
│   │   └── index.tsx    # Video list screen
│   ├── video-player.tsx # Video player screen
│   └── _layout.tsx      # Root layout
├── server/              # Node.js server
│   ├── server.js        # Main server file
│   ├── package.json     # Server dependencies
│   └── .env.example     # Environment variables template
└── README.md
```

## Features

✅ **MongoDB Integration**: Stores YouTube video IDs  
✅ **YouTube API**: Fetches video metadata (title, thumbnail, duration, etc.)  
✅ **React Native App**: Two screens - list view and video player  
✅ **In-app Playback**: YouTube videos play within the app using WebView  
✅ **Server API**: Node.js endpoint that enriches MongoDB data with YouTube metadata  
✅ **Clean UI**: Modern, responsive design with proper loading states

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas account
- YouTube Data API key
- Expo CLI (`npm install -g @expo/cli`)

### 1. MongoDB Setup

1. Create a MongoDB Atlas account at https://cloud.mongodb.com
2. Create a new cluster
3. Create a database user with read/write permissions
4. Get your connection string (replace `<password>` with your actual password)
5. Whitelist your IP address in Network Access

### 2. YouTube API Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the YouTube Data API v3
4. Create credentials (API Key)
5. Copy your API key

### 3. Server Setup

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env file with your credentials
# MONGODB_URI=your_mongodb_connection_string
# YOUTUBE_API_KEY=your_youtube_api_key
```

### 4. Client Setup

```bash
# Install client dependencies (from root directory)
npm install

# Start the development server
npm run dev
```

### 5. Start the Server

```bash
# In server directory
cd server
npm run dev
```

### 6. Update Client Configuration

In `app/(tabs)/index.tsx`, update the server URL:

```typescript
const response = await fetch('http://localhost:3001/api/videos');
// For physical device, replace localhost with your computer's IP
// const response = await fetch('http://192.168.1.100:3001/api/videos');
```

## API Endpoints

### GET /api/videos

Returns all videos with enriched YouTube metadata.

**Response:**

```json
[
  {
    "_id": "mongodb_object_id",
    "videoId": "youtube_video_id",
    "title": "Video Title",
    "channelTitle": "Channel Name",
    "thumbnailUrl": "https://...",
    "duration": "4:13",
    "viewCount": "1000000",
    "publishedAt": "2023-01-01T00:00:00Z"
  }
]
```

### GET /api/health

Health check endpoint.

## Data Flow

1. **MongoDB**: Stores only YouTube video IDs
2. **Server**: Fetches video IDs from MongoDB
3. **YouTube API**: Enriches data with metadata (title, thumbnail, etc.)
4. **Client**: Displays video list and handles in-app playback

## Key Implementation Details

- **Video Storage**: Only video IDs stored in MongoDB (as required)
- **Metadata Enrichment**: YouTube API provides all display metadata
- **In-app Playback**: Uses WebView with YouTube embed URLs
- **Error Handling**: Proper error states throughout the app
- **Responsive Design**: Works on different screen sizes

## Testing the App

1. Launch the app - you should see a list of 10 videos
2. Tap any video to open the player screen
3. Video should start playing within the app
4. Use back button to return to the list
5. Try playing different videos

## MongoDB Connection URL

The MongoDB connection string is included in the server code as requested. For production, this should be moved to environment variables.

## Deployment Notes

- Server can be deployed to platforms like Heroku, Railway, or DigitalOcean
- React Native app can be built for iOS/Android using Expo EAS Build
- Update API endpoints when deploying to production

## Troubleshooting

### Common Issues

1. **YouTube API Quota Exceeded**: Check your API usage in Google Cloud Console
2. **MongoDB Connection Failed**: Verify connection string and IP whitelist
3. **Videos Not Loading**: Check server logs and API responses
4. **CORS Issues**: Ensure server CORS is configured properly

### For Physical Device Testing

Replace `localhost` in API calls with your computer's IP address:

```typescript
const response = await fetch('http://YOUR_IP_ADDRESS:3001/api/videos');
```

---

Built with ❤️ for the Learnoverse internship assignment.
