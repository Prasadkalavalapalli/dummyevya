import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React from 'react';
import LinearGradient from 'react-native-linear-gradient';
import {pallette} from '../../utils/pallette';
import Icon from 'react-native-vector-icons/Ionicons';
import {h, w} from '../../constants/dimensions';
import {adjust} from '../../helpers/common-functions';
import {regular, semibold} from '../../utils/fonts';
  
const OnGoingBooking = () => {
  return (
    <TouchableOpacity style={styles.container}>
      <LinearGradient
        start={{x: 0, y: 0}}
        style={styles.gradient}
        colors={[
          pallette.l1,
          pallette.l2,
          pallette.l3,
          pallette.l4,
          pallette.l5,
        ]}>
        {/* Ticket Icon */}
        <View style={styles.iconContainer}>
          <Image
            source={require('../../assets/images/home/ticket.png')}
            style={styles.statusIcon}
          />
        </View>

        {/* Text Information */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>Today • 12:15 am - 12:45 am</Text>
          <Text style={styles.subtitle}>
            GoGreen EV Charging Point • Gachibowli
          </Text>
        </View>

        {/* Arrow Icon */}
        <Icon
          name="chevron-forward-outline"
          color={pallette.white}
          size={w * 0.05}
        />
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default OnGoingBooking;

const styles = StyleSheet.create({
  container: {
    marginHorizontal: w * 0.03,
    marginVertical: h * 0.01,
    marginBottom: h * 0.05
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: w * 0.03,
    borderRadius: w * 0.03,
  },
  iconContainer: {
    backgroundColor: pallette.white,
    padding: w * 0.03,
    borderRadius: w * 0.02,
  },
  textContainer: {
    flex: 1,
    marginLeft: w * 0.03,
  },
  title: {
    color: pallette.white,
    fontSize: adjust(13),
    fontFamily: semibold,
  },
  subtitle: {
    color: pallette.white,
    fontSize: adjust(11),
    fontFamily: regular,
  },
  statusIcon: {
    height: h * 0.025,
    width: h * 0.025,
    resizeMode: 'contain',
  },
});
