import { FlatList, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import Header from '../../components/header-with-skip';
import { TransactionItem } from './wallet-card-and-transactions';
import { useNavigation, useRoute } from '@react-navigation/native';

const RecentTransactions = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { transactions = [] } = route.params || {}; // receive all transactions

  return (
    <View style={{ flex: 1, backgroundColor: '#fff', paddingTop:20 }}>
      <Header
        onback={() => navigation.goBack()}
        active={1}
        onSkip={() => {}}
        skippable={false}
        hastitle={true}
        title={'Recent Transactions'}
      />

      <FlatList
        data={transactions} // all transactions
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TransactionItem item={item} />}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', padding: 20 }}>
            <Text>No transactions found</Text>
          </View>
        }
      />
    </View>
  );
};

export default RecentTransactions;

const styles = StyleSheet.create({
  listContainer: {
    padding: 16
    
  },
});