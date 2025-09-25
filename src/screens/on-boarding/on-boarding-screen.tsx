import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useContext, useState} from 'react';
import Header from '../../components/header-with-skip';
import RootScroll from '../../components/scroll-view';
import {h, onBoard, w} from '../../constants/dimensions';
import {adjust, nav, storeValue} from '../../helpers/common-functions';
import {pallette} from '../../utils/pallette';
import {bold, medium} from '../../utils/fonts';
import Icon from 'react-native-vector-icons/FontAwesome6';
import {AppContext} from '../../contexts/app-context';
import strings from '../../utils/strings';

const OnBoarding = ({navigation}: any) => {
  const context = useContext(AppContext);
  const board = context?.onboard;
  const loggedin = context?.contextState.isAuthenticated;
  const [active, setActive] = useState(0);
  const saveOnBoarded = () => {
    console.log('called');
    storeValue(onBoard, 'yes')
    board
    loggedin ? nav(navigation, strings.app) : nav(navigation, strings.auth);
  };
  return (
    <RootScroll>
      <Header onback={setActive} active={active} onSkip={saveOnBoarded} />
      <View style={styles.imageContainer}>
        <Image
          source={
            active == 0
              ? require(`../../assets/images/onboarding/on1.png`)
              : active == 1
              ? require(`../../assets/images/onboarding/on2.png`)
              : active == 2
              ? require(`../../assets/images/onboarding/on3.png`)
              : active == 3
              ? require(`../../assets/images/onboarding/on4.png`)
              : require(`../../assets/images/onboarding/on5.png`)
          }
          style={styles.image}
        />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.heading}>
          {`Lorem ipsum dolor \n amet, consect`}
        </Text>
        <Text style={styles.subHeading}>
          {`Lorem ipsum dolor sit amet, \n consectetur adipiscing elitsed di.`}
        </Text>
      </View>
      <View style={styles.paginationContainer}>
        <View style={styles.row}>
          {[1, 2, 3, 4, 5].map((_, index) => (
            <View
              key={index}
              style={{
                height: 7,
                width: index == active ? w * 0.08 : 7,
                borderRadius: 5,
                backgroundColor:
                  index == active ? pallette.primary : pallette.grey,
                marginHorizontal: w * 0.01,
                marginTop: w * 0.04,
              }}
            />
          ))}
        </View>
        <TouchableOpacity
          onPress={() =>
            active < 4 ? setActive(prev => prev + 1) : saveOnBoarded()
          }
          style={styles.button}>
          <Icon name={'chevron-right'} size={w * 0.03} color={pallette.white} />
        </TouchableOpacity>
      </View>
    </RootScroll>
  );
};

export default OnBoarding;

const styles = StyleSheet.create({
  imageContainer: {
    height: h * 0.45,
    width: w * 0.8,
    alignSelf: 'center',
    marginTop: h * 0.05,
  },
  image: {
    height: '100%',
    width: '100%',
    resizeMode: 'contain',
  },
  textContainer: {
    height: h * 0.2,
    width: w * 0.8,
    alignSelf: 'center',
    marginTop: h * 0.05,
  },
  heading: {
    fontSize: adjust(22),
    color: pallette.black,
    fontFamily: bold,
    textAlign: 'center',
  },
  subHeading: {
    fontSize: adjust(14),
    color: pallette.grey,
    fontFamily: medium,
    textAlign: 'center',
  },
  paginationContainer: {
    height: h * 0.1,
    width: w * 0.9,
    alignSelf: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: h * 0.05,
  },
  row: {
    flexDirection: 'row',
  },
  button: {
    height: w * 0.12,
    width: w * 0.12,
    backgroundColor: pallette.primary,
    borderRadius: w * 0.02,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
