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
import ErrorMessage from '../../extra/errormessages';

const CheckIn = ({route}: any) => {
  const navigation = useNavigation();
  const { contextState } = useAppContext();
  const { userId } = contextState;
  
  // State management
  const [input, setInput] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [alertMsg, setAlertMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [wallet, setWallet] = useState([]);
  
  // Constants for charging calculation
  const unitRate = 10; // ₹10 per unit
  const batteryCapacity = 50; // 50 kWh battery capacity
  const powerRate = 40; // 7 kW charger power rate (kW)
  const tabs = ['By Price', 'By Units', 'By %'];
  const { station, connector, payload } = route.params || {};

  const chargetime = payload?.durationMinutes || 0; // Available charging time in minutes

  /**
   * Reset input when tab changes to ensure clean state
   */
  const handleTabChange = (tabIndex: number) => {
    setActiveTab(tabIndex);
    setInput(''); // Clear input when switching tabs
  };

  /**
   * Get placeholder text based on active tab
   */
  const getPlaceholder = (): string => {
    switch (activeTab) {
      case 0: return 'Enter amount (₹)';
      case 1: return 'Enter units (kWh)';
      case 2: return 'Enter percentage (%)';
      default: return 'Enter value';
    }
  };

  /**
   * Calculate the value to display in input field based on active tab and chargetime
   */
  const getInputDisplayValue = (): string => {
    if (chargetime === 0) return '';

    switch (activeTab) {
      case 0: // By Price - chargetime * unitRate
        // For 15 minutes: 15 * 10 = ₹150
        const price = chargetime * unitRate;
        return Math.round(price).toString();
      
      case 1: // By Units - (chargetime / 60) * powerRate
        // For 15 minutes: (15/60) * 7 = 1.75 units
        const units = (chargetime / 60) * powerRate;
        return units.toFixed(2)+" units"
      
      case 2: // By Percentage - (units / batteryCapacity) * 100
        // For 15 minutes: first calculate units = 1.75, then percentage = (1.75/50)*100 = 3.5%
        const calculatedUnits = (chargetime / 60) * powerRate;
        const percentage = (calculatedUnits / batteryCapacity) * 100;
        return percentage.toFixed(1) +" %";
      
      default:
        return '';
    }
  };

  /**
   * Calculate final amount based on active tab (always uses full chargetime)
   */
  const getFinalAmount = (): number => {
    if (chargetime === 0) return 0;
    
    // Always calculate based on full available charging time
    return chargetime * unitRate;
  };

  /**
   * Calculate actual units consumed based on charging time
   */
  const getActualUnits = (): number => {
    if (chargetime === 0) return 0;
    return (chargetime / 60) * powerRate ;
  };

  /**
   * Calculate actual percentage charged based on charging time
   */
  const getActualPercentage = (): number => {
    if (chargetime === 0) return 0;
    const actualUnits = getActualUnits();
    return (actualUnits / batteryCapacity) * 100;
  };

  const walletBalance = wallet?.data?.accountBalance || 0;

  const hasSufficientBalance = (): boolean => {
    const finalAmount = getFinalAmount();
    return walletBalance >= finalAmount;
  };

  const validateInput = (): boolean => {
    const finalAmount = getFinalAmount();
    
    // Check if we have charging time
    if (chargetime === 0) {
      setAlertMsg("No charging time available");
      return false;
    }

    // Check minimum amount requirement
    if (finalAmount < 50) {
      setAlertMsg("Minimum amount required is ₹50");
      return false;
    }

    if (!hasSufficientBalance()) {
      setAlertMsg(`Insufficient wallet balance. Required: ₹${finalAmount.toFixed(2)}, Available: ₹${walletBalance.toFixed(2)}`);
      return false;
    }

    return true;
  };

  // Check if payment should be disabled
  const isPaymentDisabled = getFinalAmount() < 50 || isLoading || chargetime === 0;

  /**
   * Fetch wallet details on component mount
   */
  useEffect(() => {
    const loadWalletDetails = async () => {
      try {
        const walletData = await StationsService.getWalletDetails(userId);
        setWallet(walletData);
      } catch (error) {
        setAlertMsg("Failed to load wallet details");
      }
    };

    loadWalletDetails();
  }, [userId]);

  /**
   * Navigate to Add Money screen in wallet section
   */
  const handleAddMoney = (): void => {
    navigation.navigate(strings.wallettab, {
      screen: 'WalletNav',
      params: {
        screen: strings.addmoney
      }
    });
  };

  /**
   * Start charging transaction process
   */
  const startChargingTransaction = async (): Promise<void> => {
    // Prevent multiple simultaneous requests
    if (isLoading) return;
    if (!validateInput()) {
      return;
    }
   
    setIsLoading(true);

    try {
      // Validate required parameters
      if (!station?.chargers?.[0]?.stationId || !connector?.slot) {
        setAlertMsg("Station or connector information missing");
        setIsLoading(false);
        return;
      }

      // Calculate actual values for the transaction
      const actualAmount = getFinalAmount();
      const actualUnits = getActualUnits();
      const actualPercentage = getActualPercentage();

      // Update payload with actual calculated values
      const updatedPayload = {
        ...payload,
        durationMinutes: chargetime,
        // actualAmount: actualAmount,
        // unitsConsumed: actualUnits,
        // percentageCharged: actualPercentage
      };

      // Send start transaction request
      const response = await StationsService.occprequests(updatedPayload);

      console.log('Updated Payload:', updatedPayload);
      console.log('Response:', response.data);

      // Handle response
      if (response.data?.statusCode === 200 && response.data?.status === "Accepted") {
        setAlertMsg("Charging session started successfully");
        
        // Navigate to charging screen after successful start
        setTimeout(() => {
          nav(navigation, strings.charging, { 
            station, 
            connector,
            transactionId: response.data?.transactionId,
            chargingDetails: {
              actualTime: chargetime,
              actualAmount: actualAmount,
              units: actualUnits,
              percentage: actualPercentage
            }
          });
        }, 1000);
      } else {
        setAlertMsg(response.data?.message || "Failed to start charging session");
      }

    } catch (error) {
      setAlertMsg("Network error. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Get display text for calculated values
   */
  const getCalculationDetails = (): string => {
    if (chargetime === 0) return '';
    
    const actualUnits = getActualUnits();
    const actualPercentage = getActualPercentage();

    switch (activeTab) {
      case 0: // Price
        return `Based on ${chargetime} minutes charging (${actualUnits.toFixed(1)} units, ${actualPercentage.toFixed(1)}%)`;
      case 2: // Units
        return `Based on ${chargetime} minutes charging (₹${getFinalAmount().toFixed(2)}, ${actualPercentage.toFixed(1)}%)`;
      case 1: // Percentage
        return `Based on ${chargetime} minutes charging (${actualUnits.toFixed(1)} units, ₹${getFinalAmount().toFixed(2)})`;
      default:
        return '';
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header Component */}
      <Header
        onback={() => navigation.pop(2)}
        active={1}
        onSkip={() => {}}
        skippable={false}
        hastitle={true}
        title={'EV Charging Check-In'}
      />

      <RootScroll>
        <View style={styles.tabs} >
          {/* Tab Selection */}
          <TopTabs tabs={tabs} onTabChange={handleTabChange} />
        </View>

        <View style={styles.container}>
          {/* Input Field - Read Only with calculated value */}
          <View style={styles.inputBox}>
            <TextInput
              style={styles.inputText}
              value={getInputDisplayValue()}
              placeholder={getPlaceholder()}
              placeholderTextColor={pallette.grey}
              keyboardType="numeric"
              underlineColor="transparent"
              readOnly={true}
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

          {/* Display calculated details */}
          {chargetime > 0 ? (
            <View style={styles.calculationSection}>
              <Text style={styles.priceText}>₹{getFinalAmount().toFixed(2)}</Text>
              <Text style={styles.calculationDetails}>
                {getCalculationDetails()}
              </Text>
              {!hasSufficientBalance() && (
                <Text style={styles.insufficientBalanceText}>
                  Insufficient balance in wallet
                </Text>
              )}
            </View>
          ) : null}

          {/* Available Charging Time Info */}
          <View style={styles.timeInfoBox}>
            <Text style={styles.timeInfoText}>
              ⏱ charging time: {chargetime} minutes
            </Text>
          </View>

          {/* Instructions Section */}
          <View style={styles.instructionBox}>
            <Text style={styles.instructionHeader}>Instructions</Text>
            <Text style={styles.instructionLine}>
              🔌 Please connect the charging gun properly before proceeding.
            </Text>
            <Text style={styles.instructionLine}>
              💰 A minimum of ₹50 is required to start charging.
            </Text>
            <Text style={styles.instructionLine}>
              ⚡ Charger power rate: {powerRate} kW
            </Text>
            {/* <Text style={styles.instructionLine}>
              🔋 Battery capacity: {batteryCapacity} kWh
            </Text> */}
            <Text style={styles.instructionLine}>
              💵 Rate: ₹{unitRate} per unit
            </Text>
          </View>

          {/* Payment Section */}
          <View style={styles.paymentSection}>
            <View style={styles.row}>
              <Text style={styles.costTitle}>Total Charging Cost</Text>
              <Text style={styles.costAmount}>
                ₹{getFinalAmount().toFixed(2)}
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.termsText}>*T&C Apply</Text>
              <TouchableOpacity>
                <Text style={styles.linkText}>View cost breakup</Text>
              </TouchableOpacity>
            </View>

            {/* Wallet and Payment Action */}
            <View style={[styles.row, styles.walletSection]}>
              <View>
                <Text style={styles.walletTitle}>Evya Wallet</Text>
                <View style={styles.walletBalanceRow}>
                  <Text
                    style={[
                      styles.walletAmount,
                      {color: isPaymentDisabled ? pallette.grey : pallette.primary},
                    ]}>
                    ₹ {walletBalance.toFixed(2)}
                  </Text>

                  {/* Add Money Button */}
                  <TouchableOpacity
                    style={styles.addMoneyButton}
                    onPress={handleAddMoney}>
                    <Text style={styles.addMoneyText}>Add Money</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Pay & Charge Button */}
              <TouchableOpacity
                style={[
                  styles.payButton,
                  {
                    backgroundColor: isPaymentDisabled || !hasSufficientBalance() ? 
                      pallette.grey : 
                      pallette.primary,
                    opacity: isLoading ? 0.7 : 1,
                  },
                ]}
                disabled={isLoading || isPaymentDisabled || !hasSufficientBalance()}
                onPress={startChargingTransaction}>
                <Text style={styles.payButtonText}>
                  {isLoading ? 'Processing...' : 'Pay & Charge'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </RootScroll>
      
      {/* Error/Success Message Display */}
      {alertMsg ? (
        <ErrorMessage 
          message={alertMsg} 
          onDismiss={() => setAlertMsg("")} 
        />
      ) : null}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1, 
    backgroundColor: pallette.white, 
    paddingTop: h * 0.02
  },
  tabs:{
marginTop:0
  },
  container: {
    padding: 15,
    backgroundColor: pallette.white,
    flex: 1,
    minHeight: h * 0.75,
  },
  inputBox: {
    borderWidth: 1,
    borderColor: pallette.grey,
    borderRadius: 6,
    marginTop: h * 0.01,
  },
  inputText: {
    color: pallette.black,
    fontSize: adjust(19),
    backgroundColor: 'transparent',
    fontWeight: 'bold',
  },
  calculationSection: {
    alignItems: 'center',
    marginVertical: h * 0.02,
  },
  priceText: {
    textAlign: 'center',
    fontSize: adjust(22),
    color: pallette.primary,
    fontFamily: medium,
    marginBottom: 2,
  },
  calculationDetails: {
    textAlign: 'center',
    fontSize: adjust(12),
    color: pallette.grey,
    fontFamily: medium,
    marginBottom: 2,
  },
  timeInfoBox: {
    backgroundColor: pallette.lightgrey,
    padding: 10,
    borderRadius: 6,
    // marginVertical: 2,
    alignItems: 'center',
  },
  timeInfoText: {
    fontSize: adjust(14),
    color: pallette.black,
    fontFamily: medium,
  },
  instructionHeader: {
    fontSize: adjust(15),
    marginTop: 3,
    fontFamily: medium,
    marginBottom: 8,
    color: pallette.black,
  },
  instructionBox: {
    marginTop: 20,
    backgroundColor: '#FFF4E5',
    borderColor: '#FFD580',
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
    marginVertical: 3,
  },
  insufficientBalanceText: {
    fontSize: adjust(14),
    color: pallette.red,
    fontFamily: medium,
  },
  instructionLine: {
    marginTop: 9,
    color: '#A0522D',
    fontSize: adjust(13),
    marginBottom: 2,
  },
  paymentSection: {
    marginTop: h * 0.03,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  walletSection: {
    marginTop: 25,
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
  termsText: {
    color: pallette.grey,
    marginTop: h * 0.01,
    fontSize: adjust(13),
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
  walletBalanceRow: {
    flexDirection: 'row', 
    alignItems: 'center'
  },
  walletAmount: {
    fontSize: adjust(14),
    fontWeight: 'bold',
  },
  addMoneyButton: {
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