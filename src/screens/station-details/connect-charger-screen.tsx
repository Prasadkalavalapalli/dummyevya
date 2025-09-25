import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import {h, w} from '../../constants/dimensions';
import {bold, medium, regular} from '../../utils/fonts';
import {adjust, nav} from '../../helpers/common-functions';
import {pallette} from '../../utils/pallette';
import strings from '../../utils/strings';
import Icon from 'react-native-vector-icons/Ionicons';
import NeedHelpPopup from '../../extra/NeedHelpScreen'; // ✅ Import popup

const ConnectCharger = ({navigation}: any) => {
  const [status, setStatus] = useState(0); // 0: Waiting, 1: Connected, 2: Accepted, 3: Charging
  const [helpVisible, setHelpVisible] = useState(false); // ✅ Popup state

  const getStatusStyle = (index: number) => ({
    color: status >= index ? pallette.primary : pallette.grey,
    fontWeight: status >= index ? medium : regular,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setStatus(prev => (prev !== 3 ? prev + 1 : prev));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    status === 3 && nav(navigation, strings.checkin);
  }, [status]);

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/images/carcharging.png')}
        style={styles.image}
      />
      <Text style={styles.title}>Connect charger to your vehicle</Text>

      {/* Status Steps */}
      <View style={styles.statusContainer}>
        {/* Row 1 */}
        <View style={styles.row}>
          {status === 0 ? (
            <ActivityIndicator size={w * 0.05} color={pallette.primary} />
          ) : (
            <Icon name="checkmark-circle" size={20} color={pallette.primary} />
          )}
          <Text style={[styles.statusText, getStatusStyle(1)]}>
            {status === 0 ? 'Waiting for connector' : 'Connected'}
          </Text>
        </View>

        {/* Row 2 */}
        <View style={styles.row}>
          {status === 1 ? (
            <ActivityIndicator size={w * 0.05} color={pallette.primary} />
          ) : status > 1 ? (
            <Icon name="checkmark-circle" size={20} color={pallette.primary} />
          ) : (
            <ActivityIndicator size={w * 0.05} color={pallette.grey} />
          )}
          <Text style={[styles.statusText, getStatusStyle(2)]}>
            Charger is accepted
          </Text>
        </View>

        {/* Row 3 */}
        <View style={styles.row}>
          {status === 2 ? (
            <ActivityIndicator size={w * 0.05} color={pallette.primary} />
          ) : status > 2 ? (
            <Icon name="checkmark-circle" size={20} color={pallette.primary} />
          ) : (
            <ActivityIndicator size={w * 0.05} color={pallette.grey} />
          )}
          <Text style={[styles.statusText, getStatusStyle(3)]}>
            Charging is starting
          </Text>
        </View>
      </View>

      {/* Buttons */}
      <TouchableOpacity
        style={styles.helpButton}
        onPress={() => setHelpVisible(true)} // ✅ Show popup
      >
        <Text style={styles.helpText}>Need Help</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => navigation.goBack()}>
        <Text style={styles.cancelText}>Cancel Charging</Text>
      </TouchableOpacity>

      {/* ✅ Need Help Popup */}
      <NeedHelpPopup
        visible={helpVisible}
        onClose={() => setHelpVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    padding: 20,
  },
  row: {
    flexDirection: 'row',
    gap: w * 0.02,
    alignItems: 'center',
  },
  image: {
    width: w * 0.9,
    height: h * 0.3,
    resizeMode: 'contain',
    marginBottom: 20,
  },
  title: {
    fontSize: adjust(22),
    fontFamily: bold,
    marginBottom: 15,
    color: pallette.black,
    textAlign: 'center',
  },
  statusContainer: {
    backgroundColor: '#F5F5F5',
    width: '100%',
    padding: 15,
    borderRadius: 10,
    marginVertical: h * 0.02,
  },
  statusText: {
    fontSize: 16,
    marginVertical: h * 0.02,
  },
  helpButton: {
    backgroundColor: pallette.primary,
    paddingVertical: h * 0.02,
    paddingHorizontal: 40,
    borderRadius: 10,
    marginBottom: 10,
    width: w * 0.9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helpText: {
    color: pallette.white,
    fontSize: adjust(14),
    fontFamily: medium,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: pallette.primary,
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 10,
    width: w * 0.9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelText: {
    color: pallette.primary,
    fontSize: adjust(14),
    fontFamily: medium,
  },
});

export default ConnectCharger;