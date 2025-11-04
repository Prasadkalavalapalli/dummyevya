import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Image,
  Dimensions,
  SafeAreaView,
  Alert,
  Linking
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { pallette } from '../../utils/pallette';
import { bold, medium, regular, semibold } from '../../utils/fonts';
import strings from '../../utils/strings';

const { width, height } = Dimensions.get('window');
const h = height;
const w = width;

/**
 * StationsList Component - Displays a list of charging stations with navigation and details
 * Handles loading states, errors, and provides navigation to station details and Google Maps
 */
const StationsList = () => {
  const navigation = useNavigation();
  
  // Safely access Redux state with fallback values
  const { stations = [], loading: stationsLoading, error: stationsError } = useSelector(
    (state: any) => state.stations || {}
  );

  /**
   * Handles navigation to station details screen
   * @param {Object} station - Station object containing station data
   */
  const handleStationDetailsNavigation = (station: any): void => {
    navigation.navigate(strings.hometab, {
      screen: strings.stationdetails,
      params: { station: station.originalData || station }
    });
  };

  /**
   * Opens Google Maps navigation to the selected charging station
   * @param {Object} station - Station object containing coordinates
   */
  const handleNavigationToStation = (station: any): void => {
    if (!station?.coordinates) {
      Alert.alert("Location Unavailable", "Coordinates not available for this station.");
      return;
    }

    const { latitude, longitude } = station.coordinates;
    if (!latitude || !longitude) {
      Alert.alert("Invalid Location", "Coordinates not available for this station.");
      return;
    }

    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
    Linking.openURL(mapsUrl);
  };

  /**
   * Renders individual station card with station information
   * @param {Object} param0 - Item from FlatList data
   * @returns {JSX.Element} Station card component
   */
  const renderStationCard = ({ item }: { item: any }): JSX.Element => {
    const isStationAvailable = item.available > 0;

    return (
      <TouchableOpacity 
        style={styles.stationCard} 
        onPress={() => handleStationDetailsNavigation(item)}
        activeOpacity={0.7}
      >
        {/* Card Header with Station Name and Availability Status */}
        <View style={styles.cardHeader}>
          <Text style={styles.stationName} numberOfLines={1}>
            {item.name}
          </Text>
          <View 
            style={[
              styles.statusIndicator, 
              { 
                backgroundColor: isStationAvailable ? pallette.secondary : `${pallette.red}15` 
              }
            ]}
          >
            <Text 
              style={[
                styles.statusText, 
                { 
                  color: isStationAvailable ? pallette.primary : pallette.red 
                }
              ]}
            >
              {item.available}/{item.totalPorts} {isStationAvailable ? 'Available' : 'Unavailable'}
            </Text>
          </View>
        </View>

        {/* Station Address */}
        <Text style={styles.stationAddress} numberOfLines={1}>
          {item.address}
        </Text>

        {/* Station Details Row */}
        <View style={styles.detailsRow}>
          <Text style={styles.detailText}>{item.current_type}</Text>
          <Text style={styles.detailText}>⚡ {item.power}</Text>
          <Text style={styles.detailText}>{item.price}/kWh</Text>
        </View>

        {/* Card Footer with Connectors and Navigation */}
        <View style={styles.footer}>
          <View style={styles.connectorContainer}>
            {(item.connectors || []).slice(0, 3).map((connector: string, index: number) => (
              <View key={index} style={styles.connectorTag}>
                <Text style={styles.connectorText}>{connector}</Text>
              </View>
            ))}
            {item.connectors && item.connectors.length > 3 && (
              <View style={styles.connectorTag}>
                <Text style={styles.connectorText}>
                  +{item.connectors.length - 3}
                </Text>
              </View>
            )}
          </View>
          
          {/* Navigate Button */}
          <TouchableOpacity 
            onPress={() => handleNavigationToStation(item)}
            activeOpacity={0.7}
          >
            <View style={styles.navigateButton}>
              <Image 
                source={require('../../assets/images/icons/location.png')} 
                style={styles.navigationIcon} 
              />
              <Text style={styles.navigateText}>Navigate</Text>
            </View>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  // Display loading state while fetching stations
  if (stationsLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={pallette.primary} />
        <Text style={styles.loadingText}>
          Loading stations...
        </Text>
      </View>
    );
  }

  // Display error state if stations failed to load
  if (stationsError) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{stationsError}</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Screen Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Charging Stations</Text>
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Icon name="close" size={24} color={pallette.black} />
        </TouchableOpacity>
      </View>

      {/* Stations List */}
      <FlatList 
        data={stations}
        renderItem={renderStationCard}
        keyExtractor={(item, index) => item.id?.toString() || `station-${index}`}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyStateContainer}>
            <Text style={styles.emptyStateText}>No charging stations found</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: pallette.white,
    marginTop: 25,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: pallette.lightgrey
  },
  title: {
    fontSize: 18,
    fontFamily: bold,
    color: pallette.black
  },
  closeButton: {
    padding: 4
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  stationCard: {
    backgroundColor: pallette.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: pallette.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8
  },
  stationName: {
    fontSize: 16,
    fontFamily: bold,
    color: pallette.black,
    flex: 1,
    marginRight: 8
  },
  statusIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12
  },
  statusText: {
    fontSize: 12,
    fontFamily: semibold
  },
  stationAddress: {
    fontSize: 14,
    color: pallette.grey,
    fontFamily: regular,
    marginBottom: 8
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  detailText: {
    fontSize: 12,
    color: pallette.black,
    fontFamily: bold
  },
  connectorContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    flex: 1,
    marginRight: 12
  },
  connectorTag: {
    backgroundColor: pallette.lightgrey,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 8,
    marginBottom: 4
  },
  connectorText: {
    fontSize: 12,
    color: pallette.black,
    fontFamily: medium
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  navigateButton: {
    backgroundColor: pallette.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center'
  },
  navigateText: {
    color: pallette.white,
    fontFamily: bold,
    fontSize: 14,
    marginLeft: 4
  },
  navigationIcon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
    tintColor: pallette.white
  },
  centerContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 20,
    backgroundColor: pallette.white
  },
  loadingText: { 
    marginTop: 16, 
    fontSize: 14, 
    color: pallette.grey, 
    fontFamily: medium
  },
  errorText: { 
    marginTop: 16, 
    fontSize: 14, 
    color: pallette.red, 
    textAlign: 'center', 
    fontFamily: medium
  },
  retryButton: { 
    marginTop: 20, 
    backgroundColor: pallette.primary, 
    paddingHorizontal: 20, 
    paddingVertical: 12, 
    borderRadius: 8 
  },
  retryButtonText: { 
    color: pallette.white, 
    fontSize: 14, 
    fontFamily: semibold
  },
  emptyStateContainer: {
    paddingVertical: 40,
    alignItems: 'center'
  },
  emptyStateText: {
    fontSize: 14,
    color: pallette.grey,
    fontFamily: medium
  }
});

export default StationsList;