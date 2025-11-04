// Charging.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import RootScroll from '../../components/scroll-view';
import Header from '../../components/header-with-skip';
import ChargingStatus from './charging-status';
import StationsService from '../../axios/Apis';
import { useCharging } from '../../contexts/ChargingContext';
import { Home } from '../home';

// ===================================================================
// INTERFACES
// ===================================================================

/**
 * Live charging data received from API for real-time updates
 */
interface LiveChargingData {
  power: number;
  percentage: number;
  chargingTime: string;
  totalTime: string;
  cost: string;
  totalCost: string;
  units: number;
  totalUnits: number;
  speed: number;
  transactionId?: string;
  status?: string;
}

// ===================================================================
// MAIN COMPONENT
// ===================================================================

/**
 * Charging screen component that manages the active charging session
 * Handles session initialization, live data polling, and session management
 */
const Charging = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { chargingSession, stopCharging, startCharging } = useCharging();
  
  // Extract navigation parameters for station, connector and transaction
  const params = route.params as any || {};
  const station = params.station;
  const connector = params.connector;
  const transactionId = params.transactionId;

  // State for live charging data from API
  const [liveChargingData, setLiveChargingData] = useState<LiveChargingData>({
    power: 0,
    percentage: 0,
    chargingTime: '00:00:00',
    totalTime: '00:30:00',
    cost: '0.00',
    totalCost: '0.00',
    units: 0,
    totalUnits: 0,
    speed: 0,
    transactionId: transactionId,
  });

  const [isLoading, setIsLoading] = useState(false);

  /**
   * Initialize charging session when component mounts
   * Creates new session if station/connector data is available but no active session exists
   */
  useEffect(() => {
    const initializeSession = async () => {
      if (station && connector && !chargingSession) {
        try {
          const chargingData = {
            stationName: station?.name || station?.siteName || "Charging Station",
            address: station?.address || "Station Address",
            station: station,
            connector: connector,
            transactionId: transactionId,
            bookingId: Math.random().toString(36).substring(2, 10).toUpperCase(),
          };
          
          await startCharging(chargingData);
        } catch (error) {
          Alert.alert('Error', 'Failed to start charging session');
        }
      }
    };

    initializeSession();
  }, [station, connector, chargingSession, transactionId, startCharging]);

  /**
   * Fetches real-time charging data from API using transaction ID
   * Updates local state with received data and handles session completion
   */
  const fetchChargingData = useCallback(async () => {
    const currentTransactionId = transactionId || chargingSession?.transactionId;
    
    // Skip if no transaction ID is available
    if (!currentTransactionId) return;

    try {
      setIsLoading(true);
      const response = await StationsService.getChargingStatus(currentTransactionId);
      
      if (response.data) {
        const apiData = response.data;
        const updatedData: LiveChargingData = {
          power: apiData.power || apiData.currentPower || 0,
          percentage: apiData.percentage || apiData.soc || 0,
          chargingTime: apiData.chargingTime || apiData.duration || '00:00:00',
          totalTime: apiData.totalTime || '00:30:00',
          cost: apiData.cost || apiData.currentCost || '0.00',
          totalCost: apiData.totalCost || '0.00',
          units: apiData.units || apiData.energyDelivered || 0,
          totalUnits: apiData.totalUnits || 0,
          speed: apiData.speed || apiData.chargingRate || 0,
          transactionId: apiData.transactionId || currentTransactionId,
          status: apiData.status,
        };

        setLiveChargingData(updatedData);

        // Handle session completion if API indicates charging has stopped
        if (apiData.status === 'Completed' || apiData.status === 'Stopped') {
          handleChargingCompleted();
        }
      }
    } catch (error) {
      // Silent error handling for polling - don't show alerts for background updates
    } finally {
      setIsLoading(false);
    }
  }, [transactionId, chargingSession]);

  /**
   * Sets up polling interval for live charging data updates
   * Only activates when there's an active charging session
   */
  useEffect(() => {
    if (!chargingSession) return;

    // Initial data fetch
    fetchChargingData();

    // Set up polling every 10 seconds for real-time updates
    const interval = setInterval(fetchChargingData, 10000);

    // Cleanup interval on component unmount
    return () => clearInterval(interval);
  }, [fetchChargingData, chargingSession]);

  /**
   * Handles charging completion - navigates user appropriately
   */
  const handleChargingCompleted = useCallback(() => {
    // Charging completion handled by modal in ChargingStatus component
  }, [navigation]);

  /**
   * Stops the active charging session and clears all session data
   */
  const handleStopCharging = useCallback(async () => {
    try {
      await stopCharging();
    } catch (error) {
      Alert.alert('Error', 'Failed to stop charging session');
    }
  }, [stopCharging, navigation]);

  /**
   * Callback when charging session starts
   */
  const handleChargingStarted = useCallback((chargingData: any) => {
    // Can be used for analytics or additional startup logic
  }, []);

  /**
   * Callback when charging session stops
   */
  const handleChargingStopped = useCallback(() => {
    // Can be used for analytics or cleanup logic
  }, []);

  // Redirect to home if no charging data is available
  if (!chargingSession && (!station || !connector)) {
    return <Home/>;
  }

  // Use data from context (persisted session) or navigation params (new session)
  const currentStation = chargingSession?.station || station;
  const currentConnector = chargingSession?.connector || connector;

  return (
    <RootScroll>
      <Header
        onback={() => navigation.goBack()}
        active={1}
        onSkip={() => {}}
        skippable={false}
        hastitle={true}
        title={'Charging'}
      />
      <ChargingStatus
        power={liveChargingData.power}
        percentage={liveChargingData.percentage}
        chargingTime={liveChargingData.chargingTime}
        totalTime={liveChargingData.totalTime}
        cost={liveChargingData.cost}
        totalCost={liveChargingData.totalCost}
        units={liveChargingData.units}
        totalUnits={liveChargingData.totalUnits}
        speed={liveChargingData.speed}
        vehicleName={'Tata Curve EV'}
        vehicleNumber={'TS08EV9876'}
        onStopCharging={handleStopCharging}
        station={currentStation}
        connector={currentConnector}
        onChargingStarted={handleChargingStarted}
        onChargingStopped={handleChargingStopped}
        isLoading={isLoading}
      />
    </RootScroll>
  );
};

export default Charging;