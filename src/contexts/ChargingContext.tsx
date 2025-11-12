// src/contexts/ChargingContext.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

// ===================================================================
// INTERFACES
// ===================================================================

export interface Station {
  id: string;
  name: string;
  address: string;
  siteName?: string;
  managerName?: string;
  siteId?: string;
  stationId?: string;
}

export interface Connector {
  id: string;
  portId: string;
  slot?: string;
  connectorId?: string;
  type?: string;
  power?: number;
}

export interface Charger {
  id: string;
  name: string;
  stationId: string;
}

export interface ChargingSession {
  isCharging: boolean;
  stationName: string;
  address: string;
  station: Station;
  connector: Connector;
  charger?: Charger;
  transactionId?: string;
  startTime?: string;
  bookingId?: string;
}

export interface ChargingContextProps {
  chargingSession: ChargingSession | null;
  startCharging: (data: Omit<ChargingSession, 'isCharging'>) => Promise<void>;
  stopCharging: () => Promise<void>;
  isLoading: boolean;
}

// ===================================================================
// CONTEXT CREATION
// ===================================================================

const ChargingContext = createContext<ChargingContextProps | null>(null);

// ===================================================================
// PROVIDER COMPONENT
// ===================================================================

export const ChargingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [chargingSession, setChargingSession] = useState<ChargingSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Load saved charging session from persistent storage when app starts
   */
  useEffect(() => {
    const loadSession = async () => {
      try {
        setIsLoading(true);
        const saved = await AsyncStorage.getItem('chargingSession');
        
        if (saved) {
          const session: ChargingSession = JSON.parse(saved);
          
          // Enhanced session validation
          const hasValidStation = session.station && (
            session.station.siteId ||
            session.station.stationId || 
            session.station.id ||
            session.station.name
          );
          
          const hasValidConnector = session.connector && (
            session.connector.portId ||
            session.connector.connectorId ||
            session.connector.id
          );
          
          const isValidSession = session.isCharging && hasValidStation && hasValidConnector;
          
          if (isValidSession) {
            // Check if session is not too old (max 24 hours)
            const sessionStartTime = session.startTime ? new Date(session.startTime) : new Date();
            const hoursSinceStart = (Date.now() - sessionStartTime.getTime()) / (1000 * 60 * 60);
            
            if (hoursSinceStart < 24) {
              setChargingSession(session);
              console.log('✅ Loaded existing charging session');
            } else {
              console.log('🗑️ Session expired, clearing...');
              await AsyncStorage.removeItem('chargingSession');
            }
          } else {
            console.log('🗑️ Invalid session, clearing...');
            await AsyncStorage.removeItem('chargingSession');
          }
        }
      } catch (error) {
        console.error('❌ Error loading charging session:', error);
        await AsyncStorage.removeItem('chargingSession');
      } finally {
        setIsLoading(false);
      }
    };

    loadSession();
  }, []);

  /**
   * Starts a new charging session and persists it to storage
   */
  const startCharging = useCallback(async (data: Omit<ChargingSession, 'isCharging'>): Promise<void> => {
    try {
      console.log('🚀 Starting charging session...');
      
      // Enhanced validation
      const hasValidStation = data.station && (
        data.station.siteId ||
        data.station.stationId || 
        data.station.id ||
        data.station.name
      );
      
      const hasValidConnector = data.connector && (
        data.connector.portId ||
        data.connector.connectorId ||
        data.connector.id
      );
      
      if (!hasValidStation || !hasValidConnector) {
        console.error('❌ Validation failed:', {
          station: data.station,
          connector: data.connector
        });
        throw new Error('Valid station and connector are required to start charging');
      }

      const sessionData: ChargingSession = {
        ...data,
        isCharging: true,
        startTime: new Date().toISOString(),
        bookingId: data.bookingId || generateBookingId(),
      };
      
      setChargingSession(sessionData);
      await AsyncStorage.setItem('chargingSession', JSON.stringify(sessionData));
      console.log('✅ Charging session started and saved');
      
    } catch (error) {
      console.error('❌ Error starting charging session:', error);
      throw error;
    }
  }, []);

  /**
   * Stops the current charging session and clears all stored data
   */
  const stopCharging = useCallback(async (): Promise<void> => {
    try {
      console.log('🛑 Stopping charging session...');
      
      // Clear state first
      setChargingSession(null);
      
      // Clear storage
      await AsyncStorage.removeItem('chargingSession');
      
      console.log('✅ Charging session stopped and cleared');
      
    } catch (error) {
      console.error('❌ Error stopping charging session:', error);
      throw error;
    }
  }, []);

  const contextValue: ChargingContextProps = {
    chargingSession,
    startCharging,
    stopCharging,
    isLoading,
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

export const useCharging = (): ChargingContextProps => {
  const context = useContext(ChargingContext);
  if (!context) {
    throw new Error('useCharging must be used within a ChargingProvider');
  }
  return context;
};

// Helper function
const generateBookingId = (): string => {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
};