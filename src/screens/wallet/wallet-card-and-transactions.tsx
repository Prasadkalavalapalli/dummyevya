import React from 'react';
import {View, Text, FlatList, TouchableOpacity, StyleSheet} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {pallette} from '../../utils/pallette';
import {h, w} from '../../constants/dimensions';
import { nav } from '../../helpers/common-functions';
import strings from '../../utils/strings';

interface Transaction {
  id: string;
  title: string;
  date: string;
  time: string;
  amount: string;
  isCredit: boolean;
}

export const transactions: Transaction[] = [
  {
    id: '1',
    title: 'Top Up',
    date: 'Sep 08, 2024',
    time: '02:35 PM',
    amount: '+ ₹50.00',
    isCredit: true,
  },
  {
    id: '2',
    title: 'GoGreen EV Charging Point',
    date: 'Sep 08, 2024',
    time: '02:35 PM',
    amount: '- ₹50.00',
    isCredit: false,
  },
  {
    id: '3',
    title: 'Highway EV Point',
    date: 'Sep 08, 2024',
    time: '02:35 PM',
    amount: '- ₹50.00',
    isCredit: false,
  },
  {
    id: '4',
    title: 'Rohith EV Charging',
    date: 'Sep 08, 2024',
    time: '02:35 PM',
    amount: '- ₹50.00',
    isCredit: false,
  },
  {
    id: '5',
    title: 'Rohith EV Charging',
    date: 'Sep 08, 2024',
    time: '02:35 PM',
    amount: '- ₹50.00',
    isCredit: false,
  },
];

export const TransactionItem: React.FC<{item: Transaction}> = ({item}) => (
  <View style={styles.transactionCard}>
    <View>
      <Text style={styles.transactionTitle}>{item.title}</Text>
      <Text style={styles.transactionDate}>
        {item.date} | {item.time}
      </Text>
    </View>
    <Text
      style={[
        styles.transactionAmount,
        item.isCredit ? styles.credit : styles.debit,
      ]}>
      {item.amount}
    </Text>
  </View>
);

const WalletAndTransactions: React.FC<{navigation: any}> = ({navigation}) => {
  return (
    <View style={styles.container}>
      {/* Balance Section */}
      <LinearGradient
        start={{x: 0, y: 0}}
        style={styles.balanceGradient}
        colors={[
          pallette.l1,
          pallette.l2,
          pallette.l3,
          pallette.l4,
          pallette.l5,
        ]}>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceText}>Balance</Text>
          <Text style={styles.amountText}>₹ 1,234.50</Text>
          <View style={styles.row}>
            <TouchableOpacity style={styles.addMoneyButton}>
              <Text style={styles.addMoneyText}>Add Money</Text>
            </TouchableOpacity>
            <Text style={styles.poweredBy}>Powered by {'\n'} Razorpay</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Recent Transactions Header */}
      <View style={styles.transactionHeader}>
        <Text style={styles.transactionTitleText}>Recent Transactions</Text>
        <TouchableOpacity 
        onPress={() => nav(navigation, strings.recenttransactions)}
        >
          <Text style={styles.viewAllText}>View All →</Text>
        </TouchableOpacity>
      </View>

      {/* Transactions List */}
      <FlatList
        data={transactions}
        keyExtractor={item => item.id}
        renderItem={({item}) => <TransactionItem item={item} />}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  balanceGradient: {
    borderRadius: w * 0.03,
  },
  balanceCard: {
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    width: '100%',
  },
  balanceText: {
    color: '#fff',
    fontSize: 16,
  },
  amountText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginVertical: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  addMoneyButton: {
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 10,
  },
  addMoneyText: {
    color: '#1CA96A',
    fontSize: 16,
    fontWeight: '600',
  },
  poweredBy: {
    color: '#fff',
    fontSize: 12,
    marginTop: 10,
    opacity: 0.8,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: h * 0.02,
  },
  transactionTitleText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  viewAllText: {
    fontSize: 14,
    color: '#1CA96A',
    fontWeight: '600',
  },
  listContainer: {
    paddingBottom: 16,
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  transactionDate: {
    fontSize: 12,
    color: '#666',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  credit: {
    color: '#1CA96A',
  },
  debit: {
    color: '#D9534F',
  },
});

export default WalletAndTransactions;
