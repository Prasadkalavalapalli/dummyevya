import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Linking,
  StyleSheet,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Icon from 'react-native-vector-icons/MaterialIcons';
import { w, h } from "../../constants/dimensions";
import { adjust } from "../../helpers/common-functions";
import { bold, medium, semibold } from "../../utils/fonts";
import { pallette } from "../../utils/pallette";
import strings from "../../utils/strings";

const SiteCard = ({ 
  site, 
  onNavigatePress, 
  showDistance = true,
  distance = "12.6 km",
  onClose // 👈 added onClose prop
}) => {
  const navigation = useNavigation();

  if (!site) return null;

  const handleNavigateToSite = () => {
    if (!site || !site.coordinates) return;
    const { latitude, longitude } = site.coordinates;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
    Linking.openURL(url).catch((err) =>
      console.error('Failed to open Google Maps', err)
    );

    if (onNavigatePress) {
      onNavigatePress(site);
    }
  };

  const handleCardPress = () => {
    navigation.navigate(strings.hometab, {
      key: Date.now(),
      screen: strings.stationdetails,
      params: { station: site.originalData || site }
    });
  };

  return (
    <View style={styles.stationCard}>
      {/* Close Button */}
      {/* <TouchableOpacity 
        style={styles.closeButton}
        onPress={onClose}
      >
        <Icon name="close" size={20} color={pallette.darkGray} />
      </TouchableOpacity>
       */}
      <TouchableOpacity onPress={handleCardPress} activeOpacity={0.7}>
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Text style={styles.stationName} numberOfLines={1}>{site.name}</Text>
            <View style={[styles.statusIndicator, { backgroundColor: site.available > 0 ? '#E6F4EA' : '#FFEBEB' }]}>
              <Text style={[styles.statusText, { color: site.available > 0 ? '#4CAF50' : '#F44336' }]}>
                {site.available}/{site.totalPorts} {site.available > 0 ? 'Available' : 'Unavailable'}
              </Text>
            </View>
          </View>

          <Text style={styles.stationAddress} numberOfLines={2}>{site.address}</Text>

          <View style={styles.detailsRow}>
            <Text style={styles.detailText}> {site.current_type}</Text>
            <Text style={styles.detailText}>⚡ {site.power}</Text>
            <Text style={styles.detailText}>{site.price}/kWh</Text>
          </View>

          <View style={styles.footer}>
            <View style={styles.connectorContainer}>
              {site.connectors && site.connectors.slice(0, 3).map((conn, index) => (
                <View key={index} style={styles.connectorTag}>
                  <Text style={styles.connectorText}>{conn}</Text>
                </View>
              ))}
              {site.connectors && site.connectors.length > 3 && (
                <View style={styles.connectorTag}>
                  <Text style={styles.connectorText}>+{site.connectors.length - 3}</Text>
                </View>
              )}
            </View>
            {showDistance && (
              <TouchableOpacity onPress={handleNavigateToSite}>
                <View style={styles.distanceContainer}>
                  <Image source={require('../../assets/images/icons/location.png')} style={styles.icon} />
                  <Text style={styles.distance}>  {distance}</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  stationCard: {
    width: w * 0.88,
    backgroundColor: pallette.white,
    borderRadius: w * 0.05,
    padding: 10,
    marginHorizontal: w * 0.03,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 5,
    marginBottom: h * 0.02,
    position: 'relative', // Needed for absolute positioning of close button
  },
  closeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 10,
    padding: 4,
    backgroundColor: pallette.lightGray,
    borderRadius: 12,
  },
  cardContent: {
    paddingTop: 8, // Added padding to account for close button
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
    marginBottom: 1,
  },
  connectorTag: {
    backgroundColor: '#F0F0F0',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 8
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
  icon: {
    height: w * 0.05,
    width: w * 0.05,
    resizeMode: 'contain'
  },
});

export default SiteCard;