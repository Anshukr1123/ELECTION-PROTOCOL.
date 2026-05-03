import { 
  collection, 
  getDocs, 
  query, 
  orderBy, 
  addDoc, 
  serverTimestamp, 
  where,
  setDoc,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  arrayUnion,
  onSnapshot
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export interface ElectionStep {
  id: string;
  title: string;
  description: string;
  order: number;
  icon: string;
  category: string;
}

export interface ElectionDate {
  id: string;
  event: string;
  date: any;
  region: string;
  description: string;
  type: 'registration' | 'voting' | 'results' | 'general';
}

export interface Quiz {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  category: string;
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  createdAt: any;
  updatedAt: any;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: any;
}

export interface UserProfile {
  uid: string;
  name?: string;
  location?: string;
  language?: string;
  isRegistered?: boolean;
  hasVoterId?: boolean;
  region?: string;
  completedQuizzes: string[];
  notificationSettings?: {
    registration?: boolean;
    voting?: boolean;
    booth?: boolean;
    system?: boolean;
  };
  createdAt: any;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: 'registration' | 'voting' | 'booth' | 'system';
  region?: string;
  timestamp: any;
  isRead?: boolean;
  priority?: 'low' | 'medium' | 'high';
}

export const getElectionSteps = async (): Promise<ElectionStep[]> => {
  const path = 'electionSteps';
  const cacheKey = 'cache_election_steps';
  
  try {
    const q = query(collection(db, path), orderBy('order', 'asc'));
    const snapshot = await getDocs(q);
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ElectionStep));
    localStorage.setItem(cacheKey, JSON.stringify(data));
    return data;
  } catch (error) {
    const cached = localStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached);
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
};

export const getElectionDates = async (): Promise<ElectionDate[]> => {
  const path = 'electionDates';
  const cacheKey = 'cache_election_dates';

  try {
    const q = query(collection(db, path), orderBy('date', 'asc'));
    const snapshot = await getDocs(q);
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ElectionDate));
    localStorage.setItem(cacheKey, JSON.stringify(data));
    return data;
  } catch (error) {
    const cached = localStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached);
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
};

export const getQuizzes = async (): Promise<Quiz[]> => {
  const path = 'quizzes';
  try {
    const snapshot = await getDocs(collection(db, path));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Quiz));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
};

export const getChatSessions = async (userId: string): Promise<ChatSession[]> => {
  const path = 'chatSessions';
  try {
    const q = query(collection(db, path), where('userId', '==', userId), orderBy('updatedAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatSession));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
};

export const createChatSession = async (userId: string, title: string): Promise<string | null> => {
  const path = 'chatSessions';
  try {
    const docRef = await addDoc(collection(db, path), {
      userId,
      title,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    return null;
  }
};

export const updateChatSessionTitle = async (sessionId: string, title: string) => {
  const path = `chatSessions/${sessionId}`;
  try {
    const docRef = doc(db, 'chatSessions', sessionId);
    await updateDoc(docRef, { 
      title,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const deleteChatSession = async (sessionId: string) => {
  const path = `chatSessions/${sessionId}`;
  try {
    const docRef = doc(db, 'chatSessions', sessionId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};

export const subscribeToNotifications = (
  userId: string, 
  userRegion: string, 
  callback: (notifications: AppNotification[]) => void
) => {
  const sysQuery = query(
    collection(db, 'systemNotifications'),
    orderBy('timestamp', 'desc')
  );

  return onSnapshot(sysQuery, (snapshot) => {
    const notifications = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as AppNotification))
      .filter(n => !n.region || n.region === 'National' || n.region === userRegion);
    
    callback(notifications);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, 'systemNotifications');
  });
};

export const subscribeToPersonalInbox = (
  userId: string,
  callback: (notifications: AppNotification[]) => void
) => {
  const inboxQuery = query(
    collection(db, 'userProfiles', userId, 'inbox'),
    orderBy('timestamp', 'desc')
  );

  return onSnapshot(inboxQuery, (snapshot) => {
    const notifications = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AppNotification));
    callback(notifications);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, `userProfiles/${userId}/inbox`);
  });
};

export const markNotificationAsRead = async (userId: string, notificationId: string) => {
  const path = `userProfiles/${userId}/inbox/${notificationId}`;
  try {
    const docRef = doc(db, 'userProfiles', userId, 'inbox', notificationId);
    await updateDoc(docRef, { isRead: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export interface CandidateInfo {
  id: string;
  name: string;
  party: string;
  constituency: string;
  education: string;
  criminalCases: number;
  assets: string;
  imageUrl?: string;
}

export const getCandidates = async (): Promise<CandidateInfo[]> => {
  // In a real app, this would fetch from a database or public API
  return [
    {
      id: 'c1',
      name: 'Dr. Aruna Devi',
      party: 'Solar Alliance',
      constituency: 'Central District',
      education: 'PhD in Public Policy',
      criminalCases: 0,
      assets: '₹12.5 Crores',
      imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200'
    },
    {
      id: 'c2',
      name: 'Rajesh Khanna',
      party: 'Edison Party',
      constituency: 'Central District',
      education: 'B.Tech Mechanical',
      criminalCases: 2,
      assets: '₹8.2 Crores',
      imageUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200'
    },
    {
      id: 'c3',
      name: 'Sarah Williams',
      party: 'Green Frontier',
      constituency: 'East Valley',
      education: 'Master of Laws (LLM)',
      criminalCases: 1,
      assets: '₹4.1 Crores',
      imageUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200'
    },
    {
      id: 'c4',
      name: 'Mohit Sharma',
      party: 'Lunar Unity',
      constituency: 'East Valley',
      education: 'Graduate (Arts)',
      criminalCases: 0,
      assets: '₹2.8 Crores',
      imageUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200'
    }
  ];
};

export const saveChatMessage = async (sessionId: string, text: string, sender: 'user' | 'ai') => {
  const path = `chatSessions/${sessionId}/messages`;
  try {
    await addDoc(collection(db, 'chatSessions', sessionId, 'messages'), {
      text,
      sender,
      timestamp: serverTimestamp()
    });
    
    // Update session timestamp
    await updateDoc(doc(db, 'chatSessions', sessionId), {
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const getChatMessages = async (sessionId: string): Promise<ChatMessage[]> => {
  const path = `chatSessions/${sessionId}/messages`;
  try {
    const q = query(collection(db, 'chatSessions', sessionId, 'messages'), orderBy('timestamp', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
};

export const getUserProfile = async (uid: string) => {
  const path = `userProfiles/${uid}`;
  try {
    const docRef = doc(db, 'userProfiles', uid);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data() : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
};

export const createUserProfile = async (uid: string, name: string) => {
  const path = `userProfiles/${uid}`;
  try {
    await setDoc(doc(db, 'userProfiles', uid), {
      uid,
      name,
      createdAt: serverTimestamp(),
      completedQuizzes: [],
      language: 'en',
      isRegistered: false,
      hasVoterId: false,
      region: 'National'
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const updateUserProfile = async (uid: string, data: Partial<UserProfile>) => {
  const path = `userProfiles/${uid}`;
  try {
    const docRef = doc(db, 'userProfiles', uid);
    await updateDoc(docRef, data);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

