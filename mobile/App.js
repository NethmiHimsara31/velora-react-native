import React from 'react';
import { Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { CartProvider } from './src/context/CartContext';
import { WishlistProvider } from './src/context/WishlistContext';
import AppNavigator from './src/navigation/AppNavigator';
import { colors } from './src/theme';

// On the web the app is shown inside a centred phone-width column so it looks like a mobile app.
function WebShell({ children }) {
  if (Platform.OS !== 'web') return children;
  return (
    <View style={{ flex: 1, alignItems: 'center', backgroundColor: '#D1D5DB' }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 480, backgroundColor: colors.bg, overflow: 'hidden' }}>
        {children}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <StatusBar style="dark" />
            <WebShell>
              <AppNavigator />
            </WebShell>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
