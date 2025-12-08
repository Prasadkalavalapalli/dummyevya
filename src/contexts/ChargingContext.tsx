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
  siteAddress: string;
  SiteId: string;        // from station.id
  stationId: string;     // from charger.stationId
  connector: Connector;
  transactionId?: string;
  startTime?: string;
}

export interface StartChargingInput {
  station: Station;
  charger: Charger;
  connector: Connector;
  transactionId?: string;
}

export interface ChargingContextProps {
  chargingSession: ChargingSession | null;
  startCharging: (data: StartChargingInput) => Promise<void>;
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

  console.log("chargingSession", chargingSession);

  // LOAD SESSION ------------------------------------------------------
  useEffect(() => {
    const loadSession = async () => {
      try {
        setIsLoading(true);

        const saved = await AsyncStorage.getItem('chargingSession');
        if (!saved) {
          setIsLoading(false);
          return;
        }

        const session: ChargingSession = JSON.parse(saved);

        // Validate minimal fields
        const isValid =
          session.isCharging &&
          session.SiteId &&
          session.stationId &&
          session.stationName &&
          session.siteAddress &&
          session.connector;

        if (!isValid) {
          console.log("❌ Invalid session. Clearing.");
          await AsyncStorage.removeItem('chargingSession');
          setIsLoading(false);
          return;
        }

        // Check 24-hour expiry
        const start = new Date(session.startTime || "");
        const hours = (Date.now() - start.getTime()) / (1000 * 60 * 60);

        if (hours >= 24) {
          console.log("🗑 Session expired.");
          await AsyncStorage.removeItem('chargingSession');
        } else {
          setChargingSession(session);
          console.log("✅ Session restored");
        }
      } catch (error) {
        console.error("❌ Error loading session:", error);
        await AsyncStorage.removeItem('chargingSession');
      } finally {
        setIsLoading(false);
      }
    };

    loadSession();
  }, []);

  // START CHARGING ----------------------------------------------------
  const startCharging = useCallback(async (data: StartChargingInput): Promise<void> => {
    try {
      console.log("🚀 Starting charging session...");

      // Validate
      if (!data.station.id) throw new Error("Missing station.id");
      if (!data.charger.stationId) throw new Error("Missing charger.stationId");
      if (!data.connector.portId) throw new Error("Missing connector.id");

      const sessionData: ChargingSession = {
        isCharging: true,

        stationName: data.charger.name,
        stationId: data.charger.stationId,

        SiteId: data.station.id,
        siteAddress: data.station.address,

        connector: data.connector,

        transactionId: data.transactionId,
        startTime: new Date().toISOString(),
      };

      console.log("🔥 FINAL SAVED SESSION:", sessionData);

      setChargingSession(sessionData);
      await AsyncStorage.setItem('chargingSession', JSON.stringify(sessionData));

      console.log("✅ Charging session saved.");
    } catch (error) {
      console.error("❌ Error in startCharging:", error);
      throw error;
    }
  }, []);

  // STOP CHARGING -----------------------------------------------------
  const stopCharging = useCallback(async () => {
    try {
      console.log("🛑 Stopping session...");

      setChargingSession(null);
      await AsyncStorage.removeItem('chargingSession');

      console.log("✅ Session cleared.");
    } catch (error) {
      console.error("❌ Error stopping session:", error);
      throw error;
    }
  }, []);

  const value: ChargingContextProps = {
    chargingSession,
    startCharging,
    stopCharging,
    isLoading,
  };

  return <ChargingContext.Provider value={value}>{children}</ChargingContext.Provider>;
};

// ===================================================================
// CUSTOM HOOK
// ===================================================================

export const useCharging = (): ChargingContextProps => {
  const context = useContext(ChargingContext);
  if (!context) throw new Error("useCharging must be used inside ChargingProvider");
  return context;
};
