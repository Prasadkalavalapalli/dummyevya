import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import RootScroll from '../../components/scroll-view';
import Header from '../../components/header-with-skip';
import TopTabs from '../../components/top-tabs';
import ScheduleList from '../station-details/bookings-list';

const MyBookings = ({navigation}: any) => {
  const tabs = ['Upcoming', 'Completed', 'Cancelled'];
  return (
    <RootScroll>
      <Header
        onback={() => {}}
        active={1}
        onSkip={() => {}}
        skippable={false}
        hastitle={true}
        title={'My Bookings'}
      />
        <TopTabs tabs={tabs} />
        <ScheduleList navigation={navigation}/>
    </RootScroll>
  );
};

export default MyBookings;

const styles = StyleSheet.create({});
