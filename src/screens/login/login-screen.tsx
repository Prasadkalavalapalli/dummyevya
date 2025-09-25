import React, {useContext, useRef, useState, useEffect} from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import RootScroll from '../../components/scroll-view';
import {h, ID, w} from '../../constants/dimensions';
import Header from './header';
import Logo from '../../helpers/logo';
import {adjust, nav, storeValue} from '../../helpers/common-functions';
import {pallette} from '../../utils/pallette';
import {semibold, regular, medium} from '../../utils/fonts';
import {AppContext} from '../../contexts/app-context';
import strings from '../../utils/strings';
import axios from 'axios';
import Toast from 'react-native-toast-message';

interface LoginProps {
  navigation: any;
}

const Login: React.FC<LoginProps> = ({navigation}) => {
  const context = useContext(AppContext);
  const login = context?.login;

  const [otp, setOtp] = useState<string[]>(Array(4).fill(''));
  const inputs = useRef<TextInput[]>([]);

  const [active, setActive] = useState<number>(0);
  const [mobile, setMobile] = useState<string>('');
  const [disabled, setDisabled] = useState<boolean>(true);
  const [counter, setCounter] = useState<number>(60);
  const [startTimer, setStartTimer] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [otpErrorMsg, setOtpErrorMsg] = useState<string>('');
  const [loadingOtp, setLoadingOtp] = useState(false);
  const [loadingVerify, setLoadingVerify] = useState(false);

  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < newOtp.length - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleBackspacePress = (index: number) => {
    if (!otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleOtpSubmit = () => {
    login?.('user');
    nav(navigation, strings.profile);
  };

  useEffect(() => {
    if (!startTimer) return;

    const timer = setInterval(() => {
      setCounter(prev => {
        if (prev > 0) return prev - 1;
        clearInterval(timer);
        return 0;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [startTimer]);

  const handleGetOtp = async (mobile: string) => {
    const phoneNo = mobile.replace(/\D/g, '').slice(-10);

    if (phoneNo.length !== 10 || !/^\d+$/.test(phoneNo)) {
      setErrorMsg('Please enter a valid 10-digit phone number');
      return;
    }

    console.log(`https://backend.chargeevya.com/api/mobile/otp/${phoneNo}`);
    try {
      setLoadingOtp(true);
      setErrorMsg('');
      const response = await axios.get(
        `https://backend.chargeevya.com/api/mobile/otp/${phoneNo}`,
      );
      console.log(
        `https://backend.chargeevya.com/api/mobile/otp/${phoneNo}`,
        response.data,
      );

      if (!response?.data?.success) {
        Toast.show({
          type: 'error',
          text1: 'OTP Error',
          text2: 'Failed to send OTP. Try again.',
        });
      } else {
        setActive(1);
        setCounter(60);
        setStartTimer(true);
        Toast.show({
          type: 'success',
          text1: 'OTP Sent',
          text2: `OTP sent to +91-${phoneNo}`,
        });
      }
    } catch (error) {
      console.error('OTP request error:', error);
      if (error?.response) {
        let errorVar = error?.response?.data;
        console.log(errorVar);
        if (errorVar?.error_code === 1306) {
          Toast.show({
            type: 'error',
            text1: errorVar?.error_code?.toString(),
            text2: 'User not registered yet.',
          });
          nav(navigation, strings.profile, {from: 'registration', mobile});
        } else {
          Toast.show({
            type: 'error',
            text1: errorVar?.error_code?.toString(),
            text2: errorVar?.message,
          });
        }
      } else {
        Toast.show({
          type: 'error',
          text1: 'Network Error',
          text2: 'Unable to send OTP. Please check your connection.',
        });
      }
    } finally {
      setLoadingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    const isOtpComplete = otp.every(digit => digit !== '');
    const otpValue = otp.join('');
    const requestParam = `otp=${otpValue}`;

    if (!isOtpComplete) {
      setOtpErrorMsg('Please enter all 4 digits of the OTP');
      return;
    }

    try {
      setLoadingVerify(true);
      const response = await axios.post(
        `https://backend.chargeevya.com/api/mobile/otp/verify?${requestParam}`,
      );

      if (response?.data?.success) {
        storeValue(ID, response?.data?.data?.userId.toString());
        login(response?.data?.data?.userId);
        Toast.show({
          type: 'success',
          text1: 'Login Successful',
          text2: 'You have successfully logged in.',
        });
        nav(navigation, strings.app);
      } else {
        setOtpErrorMsg('Invalid OTP. Please try again.');
        Toast.show({
          type: 'error',
          text1: 'OTP Verification Failed',
          text2: 'Invalid or expired OTP',
        });
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      if (error.response) {
        let errorVar = error.response.data;
        console.log(errorVar);
        Toast.show({
          type: 'error',
          text1: errorVar?.error_code?.toString(),
          text2: errorVar?.message,
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Network Error',
          text2: 'Unable to send OTP. Please check your connection.',
        });
      }
    } finally {
      setLoadingVerify(false);
    }
  };

  return (
    <RootScroll>
      <View style={styles.container}>
        <Header active={active} onback={() => setActive(0)} />
        <View style={styles.logoContainer}>
          <Logo type="H" style={styles.logo} />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.mainText}>
            {active < 1 ? 'Login' : 'OTP Verification'}
          </Text>
        </View>

        {active < 1 ? (
          <View>
            <Text style={styles.labelText}>Phone Number</Text>
            <TextInput
              placeholder={'+91 Enter Phone Number'}
              placeholderTextColor={pallette.grey}
              style={styles.mobileInput}
              maxLength={14}
              value={mobile}
              keyboardType="phone-pad"
              onChangeText={val => {
                const formattedVal =
                  val.length === 4 ? '' : !mobile.length ? `+91 ${val}` : val;
                setMobile(formattedVal);
                setErrorMsg('');
                const onlyDigits = formattedVal.replace(/\D/g, '');
                setDisabled(onlyDigits.length !== 12);
              }}
            />
            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

            <TouchableOpacity
              onPress={() => handleGetOtp(mobile)}
              disabled={disabled || loadingOtp}
              style={[
                styles.otpButton,
                {
                  backgroundColor:
                    disabled || loadingOtp
                      ? pallette.mediumgrey
                      : pallette.primary,
                },
              ]}>
              {loadingOtp ? (
                <ActivityIndicator color={pallette.white} size="small" />
              ) : (
                <Text style={styles.otpButtonText}>Get OTP</Text>
              )}
            </TouchableOpacity>
            <Text style={styles.acceptanceText}>
              By continuing, I accept Terms of Service and Privacy Policy.
            </Text>
          </View>
        ) : (
          <View>
            <Text style={styles.otpSentText}>
              A verification OTP has been sent to {mobile}
            </Text>
            <View style={styles.row}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  style={[
                    styles.box,
                    {
                      borderWidth: otp[index] ? 1 : 0,
                      borderColor: otpErrorMsg ? 'red' : pallette.primary,
                    },
                  ]}
                  maxLength={1}
                  keyboardType="numeric"
                  onChangeText={value => {
                    setOtpErrorMsg('');
                    handleOtpChange(value, index);
                  }}
                  value={digit}
                  ref={input => (inputs.current[index] = input as TextInput)}
                  onSubmitEditing={
                    index === otp.length - 1 ? handleOtpSubmit : undefined
                  }
                  onKeyPress={({nativeEvent: {key}}) =>
                    key === 'Backspace' && handleBackspacePress(index)
                  }
                />
              ))}
            </View>
            {otpErrorMsg ? (
              <Text style={styles.errorText}>{otpErrorMsg}</Text>
            ) : null}

            <TouchableOpacity
              onPress={handleVerifyOtp}
              disabled={loadingVerify}
              style={[styles.otpButton, {backgroundColor: pallette.primary}]}>
              {loadingVerify ? (
                <ActivityIndicator color={pallette.white} size="small" />
              ) : (
                <Text style={styles.otpButtonText}>Verify OTP</Text>
              )}
            </TouchableOpacity>

            <Text style={styles.otpSentText}>
              Didn't receive OTP?{' '}
              {counter > 0 ? (
                <Text>
                  You can resend in{' '}
                  <Text style={{color: pallette.primary}}>{counter}s</Text>
                </Text>
              ) : (
                <Text
                  style={{
                    color: pallette.primary,
                    textDecorationLine: 'underline',
                  }}
                  onPress={() => handleGetOtp(mobile)}>
                  Resend OTP
                </Text>
              )}
            </Text>
          </View>
        )}
      </View>
    </RootScroll>
  );
};

export default Login;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: w * 0.04,
  },
  logoContainer: {
    height: h * 0.075,
    width: '100%',
  },
  logo: {
    height: '90%',
    width: '40%',
    resizeMode: 'contain',
  },
  textContainer: {
    width: '100%',
    marginTop: h * 0.05,
  },
  mainText: {
    fontSize: adjust(30),
    color: pallette.black,
    fontFamily: semibold,
  },
  labelText: {
    color: pallette.black,
    fontSize: adjust(14),
    fontFamily: semibold,
    marginTop: h * 0.03,
  },
  mobileInput: {
    height: h * 0.07,
    paddingVertical: h * 0.01,
    paddingHorizontal: w * 0.04,
    borderRadius: w * 0.04,
    color: pallette.black,
    fontSize: adjust(14),
    fontFamily: regular,
    marginVertical: h * 0.02,
    borderColor: pallette.primary,
    backgroundColor: pallette.lightgrey,
  },
  otpButton: {
    height: h * 0.065,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: w * 0.04,
    marginVertical: h * 0.02,
  },
  otpButtonText: {
    color: pallette.white,
    fontSize: adjust(12),
    fontFamily: regular,
  },
  acceptanceText: {
    color: pallette.grey,
    fontSize: adjust(11),
    fontFamily: regular,
    marginVertical: h * 0.02,
  },
  otpSentText: {
    color: pallette.black,
    fontSize: adjust(14),
    fontFamily: regular,
    marginTop: h * 0.03,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: h * 0.02,
  },
  box: {
    borderColor: pallette.primary,
    width: w * 0.2,
    textAlign: 'center',
    borderRadius: h * 0.015,
    backgroundColor: pallette.lightgrey,
    fontSize: adjust(14),
    color: pallette.black,
    fontFamily: medium,
    padding: h * 0.02,
  },
  errorText: {
    color: 'red',
    fontSize: adjust(12),
    marginTop: h * 0.005,
    fontFamily: regular,
  },
});
