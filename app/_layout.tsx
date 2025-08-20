import '../polyfills';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments, Slot } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { useColorScheme } from '@/hooks/useColorScheme';
import { ActivityIndicator, View } from 'react-native';
import * as Linking from 'expo-linking';
import { supabase } from '../libs/supabase';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on /add-entry goes back to the vault screen
  initialRouteName: '(tabs)',
};

// Root layout wrapped with AuthProvider
export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}

// Authentication aware layout component
function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  // Handle deep links for Supabase auth
  useEffect(() => {
    // Handle deep links for auth
    const handleDeepLink = async (event: { url: string }) => {
      const url = event.url;
      console.log('Deep link received:', url);
      
      // Check if URL contains Supabase auth parameters
      if (url.includes('#access_token=') || url.includes('type=recovery') || url.includes('type=signup')) {
        try {
          // Extract auth token from URL and set auth state
          const { data, error } = await supabase.auth.setSession({
            access_token: url.split('access_token=')[1]?.split('&')[0] || '',
            refresh_token: url.split('refresh_token=')[1]?.split('&')[0] || '',
          });
          
          if (error) {
            console.error('Error handling auth deep link:', error.message);
          } else if (data?.session) {
            console.log('Auth session established via deep link');
            router.replace('/(tabs)/VaultScreen');
          }
        } catch (error) {
          console.error('Failed to process deep link:', error);
        }
      }
    };

    // Add event listener for deep links
    const subscription = Linking.addEventListener('url', handleDeepLink);

    // Check for initial deep link
    (async () => {
      try {
        const initialUrl = await Linking.getInitialURL();
        if (initialUrl) {
          handleDeepLink({ url: initialUrl });
        }
      } catch (error) {
        console.error('Error handling initial deep link:', error);
      }
    })();

    return () => {
      subscription.remove();
    };
  }, [router]);

  // Handle routing based on authentication state
  useEffect(() => {
    const inAuthGroup = segments[0] === 'login' || segments[0] === 'signup';

    if (!isLoading) {
      if (!isAuthenticated && !inAuthGroup) {
        // Redirect to login if not authenticated and not already on a login screen
        setTimeout(() => {
          router.replace('/login');
        }, 0);
      } else if (isAuthenticated && inAuthGroup) {
        // Redirect to home if authenticated and still on a login screen
        setTimeout(() => {
          router.replace('/(tabs)/VaultScreen');
        }, 0);
      }
    }
  }, [isAuthenticated, segments, isLoading, router]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {/* Always render a Slot first to ensure the layout is mounted before navigation */}
      <Slot />
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
