import React, { useEffect, useState } from 'react';
import { registerRootComponent } from 'expo';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import { AuthProvider } from './src/context/AuthContext';
import { addTransaction, updateShop } from './src/database';

const shot = new URLSearchParams(window.location.search).get('tab');

function CaptureApp() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    async function seed() {
      await updateShop({ name: 'Ama’s Provisions', category: 'Provisions', phone: '', daily_target: 500 });
      if (shot === 'LedgerTab' || shot === 'ReportsTab') {
        await addTransaction({ type: 'sale', amount: 245, description: 'Groceries and household goods', category: 'Groceries', payment_method: 'Cash' });
      }
      setReady(true);
    }
    seed();
  }, []);
  if (!ready) return null;
  return <SafeAreaProvider><AuthProvider><NavigationContainer>
    <RootNavigator initialRoute={shot === 'sale' ? 'AddSale' : 'Main'} />
  </NavigationContainer></AuthProvider></SafeAreaProvider>;
}

registerRootComponent(CaptureApp);

