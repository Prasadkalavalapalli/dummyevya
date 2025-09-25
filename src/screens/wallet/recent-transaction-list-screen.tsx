import {FlatList, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import Header from '../../components/header-with-skip';
import RootScroll from '../../components/scroll-view';
import {TransactionItem, transactions} from './wallet-card-and-transactions';

const RecentTransactions = () => {
  return (
    <RootScroll>
      <Header
        onback={() => {}}
        active={1}
        onSkip={() => {}}
        skippable={false}
        hastitle={true}
        title={'Recent Transactions'}
      />
      <FlatList
        data={transactions}
        keyExtractor={item => item.id}
        renderItem={({item}) => <TransactionItem item={item} />}
        contentContainerStyle={styles.listContainer}
      />
    </RootScroll>
  );
};

export default RecentTransactions;

const styles = StyleSheet.create({
  listContainer: {
    paddingBottom: 16,
  },
});
