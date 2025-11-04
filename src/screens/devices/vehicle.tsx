import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { pallette, regular, semibold } from '../../utils/pallette';
import { h, w } from '../../constants/dimensions';
import { adjust } from '../../helpers/common-functions';
import Header from '../../components/header-with-skip';
import { useNavigation } from '@react-navigation/native';

interface VehicleScreenProps {
  route: {
    params: {
      vehicle: {
        model: string;
        registrationNo: string;
        battery?: string;
        tracking?: string;
        connectorType?: string;
      };
    };
  };
}

const VehicleScreen: React.FC<VehicleScreenProps> = ({ route }) => {
  const { vehicle } = route.params;
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      {/* Header Component */}
      <Header
        onback={() => navigation.goBack()} // Back button functionality
        active={1} // Indicates active header state (custom logic)
        onSkip={() => {}} // Skip button callback, unused
        skippable={false} // Disables skip
        hastitle={true} // Show title
        title="Vehicle Details" // Header title
      />

      {/* Vehicle Information */}
      <Text style={styles.vehicleName}>{vehicle?.model}</Text>
      <Text style={styles.vehicleNumber}>{vehicle?.registrationNo}</Text>

      {/* Vehicle Image */}
      <Image
        source={require('../../assets/images/home/vehicle.png')}
        style={styles.carImage}
      />

      {/* Battery & Remaining Distance Info */}
      <View style={styles.infoRow}>
        {/* Battery Card */}
        <View style={[styles.card, styles.batteryCard]}>
          <Image source={require('../../assets/images/home/battery.png')} style={styles.icon} />
          <Text style={styles.label}>Battery Level</Text>
          <Text style={styles.value}>{vehicle?.battery || '62%'}</Text>
          <Text style={styles.subText}>80 kW</Text>
        </View>

        {/* Remaining Distance Card */}
        <View style={styles.card}>
          <Image source={require('../../assets/images/home/track.png')} style={styles.icon} />
          <Text style={styles.label}>Remaining</Text>
          <Text style={styles.value}>{vehicle?.tracking || '155 km'}</Text>
          <Text style={styles.subText}>~ 2h 15m</Text>
        </View>
      </View>

      {/* Connector Information */}
      <View style={styles.connectorCard}>
        <View style={styles.connectorTextBox}>
          <Text style={styles.label}>Connector</Text>
          <Text style={styles.value}>{vehicle?.connectorType || 'CCS2'}</Text>
          <Text style={styles.subText}>Max. 120kW</Text>
        </View>
        <Image
          source={require('../../assets/images/devices/d3.png')}
          style={styles.connectorIcon}
        />
      </View>
    </View>
  );
};

export default VehicleScreen;

// -------------------------
// Styles
// -------------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: pallette.white,
    padding: 10,
    marginTop: 20,
  },

  vehicleName: {
    fontSize: adjust(16),
    fontFamily: semibold,
    marginTop: 10,
    color: pallette.black,
    marginStart: 21,
  },
  vehicleNumber: {
    fontSize: adjust(14),
    color: pallette.grey,
    fontFamily: regular,
    marginStart: 21,
  },
  carImage: {
    width: w * 0.8,
    height: h * 0.25,
    resizeMode: 'contain',
    alignSelf: 'center',
    marginVertical: 15,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  card: {
    flex: 1,
    backgroundColor: pallette.lightgrey,
    margin: 5,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: pallette.black,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  batteryCard: {
    backgroundColor: '#DFF6E4', // Battery-specific background
  },

  connectorCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: pallette.lightgrey,
    margin: 10,
    padding: 15,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  connectorTextBox: { flex: 1, justifyContent: 'center' },
  connectorIcon: { width: 70, height: 70, resizeMode: 'contain', marginLeft: 20 },

  label: { fontSize: adjust(12), color: pallette.grey, fontFamily: regular },
  value: { fontSize: adjust(16), fontFamily: semibold, marginVertical: 5, color: pallette.black },
  subText: { fontSize: adjust(12), color: pallette.grey, fontFamily: regular },

  icon: { width: 24, height: 24, resizeMode: 'contain', marginBottom: 8 },
});
