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
  Linking   // ✅ Missing import added
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { pallette } from '../../utils/pallette';
import strings from '../../utils/strings';

const { width, height } = Dimensions.get('window');
const h = height;
const w = width;

const StationsList = () => {
  const navigation = useNavigation();
  
  // ✅ Safely access Redux state
  const { stations = [], loading: stationsLoading, error: stationsError } = useSelector(
    (state) => state.stations || {}
  );

  const handleSiteCardPress = (site) => {
   navigation.navigate(strings.hometab, {
      screen: strings.stationdetails,
      params: { station: site.originalData || site }
    });
  };

  const handleDirectionsPress = (site) => {
    if (site && site.coordinates) {
      const { latitude, longitude } = site.coordinates;
      if (latitude && longitude) {
        const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
        Linking.openURL(url).catch(err =>
          console.error("Failed to open Google Maps", err)
        );
      } else {
        Alert.alert("Invalid Location", "Coordinates not available for this station.");
      }
    }
  };

  const renderStationCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.stationCard} 
      onPress={() => handleSiteCardPress(item)}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.stationName} numberOfLines={1}>{item.name}</Text>
        <View style={[styles.statusIndicator, { backgroundColor: item.available > 0 ? '#E6F4EA' : '#FFEBEB' }]}>
          <Text style={[styles.statusText, { color: item.available > 0 ? '#4CAF50' : '#F44336' }]}>
            {item.available}/{item.totalPorts} {item.available > 0 ? 'Available' : 'Unavailable'}
          </Text>
        </View>
      </View>

      <Text style={styles.stationAddress} numberOfLines={1}>{item.address}</Text>

      <View style={styles.detailsRow}>
        <Text style={styles.detailText}>{item.current_type}</Text>
        <Text style={styles.detailText}>⚡ {item.power}</Text>
        <Text style={styles.detailText}>{item.price}/kWh</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.connectorContainer}>
          {(item.connectors || []).slice(0, 3).map((conn, index) => (
            <View key={index} style={styles.connectorTag}>
              <Text style={styles.connectorText}>{conn}</Text>
            </View>
          ))}
          {item.connectors && item.connectors.length > 3 && (
            <View style={styles.connectorTag}>
              <Text style={styles.connectorText}>+{item.connectors.length - 3}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity onPress={() => handleDirectionsPress(item)}>
          <View style={styles.distanceContainer}>
            <Image source={require('../../assets/images/icons/location.png')} style={styles.icon} />
            <Text style={styles.distance}>Navigate</Text>
          </View>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (stationsLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={pallette.primary} />
        <Text style={styles.loadingText}>
          Loading stations...
        </Text>
      </View>
    );
  }

  if (stationsError) {
    return (
      <View style={styles.centered}>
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
      <View style={styles.header}>
        <Text style={styles.title}>Charging Stations</Text>
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="close" size={24} color={pallette.black} />
        </TouchableOpacity>
      </View>

      <FlatList 
        data={stations}
        renderItem={renderStationCard}
        keyExtractor={(item, index) => item.id?.toString() || `station-${index}`}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.noResultsContainer}>
            <Text style={styles.noResultsText}>No charging stations found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: pallette.white,
    marginTop:25,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  stationName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: pallette.black,
    flex: 1,
    marginRight: 8
  },
  statusIndicator: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600'
  },
  stationAddress: {
    fontSize: 14,
    color: pallette.grey,
    // marginBottom: 8
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  detailText: {
    fontSize: 12,
    color: '#000',
    fontWeight: 'bold'
  },
  connectorContainer: {
    flexDirection: 'row',
    marginBottom: 8
  },
  connectorTag: {
    backgroundColor: '#F0F0F0',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 8
  },
  connectorText: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500'
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  distanceContainer: {
    backgroundColor: pallette.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center'
  },
  distance: {
    color: pallette.white,
    fontWeight: 'bold',
    marginLeft: 4
  },
  icon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
    tintColor: pallette.white
  },
  centered: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 20 
  },
  loadingText: { 
    marginTop: 16, 
    fontSize: 14, 
    color: pallette.grey, 
    fontWeight: '500' 
  },
  errorText: { 
    marginTop: 16, 
    fontSize: 14, 
    color: pallette.error, 
    textAlign: 'center', 
    fontWeight: '500' 
  },
  retryButton: { 
    marginTop: 20, 
    backgroundColor: pallette.primary, 
    paddingHorizontal: 20, 
    paddingVertical: 10, 
    borderRadius: 8 
  },
  retryButtonText: { 
    color: pallette.white, 
    fontSize: 14, 
    fontWeight: '600' 
  },
  noResultsContainer: {
    paddingVertical: 40,
    alignItems: 'center'
  },
  noResultsText: {
    fontSize: 14,
    color: pallette.grey,
    fontWeight: '500'
  }
});

export default StationsList;
