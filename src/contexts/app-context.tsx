import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getValue, removeValue } from '../helpers/common-functions';
import { ID, onBoard } from '../constants/dimensions';

// Types
interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
}

interface UserDetails {
  id: string;
  name: string;
  email: string;
  phone?: string;
  profileImage?: string;
  createdAt?: string;
  updatedAt?: string;
  vehicle?: Vehicle[];
  username?: string;
  mobileNumber?: string;
  fullname?: string;
  address?: any[];
}

interface AppState {
  isAuthenticated: boolean;
  onBoarded: boolean;
  userId: string | undefined;
}

interface AppContextType {
  contextState: AppState;
  setContextState: React.Dispatch<React.SetStateAction<AppState>>;
  onboard: () => Promise<void>;
  login: (userId: string) => Promise<boolean>;
  logout: () => Promise<void>;
  contextLoaded: boolean;
  error: string | null;
  clearError: () => void;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: any) => {
  const [contextState, setContextState] = useState<AppState>({
    isAuthenticated: false,
    onBoarded: false,
    userId: undefined,
  });

  const [contextLoaded, setContextLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ✅ Clear error
  const clearError = useCallback(() => setError(null), []);

  // ✅ Initialize context on app start
  useEffect(() => {
    const initializeContext = async () => {
      try {
        const [userid, onboarded] = await Promise.all([getValue(ID), getValue(onBoard)]);

        // Ensure userid is treated as string
        const userIdString = userid ? userid.toString() : undefined;

        setContextState({
          isAuthenticated: !!userid,
          onBoarded: !!onboarded,
          userId: userIdString,
        });
        
        console.log('✅ Context initialized:', {
          isAuthenticated: !!userid,
          userId: userIdString,
          onBoarded: !!onboarded
        });
      } catch (err) {
        console.error('❌ Error initializing app:', err);
        setError('Error initializing app');
      } finally {
        setContextLoaded(true);
      }
    };

    initializeContext();
  }, []);

  // ✅ Onboard
  const onboard = useCallback(async () => {
    try {
      await AsyncStorage.setItem(onBoard, 'true');
      setContextState(prev => ({ ...prev, onBoarded: true }));
      console.log('✅ Onboarding completed');
    } catch (err) {
      console.error('❌ Error during onboarding:', err);
      setError('Error during onboarding');
    }
  }, []);

  // ✅ Login - Only handles authentication state
  const login = useCallback(async (userId: string): Promise<boolean> => {
    console.log('🔐 Login function called with userId:', userId, 'Type:', typeof userId);
    
    if (!userId || userId === 'undefined' || userId === 'null') {
      console.error('❌ Invalid user ID:', userId);
      setError('Invalid user ID');
      return false;
    }

    try {
      console.log('💾 Storing userId in async storage...');
      
      // ✅ Convert to string explicitly for AsyncStorage
      const userIdString = userId.toString();
      console.log('✅ Converted userId to string:', userIdString);
      
      await AsyncStorage.setItem(ID, userIdString);
      console.log('✅ userId stored successfully in AsyncStorage');
      
      console.log('🔄 Updating context state...');
      setContextState(prev => ({ 
        ...prev, 
        isAuthenticated: true, 
        userId: userIdString
      }));
      console.log('✅ Context state updated');
      
      // Verify the storage
      const storedValue = await AsyncStorage.getItem(ID);
      console.log('✅ Verification - stored value:', storedValue);
      
      return true;
    } catch (err) {
      console.error('❌ Error during login:', err);
      setError('Error during login: ' + (err as Error).message);
      return false;
    }
  }, [setError]);

  // ✅ Logout
  const logout = useCallback(async () => {
    try {
      await removeValue(ID);
      setContextState({
        isAuthenticated: false,
        onBoarded: true,
        userId: undefined,
      });
      clearError();
      console.log('✅ Logout completed');
    } catch (err) {
      console.error('❌ Error during logout:', err);
      setError('Error during logout');
    }
  }, [clearError]);

  const value: AppContextType = {
    contextState,
    setContextState,
    login,
    logout,
    onboard,
    contextLoaded,
    error,
    clearError,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// ✅ Simplified Hooks
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within an AppProvider');
  return context;
};

export const useAuth = () => {
  const { login, logout, contextState } = useAppContext();
  return {
    login,
    logout,
    isAuthenticated: contextState.isAuthenticated,
    userId: contextState.userId,
  };
};