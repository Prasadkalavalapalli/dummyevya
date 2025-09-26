import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React from 'react';
import RootScroll from '../../components/scroll-view';
import Header from '../../components/header-with-skip';
import {adjust, nav} from '../../helpers/common-functions';
import {pallette} from '../../utils/pallette';
import {bold, medium, regular, semibold} from '../../utils/fonts';
import {h, w} from '../../constants/dimensions';
import strings from '../../utils/strings';

const MyFranchises = ({navigation, route}: any) => {
  console.log(route?.params?.franchises);
  const franchises = route?.params?.franchises;

  return (
    <RootScroll>
      <Header
        onback={() => navigation.goBack()}
        active={1}
        onSkip={() => {}}
        skippable={false}
        hastitle={true}
        title={'My Franchises'}
      />
      {franchises.length ? (
        <>
          {franchises.map((franchise, index) => (
            <TouchableOpacity style={styles.franchise}>
              <View style={styles.franchiseDetails}>
                <Image source={franchise?.image} style={styles.franchiseImg} />
                <View style={styles.franchiseTxtContainer}>
                  <Text style={styles.franchiseTxt}>{franchise?.name}</Text>
                  <Text style={[styles.franchiseTxt, {color: pallette.black}]}>
                    {franchise?.location}
                  </Text>
                  <View style={styles.activeContainer}>
                    <Text
                      style={[styles.franchiseTxt, {color: pallette.primary}]}>
                      {`Active ` + franchise?.active + `/` + franchise?.total}
                    </Text>
                  </View>
                </View>
              </View>
              <Image
                source={require('../../assets/images/icons/right.png')}
                style={styles.icon}
              />
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            onPress={() => nav(navigation, strings.reqfranchise)}
            style={[
              styles.button,
              {
                backgroundColor: pallette.white,
                borderWidth: 0.7,
                borderColor: pallette.primary,
              },
            ]}>
            <Text
              style={[
                styles.buttonText,
                {color: pallette.primary},
              ]}>{`+ Request New Franchise`}</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <View style={styles.imageContainer}>
            <Image
              source={require(`../../assets/images/onboarding/on3.png`)}
              style={styles.image}
            />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.heading}>
              {`Own the Future with Evya  \n EV Charging Stations!`}
            </Text>
            <Text style={styles.subHeading}>
              {`Partner with EVya and launch your franchise today to profit in the booming EV charging market!`}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => nav(navigation, strings.reqfranchise)}
            style={styles.button}>
            <Text style={styles.buttonText}>{`Request Now`}</Text>
          </TouchableOpacity>
        </>
      )}
    </RootScroll>
  );
};

export default MyFranchises;

const styles = StyleSheet.create({
  imageContainer: {
    height: h * 0.4,
    width: w * 0.6,
    alignSelf: 'center',
    marginTop: h * 0.05,
  },
  image: {
    height: '100%',
    width: '100%',
    resizeMode: 'contain',
  },
  textContainer: {
    width: w * 0.8,
    alignSelf: 'center',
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
  button: {
    height: h * 0.065,
    width: w * 0.9,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: w * 0.04,
    marginVertical: h * 0.02,
    backgroundColor: pallette.primary,
  },
  buttonText: {
    color: pallette.white,
    fontSize: adjust(12),
    fontFamily: regular,
  },
  franchise: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: w * 0.04,
    backgroundColor: pallette.lightgrey,
    padding: w * 0.04,
    marginVertical: h * 0.01,
    width: w * 0.95,
    alignSelf: 'center',
  },
  icon: {
    height: h * 0.02,
    width: h * 0.02,
    resizeMode: 'contain',
  },
  franchiseDetails: {
    width: w * 0.8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  franchiseImg: {
    height: h * 0.1,
    width: h * 0.1,
    resizeMode: 'contain',
  },
  franchiseTxtContainer: {
    paddingHorizontal: w * 0.02,
  },
  franchiseTxt: {
    fontSize: adjust(12),
    color: pallette.grey,
    fontFamily: medium,
    textAlign: 'center',
  },
  activeContainer: {
    paddingVertical: w * 0.005,
    backgroundColor: pallette.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: w * 0.02,
  },
});
