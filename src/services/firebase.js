import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCEP3CMpFIOVsp4CQ16xtkkRFfZkp2QbZg",
  authDomain: "church-connect-services.firebaseapp.com",
  projectId: "church-connect-services",
  storageBucket: "church-connect-services.firebasestorage.app",
  messagingSenderId: "868906687191",
  appId: "1:868906687191:web:285af16d9094088ac5ae92"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;