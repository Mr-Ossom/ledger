import React, { useEffect, useState } from 'react';
import { Text, View, ActivityIndicator, Button } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { initDatabase, getShop } from './src/database';
import { COLORS } from './src/constants';
import SplashScreen from './src/screens/SplashScreen';
import TermsScreen from './src/screens/Terms';
import { acceptTerms, hasAcceptedTerms } from './src/lib/termsAcceptance';

function Loading() {
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.cream, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" color={COLORS.navy} />
      <Text style={{ marginTop: 12, color: COLORS.navy, fontWeight: '700' }}>CoreLedger</Text>
    </View>
  );
}

function AccountTerms({ user, onExit }) {
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    if (status !== 'loading') return;
    let active = true;
    hasAcceptedTerms(user.uid).then(
      accepted => { if (active) setStatus(accepted ? 'accepted' : 'required'); },
      () => { if (active) setStatus('error'); },
    );
    return () => { active = false; };
  }, [user.uid, status]);

  if (status === 'loading') return <Loading />;
  if (status === 'error') return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: COLORS.cream }}>
      <Text accessibilityRole="alert">We couldn’t check your acceptance. Check your connection and try again.</Text>
      <Button title="Try again" onPress={() => setStatus('loading')} />
      <Button title="Sign out" onPress={onExit} />
    </View>
  );
  if (status === 'required') return (
    <TermsScreen onExit={onExit} onAccept={async () => {
      await acceptTerms(user.uid);
      setStatus('accepted');
    }} />
  );
  return <ShopNavigation />;
}

function ShopNavigation() {
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    let active = true;
    getShop().then(
      shop => { if (active) setInitialRoute(shop?.id ? 'Main' : 'ShopSetup'); },
      () => { if (active) setInitialRoute('ShopSetup'); },
    );
    return () => { active = false; };
  }, []);

  if (!initialRoute) return <Loading />;
  return <Navigation initialRoute={initialRoute} />;
}

function Navigation({ initialRoute }) {
  return (
    <NavigationContainer>
      <RootNavigator initialRoute={initialRoute} />
    </NavigationContainer>
  );
}

function Root() {
  const { ready, hasCompletedOnboarding, user, signOut } = useAuth();
  if (!ready) return <Loading />;
  if (user) return <AccountTerms key={user.uid} user={user} onExit={signOut} />;
  return <Navigation initialRoute={hasCompletedOnboarding ? 'SignIn' : 'Onboarding'} />;
}

export default function App() {
  const [dbReady, setDbReady] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  useEffect(() => {
    try { initDatabase(); } catch (e) { console.log('DB init failed', e); }
    setDbReady(true);
  }, []);

  // Splash renders alone (not stacked with Root) so there's no overlay
  // positioning to get wrong — only one screen is ever mounted at a time.
  if (!splashDone) {
    return <SplashScreen onFinish={() => setSplashDone(true)} />;
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        {dbReady && <Root />}
      </AuthProvider>
    </SafeAreaProvider>
  );
}
