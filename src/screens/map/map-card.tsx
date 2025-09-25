import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
  Linking,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "../../contexts/LocationContext";
import { w, h } from "../../constants/dimensions";
import { adjust } from "../../helpers/common-functions";
import { bold, medium, semibold } from "../../utils/fonts";
import { pallette } from "../../utils/pallette";
import strings from "../../utils/strings";
import { fetchStations } from "../../redux/stationsSlice";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width * 0.8;
const CARD_MARGIN = w * 0.02;

const EVChargingStations = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { currentLocation } = useLocation();

 const { stations, loading: stationsLoading, error: stationsError } = useSelector(
     (state: any) => state.stations
   );

  // useEffect(() => {
  //   if (currentLocation) {
  //     dispatch(fetchStations({ location: currentLocation }));
  //   }
  // }, [dispatch, currentLocation]);

  const openGoogleMaps = (station) => {
    if (station?.coordinates?.latitude && station?.coordinates?.longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${station.coordinates.latitude},${station.coordinates.longitude}`;
      Linking.openURL(url);
    } else {
      alert("Coordinates not available");
    }
  };

  const handleStationCardPress = (station) => {
    console.log(station);
    if (navigation) {
      navigation.navigate(strings.hometab, {
        screen: strings.stationdetails,
        params: {station: station.originalData} // Pass the original API data
      });
    }
  };

  const renderStationCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.stationCard} 
      onPress={() => handleStationCardPress(item)}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.stationName} numberOfLines={1}>{item.name}</Text>
        <View style={[styles.statusIndicator, { backgroundColor: item.available > 0 ? '#E6F4EA' : '#FFEBEB' }]}>
          <Text style={[styles.statusText, { color: item.available > 0 ? '#4CAF50' : '#F44336' }]}>
          {item.available}/{item.totalPorts} {item.available > 0 ? 'Available' : 'Unavailable'}
          </Text>
        </View>
      </View>

      <Text style={styles.stationAddress} numberOfLines={2}>{item.address}</Text>

      <View style={styles.detailsRow}>
        <Text style={styles.detailText}> {item.current_type}</Text>
        <Text style={styles.detailText}>⚡ {item.power}</Text>
        <Text style={styles.detailText}>{item.price}/kWh</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.connectorContainer}>
          {item.connectors.slice(0, 3).map((conn, index) => (
            <View key={index} style={styles.connectorTag}>
              <Text style={styles.connectorText}>{conn}</Text>
            </View>
          ))}
          {item.connectors.length > 3 && (
            <View style={styles.connectorTag}>
              <Text style={styles.connectorText}>+{item.connectors.length - 3}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity onPress={() => openGoogleMaps(item)}>
          <View style={styles.distanceContainer}>
            <Image source={require('../../assets/images/icons/location.png')} style={styles.icon} />
            <Text style={styles.distance}>  12.6 km</Text>
          </View>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
const loading = stationsLoading;
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={pallette.primary} />
      </View>
    );
  }

  return (
    <FlatList
      data={stations}
      keyExtractor={(item) => item.id}
      renderItem={renderStationCard}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
      snapToInterval={CARD_WIDTH + (CARD_MARGIN * 2)}
      decelerationRate="fast"
    />
  );
};

const styles = StyleSheet.create({
  icon: {
    height: w * 0.05,
    width: w * 0.05,
    resizeMode: 'contain'
  },
  center: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center" 
  },
  listContent: {
    paddingHorizontal: CARD_MARGIN,
    paddingVertical: 10,
  },
  stationCard: {
    width: CARD_WIDTH,
    backgroundColor: pallette.white,
    borderRadius: w * 0.05,
    padding: 10,
    marginHorizontal: CARD_MARGIN,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 5,
    marginBottom: h * 0.05
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  stationName: {
    fontSize: adjust(14),
    fontFamily: bold,
    color: pallette.black,
    flex: 1,
    marginRight: 8,
  },
  statusIndicator: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: adjust(12),
    fontFamily: semibold,
  },
  stationAddress: {
    fontSize: adjust(12),
    color: pallette.grey,
    marginVertical: w * 0.01,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  detailText: {
    fontSize: adjust(12),
    color:'#000',
    fontFamily: bold,
  },
  connectorContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 1,
  },
  connectorTag: {
    backgroundColor: '#F0F0F0',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  connectorText: {
    fontSize: adjust(12),
    color: '#333',
    fontFamily: medium,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  distanceContainer: {
    backgroundColor: pallette.primary,
    paddingHorizontal: w * 0.02,
    paddingVertical: w * 0.01,
    borderRadius: w * 0.02,
    flexDirection: 'row',
    alignItems: 'center'
  },
  distance: {
    color: pallette.white,
    fontFamily: bold
  },
});

export default EVChargingStations;