import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import RazorpayCheckout from 'react-native-razorpay';
import { pallette, regular, medium, semibold, bold, extrabold } from '../../utils/pallette';
import Header from '../../components/header-with-skip';
import StationsService from '../../axios/Apis';
import { useAppContext } from '../../contexts/app-context';

// Your Razorpay keys
const RAZORPAY_KEY_ID = 'rzp_test_z51wLt0JB2gGzV';
// Note: The secret key is only used on backend, not in React Native

const AddMoney = () => {
  const navigation = useNavigation();
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
 const { contextState, } = useAppContext();
    const { userId } = contextState;
console.log(userId);
  const presetAmounts = [500, 1000, 2000];

  const handleNumberPress = (number: string) => {
    if (customAmount === '0') {
      setCustomAmount(number);
    } else {
      setCustomAmount(prev => prev + number);
    }
    setSelectedAmount(null);
  };

  const handleBackspace = () => {
    setCustomAmount(prev => {
      if (prev.length === 1) return '';
      return prev.slice(0, -1);
    });
  };

  const handleClear = () => {
    setCustomAmount('');
    setSelectedAmount(null);
  };

  const getCurrentAmount = () => {
    return selectedAmount || parseInt(customAmount) || 0;
  };

  // Function to initiate Razorpay payment
  const initiateRazorpayPayment = async (transactionData: any, amount: number) => {
    return new Promise((resolve, reject) => {
      const options = {
        description: 'EVya Wallet Top-up',
        image: require('../../assets/images/logo.png'), // Your app logo
        currency: 'INR',
        key: RAZORPAY_KEY_ID, // Your Razorpay key
        amount: (amount * 100).toString(), // Convert to paise
        name: 'EVya',
        order_id: transactionData.transactionId, // Use transactionId as Razorpay order_id
        prefill: {
          email: 'user@chargeevya.com', // TODO: Get from user profile
          contact: '9999999999', // TODO: Get from user profile
          name: 'EVya User', // TODO: Get from user profile
        },
        theme: { color: pallette.primary },
        notes: {
          description: `Wallet top-up of ₹${amount}`,
          userId: '1031', // TODO: Get actual user ID
          transactionId: transactionData.transactionId
        },
        // Optional: Customize checkout appearance
        modal: {
          ondismiss: () => {
            console.log('Checkout modal dismissed');
            reject(new Error('Payment cancelled by user'));
          }
        }
      };

      console.log('Opening Razorpay checkout with options:', options);

      RazorpayCheckout.open(options)
        .then((data: any) => {
          console.log('Payment success data:', data);
          
          // Razorpay returns: razorpay_payment_id, razorpay_order_id, razorpay_signature
          const paymentResult = {
            razorpay_payment_id: data.razorpay_payment_id,
            razorpay_order_id: data.razorpay_order_id,
            razorpay_signature: data.razorpay_signature,
            transactionId: transactionData.transactionId,
            amount: amount
          };
          
          resolve(paymentResult);
        })
        .catch((error: any) => {
          console.log('Razorpay checkout error:', error);
          
          // Handle specific Razorpay error codes
          if (error.error) {
            const razorpayError = error.error;
            console.log('Razorpay error details:', razorpayError);
            
            if (razorpayError.code === 0) {
              reject(new Error('Payment cancelled by user'));
            } else if (razorpayError.code === 1) {
              reject(new Error('Network error: Please check your internet connection'));
            } else if (razorpayError.code === 2) {
              reject(new Error('Payment failed: ' + (razorpayError.description || 'Unknown error')));
            } else {
              reject(new Error(razorpayError.description || 'Payment failed'));
            }
          } else {
            reject(new Error(error.description || 'Payment failed'));
          }
        });
    });
  };

  const handleContinue = async () => {
    const amount = getCurrentAmount();
    
    // Validation
    if (amount < 1) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (amount < 50) {
      Alert.alert('Minimum Amount', 'Minimum top-up amount is ₹50');
      return;
    }

    if (amount > 100000) {
      Alert.alert('Maximum Amount', 'Maximum top-up amount is ₹1,00,000');
      return;
    }

    setIsProcessing(true);

    try {
      console.log('Starting payment process for amount:', amount);

      // TODO: Get actual user ID from your app state/context/async storage
      // const userId = userId; // Replace with dynamic user ID

      // Step 1: Create payment transaction in backend using API from StationsService
      const transactionData = await StationsService.createPaymentTransaction(userId, amount);
      console.log('Transaction data:', transactionData);

      if (!transactionData.transactionId) {
        throw new Error('No transaction ID received from server');
      }

      // Step 2: Initiate Razorpay payment
      const paymentData = await initiateRazorpayPayment(transactionData, amount);
      console.log('Razorpay payment completed:', paymentData);

      // Step 3: Verify payment with backend using API from StationsService
      await StationsService.verifyPayment(paymentData);

      // Step 4: Show success message and refresh wallet
      Alert.alert(
        'Success!', 
        `₹${amount} has been added to your wallet successfully.`,
        [
          {
            text: 'OK',
            onPress: () => {
              // Navigate back with refresh parameter
              navigation.navigate('Wallet', { 
                refresh: true,
                timestamp: Date.now() // Force refresh
              });
            }
          }
        ]
      );

    } catch (error: any) {
      console.error('Payment process error:', error);
      
      // Handle specific error cases
      if (error.message === 'Payment cancelled by user') {
        console.log('User cancelled the payment');
        // No alert needed for user cancellation
        return;
      }
      
      if (error.message.includes('Network error')) {
        Alert.alert(
          'Network Error',
          'Please check your internet connection and try again.',
          [{ text: 'OK' }]
        );
        return;
      }

      if (error.message.includes('verification') || error.message.includes('Verification')) {
        Alert.alert(
          'Payment Verification Pending',
          'Payment was successful but verification is pending. Please check your wallet balance in a few moments.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
        return;
      }
      
      // Show generic error alert
      Alert.alert(
        'Payment Failed',
        error.message || 'Something went wrong. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const getDisplayAmount = () => {
    if (selectedAmount) {
      return `₹ ${selectedAmount}`;
    }
    if (customAmount) {
      return `₹ ${customAmount}`;
    }
    return '₹ 0';
  };

  const isContinueEnabled = (selectedAmount || parseInt(customAmount) || 0) > 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={pallette.white} />
      
      {/* Header */}
      <View style={styles.header}>
        <Header
          onback={() => navigation.goBack()}
          active={1}
          onSkip={() => {}}
          skippable={false}
          hastitle={true}
          title={'Top Up Wallet'}
        />
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        <Text style={styles.subtitle}>Enter amount to add to your wallet</Text>

        {/* Amount Display */}
        <View style={styles.amountDisplay}>
          <Text style={styles.amountText}>{getDisplayAmount()}</Text>
        </View>

        {/* Preset Amounts */}
        <View style={styles.presetContainer}>
          {presetAmounts.map((amount) => (
            <TouchableOpacity
              key={amount}
              style={[
                styles.presetButton,
                selectedAmount === amount && styles.presetButtonSelected,
              ]}
              onPress={() => {
                setSelectedAmount(amount);
                setCustomAmount('');
              }}
              disabled={isProcessing}
            >
              <Text
                style={[
                  styles.presetButtonText,
                  selectedAmount === amount && styles.presetButtonTextSelected,
                ]}
              >
                + ₹{amount}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Keypad */}
        <View style={styles.keypadContainer}>
          {/* Row 1: 1 2 3 */}
          <View style={styles.keypadRow}>
            <TouchableOpacity
              style={styles.keypadButton}
              onPress={() => handleNumberPress('1')}
              disabled={isProcessing}
            >
              <Text style={styles.keypadButtonText}>1</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.keypadButton}
              onPress={() => handleNumberPress('2')}
              disabled={isProcessing}
            >
              <Text style={styles.keypadButtonText}>2</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.keypadButton}
              onPress={() => handleNumberPress('3')}
              disabled={isProcessing}
            >
              <Text style={styles.keypadButtonText}>3</Text>
            </TouchableOpacity>
          </View>

          {/* Row 2: 4 5 6 */}
          <View style={styles.keypadRow}>
            <TouchableOpacity
              style={styles.keypadButton}
              onPress={() => handleNumberPress('4')}
              disabled={isProcessing}
            >
              <Text style={styles.keypadButtonText}>4</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.keypadButton}
              onPress={() => handleNumberPress('5')}
              disabled={isProcessing}
            >
              <Text style={styles.keypadButtonText}>5</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.keypadButton}
              onPress={() => handleNumberPress('6')}
              disabled={isProcessing}
            >
              <Text style={styles.keypadButtonText}>6</Text>
            </TouchableOpacity>
          </View>

          {/* Row 3: 7 8 9 */}
          <View style={styles.keypadRow}>
            <TouchableOpacity
              style={styles.keypadButton}
              onPress={() => handleNumberPress('7')}
              disabled={isProcessing}
            >
              <Text style={styles.keypadButtonText}>7</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.keypadButton}
              onPress={() => handleNumberPress('8')}
              disabled={isProcessing}
            >
              <Text style={styles.keypadButtonText}>8</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.keypadButton}
              onPress={() => handleNumberPress('9')}
              disabled={isProcessing}
            >
              <Text style={styles.keypadButtonText}>9</Text>
            </TouchableOpacity>
          </View>

          {/* Row 4: Clear 0 ⌫ */}
          <View style={styles.keypadRow}>
            <TouchableOpacity 
              style={styles.keypadButton} 
              onPress={handleClear}
              disabled={isProcessing}
            >
              <Text style={styles.keypadButtonText}>C</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.keypadButton}
              onPress={() => handleNumberPress('0')}
              disabled={isProcessing}
            >
              <Text style={styles.keypadButtonText}>0</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.keypadButton} 
              onPress={handleBackspace}
              disabled={isProcessing}
            >
              <Text style={styles.keypadButtonText}>⌫</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          style={[
            styles.continueButton,
            (!isContinueEnabled || isProcessing) && styles.continueButtonDisabled,
          ]}
          onPress={handleContinue}
          disabled={!isContinueEnabled || isProcessing}
        >
          {isProcessing ? (
            <ActivityIndicator color={pallette.white} size="small" />
          ) : (
            <Text style={styles.continueButtonText}>
              Continue to Pay ₹{getCurrentAmount()}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: pallette.white,
  },
  header: {
    marginTop: 20
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  subtitle: {
    fontSize: 16,
    fontFamily: regular,
    color: pallette.grey,
    textAlign: 'center',
    marginTop: 20,
  },
  amountDisplay: {
    alignItems: 'center',
    marginVertical: 30,
  },
  amountText: {
    fontSize: 48,
    fontFamily: bold,
    color: pallette.primary,
  },
  presetContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  presetButton: {
    flex: 1,
    marginHorizontal: 8,
    paddingVertical: 16,
    backgroundColor: pallette.secondary,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  presetButtonSelected: {
    borderColor: pallette.primary,
    backgroundColor: pallette.secondary,
  },
  presetButtonText: {
    fontSize: 16,
    fontFamily: bold,
    color: pallette.black,
  },
  presetButtonTextSelected: {
    color: pallette.primary,
  },
  keypadContainer: {
    marginBottom: 20,
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  keypadButton: {
    width: '30%',
    height: 60,
    backgroundColor: pallette.lightgrey,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keypadButtonText: {
    fontSize: 24,
    fontFamily: bold,
    color: pallette.black,
  },
  continueButton: {
    backgroundColor: pallette.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 30,
  },
  continueButtonDisabled: {
    backgroundColor: pallette.grey,
  },
  continueButtonText: {
    fontSize: 18,
    fontFamily: bold,
    color: pallette.white,
  },
});

export default AddMoney;