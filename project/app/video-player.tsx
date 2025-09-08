import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
  Linking,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { router, useLocalSearchParams } from 'expo-router';
import { ExternalLink } from 'lucide-react-native';

const { width: screenWidth } = Dimensions.get('window');

export default function VideoPlayer() {
  const { videoId, title, channelTitle } = useLocalSearchParams<{
    videoId: string;
    title: string;
    channelTitle: string;
  }>();

  const [isLoading, setIsLoading] = useState(true);

  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0&showinfo=0`;

  const goBack = () => {
    router.back();
  };

  const openInYouTube = () => {
    // Open the video in the YouTube app or browser
    const youtubeUrl = `https://www.youtube.com/watch?v=${videoId}`;
    if (typeof window !== 'undefined' && window.open) {
      window.open(youtubeUrl, '_blank');
    } else {
      Linking.openURL(youtubeUrl);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
  {/* Native header will be shown by the stack navigator. Show only the external link in the video details below if needed. */}

      <View style={styles.videoContainer}>
        <WebView
          source={{ uri: embedUrl }}
          style={styles.webview}
          allowsInlineMediaPlayback={true}
          mediaPlaybackRequiresUserAction={false}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          onLoadStart={() => setIsLoading(true)}
          onLoadEnd={() => setIsLoading(false)}
          renderLoading={() => (
            <View style={styles.loadingOverlay}>
              <Text style={styles.loadingText}>Loading video...</Text>
            </View>
          )}
          onError={() => setIsLoading(false)}
        />
        {/* Fallback UI for unavailable video
        {!isLoading && (
          <View style={[styles.loadingOverlay, { backgroundColor: 'rgba(0,0,0,0.8)' }]}> 
            <Text style={styles.loadingText}>Video unavailable for embedding. {'\n'}
              <Text style={{ textDecorationLine: 'underline' }} onPress={openInYouTube}>
                Watch on YouTube
              </Text>
            </Text>
          </View>
        )} */}
      </View>

      <View style={styles.videoDetails}>
        <Text style={styles.videoTitle}>{title}</Text>
        <Text style={styles.channelName}>by {channelTitle}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  // ...existing code...
  videoContainer: {
    width: screenWidth,
    height: (screenWidth * 9) / 16, // 16:9 aspect ratio
    backgroundColor: '#000',
  },
  webview: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
  },
  videoDetails: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  videoTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    lineHeight: 28,
    marginBottom: 8,
  },
  channelName: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
  },
});