import React from 'react';
import { Image, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { pallette } from '../../utils/pallette';
import { h, w } from '../../constants/dimensions';
import { adjust } from '../../helpers/common-functions';
import { regular, semibold } from '../../utils/fonts';
import strings from '../../utils/strings';

/**
 * VehicleInfo interface defining the structure of vehicle information
 */
interface VehicleInfo {
  connectorType?: string;
  model?: string;
  registrationNo?: string;
  battery?: string;
  tracking?: string;
  [key: string]: any;
}

/**
 * CarInfo Component Props interface
 */
interface CarInfoProps {
  info: VehicleInfo;
}

/**
 * CarInfo Component - Displays individual vehicle information card
 * Shows vehicle details, status indicators, and navigation to vehicle details page
 */
const CarInfo = ({ info }: CarInfoProps) => {
  const navigation = useNavigation();

  /**
   * Handles navigation to vehicle details page
   */
  const navigateToVehicleDetails = (): void => {
    navigation.navigate(strings.Vehiclepage, { vehicle: info });
  };

  return (
    <TouchableOpacity
      style={styles.carContainer}
      activeOpacity={0.7}
      onPress={navigateToVehicleDetails}
    >
      {/* Left Section: Vehicle Details */}
      <View style={styles.detailsContainer}>
        <Text style={styles.connectorTypeText}>{info?.connectorType}</Text>
        
        <View style={styles.vehicleTextContainer}>
          <Text numberOfLines={2} style={styles.modelText}>
            {info?.model}
          </Text>
          <Text style={styles.registrationText}>{info?.registrationNo}</Text>
        </View>
        
        <View style={styles.statusContainer}>
          <View style={styles.statusItem}>
            <Image
              source={require('../../assets/images/home/battery.png')}
              style={styles.statusIcon}
            />
            <Text style={styles.statusText}>{info?.battery || '25%'}</Text>
          </View>
          <View style={styles.statusItem}>
            <Image
              source={require('../../assets/images/home/track.png')}
              style={styles.statusIcon}
            />
            <Text style={styles.statusText}>{info?.tracking || '24km'}</Text>
          </View>
        </View>
      </View>

      {/* Right Section: Vehicle Image */}
      <View style={styles.imageContainer}>
        <Image
          source={require('../../assets/images/home/vehicle.png')}
          style={styles.carImage}
        />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  carContainer: {
    backgroundColor: pallette.lightgrey,
    padding: h * 0.01,
    marginBottom: h * 0.01,
    borderRadius: w * 0.02,
    alignSelf: 'center',
    width: w * 0.95,
    flexDirection: 'row',
    marginHorizontal: w * 0.025,
    shadowColor: pallette.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailsContainer: {
    width: w * 0.4,
    maxHeight: h * 0.12,
    justifyContent: 'space-around',
    paddingHorizontal: w * 0.02,
  },
  imageContainer: {
    width: w * 0.4,
    maxHeight: h * 0.12,
    justifyContent: 'space-around',
    paddingHorizontal: w * 0.02,
  },
  connectorTypeText: {
    fontSize: adjust(12),
    color: pallette.grey,
    fontFamily: regular,
    padding: 0,
  },
  vehicleTextContainer: {
    marginVertical: h * 0.005,
  },
  modelText: {
    fontSize: adjust(14),
    color: pallette.black,
    fontFamily: semibold,
  },
  registrationText: {
    fontSize: adjust(14),
    color: pallette.grey,
    fontFamily: regular,
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
    justifyContent: 'center',
    gap: w * 0.02,
  },
  statusIcon: {
    height: h * 0.025,
    width: h * 0.025,
    resizeMode: 'contain',
  },
  statusText: {
    fontSize: adjust(12),
    color: pallette.black,
    fontFamily: regular,
  },
  carImage: {
    width: w * 0.45,
    height: h * 0.2,
    resizeMode: 'contain',
  },
});

export default CarInfo;