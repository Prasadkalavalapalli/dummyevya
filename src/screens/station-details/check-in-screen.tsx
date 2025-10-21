import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useEffect, useState} from 'react';
import RootScroll from '../../components/scroll-view';
import Header from '../../components/header-with-skip';
import TopTabs from '../../components/top-tabs';
import {pallette} from '../../utils/pallette';
import {adjust, nav} from '../../helpers/common-functions';
import {medium} from '../../utils/fonts';
import {h} from '../../constants/dimensions';
import strings from '../../utils/strings';
import {TextInput} from 'react-native-paper';
import { SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import StationsService from '../../axios/Apis';
import { useAppContext } from '../../contexts/app-context';


const CheckIn = () => {
  const navigation=useNavigation();
  const [input, setInput] = useState('');
  const [activeTab, setActiveTab] = useState(0);
 const { contextState } = useAppContext();
  const { userId } = contextState;
  
  const unitRate = 10;
  const batteryCapacity = 50;
const [wallet,setWallet]=useState([]);
  const tabs = ['By Price', 'By Units', 'By %'];

  const getPlaceholder = () => {
    if (activeTab === 0) return 'Enter amount';
    if (activeTab === 1) return 'Enter units';
    if (activeTab === 2) return 'Enter percentage';
    return 'Enter value';
  };

  const getFinalAmount = () => {
    if (!input) return 0;
    const val = Number(input);

    if (activeTab === 0) {
      return val;
    }
    if (activeTab === 1) {
      return val * unitRate;
    }
    if (activeTab === 2) {
      return (val / 100) * batteryCapacity * unitRate;
    }
    return 0;
  };

  const isPaymentDisabled = getFinalAmount() < 50;

  useEffect(() => {
  const loadWallet = async () => {
    const data = await StationsService.getWalletDetails(userId);
    setWallet(data); // if you want to store it in state
  };
  loadWallet();
}, []);
console.log(wallet);
const walletBalance = wallet.data?.accountBalance;
const handleAddMoney = () => {
  console.log('💰 Navigating to Add Money screen...');
  
  // Use the strings constant for consistency
  navigation.navigate(strings.wallettab, {
    screen: 'WalletNav',
    params: {
      screen: strings.addmoney
    }
  });
}
   return (
    <SafeAreaView style={{flex: 1, backgroundColor: pallette.white,paddingTop: h * 0.02}}>
      <Header
        onback={() => navigation.goBack()}
        active={1}
        onSkip={() => {}}
        skippable={false}
        hastitle={true}
        title={'EV Charging Check-In'}
      />

    <RootScroll >
      {/* <View style={{marginTop: h * 0.03, flexDirection: 'row', alignItems: 'center'}}>
  <BackArrow/>
  <Text style={{fontSize: 18, fontWeight: 'bold', marginLeft: 10, color: pallette.black,marginTop:4}}>
    EV Charging Check-In
  </Text>
</View> */}

     <View >
      <TopTabs tabs={tabs} onTabChange={setActiveTab} />
    </View>

      <View style={styles.container}>
        <View style={styles.inputBox}>
          <TextInput
            style={styles.inputText}
            value={input}
            onChangeText={setInput}
            placeholder={getPlaceholder()}
            placeholderTextColor={pallette.grey}
            keyboardType="numeric"
            underlineColor="transparent"
            activeUnderlineColor="transparent"
            theme={{
              colors: {
                primary: pallette.grey,
                text: pallette.black,
                placeholder: pallette.grey,
              },
            }}
          />
        </View>

        {input ? (
          <Text style={styles.priceText}>₹{getFinalAmount().toFixed(2)}</Text>
        ) : null}

        <View style={styles.warningBox}>
          <Text style={styles.instructionHeader}>Instructions</Text>
          <Text style={styles.warningLine}>
            🔌 Please connect the charging gun properly before proceeding.
          </Text>
          <Text style={styles.warningLine}>
            💰 A minimum of ₹50 is required to start charging.
          </Text>
        </View>

        {/* Cost + Wallet + Button Row (Flat Style) */}
        <View style={{marginTop: h * 0.06}}>
          <View style={styles.row}>
            <Text style={styles.costTitle}>Total Charging Cost</Text>
            <Text style={styles.costAmount}>
              ₹{getFinalAmount().toFixed(2)}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.subText}>*T&C Apply</Text>
            <TouchableOpacity>
              <Text style={styles.linkText}>View cost breakup</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.row, {marginTop: 25}]}>
            <View>
  <Text style={styles.walletTitle}>Evya Wallet</Text>

  <View style={{flexDirection: 'row', alignItems: 'center'}}>
    <Text
      style={[
        styles.walletAmount,
        {color: isPaymentDisabled ? pallette.grey : pallette.primary},
      ]}>
      ₹ {walletBalance+".00"}
    </Text>

    {/* Add Money Button */}
    <TouchableOpacity
     
      style={styles.addMoneyBtn}
       onPress={() =>handleAddMoney()}>
        
      <Text style={styles.addMoneyText}>Add Money</Text>
    </TouchableOpacity>
  </View>
</View>

            {/* <View>
              <Text style={styles.walletTitle}>Evya Wallet</Text>
              <Text
                style={[
                  styles.walletAmount,
                  {color: isPaymentDisabled ? pallette.grey : pallette.primary},
                ]}>
                ₹ {walletBalance.toFixed(2)}
                
                 <Text>Add Money</Text>
              </Text>
             
            </View> */}

            <TouchableOpacity
              style={[
                styles.payButton,
                {backgroundColor: isPaymentDisabled ? pallette.grey : pallette.primary},
              ]}
              disabled={isPaymentDisabled}
              onPress={() => navigation.navigate(strings.charging)}>
              <Text style={styles.payButtonText}>Pay & Charge</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </RootScroll>
    </SafeAreaView>
  );

};

const styles = StyleSheet.create({
  container: {
    padding: 10,
    backgroundColor: pallette.white,
    flex: 1,
    minHeight: h * 0.75,
  },
  inputBox: {
    borderWidth: 1,
    borderColor: pallette.grey,
    borderRadius: 6,
    
    marginTop: h * 0.02,
  },
  subText: {
    color: pallette.grey,
    marginTop: h * 0.01,
    fontSize: adjust(13),
  },
  inputText: {
    // marginTop:10,
    color: pallette.black,
    fontSize: adjust(19),
    backgroundColor: 'transparent',
     fontWeight: 'bold',
  },
  priceText: {
    textAlign: 'center',
    fontSize: adjust(22),
    color: pallette.primary,
    fontFamily: medium,
    marginVertical: h * 0.02,

  },
  warningBox: {
    marginTop:20,
    backgroundColor: '#FFF4E5',
    borderColor: '#FFD580',
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
    marginVertical: 15,
  },
  instructionHeader: {
    fontSize: adjust(15),
    marginTop: 3,
    fontFamily: medium,
    marginBottom: 8,
    color: pallette.black,
  },
  warningLine: {
    marginTop: 9,
    color: '#A0522D',
    fontSize: adjust(13),
    marginBottom: 5,
  },
  row: {
   
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addMoneyBtn: {
  backgroundColor: pallette.primary,
  paddingHorizontal: 8,
  paddingVertical: 4,
  borderRadius: 6,
  marginLeft: 10,
},
addMoneyText: {
  color: '#fff',
  fontSize: adjust(12),
  fontWeight: '600',
},

  costTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: pallette.black,
  },
  costAmount: {
    fontSize: 15,
    fontWeight: '600',
    color: pallette.black,
  },
  linkText: {
    color: pallette.primary,
    marginTop: 8,
    fontSize: adjust(13),
  },
  walletTitle: {
    fontSize: adjust(15),
    fontWeight: '600',
    color: pallette.black,
    marginBottom: 4,
  },
  walletAmount: {
    fontSize: adjust(14),
    fontWeight: 'bold',
  },
  payButton: {
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default CheckIn;