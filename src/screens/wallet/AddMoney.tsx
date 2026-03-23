import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import RazorpayCheckout from 'react-native-razorpay';
import { pallette, regular, bold } from '../../utils/pallette';
import Header from '../../components/header-with-skip';
import StationsService from '../../axios/Apis';
import { useAppContext } from '../../contexts/app-context';
import AlertMessage from '../../extra/alertmessage';
import ErrorMessage from '../../extra/errormessages';


// Your Razorpay key (test mode)
// const RAZORPAY_KEY_ID = 'rzp_test_z51wLt0JB2gGzV';

const AddMoney = () => {
  const navigation = useNavigation();
  const { contextState } = useAppContext();
  const { userId } = contextState;

  // State for amounts
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Alert & error message states
  const [alertMessage, setAlertMessage] = useState<string>('');
  const [showConfirm, setShowConfirm] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Preset amounts for quick selection
  const presetAmounts = [500, 1000, 2000];

  /** 🔹 Append number to custom amount input */
  const handleNumberPress = (number: string) => {
    setCustomAmount(prev => (prev === '0' ? number : prev + number));
    setSelectedAmount(null);
  };

  /** 🔹 Remove last entered digit */
  const handleBackspace = () => {
    setCustomAmount(prev => (prev.length <= 1 ? '' : prev.slice(0, -1)));
  };

  /** 🔹 Clear all input */
  const handleClear = () => {
    setCustomAmount('');
    setSelectedAmount(null);
  };

  /** 🔹 Get final entered/selected amount */
  const getCurrentAmount = () => selectedAmount || parseInt(customAmount) || 0;

  /** 🔹 Initiate Razorpay payment */
  // const initiateRazorpayPayment = async (transactionData: any, amount: number) => {
  //   return new Promise((resolve, reject) => {
  //     const options = {
  //       description: 'EVya Wallet Top-up',
  //       image: require('../../assets/images/logo.png'),
  //       currency: 'INR',
  //       key: RAZORPAY_KEY_ID,
  //       amount: (amount * 100).toString(), // Convert to paise
  //       name: 'EVya',
  //       order_id: transactionData.transactionId,
  //       prefill: {
  //         name: 'EVya User',
  //       },
  //       theme: { color: pallette.primary },
  //       notes: {
  //         description: `Wallet top-up of ₹${amount}`,
  //         userId: userId?.toString(),
  //         transactionId: transactionData.transactionId,
  //       },
  //       modal: {
  //         ondismiss: () => reject(new Error('Payment cancelled by user')),
  //       },
  //     };

  //     RazorpayCheckout.open(options)
  //       .then((data: any) => {
  //         resolve({
  //           razorpay_payment_id: data.razorpay_payment_id,
  //           razorpay_order_id: data.razorpay_order_id,
  //           razorpay_signature: data.razorpay_signature,
  //           transactionId: transactionData.transactionId,
  //           amount: amount,
  //         });
  //       })
  //       .catch((error: any) => {
  //         if (error.error) {
  //           const code = error.error.code;
  //           const description = error.error.description || 'Payment failed';
  //           if (code === 0) reject(new Error('Payment cancelled by user'));
  //           else if (code === 1) reject(new Error('Network error: Please check your internet connection'));
  //           else reject(new Error(description));
  //         } else {
  //           reject(new Error(error.description || 'Payment failed'));
  //         }
  //       });
  //   });
  // };

  /** 🔹 Handle continue button click */
 const handleContinue = async () => {
  const amount = getCurrentAmount();

  if (amount < 50) {
    setAlertMessage('Minimum top-up amount is ₹50');
    setShowConfirm(false);
    return;
  }

  if (amount > 100000) {
    setAlertMessage('Maximum top-up amount is ₹1,00,000');
    setShowConfirm(false);
    return;
  }

  setIsProcessing(true);

  try {
    const merchantOrderId = 'TX' + Date.now();

    const response = await StationsService.createPhonePePayment({
      merchantOrderId: merchantOrderId,
      amount: amount * 100,
      expireAfter: 1200,
        userId: userId,        

    });

    console.log('PhonePe Response:', response);

    if (!response.success || !response.redirectUrl) {
      throw new Error('Failed to initiate payment. Please try again.');
    }

    await Linking.openURL(response.redirectUrl);

    setTimeout(async () => {
      try {
        const statusResponse = await StationsService.checkPhonePeStatus(merchantOrderId);
        console.log('Payment Status:', statusResponse.state);

        if (statusResponse.state === 'COMPLETED') {
          setAlertMessage(`₹${amount} has been added to your wallet.`);
          setShowConfirm(false);
          navigation.navigate('Wallet', { refresh: true, timestamp: Date.now() });

        } else if (statusResponse.state === 'FAILED') {
          setErrorMessage('Payment failed. Please try again.');
        } else {
          setAlertMessage('Payment is being processed. Please check your wallet in a few minutes.');
          setShowConfirm(false);
        }
      } catch (err) {
        setErrorMessage('Could not verify payment. Please check your wallet.');
      }
    }, 10000);

  } catch (error: any) {
    setErrorMessage(error.message || 'Something went wrong. Please try again.');
  } finally {
    setIsProcessing(false);
  }
};

  /** 🔹 Get display string for amount */
  const getDisplayAmount = () => {
    if (selectedAmount) return `₹ ${selectedAmount}`;
    if (customAmount) return `₹ ${customAmount}`;
    return '₹ 0';
  };

  const isContinueEnabled = getCurrentAmount() > 0;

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
          {presetAmounts.map(amount => (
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
          {['123', '456', '789', 'C0⌫'].map((row, rowIndex) => (
            <View key={rowIndex} style={styles.keypadRow}>
              {row.split('').map(char => {
                if (char === 'C') return (
                  <TouchableOpacity key={char} style={styles.keypadButton} onPress={handleClear} disabled={isProcessing}>
                    <Text style={styles.keypadButtonText}>C</Text>
                  </TouchableOpacity>
                );
                if (char === '⌫') return (
                  <TouchableOpacity key={char} style={styles.keypadButton} onPress={handleBackspace} disabled={isProcessing}>
                    <Text style={styles.keypadButtonText}>⌫</Text>
                  </TouchableOpacity>
                );
                return (
                  <TouchableOpacity key={char} style={styles.keypadButton} onPress={() => handleNumberPress(char)} disabled={isProcessing}>
                    <Text style={styles.keypadButtonText}>{char}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          style={[styles.continueButton, (!isContinueEnabled || isProcessing) && styles.continueButtonDisabled]}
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

      {/* Alert and Error Components */}
      <AlertMessage
        message={alertMessage}
        showConfirm={showConfirm}
        onClose={confirmed => {
          setAlertMessage('');
          if (confirmed && alertMessage.includes('added to your wallet')) {
            navigation.navigate('Wallet', { refresh: true });
          }
        }}
      />

      <ErrorMessage message={errorMessage} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: pallette.white },
  header: { marginTop: 20 },
  content: { flex: 1, padding: 24, justifyContent: 'space-between' },
  subtitle: { fontSize: 16, fontFamily: regular, color: pallette.grey, textAlign: 'center', marginTop: 20 },
  amountDisplay: { alignItems: 'center', marginVertical: 30 },
  amountText: { fontSize: 48, fontFamily: bold, color: pallette.primary },
  presetContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  presetButton: {
    flex: 1, marginHorizontal: 8, paddingVertical: 16, backgroundColor: pallette.secondary,
    borderRadius: 12, alignItems: 'center', borderWidth: 2, borderColor: 'transparent',
  },
  presetButtonSelected: { borderColor: pallette.primary, backgroundColor: pallette.secondary },
  presetButtonText: { fontSize: 16, fontFamily: bold, color: pallette.black },
  presetButtonTextSelected: { color: pallette.primary },
  keypadContainer: { marginBottom: 20 },
  keypadRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  keypadButton: { width: '30%', height: 60, backgroundColor: pallette.lightgrey, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  keypadButtonText: { fontSize: 24, fontFamily: bold, color: pallette.black },
  continueButton: { backgroundColor: pallette.primary, paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginBottom: 30 },
  continueButtonDisabled: { backgroundColor: pallette.grey },
  continueButtonText: { fontSize: 18, fontFamily: bold, color: pallette.white },
});

export default AddMoney;