import React, { useRef, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Modal } from 'react-native';
import { WebView } from 'react-native-webview';

interface FeedbackWidgetProps {
  widgetId?: string;
}

export const FeedbackWidget: React.FC<FeedbackWidgetProps> = ({ widgetId = '8qgp-pcm6-86v9' }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const webViewRef = useRef<WebView>(null);

  // HTML content with the feedback widget
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { margin: 0; padding: 0; font-family: Arial, sans-serif; overflow: hidden; }
          .container { height: 100vh; display: flex; flex-direction: column; }
          .header { background: #007AFF; color: white; padding: 16px; text-align: center; font-weight: bold; }
          .content { flex: 1; overflow: auto; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">Feedback</div>
          <div class="content" id="feedback-container">
            <!-- Feedback widget will be loaded here -->
          </div>
        </div>

        <!-- Load the feedback widget -->
        <script src="https://422c26e9.feedback-widget-u8y.pages.dev/widget.js" data-server-url="https://feedback-widget-orrr.onrender.com"></script>
        <script>
          // Initialize the widget
          window.embed_feedback_widget('init', '${widgetId}').then((config) => {
            console.log('Widget initialized with config:', config);
          });
        </script>
      </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.feedbackButton}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.buttonText}>Send Feedback</Text>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={false}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <WebView
            ref={webViewRef}
            originWhitelist={['*']}
            source={{ html: htmlContent }}
            style={styles.webView}
            javaScriptEnabled={true}
            domStorageEnabled={true}
          />
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => setModalVisible(false)}
          >
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    padding: 16,
  },
  feedbackButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  webView: {
    flex: 1,
  },
  closeButton: {
    backgroundColor: '#f0f0f0',
    padding: 16,
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
}); 