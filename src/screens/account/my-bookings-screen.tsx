import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import RootScroll from '../../components/scroll-view';
import Header from '../../components/header-with-skip';
import TopTabs from '../../components/top-tabs';
import ScheduleList from '../station-details/bookings-list';

const MyBookings = ({ navigation }: any) => {
  const tabs = ['Upcoming', 'Completed', 'Cancelled'];
  const [activeTab, setActiveTab] = useState('Upcoming');

  return (
    <RootScroll>
      <Header
        onback={() => navigation.goBack()}
        active={1}
        onSkip={() => {}}
        skippable={false}
        hastitle={true}
        title={'My Bookings'}
      />
      <TopTabs tabs={tabs} onTabChange={(tab: string) => setActiveTab(tab)} />
      <ScheduleList navigation={navigation} activeTab={activeTab} />
    </RootScroll>
  );
};

export default MyBookings;

const styles = StyleSheet.create({});
