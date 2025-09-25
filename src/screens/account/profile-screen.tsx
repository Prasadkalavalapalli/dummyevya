import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  StyleSheet,
  TextInputProps,
  Platform,
} from 'react-native';
import RootScroll from '../../components/scroll-view';
import Header from '../../components/header-with-skip';
import {h, w} from '../../constants/dimensions';
import {pallette} from '../../utils/pallette';
import {adjust, getDeviceDetails} from '../../helpers/common-functions';
import {regular, semibold} from '../../utils/fonts';
import strings from '../../utils/strings';
import axios from 'axios';
import Toast from 'react-native-toast-message';

interface InputProps extends TextInputProps {
  label: string;
  value: string;
  placeholder?: string;
  onValueChange: (val: string) => void;
}

const InputField: React.FC<InputProps> = ({
  label,
  value,
  placeholder,
  onValueChange,
  ...props
}) => (
  <View style={styles.inputContainer}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      placeholder={placeholder || label}
      placeholderTextColor={pallette.grey}
      style={styles.input}
      value={value}
      onChangeText={onValueChange}
      {...props}
    />
  </View>
);

const ProfileScreen: React.FC = ({navigation, route}: any) => {
  const {userdetails} = route?.params || {};
  console.log(userdetails);
  
  const isEditMode = route?.params?.from === 'account';

  const [name, setName] = useState<string>(userdetails?.fullname || '');
  const [username, setUsername] = useState<string>(userdetails?.username || '');
  const [email, setEmail] = useState<string>(userdetails?.email || '');
  const [mobile, setMobile] = useState<string>(
    userdetails?.mobileNumber
      ? `+91 ${userdetails?.mobileNumber}`
      : route?.params?.mobile
      ? `${route?.params?.mobile}`
      : '',
  );
  const [password, setPassword] = useState<string>('');
  const [confirmpassword, setConfirmpassword] = useState<string>('');
  const [address, setAddress] = useState<string>(
    userdetails?.address?.[0]?.address || '',
  );
  const [city, setCity] = useState<string>(
    userdetails?.address?.[0]?.city || '',
  );
  const [state, setState] = useState<string>(
    userdetails?.address?.[0]?.country || '',
  );
  const [country, setCountry] = useState<string>(
    userdetails?.address?.[0]?.state || 'India',
  );
  const [pincode, setPincode] = useState<string>(
    userdetails?.address?.[0]?.zipCode || '',
  );
  const [deviceinfo, setDeviceInfo] = useState({});

  useEffect(() => {
    const fetchDeviceInfo = async () => {
      const info = await getDeviceDetails();
      setDeviceInfo(info);
    };
    fetchDeviceInfo();
  }, []);

  const validateEmail = (email: string) => {
    const re =
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@(([^<>()[\]\\.,;:\s@"]+\.)+[^<>()[\]\\.,;:\s@"]{2,})$/i;
    return re.test(email);
  };

  const validateInputs = () => {
    if (!name || name.length < 3) return 'Please enter a valid name';
    if (!username || username.length < 3)
      return 'Please enter a valid username';
    if (!email || !validateEmail(email)) return 'Please enter a valid email';
    if (!mobile || mobile.replace(/\D/g, '').length !== 12)
      return 'Enter a valid 10-digit mobile number';
    if (!isEditMode) {
      if (!password || password.length < 8)
        return 'Password must be at least 8 characters';
      if (password !== confirmpassword) return 'Passwords do not match';
    }
    if (
      !address ||
      !city ||
      !state ||
      !country ||
      !pincode ||
      pincode.length !== 6
    )
      return 'Please complete all address fields correctly';
    return null;
  };

  const handleRegister = async () => {
    const error = validateInputs();
    if (error) {
      Toast.show({type: 'error', text1: error});
      return;
    }

    const obj = {
      fullname: name,
      username: username,
      email: email,
      mobileNumber: mobile.replace('+91 ', ''),
      password: password,
      confirmPassword: confirmpassword,
      address: address,
      city: city,
      state: state,
      country: country,
      zipCode: pincode,
      deviceDetails: deviceinfo,
    };

    try {
      const response = await axios.post(
        `https://backend.chargeevya.com/api/mobile/userRegistartion`,
        obj,
      );
      console.log(response?.data);

      if (response?.data?.success) {
        Toast.show({type: 'success', text1: 'Registered successfully!'});
        navigation.goBack();
      } else {
        Toast.show({
          type: 'error',
          text1: response?.data?.data?.message || 'Registration failed',
        });
      }
    } catch (err) {
      if (err?.response) {
        let errorVar = err?.response?.data;
        console.log(errorVar);
        Toast.show({
          type: 'error',
          text1: errorVar?.error_code?.toString(),
          text2: errorVar?.message,
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'An error occurred during registration',
        });
      }
    }
  };

  return (
    <RootScroll>
      <Header
        skippable={isEditMode}
        onback={() => navigation.goBack()}
        active={1}
        onSkip={() => {}}
      />
      <View style={styles.container}>
        <Text style={styles.title}>Your Profile</Text>

        <View style={styles.avatarContainer}>
          <Image
            source={require('../../assets/images/account/avatar.png')}
            style={styles.avatar}
          />
          <TouchableOpacity style={styles.editAvatar}>
            <Image
              source={require('../../assets/images/account/camera.png')}
              style={styles.cameraIcon}
            />
          </TouchableOpacity>
        </View>

        <InputField label="Full Name" value={name} onValueChange={setName} />
        <InputField
          label="Username"
          value={username}
          onValueChange={setUsername}
        />
        <InputField
          label="Email"
          value={email}
          onValueChange={setEmail}
          keyboardType="email-address"
        />
        <InputField
          label="Mobile"
          value={mobile}
          onValueChange={setMobile}
          placeholder="+91 Enter Phone Number"
          keyboardType="phone-pad"
          maxLength={14}
        />
        {!isEditMode && (
          <InputField
            label="Password"
            value={password}
            onValueChange={setPassword}
            secureTextEntry
          />
        )}
        {!isEditMode && (
          <InputField
            label="Confirm Password"
            value={confirmpassword}
            onValueChange={setConfirmpassword}
            secureTextEntry
          />
        )}
        <InputField
          label="Address"
          value={address}
          onValueChange={setAddress}
        />
        <InputField label="City" value={city} onValueChange={setCity} />
        <InputField label="State" value={state} onValueChange={setState} />
        <InputField
          label="Country"
          value={country}
          onValueChange={setCountry}
        />
        <InputField
          label="Pincode"
          value={pincode}
          onValueChange={setPincode}
          keyboardType="phone-pad"
          maxLength={6}
        />

        <TouchableOpacity
          onPress={handleRegister}
          style={[styles.otpButton, {backgroundColor: pallette.primary}]}>
          <Text style={styles.otpButtonText}>
            {isEditMode ? 'Update Profile' : 'Register'}
          </Text>
        </TouchableOpacity>
      </View>
      <Toast position="top" visibilityTime={3000} />
    </RootScroll>
  );
};

const styles = StyleSheet.create({
  container: {padding: 20},
  title: {fontSize: adjust(30), color: pallette.black, fontFamily: semibold},
  avatarContainer: {alignItems: 'center', marginVertical: 20},
  avatar: {width: 100, height: 100, borderRadius: 50},
  editAvatar: {position: 'absolute', bottom: -(h * 0.005), left: w * 0.5},
  cameraIcon: {height: h * 0.05, width: w * 0.06, resizeMode: 'contain'},
  inputContainer: {marginVertical: h * 0.015},
  label: {
    color: pallette.black,
    fontSize: adjust(12),
    fontFamily: semibold,
    marginBottom: 5,
  },
  input: {
    height: h * 0.06,
    paddingVertical: h * 0.01,
    paddingHorizontal: w * 0.04,
    borderRadius: w * 0.04,
    color: pallette.black,
    fontSize: adjust(14),
    fontFamily: regular,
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
});

export default ProfileScreen;
