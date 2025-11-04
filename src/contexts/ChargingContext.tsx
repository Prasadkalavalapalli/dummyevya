// src/contexts/ChargingContext.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

// ===================================================================
// INTERFACES
// ===================================================================

/**
 * Represents an active charging session with all necessary details
 */
export interface ChargingSession {
  isCharging: boolean;
  stationName: string;
  address: string;
  station: any;
  connector: any;
  transactionId?: string;
  startTime?: string;
  bookingId?: string;
}

/**
 * Charging context properties for managing charging sessions
 */
export interface ChargingContextProps {
  chargingSession: ChargingSession | null;
  startCharging: (data: Omit<ChargingSession, 'isCharging'>) => Promise<void>;
  stopCharging: () => Promise<void>;
}

// ===================================================================
// CONTEXT CREATION
// ===================================================================

const ChargingContext = createContext<ChargingContextProps | null>(null);

// ===================================================================
// PROVIDER COMPONENT
// ===================================================================

/**
 * Provider component that manages charging session state and persistence
 */
export const ChargingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [chargingSession, setChargingSession] = useState<ChargingSession | null>(null);

  /**
   * Load saved charging session from persistent storage when app starts
   * Only loads valid sessions that have station, connector and active charging status
   */
  useEffect(() => {
    const loadSession = async () => {
      try {
        const saved = await AsyncStorage.getItem('chargingSession');
        if (saved) {
          const session = JSON.parse(saved);
          // Validate session data before setting it
          if (session.isCharging && session.station && session.connector) {
            setChargingSession(session);
          } else {
            // Clear invalid or expired session data
            await AsyncStorage.removeItem('chargingSession');
          }
        }
      } catch (error) {
        // Clear corrupted data on error
        await AsyncStorage.removeItem('chargingSession');
      }
    };

    loadSession();
  }, []);

  /**
   * Starts a new charging session and persists it to storage
   * @param data - Charging session data without isCharging flag
   * @throws Error if station or connector data is missing
   */
  const startCharging = async (data: Omit<ChargingSession, 'isCharging'>): Promise<void> => {
    // Validate that required data is present
    if (!data.station || !data.connector) {
      throw new Error('Station and connector are required to start charging');
    }

    const sessionData: ChargingSession = {
      ...data,
      isCharging: true,
      startTime: new Date().toISOString(),
    };
    
    // Update state and persist to storage
    setChargingSession(sessionData);
    await AsyncStorage.setItem('chargingSession', JSON.stringify(sessionData));
  };

  /**
   * Stops the current charging session and clears all stored data
   * This completely removes the session from state and storage
   */
  const stopCharging = async (): Promise<void> => {
    setChargingSession(null);
    await AsyncStorage.removeItem('chargingSession');
  };

  const contextValue: ChargingContextProps = {
    chargingSession,
    startCharging,
    stopCharging,
  };

  return (
    <ChargingContext.Provider value={contextValue}>
      {children}
    </ChargingContext.Provider>
  );
};

// ===================================================================
// CUSTOM HOOK
// ===================================================================

/**
 * Custom hook to access charging context
 * @returns Charging context with session data and control functions
 * @throws Error if used outside ChargingProvider
 */
export const useCharging = (): ChargingContextProps => {
  const context = useContext(ChargingContext);
  if (!context) {
    throw new Error('useCharging must be used within a ChargingProvider');
  }
  return context;
};