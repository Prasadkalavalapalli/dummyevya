import {RefreshControl, ScrollView, StyleSheet, Text, View} from 'react-native';
import React, {useCallback, useRef} from 'react';
import { mainstyles } from '../helpers/app-styles';

const RootScroll = ({children}: any) => {
  const scrollRef = useRef<ScrollView>();

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 3000);
  }, []);

  return (
    <ScrollView
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      style={mainstyles.container}>
      {children}
    </ScrollView>
  );
};

export default RootScroll;

const styles = StyleSheet.create({});
