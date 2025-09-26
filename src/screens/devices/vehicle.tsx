import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { pallette } from '../../utils/pallette';
import { h, w } from '../../constants/dimensions';
import { adjust } from '../../helpers/common-functions';
import { regular, semibold } from '../../utils/fonts';
import BackArrow from '../../extra/backarrow'; // adjust path

const VehicleScreen = ({ route }: any) => {
  const { vehicle } = route.params;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <BackArrow />
        <Text style={styles.headerTitle}>Vehicles</Text>
      </View>

      {/* Vehicle Info */}
      <Text style={styles.vehicleName}>{vehicle?.model}</Text>
      <Text style={styles.vehicleNumber}>{vehicle?.registrationNo}</Text>
      <Image
        source={require('../../assets/images/home/vehicle.png')}
        style={styles.carImage}
      />

      {/* Battery & Remaining */}
      <View style={styles.infoRow}>
        {/* Battery Card */}
        <View style={[styles.card, styles.batteryCard]}>
          <Image
            source={require('../../assets/images/home/battery.png')}
            style={styles.icon}
          />
          <Text style={styles.label}>Battery Level</Text>
          <Text style={styles.value}>{vehicle?.battery || '62%'}</Text>
          <Text style={styles.subText}>80 kW</Text>
        </View>

        {/* Remaining Card */}
        <View style={styles.card}>
          <Image
            source={require('../../assets/images/home/track.png')}
            style={styles.icon}
          />
          <Text style={styles.label}>Remaining</Text>
          <Text style={styles.value}>{vehicle?.tracking || '155 km'}</Text>
          <Text style={styles.subText}>~ 2h 15m</Text>
        </View>
      </View>
{/* Connector Info */}
<View style={styles.connectorCard}>
  {/* Left side details */}
  <View style={styles.connectorTextBox}>
    <Text style={styles.label}>Connector</Text>
    <Text style={styles.value}>{vehicle?.connectorType || 'CCS2'}</Text>
    <Text style={styles.subText}>Max. 120kW</Text>
  </View>

  {/* Right side image */}
  <Image
    source={require('../../assets/images/devices/d3.png')}
    style={styles.connectorIcon}
  />
</View>

    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },

  // header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  headerTitle: {
    fontSize: adjust(18),
    fontFamily: semibold,
    marginLeft: 20,
    marginTop:22,
    color: pallette.black,
  },

  vehicleName: { fontSize: adjust(16), fontFamily: semibold, marginTop: 10 },
  vehicleNumber: { fontSize: adjust(14), color: pallette.grey, fontFamily: regular },
  carImage: {
    width: w * 0.8,
    height: h * 0.25,
    resizeMode: 'contain',
    alignSelf: 'center',
    marginVertical: 15,
  },

  // Cards
  infoRow: { flexDirection: 'row', justifyContent: 'space-between' },
  card: {
    flex: 1,
    backgroundColor: pallette.lightgrey,
    margin: 5,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  batteryCard: {
    backgroundColor: '#DFF6E4', // ✅ light green background for battery card
  },
  connectorCard: {
  flexDirection: 'row',          // ✅ Row layout
  justifyContent: 'space-between',
  alignItems: 'center',
  backgroundColor: pallette.lightgrey,
  margin: 10,
  padding: 15,
  borderRadius: 12,
},

connectorTextBox: {
  flex: 1,
  justifyContent: 'center',
},

connectorIcon: {
  width: 70,   // increase size
  height: 70,  // increase size
  resizeMode: 'contain',
  marginLeft: 20,
},



  // Text styles
  label: { fontSize: adjust(12), color: pallette.grey, fontFamily: regular },
  value: { fontSize: adjust(16), fontFamily: semibold, marginVertical: 5 },
  subText: { fontSize: adjust(12), color: pallette.grey, fontFamily: regular },

  // Icons
  icon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
    marginBottom: 8,
  },
 
});

export default VehicleScreen;
