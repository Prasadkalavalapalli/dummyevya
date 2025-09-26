import RootScroll from '../../components/scroll-view';
import Header from './header';
import { useFocusEffect } from '@react-navigation/native';
import React, { useContext, useEffect, useState, useCallback } from 'react';

import Banners from './banners';
import CarList from './car-info-list';
import MapSection from './map-section';
import LinearGradient from 'react-native-linear-gradient';
import { pallette } from '../../utils/pallette';
import { Image, StyleSheet, Text, TouchableOpacity, View, InteractionManager } from 'react-native';
import { h, w } from '../../constants/dimensions';
import OnGoingBooking from './on-going-booking';
import { nav } from '../../helpers/common-functions';
import strings from '../../utils/strings';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { AppContext } from '../../contexts/app-context';
import FilterTabs from './FilterTabs';
import HorizontalChargers from '../map/map-card';

// Memoize heavy components to prevent unnecessary re-renders
const MemoizedCarList = React.memo(CarList);
const MemoizedMapSection = React.memo(MapSection);
const MemoizedFilterTabs = React.memo(FilterTabs);
const MemoizedHorizontalChargers = React.memo(HorizontalChargers);

const Home = ({ navigation }: any) => {
  const context = useContext(AppContext);
  const saveAll = context?.saveUserAndVehicles;
  const [vehicles, setVehicles] = useState(context?.contextState?.vehicles || []);
  const [banners] = useState([
    require('../../assets/images/home/banner.png'),
    require('../../assets/images/home/banner.png'),
    require('../../assets/images/home/banner.png'),
  ]);
  const [activevehicle, setActivevehicle] = useState(0);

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
        axios.get(`https://backend.chargeevya.com/api/mobile/userDetails/${userId}`),
      ]);

      if (evRes?.data?.success && userRes?.data?.success) {
        // Run heavy state updates after interactions to avoid blocking scroll
        InteractionManager.runAfterInteractions(() => {
          const vehicleData = evRes.data.data.length > 5 ? evRes.data.data.slice(0, 5) : evRes.data.data;
          setVehicles(vehicleData);
          saveAll(vehicleData, userRes.data.data);
        });
      }
    } catch (err) {
      console.error('Error fetching data', err);
    }
  };

  return (
    <>
      <Header
        franchises={() => nav(navigation, strings.franchises, { franchises: [] })}
        profile={() => nav(navigation, strings.account)}
      />
      <RootScroll
        // Optional: improve scroll performance
        scrollEventThrottle={16}
        removeClippedSubviews={true}
      >
        <MemoizedCarList
          vehicles={vehicles}
          active={activevehicle}
          setActive={setActivevehicle}
          navigation={navigation}
        />
        <MemoizedFilterTabs />
        <MemoizedMapSection moveToMaps={() => nav(navigation, strings.maptab)} />
        <MemoizedHorizontalChargers />
      </RootScroll>
    </>
  );
};
export default Home;
  