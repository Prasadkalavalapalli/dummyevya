import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { pallette } from '../../utils/pallette';
import { h, w } from '../../constants/dimensions';
import { adjust } from '../../helpers/common-functions';
import { regular, semibold } from '../../utils/fonts';
import BackArrow from '../../extra/backarrow';
import Header from '../../components/header-with-skip';
import { useNavigation } from '@react-navigation/native';

const VehicleScreen = ({ route }: any) => {
  const { vehicle } = route.params;
const navigation=useNavigation();
  return (
    <View style={styles.container}>
      {/* Header */}
       <Header
        onback={() => navigation.goBack()} // You can leave empty if BackArrow is inside Header
        active={1}
        onSkip={() => {}}
        skippable={false}
        hastitle={true}
        title={'Vehicle Details'}

      />

      {/* Vehicle Info */}
      <Text style={styles.vehicleName}>{vehicle?.model}</Text>
      <Text style={styles.vehicleNumber}>{vehicle?.registrationNo}</Text>
      <Image
        source={require('../../assets/images/home/vehicle.png')}
        style={styles.carImage}
      />

      {/* Battery & Remaining Cards */}
      <View style={styles.infoRow}>
        <View style={[styles.card, styles.batteryCard]}>
          <Image source={require('../../assets/images/home/battery.png')} style={styles.icon} />
          <Text style={styles.label}>Battery Level</Text>
          <Text style={styles.value}>{vehicle?.battery || '62%'}</Text>
          <Text style={styles.subText}>80 kW</Text>
        </View>

        <View style={styles.card}>
          <Image source={require('../../assets/images/home/track.png')} style={styles.icon} />
          <Text style={styles.label}>Remaining</Text>
          <Text style={styles.value}>{vehicle?.tracking || '155 km'}</Text>
          <Text style={styles.subText}>~ 2h 15m</Text>
        </View>
      </View>

      {/* Connector Info */}
      <View style={styles.connectorCard}>
        <View style={styles.connectorTextBox}>
          <Text style={styles.label}>Connector</Text>
          <Text style={styles.value}>{vehicle?.connectorType || 'CCS2'}</Text>
          <Text style={styles.subText}>Max. 120kW</Text>
        </View>
        <Image source={require('../../assets/images/devices/d3.png')} style={styles.connectorIcon} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 10 },

  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  headerTitle: { fontSize: adjust(18), fontFamily: semibold, marginLeft: 16, color: pallette.black },

  vehicleName: { fontSize: adjust(16), fontFamily: semibold, marginTop: 10, color: pallette.black },
  vehicleNumber: { fontSize: adjust(14), color: pallette.grey, fontFamily: regular },
  carImage: { width: w * 0.8, height: h * 0.25, resizeMode: 'contain', alignSelf: 'center', marginVertical: 15 },

  infoRow: { flexDirection: 'row', justifyContent: 'space-between' },
  card: {
    flex: 1,
    backgroundColor: pallette.lightgrey,
    margin: 5,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  batteryCard: { backgroundColor: '#DFF6E4' },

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

export default VehicleScreen;
