// Charging.tsx
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Alert } from 'react-native';
import { useNavigation, useRoute, NavigationProp } from '@react-navigation/native';
import RootScroll from '../../components/scroll-view';
import Header from '../../components/header-with-skip';
import ChargingStatus from './charging-status';
import StationsService from '../../axios/Apis';
import { useCharging } from '../../contexts/ChargingContext';
import { Home } from '../home';

// ===================================================================
// INTERFACES
// ===================================================================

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
  status: ChargingStatusType;
}

type ChargingStatusType = 'Charging' | 'Completed' | 'Stopped' | 'Finishing' | 'Error';

interface RouteParams {
  station?: any;
  connector?: any;
  transactionId?: string;
  charger?: any;
}

// ===================================================================
// MAIN COMPONENT
// ===================================================================

const Charging = () => {
  const route = useRoute();
  const navigation = useNavigation<NavigationProp<any>>();
  const { chargingSession, stopCharging, startCharging, isLoading: contextLoading } = useCharging();
  
  const params = route.params as RouteParams || {};
  const { station, connector, transactionId, charger } = params;

  const [liveChargingData, setLiveChargingData] = useState<LiveChargingData>({
    power: 0,
    percentage: 0,
    chargingTime: '00:00:00',
    totalTime: '00:00:00',
    cost: '0.00',
    totalCost: '0.00',
    units: 0,
    totalUnits: 0,
    speed: 0,
    transactionId: transactionId,
    status: 'Charging',
  });

  const [isLoading, setIsLoading] = useState(false);
  const pollingIntervalRef = useRef<NodeJS.Timeout>();
  const isInitializingRef = useRef(false);

  /**
   * Initialize charging session when component mounts
   */
  useEffect(() => {
    const initializeSession = async () => {
      // Prevent multiple initializations
      if (isInitializingRef.current || contextLoading) return;
      
      if (station && connector && !chargingSession) {
        isInitializingRef.current = true;
        
        try {
          const chargingData = {
            stationName: charger?.name || station?.siteName || station?.name || "Charging Station",
            address: station?.address || "Station Address",
            station: station,
            connector: connector,
            charger: charger,
            transactionId: transactionId,
          };
          
          await startCharging(chargingData);
        } catch (error) {
          console.error('Failed to start charging session:', error);
          Alert.alert('Error', 'Failed to start charging session');
        } finally {
          isInitializingRef.current = false;
        }
      }
    };

    initializeSession();
  }, [station, connector, chargingSession, transactionId, startCharging, charger, contextLoading]);

  /**
   * Fetches real-time charging data from API
   */
  const fetchChargingData = useCallback(async () => {
    const currentTransactionId = transactionId || chargingSession?.transactionId;
    
    if (!currentTransactionId) {
      console.log('No transaction ID available for polling');
      return;
    }

    try {
      setIsLoading(true);
      const response = await StationsService.getMeterValues(currentTransactionId);
      
      if (response.data) {
        const apiData = response.data;
        const updatedData: LiveChargingData = {
          power: apiData.energyDelivered || apiData.currentPower || 0,
          percentage: apiData.soc || 0,
          chargingTime: apiData.durationFormatted|| apiData.duration || '00:00:00',
          totalTime: apiData.durationFormatted || '00:00:00',
          cost: apiData.currentPrice || apiData.currentCost || '0.00',
          totalCost: apiData.currentPrice || '0.00',
          units: apiData.energyDelivered || 0,
          totalUnits: apiData.energyDelivered || 0,
          speed: apiData.power || apiData.chargingRate || 0,
          transactionId: apiData.transactionId || currentTransactionId,
          status: (apiData.status as ChargingStatusType) || 'Charging',
        };

        setLiveChargingData(updatedData);

        // Auto-stop if charging is completed
        if (updatedData.status === 'Completed' || updatedData.status === 'Stopped'||updatedData.status === 'Finishing' ) {
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching charging data:', error);
      // Don't show alert for background polling errors
    } finally {
      setIsLoading(false);
    }
  }, [transactionId, chargingSession]);

  /**
   * Sets up polling interval for live charging data updates
   */
  useEffect(() => {
    if (!chargingSession) {
      // Clean up polling if no session exists
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      return;
    }

    // Initial data fetch
    fetchChargingData();

    // Set up polling every 30 seconds
    pollingIntervalRef.current = setInterval(fetchChargingData, 30000);

    // Cleanup interval on component unmount or session change
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [fetchChargingData, chargingSession]);

  /**
   * Stops the active charging session
   */
  const handleStopCharging = useCallback(async () => {
    try {
      // Clear polling interval first
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      
      await stopCharging();
      
    } catch (error) {
      console.error('Error stopping charging:', error);
      Alert.alert('Error', 'Failed to stop charging session');
    }
  }, [stopCharging, navigation]);

  /**
   * Callback when charging session starts
   */
  const handleChargingStarted = useCallback((chargingData: any) => {
    // Analytics or additional startup logic
    console.log('Charging started:', chargingData);
  }, []);

  /**
   * Callback when charging session stops
   */
  const handleChargingStopped = useCallback(() => {
    // Analytics or cleanup logic
    console.log('Charging stopped');
  }, []);

  // Show loading while context is loading
  if (contextLoading) {
    return null; // Or a loading component
  }

  // Redirect to home if no charging data is available
  // if (!chargingSession && (!station || !connector)) {
  //   return <Home/>;
  // }

  // Use data from context (persisted session) or navigation params (new session)
  const currentStation = chargingSession?.station || station;
  const currentConnector = chargingSession?.connector || connector;
  const currentCharger = chargingSession?.charger || charger;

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
        charger={currentCharger}
        onChargingStarted={handleChargingStarted}
        onChargingStopped={handleChargingStopped}
        isLoading={isLoading}
        status={liveChargingData.status}
        onRefreshData={fetchChargingData} 
      />
    </RootScroll>
  );
};

export default Charging;