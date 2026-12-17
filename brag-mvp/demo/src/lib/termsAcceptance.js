import { doc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db } from './firebase';
import { TERMS_VERSION } from '../constants/terms';

function acceptanceRecord(uid) {
  return doc(db, 'accounts', uid, 'termsAcceptances', TERMS_VERSION);
}

function demoKey(uid) {
  return 'coreledger:demo:terms:' + TERMS_VERSION + ':' + uid;
}

export async function hasAcceptedTerms(uid) {
  if (!db) return Boolean(await AsyncStorage.getItem(demoKey(uid)));
  const snapshot = await getDoc(acceptanceRecord(uid));
  return Boolean(snapshot.data()?.acceptedAt);
}

export async function acceptTerms(uid) {
  if (!db) {
    const key = demoKey(uid);
    if (!(await AsyncStorage.getItem(key))) {
      await AsyncStorage.setItem(key, JSON.stringify({
        version: TERMS_VERSION,
        acceptedAt: new Date().toISOString(),
      }));
    }
    return;
  }
  const record = acceptanceRecord(uid);
  await runTransaction(db, async transaction => {
    const snapshot = await transaction.get(record);
    if (!snapshot.exists()) {
      transaction.set(record, { version: TERMS_VERSION, acceptedAt: serverTimestamp() });
    }
  });
}
