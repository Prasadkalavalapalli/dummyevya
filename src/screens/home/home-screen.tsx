
import RootScroll from '../../components/scroll-view';
import Header from './header';
import { useFocusEffect } from '@react-navigation/native';
import React, {useContext, useEffect, useState, useCallback} from 'react';

import Banners from './banners';
import CarList from './car-info-list';
import MapSection from './map-section';
import LinearGradient from 'react-native-linear-gradient';
import {pallette} from '../../utils/pallette';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {h, w} from '../../constants/dimensions';
import OnGoingBooking from './on-going-booking';
import {nav} from '../../helpers/common-functions';
import strings from '../../utils/strings';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import {AppContext} from '../../contexts/app-context';
import FilterTabs from './FilterTabs';
import HorizontalChargers from '../map/map-card';

const Home = ({navigation}: any) => {
  const context = useContext(AppContext);
  const saveAll = context?.saveUserAndVehicles;
  const [vehicles, setVehicles] = useState(context?.contextState?.vehicles || []);

    //   [
    //   {
    //     location: 'Office',
    //     name: 'Tata Nexon EV',
    //     rc: 'TS01EV9933',
    //     battery: '25%',
    //     tracking: '24km',
    //   },
    //   {
    //     location: 'Home',
    //     name: 'Tata Nexon EV',
    //     rc: 'TS01EV9933',
    //     battery: '25%',
    //     tracking: '24km',
    //   },
    //   {
    //     location: 'Other',
    //     name: 'Tata Nexon EV',
    //     rc: 'TS01EV9933',
    //     battery: '25%',
    //     tracking: '24km',
    //   },
    // ]
  
  const [banners, setBanners] = useState([
    require('../../assets/images/home/banner.png'),
    require('../../assets/images/home/banner.png'),
    require('../../assets/images/home/banner.png'),
  ]);
  const [activevehicle, setActivevehicle] = useState(0);

  // useEffect(() => {
  //   const clear = async () => {
  //     await AsyncStorage.clear()
  //   }
  //   clear()
  // },[])

 useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );


  const fetchData = async () => {
    try {
      const userId = context?.contextState?.userId;

      const [evRes, userRes] = await Promise.all([
        axios.get(`https://backend.chargeevya.com/api/mobile/myEV/${userId}`),
        axios.get(
          `https://backend.chargeevya.com/api/mobile/userDetails/${userId}`,
        ),
      ]);

      if (evRes?.data?.success && userRes?.data?.success) {
        setVehicles(evRes.data.data.length > 5 ? evRes.data.data.slice(0, 5) : evRes.data.data);
        saveAll(evRes.data.data, userRes.data.data);
      }    } catch (err) {
      console.error('Error fetching data', err);
    }
  };

  return (
    <>
      <Header
        franchises={() => nav(navigation, strings.franchises, {franchises: []})}
        profile={() => nav(navigation, strings.account)}
      />
      <RootScroll>
     
        <CarList
          vehicles={vehicles}
          active={activevehicle}
          setActive={setActivevehicle}
          navigation={navigation}
        />
        <FilterTabs />
        <MapSection moveToMaps={() => nav(navigation, strings.maptab)} />
        <HorizontalChargers />
      </RootScroll>
    </>
  );
};
export default Home;
