import React, { useEffect, useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
  Linking,
  Image,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useLocation } from '../../contexts/LocationContext';
import { h, w } from '../../constants/dimensions';
import { pallette } from '../../utils/pallette';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import strings from '../../utils/strings';
import { clearStations, fetchStations } from '../../redux/stationsSlice';
import ErrorMessage from '../../extra/errormessages';

const MapSection = ({ moveToMaps }: { moveToMaps: Function }) => {
  const {
    currentLocation,
    displayLocation,
    loading: locationLoading,
    error: locationError,
  } = useLocation();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const {
    stations,
    loading: stationsLoading,
    error: stationsError,
  } = useSelector((state: any) => state.stations);

  const [mapRegion, setMapRegion] = useState<any>(null);


    // useCallback(() => {
    //   dispatch(clearStations());
    //   if (currentLocation) {
        
    //   }
    // }, [dispatch, currentLocation])
 

  // ✅ Update map region
  useEffect(() => {
    if (currentLocation) {
      setMapRegion({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.2,
        longitudeDelta: 0.2,
      });
      dispatch(fetchStations({ location: currentLocation }));
    }
  }, [currentLocation]);

  const CurrentLocation = () => {
    if (currentLocation) {
      setMapRegion({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      });
    }
  };

  const openGoogleMaps = (station: any) => {
    if (station?.coordinates?.latitude && station?.coordinates?.longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${station.coordinates.latitude},${station.coordinates.longitude}`;
      Alert.alert('Navigation', 'Opening Google Maps…');
      Linking.openURL(url);
    } else {
      Alert.alert('Error', 'Coordinates not available');
    }
  };

  const loading = locationLoading || stationsLoading;
  const error = locationError || stationsError;

  return (
    <View style={styles.container}>
      {stations.length === 0 && !loading && !error && (
        <ErrorMessage message="No Chargers Found" />
      )}

      <TouchableOpacity
         onPress={() =>
    navigation.navigate("WebViewScreen", {
      url: "https://evyaapp-web.vercel.app/map",
      title: "Route", })}
        activeOpacity={1}
        style={styles.mapContainer}
      >
        {mapRegion && (
          <MapView style={styles.map} region={mapRegion}>
            {/* Current location marker */}
            {currentLocation && (
              <Marker
                coordinate={currentLocation}
                title="Your Location"
                description={displayLocation}
              >
                <View
                  style={[styles.dotMarker, { backgroundColor: pallette.l1 }]}
                />
              </Marker>
            )}

            {/* Station markers */}
            {stations.map((station: any) => (
              <Marker
                key={station.id}
                coordinate={station.coordinates}
                title={station.name}
                description={`${station.available}/${station.totalPorts} available`}
                onPress={() =>
                  Alert.alert(
                    station.name,
                    `Available: ${station.available}/${station.totalPorts}\nConnectors: ${station.connectors.join(
                      ', '
                    )}\n\nAddress: ${station.address}`,
                    [
                      { text: 'Navigate', onPress: () => openGoogleMaps(station) },
                      { text: 'Close', style: 'cancel' },
                    ]
                  )
                }
              >
                <View style={styles.chargerMarker}>
                  <Image
                        source={require('../../assets/images/evstation.png')}
                        style={{
                          width: 40,
                          height: 50,
                          // tintColor: site.available > 0 ? pallette.primary : '#e80a0aff'
                        }}
                        resizeMode="contain"
                      />
                  <View
                    style={[
                      styles.availabilityBadge,
                      {
                        backgroundColor:
                          station.available > 0 ? '#E6F4EA' : '#FFEBEB',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.availabilityText,
                        {
                          color:
                            station.available > 0 ? '#4CAF50' : '#F44336',
                        },
                      ]}
                    >
                      {station.available}/{station.totalPorts}
                    </Text>
                  </View>
                </View>
              </Marker>
            ))}
          </MapView>
        )}

        {/* 🔥 Spinner overlay */}
        {loading && (
          <View style={styles.loaderOverlay}>
            <ActivityIndicator size="large" color={pallette.primary} />
          </View>
        )}

        {/* 🔥 Error overlay */}
        {error && (
          <View style={styles.loaderOverlay}>
            <Text style={styles.errorText}>Error: {error}</Text>
            <TouchableOpacity
              onPress={() =>
                dispatch(fetchStations({ location: currentLocation }))
              }
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>

      {/* Action buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.actionButton} onPress={CurrentLocation}>
          <Icon name="my-location" size={24} color={pallette.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() =>
            navigation.navigate(strings.hometab, {
              screen: strings.stationslist,
            })
          }
        >
          <Icon name="view-list" size={24} color={pallette.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() =>
    navigation.navigate("WebViewScreen", {
      url: "https://evyaapp-web.vercel.app/route",
      title: "Route", })}
        >
          <Icon name="directions" size={24} color={pallette.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default MapSection;

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  mapContainer: {
    height: h * 0.33,
    width: w * 0.95,
    marginHorizontal: w * 0.03,
    marginVertical: h * 0.01,
    borderRadius: w * 0.02,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
  chargerMarker: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  availabilityBadge: {
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    position: 'absolute',
    bottom: -5,
    minWidth: 30,
  },
  availabilityText: {
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 10,
    padding: 10,
    backgroundColor: pallette.primary,
    borderRadius: 5,
  },
  retryText: {
    color: pallette.white,
  },
  errorText: {
    color: pallette.primary,
    textAlign: 'center',
    marginBottom: 10,
  },
  dotMarker: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: pallette.l1,
    borderWidth: 2,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 1,
    elevation: 2,
  },
  actionButtons: {
    position: 'absolute',
    bottom: h * 0.04,
    right: w * 0.04,
    zIndex: 10,
  },
  actionButton: {
    backgroundColor: pallette.white,
    width: w * 0.1,
    height: w * 0.1,
    borderRadius: w * 0.05,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: h * 0.01,
    shadowColor: pallette.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    // backgroundColor: 'rgba(255,255,255,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
});