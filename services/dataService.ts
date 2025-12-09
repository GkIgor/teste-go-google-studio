import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';
import { PortfolioData, DEFAULT_PORTFOLIO } from '../types';

const COLLECTION_NAME = 'portfolios';
const PORTFOLIO_DOC_ID = 'main_portfolio'; 

// Check if we are running with mock keys
const isMock = !process.env.REACT_APP_FIREBASE_API_KEY || process.env.REACT_APP_FIREBASE_API_KEY === "mock-key";

export const getPortfolioData = async (): Promise<PortfolioData> => {
  if (isMock) {
    console.log("Running in MOCK mode. Returning default portfolio.");
    return DEFAULT_PORTFOLIO;
  }

  try {
    const docRef = doc(db, COLLECTION_NAME, PORTFOLIO_DOC_ID);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data() as PortfolioData;
    } else {
      await setDoc(docRef, DEFAULT_PORTFOLIO);
      return DEFAULT_PORTFOLIO;
    }
  } catch (error) {
    console.warn("Firestore access failed. Returning default data.", error);
    return DEFAULT_PORTFOLIO;
  }
};

export const subscribeToPortfolio = (callback: (data: PortfolioData) => void) => {
  if (isMock) {
    // Immediate callback for mock mode, no listener
    callback(DEFAULT_PORTFOLIO);
    return () => {}; // no-op unsubscribe
  }

  const docRef = doc(db, COLLECTION_NAME, PORTFOLIO_DOC_ID);
  
  const unsubscribe = onSnapshot(
    docRef, 
    (doc) => {
      if (doc.exists()) {
        callback(doc.data() as PortfolioData);
      } else {
        callback(DEFAULT_PORTFOLIO);
      }
    },
    (error) => {
      console.warn("Real-time updates failed. Using default data.", error);
      callback(DEFAULT_PORTFOLIO);
    }
  );

  return unsubscribe;
};

export const updatePortfolioData = async (data: PortfolioData): Promise<void> => {
  if (isMock) {
    alert("You are in MOCK mode. Data changes will not be saved to the database. Configure valid Firebase keys in .env to enable persistence.");
    return;
  }

  try {
    const docRef = doc(db, COLLECTION_NAME, PORTFOLIO_DOC_ID);
    await setDoc(docRef, data, { merge: true });
  } catch (error) {
    console.error("Failed to save data:", error);
    alert("Failed to save. Check your Firebase API keys and permissions.");
    throw error;
  }
};

export const uploadImage = async (file: File, path: string): Promise<string> => {
  if (isMock) {
    alert("Image upload is disabled in MOCK mode.");
    return "https://via.placeholder.com/150";
  }

  try {
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  } catch (error) {
    console.error("Upload failed:", error);
    alert("Image upload failed. Check Firebase Storage rules.");
    throw error;
  }
};