// Home.tsx
import RootScroll from '../../components/scroll-view';
import Header from './header';
import { useFocusEffect } from '@react-navigation/native';
import React, { useContext, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import CarList from './car-info-list';
import MapSection from './map-section';
import { pallette } from '../../utils/pallette';
import { StyleSheet, Text, View, Dimensions } from 'react-native';
import { nav } from '../../helpers/common-functions';
import strings from '../../utils/strings';
import { useAppContext } from '../../contexts/app-context';
import FilterTabs from './FilterTabs';
import { getUserDetails } from '../../redux/AuthSlice';
import { useCharging } from '../../contexts/ChargingContext';
import OnGoingBooking from './on-going-booking';
import WebMapSection from '../map/WebMapSection';
import { h } from '../../constants/dimensions';

// Get screen dimensions
const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Helper functions
const formatChargingTime = (timeString: string): string => {
  if (!timeString) return '0:00';
  
  const parts = timeString.split(':');
  if (parts.length === 3) {
    const hours = parseInt(parts[0], 10);
    const minutes = parts[1];
    
    if (hours === 0) {
      return `${minutes} min`;
    } else {
      return `${hours}:${minutes}`;
    }
  }
  
  return timeString || '0:00';
};

const formatCurrency = (amount: string | number): string => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return `₹${num.toFixed(2)}`;
};

const formatDate = (): string => {
  return new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

// Memoize heavy components
const MemoizedCarList = React.memo(CarList);
const MemoizedMapSection = React.memo(MapSection);
const MemoizedFilterTabs = React.memo(FilterTabs);

const Home = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const { contextState } = useAppContext();
  const { userId } = contextState;
  const { chargingSession, liveChargingData } = useCharging(); // Get liveChargingData

  // Get data from Redux store
  const { vehicles, user, loading, userDataLoaded } = useSelector((state: any) => ({
    vehicles: state.auth.vehicles,
    user: state.auth.user,
    loading: state.auth.loading,
    userDataLoaded: state.auth.userDataLoaded
  }));

  const [activevehicle, setActivevehicle] = useState(0);

  // useFocusEffect(
  //   useCallback(() => {
  //     if (userId && (!user || Object.keys(user).length === 0)) {
  //       dispatch(getUserDetails(userId));
  //     }
  //   }, [userId, user, dispatch])
  // );

  //vishal added
  useFocusEffect(
  useCallback(() => {
    if (userId && (!user || Object.keys(user).length === 0)) {
      dispatch(getUserDetails(userId));
    }
  }, [userId])
);

  // Show loading state if data is being fetched
  if (loading && !userDataLoaded) {
    return (
      <>
        <Header
          franchises={() => nav(navigation, strings.franchises, { franchises: [] })}
          profile={() => nav(navigation, strings.account)}
        />
        <RootScroll>
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading your data...</Text>
          </View>
        </RootScroll>
      </>
    );
  }

  // Determine if we should show the charging banner
  const shouldShowChargingBanner = chargingSession && 
    chargingSession.isCharging === true &&
    liveChargingData?.status !== 'Completed' && 
    liveChargingData?.status !== 'Stopped';

  return (
    <>
      <Header
        franchises={() => nav(navigation, strings.franchises, { franchises: [] })}
        profile={() => nav(navigation, strings.account)}
      />
      <View style={styles.container}>
        <RootScroll
          scrollEventThrottle={16}
          removeClippedSubviews={true}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
        >
          {shouldShowChargingBanner ? (
            <OnGoingBooking
              stationName={chargingSession.stationName}
              address={chargingSession.siteAddress}
              date={formatDate()}
              timeSlot={liveChargingData ? formatChargingTime(liveChargingData.chargingTime) : 'Now - Ongoing'}
              onNavigatePress={() => nav(navigation, strings.charging)}
              onBookingPress={() => nav(navigation, strings.charging)}
              show={true}
              
              // Pass live charging data
              percentage={liveChargingData?.percentage || 0}
              chargingTime={liveChargingData ? formatChargingTime(liveChargingData.chargingTime) : '0:00'}
              cost={formatCurrency(liveChargingData?.cost || '0.00')}
              units={liveChargingData?.units || 0}
              status={liveChargingData?.status || 'Charging'}
              
              // Note: onRefreshData is not available here unless you expose it from context
              // You can either add it to the context or leave it out
              onRefreshData={undefined}
            />
          ) : (
            <MemoizedCarList
              vehicles={vehicles}
              active={activevehicle}
              setActive={setActivevehicle}
              navigation={navigation}
            />
          )}

        </RootScroll>

        {/* WebMapSection outside of ScrollView with fixed height */}
        {/* <View style={styles.mapContainer}>
           <WebMapSection />
        </View> */}


{/* vishal added  */}
       <View
  style={[
    styles.mapContainer,
    vehicles?.length === 0 && styles.fullMap
  ]}
>
  <WebMapSection />
</View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
 

  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: pallette.grey,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 300,
  },
  mapContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: h * 0.62,
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 25,
    overflow: 'hidden',
  },
  
  //vishal added
  fullMap: {
  height: '96%',
  margin: 12,
  borderRadius: 24,
  overflow: 'hidden',
  backgroundColor: '#fff', 
}

});

export default Home;