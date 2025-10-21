import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Image,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useLocation } from '../../contexts/LocationContext';
import { h, w } from '../../constants/dimensions';
import { pallette } from '../../utils/pallette';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import strings from '../../utils/strings';
import { fetchStations } from '../../redux/stationsSlice';
import ErrorMessage from '../../extra/errormessages';
import AlertMessage from '../../extra/alertmessage';
import EVChargingStations from '../map/map-card';

const MapSection = ({ moveToMaps }: { moveToMaps: Function }) => {
  const {
    currentLocation,
    displayLocation,
    loading: locationLoading,
    error: locationError,
  } = useLocation();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { stations, loading: stationsLoading, error: stationsError } = useSelector(
    (state: any) => state.stations
  );

  const [mapRegion, setMapRegion] = useState<any>(null);
  const [hoveredStation, setHoveredStation] = useState<any>(null);
  const [selectedStation, setSelectedStation] = useState<any>(null);
  const [isMapDragging, setIsMapDragging] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const mapRef = useRef<MapView>(null);
  const carouselRef = useRef<any>(null);
  const lastFetchedRegion = useRef<any>(null);
  const isProgrammaticMove = useRef(false);
  const regionChangeTimeout = useRef<NodeJS.Timeout>();
  const syncTimeout = useRef<NodeJS.Timeout>();

  // ✅ Initialize component with timeout to prevent stuck
  useEffect(() => {
    const initTimer = setTimeout(() => {
      setIsReady(true);
    }, 100);
    
    return () => {
      clearTimeout(initTimer);
      if (regionChangeTimeout.current) clearTimeout(regionChangeTimeout.current);
      if (syncTimeout.current) clearTimeout(syncTimeout.current);
    };
  }, []);

  // Helper: Distance in meters between two coordinates
  const getDistanceInMeters = (region1: any, region2: any) => {
    const R = 6371e3;
    const φ1 = region1.latitude * Math.PI / 180;
    const φ2 = region2.latitude * Math.PI / 180;
    const Δφ = (region2.latitude - region1.latitude) * Math.PI / 180;
    const Δλ = (region2.longitude - region1.longitude) * Math.PI / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  // ✅ FIXED: Initial region with proper conditions
  useEffect(() => {
    if (currentLocation && isReady && !mapRegion) {
      const region = {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.3,
        longitudeDelta: 0.2,
      };
      setMapRegion(region);
      lastFetchedRegion.current = region;
      
      // Delay API call to prevent blocking
      setTimeout(() => {
        dispatch(fetchStations({ location: currentLocation }));
      }, 200);
    }
  }, [currentLocation, isReady, mapRegion, dispatch]);

  // ✅ FIXED: Track user drag start
  const handleRegionChange = useCallback(() => {
    if (!isProgrammaticMove.current) {
      setIsMapDragging(true);
    }
  }, []);

  // ✅ FIXED: Debounced region change complete
  const handleRegionChangeComplete = useCallback(
    (region: any) => {
      // Clear any pending timeouts
      if (regionChangeTimeout.current) {
        clearTimeout(regionChangeTimeout.current);
      }

      setMapRegion(region);

      if (isProgrammaticMove.current) {
        isProgrammaticMove.current = false;
        return;
      }

      // Debounce API calls
      regionChangeTimeout.current = setTimeout(() => {
        if (isMapDragging) {
          const shouldFetch =
            !lastFetchedRegion.current ||
            getDistanceInMeters(region, lastFetchedRegion.current) > 1000;

          if (shouldFetch) {
            lastFetchedRegion.current = region;
            dispatch(
              fetchStations({
                location: {
                  latitude: region.latitude,
                  longitude: region.longitude,
                },
              })
            );
          }
        }
        setIsMapDragging(false);
      }, 800); // Increased debounce time
    },
    [dispatch, isMapDragging]
  );

  // ✅ FIXED: Move to current location
  const goToCurrentLocation = useCallback(() => {
    if (currentLocation && mapRef.current) {
      const region = {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      };

      isProgrammaticMove.current = true;
      mapRef.current.animateToRegion(region, 1000);
      setMapRegion(region);
      lastFetchedRegion.current = region;

      // Clear selections
      setHoveredStation(null);
      setSelectedStation(null);
    } else {
      AlertMessage({
        title: 'Location Error',
        message: 'Unable to get current location. Please check your GPS settings.',
        type: 'error',
      });
    }
  }, [currentLocation]);

  // ✅ FIXED: Single source of truth for station selection
  const syncMapToStation = useCallback((station: any, animate: boolean = true) => {
    if (!station || !station.coordinates) return;

    // Clear any pending sync
    if (syncTimeout.current) {
      clearTimeout(syncTimeout.current);
    }

    syncTimeout.current = setTimeout(() => {
      if (mapRef.current) {
        const region = {
          latitude: station.coordinates.latitude,
          longitude: station.coordinates.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        };
        
        isProgrammaticMove.current = true;
        if (animate) {
          mapRef.current.animateToRegion(region, 500);
        } else {
          mapRef.current.animateToRegion(region, 1000);
        }
        setMapRegion(region);
        lastFetchedRegion.current = region;
      }
    }, 50);
  }, []);

  // ✅ FIXED: Handle station marker press
  const handleMarkerPress = useCallback(
    (station: any) => {
      // Prevent re-triggering same station
      if (selectedStation?.id === station.id) return;

      setHoveredStation(station);
      setSelectedStation(station);

      // Sync carousel to this station
      if (carouselRef.current && stations.length > 0) {
        const stationIndex = stations.findIndex((s) => s.id === station.id);
        if (stationIndex !== -1) {
          carouselRef.current.scrollToIndex(stationIndex);
        }
      }

      // Sync map to station
      syncMapToStation(station, true);
    },
    [stations, selectedStation, syncMapToStation]
  );

  // ✅ FIXED: Handle carousel scroll
  const handleCarouselScroll = useCallback((station: any) => {
    if (!station || selectedStation?.id === station.id) return;

    setHoveredStation(station);
    setSelectedStation(station);
    
    // Sync map to station with smooth animation
    syncMapToStation(station, false);
  }, [selectedStation, syncMapToStation]);

  // ✅ FIXED: Handle station select from carousel
  const handleStationSelect = useCallback((station: any) => {
    if (selectedStation?.id === station.id) return;

    setHoveredStation(station);
    setSelectedStation(station);
    
    // Sync map to station
    syncMapToStation(station, true);
  }, [selectedStation, syncMapToStation]);

  // ✅ FIXED: Optimized Charger Icon to prevent blinking
  const ChargerIcon = React.memo(
    ({ site, isHovered }: { site: any; isHovered: boolean }) => {
      const imageSource = React.useMemo(() => {
        const name = (site?.siteName || site?.managerName || '').toLowerCase();
        
        if (name.includes('bpcl')) return require('../../assets/images/chargers/bpcl.png');
        if (name.includes('hpcl')) return require('../../assets/images/chargers/hpcl.png');
        if (name.includes('iocl') || name.includes('indian oil')) return require('../../assets/images/chargers/incl.png');
        
        return require('../../assets/images/evstation.png');
      }, [site?.siteName, site?.managerName]);

      return (
        <Image
          source={imageSource}
          style={[
            styles.chargerIcon, 
            isHovered && styles.hoveredChargerIcon
          ]}
          resizeMode="contain"
          fadeDuration={0} // Critical: prevents image fade animation
        />
      );
    },
    // Custom comparison to prevent unnecessary re-renders
    (prevProps, nextProps) => {
      return (
        prevProps.isHovered === nextProps.isHovered &&
        prevProps.site?.id === nextProps.site?.id
      );
    }
  );

  const loading = locationLoading || stationsLoading;
  const error = locationError || stationsError;

  // Show loading if not ready
  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={pallette.primary} />
        <Text style={styles.loadingText}>Initializing Map...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {stations.length === 0 && !loading && !error && (
        <ErrorMessage message="No charging stations found in your area" />
      )}

      {/* Map Section */}
      <View style={styles.mapContainer}>
        {mapRegion ? (
          <MapView
            ref={mapRef}
            style={styles.map}
            region={mapRegion}
            onRegionChange={handleRegionChange}
            onRegionChangeComplete={handleRegionChangeComplete}
            showsUserLocation={false}
            showsMyLocationButton={false}
            // Critical optimizations to prevent blinking and improve performance
            moveOnMarkerPress={false}
            showsPointsOfInterest={false}
            showsBuildings={false}
            showsTraffic={false}
            cacheEnabled={true}
            loadingEnabled={true}
          >
            {/* Current location marker */}
            {currentLocation && (
              <Marker 
                coordinate={currentLocation} 
                title="Your Location" 
                description={displayLocation}
                tracksViewChanges={false} // Critical: stops blinking
              >
                <View style={styles.currentLocationMarker}>
                  <View style={styles.locationPulse} />
                  <View style={styles.locationDot} />
                </View>
              </Marker>
            )}

            {/* Station markers - Limited for performance */}
            {stations.slice(0, 100).map((station: any) => (
              <Marker
                key={`station-${station.id}`}
                coordinate={station.coordinates}
                title={station.name}
                description={`${station.available}/${station.totalPorts} available`}
                onPress={(e) => {
                  e.stopPropagation();
                  handleMarkerPress(station);
                }}
                tracksViewChanges={false} // Critical: stops blinking
                stopPropagation={true}
              >
                <View style={styles.chargerMarker}>
                  <ChargerIcon 
                    site={station} 
                    isHovered={hoveredStation?.id === station.id} 
                  />
                  <View
                    style={[
                      styles.availabilityBadge,
                      {
                        backgroundColor: station.available > 0 ? '#E6F4EA' : '#FFEBEB',
                        borderColor: hoveredStation?.id === station.id ? pallette.primary : 'transparent',
                        borderWidth: hoveredStation?.id === station.id ? 2 : 0,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.availabilityText,
                        { color: station.available > 0 ? '#4CAF50' : '#F44336' },
                      ]}
                    >
                      {station.available}/{station.totalPorts}
                    </Text>
                  </View>
                </View>
              </Marker>
            ))}
          </MapView>
        ) : (
          <View style={styles.loaderOverlay}>
            <ActivityIndicator size="large" color={pallette.primary} />
            <Text style={styles.loadingText}>Loading Map...</Text>
          </View>
        )}

        {/* Loader overlay */}
        {loading && (
          <View style={styles.loaderOverlay}>
            <ActivityIndicator size="large" color={pallette.primary} />
            <Text style={styles.loadingText}>
              {locationLoading ? 'Getting your location...' : 'Loading charging stations...'}
            </Text>
          </View>
        )}

        {/* Error overlay */}
        {error && (
          <View style={styles.loaderOverlay}>
            <ErrorMessage message={error} />
            <TouchableOpacity
              onPress={() => dispatch(fetchStations({ location: currentLocation }))}
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Carousel Section */}
      <View style={styles.carouselSection}>
        <EVChargingStations
          ref={carouselRef}
          onCardScroll={handleCarouselScroll}
          onStationSelect={handleStationSelect}
          selectedStation={selectedStation}
        />
      </View>

      {/* Action buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.actionButton} onPress={goToCurrentLocation}>
          <Icon name="my-location" size={24} color={pallette.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() =>
            navigation.navigate(strings.hometab, { screen: strings.stationslist })
          }
        >
          <Icon name="view-list" size={24} color={pallette.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() =>
            navigation.navigate('WebViewScreen', { url: 'https://evyaapp-web.vercel.app/route', title: 'Route' })
          }
        >
          <Icon name="directions" size={24} color={pallette.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() =>
            navigation.navigate('WebViewScreen', { url: 'https://evyaapp-web.vercel.app/map', title: 'Map' })
          }
        >
          <Icon name="fullscreen" size={24} color={pallette.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default MapSection;

const styles = StyleSheet.create({
  container: { flex: 1, position: 'relative' },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: pallette.white,
  },
  mapContainer: {
    height: h * 0.37,
    width: w * 0.95,
    marginHorizontal: w * 0.025,
    borderRadius: w * 0.02,
    overflow: 'hidden',
  },
  map: { flex: 1 },
  chargerMarker: { 
    alignItems: 'center', 
    justifyContent: 'center',
    transform: [{ scale: 1 }] // Prevents layout shifts
  },
  chargerIcon: { 
    width: 24, 
    height: 54, 
    opacity: 0.8,
    backgroundColor: 'transparent' // Prevents background flickering
  },
  hoveredChargerIcon: { 
    opacity: 1, 
    transform: [{ scale: 1.2 }] 
  },
  availabilityBadge: { 
    borderRadius: 8, 
    paddingVertical: 2, 
    paddingHorizontal: 4,
    position: 'absolute', 
    bottom: -5, 
    minWidth: 30,
    transform: [{ scale: 1 }] // Prevents layout shifts
  },
  availabilityText: { 
    fontSize: 10, 
    fontWeight: 'bold', 
    textAlign: 'center' 
  },
  currentLocationMarker: { 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  locationDot: { 
    width: 16, 
    height: 16, 
    borderRadius: 8, 
    backgroundColor: pallette.primary, 
    borderWidth: 3, 
    borderColor: 'white', 
    zIndex: 2 
  },
  locationPulse: { 
    position: 'absolute', 
    width: 24, 
    height: 24, 
    borderRadius: 12, 
    backgroundColor: pallette.primary + '40', 
    zIndex: 1 
  },
  retryButton: { 
    marginTop: 12, 
    paddingHorizontal: 20, 
    paddingVertical: 10, 
    backgroundColor: pallette.primary, 
    borderRadius: 8 
  },
  retryText: { 
    color: pallette.white, 
    fontWeight: 'bold', 
    fontSize: 14 
  },
  loadingText: { 
    marginTop: 12, 
    color: pallette.primary, 
    fontSize: 14, 
    fontWeight: '500' 
  },
  actionButtons: { 
    position: 'absolute', 
    top: h * 0.04, 
    right: w * 0.04, 
    zIndex: 10 
  },
  actionButton: {
    backgroundColor: pallette.white,
    width: w * 0.12,
    height: w * 0.12,
    borderRadius: w * 0.06,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: h * 0.008,
    shadowColor: pallette.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  loaderOverlay: { 
    ...StyleSheet.absoluteFillObject, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: 'rgba(255, 255, 255, 0.9)', 
    zIndex: 100 
  },
  carouselSection: { 
    flex: 1, 
    marginTop: h * 0.01 
  },
});