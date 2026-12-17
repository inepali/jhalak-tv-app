/**
 * TV wrapper: loads the /cast page in a WebView and plays any background
 * audio the page announces. Per-platform values come from env/.env.<platform>
 * (see docs/PLATFORMS.md).
 */
import React, {useMemo, useState} from 'react';
import {StyleSheet, SafeAreaView, StatusBar} from 'react-native';
import {WebView, WebViewMessageEvent} from 'react-native-webview';
import Video from 'react-native-video';

import {config} from './src/config';
import {
  AUDIO_BRIDGE_SCRIPT,
  buildCastUrl,
  parseBridgeMessage,
} from './src/core/cast';

const App = () => {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const castUrl = useMemo(
    () =>
      buildCastUrl(config.appUrl, {
        platform: config.platform,
        version: config.appVersion,
      }),
    [],
  );

  const onMessage = (event: WebViewMessageEvent) => {
    const msg = parseBridgeMessage(event.nativeEvent.data);
    if (msg?.type === 'AUDIO_URL') {
      console.log('Found audio URL:', msg.payload);
      setAudioUrl(msg.payload);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <WebView
        source={{uri: castUrl}}
        style={styles.webview}
        allowsFullscreenVideo={true}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        injectedJavaScript={AUDIO_BRIDGE_SCRIPT}
        onMessage={onMessage}
        onError={syntheticEvent => {
          console.warn('WebView error: ', syntheticEvent.nativeEvent);
        }}
        onHttpError={syntheticEvent => {
          const {nativeEvent} = syntheticEvent;
          console.warn(
            `WebView HTTP error: ${nativeEvent.statusCode} on URL: ${nativeEvent.url}`,
          );
        }}
      />

      {/* Background Audio Player */}
      {audioUrl && (
        <Video
          source={{uri: audioUrl}}
          playInBackground={true}
          playWhenInactive={true}
          ignoreSilentSwitch="ignore"
          repeat={true}
          style={styles.backupPlayer} // Hidden player
          onError={e => console.log('Video Error:', e)}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  webview: {
    flex: 1,
  },
  backupPlayer: {
    width: 0,
    height: 0,
  },
});

export default App;
