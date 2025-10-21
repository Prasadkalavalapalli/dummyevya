import React from 'react';
import { Image, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { pallette } from '../../utils/pallette';
import { h, w } from '../../constants/dimensions';
import { adjust } from '../../helpers/common-functions';
import { regular, semibold } from '../../utils/fonts';
import { useNavigation } from '@react-navigation/native';
import strings from '../../utils/strings';

const CarInfo = ({ info }: { info: any }) => {
  const navigation = useNavigation();

  return (
    <TouchableOpacity
      style={styles.carContainer}
      activeOpacity={0.7}
      onPress={() =>
        navigation.navigate(strings.Vehiclepage, { vehicle: info })
      }
    >
      <View style={styles.carInfo}>
        <Text style={styles.officeText}>{info?.connectorType}</Text>
        <View>
          <Text numberOfLines={2} style={styles.carName}>
            {info?.model}
          </Text>
          <Text style={styles.carNumber}>{info?.registrationNo}</Text>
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

      <View style={styles.carInfo}>
        <Image
          source={require('../../assets/images/home/vehicle.png')}
          style={styles.carImage}
        />
      </View>
    </TouchableOpacity>
  );
};

export default CarInfo;

const styles = StyleSheet.create({
  carContainer: {
    backgroundColor: pallette.lightgrey,
    padding: h * 0.01,
    // marginVertical: h * 0.0,
    borderRadius: w * 0.02,
    alignSelf: 'center',
    width: w * 0.95,
    flexDirection: 'row',
    marginHorizontal: w * 0.025,
  },
  carInfo: {
    width: w * 0.4,
    maxHeight: 120,
    justifyContent: 'space-around',
    paddingHorizontal: w * 0.02,
  },
  officeText: {
    fontSize: adjust(12),
    color: pallette.grey,
    fontFamily: regular,
    padding:0,
  },
  carName: {
    fontSize: adjust(14),
    color: pallette.black,
    fontFamily: semibold,
  },
  carNumber: {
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
    height: h * 0.2, // ✅ fixed syntax error
    resizeMode: 'contain',
  },
});
