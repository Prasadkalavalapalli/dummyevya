import RootScroll from '../../components/scroll-view';
import Header from './header';
import { useFocusEffect } from '@react-navigation/native';
import React, { useContext, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import CarList from './car-info-list';
import MapSection from './map-section';
import { pallette } from '../../utils/pallette';
import { StyleSheet, Text, View, Dimensions } from 'react-native'; // Added Dimensions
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

// Memoize heavy components to prevent unnecessary re-renders
const MemoizedCarList = React.memo(CarList);
const MemoizedMapSection = React.memo(MapSection);
const MemoizedFilterTabs = React.memo(FilterTabs);
// const MemoizedBanner = React.memo(null);

const Home = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const { contextState } = useAppContext();
  const { userId } = contextState;
   const {chargingSession} = useCharging();
 

  // Get data from Redux store
  const { vehicles, user, loading, userDataLoaded } = useSelector((state: any) => ({
    vehicles: state.auth.vehicles,
    user: state.auth.user,
    loading: state.auth.loading,
    userDataLoaded: state.auth.userDataLoaded
  }));

  const [activevehicle, setActivevehicle] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (userId && (!user || Object.keys(user).length === 0)) {
        dispatch(getUserDetails(userId));
      }
    }, [userId, user, dispatch])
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
          <MemoizedCarList
            vehicles={vehicles}
            active={activevehicle}
            setActive={setActivevehicle}
            navigation={navigation}
          />
          {/* <MemoizedFilterTabs /> */}
          {chargingSession ? (
            <OnGoingBooking
              stationName={chargingSession?.stationName}
              address={chargingSession?.siteAddress}
              date={new Date().toLocaleDateString('en-US', { 
                weekday: 'short', 
                month: 'short', 
                day: 'numeric' 
              })}
              timeSlot="Now - Ongoing"
              onNavigatePress={() => nav(navigation, strings.charging)}
              onBookingPress={() => nav(navigation, strings.charging)}
              show={true}
            />
          ) : null}

        </RootScroll>
        {/* WebMapSection outside of ScrollView with fixed height */}
        <View style={styles.mapContainer}>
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
    paddingBottom: 300, // Add padding to account for map height
  },
 mapContainer: {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  height: h * 0.62, // Fixed height for the map
  backgroundColor: '#fff',
  margin: 12,
  borderRadius: 25, // Add border radius here
  overflow: 'hidden', // This is important to clip the child map to the rounded corners
},
});

export default Home;