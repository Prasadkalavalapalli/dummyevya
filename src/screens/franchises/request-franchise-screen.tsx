import React, {useState, useEffect, useContext} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import {Picker} from '@react-native-picker/picker';
import RootScroll from '../../components/scroll-view';
import Header from '../../components/header-with-skip';
import {pallette} from '../../utils/pallette';
import {h, w} from '../../constants/dimensions';
import { medium, regular} from '../../utils/fonts';
import strings from '../../utils/strings';
import {adjust} from '../../helpers/common-functions';
import { useSelector } from 'react-redux';
import StationsService from '../../axios/Apis';
import { useAppContext } from '../../contexts/app-context';
import Geolocation from 'react-native-geolocation-service';

const FranchiseRequestForm = ({navigation, route}: any) => {
  // ✅ Get user data from Redux
  const { user, userId: reduxUserId, address } = useSelector((state: any) => state.auth);

  // ✅ Get userId from App Context
  const { contextState } = useAppContext();
  const { userId } = contextState;
  
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [siteName, setSiteName] = useState('');
  // Form states
  const [stationName, setStationName] = useState('');
  const [location, setLocation] = useState('');
  const [numberOfChargers, setNumberOfChargers] = useState('');
  const [chargerTypes, setChargerTypes] = useState('AC');
  const [powerCapacity, setPowerCapacity] = useState('');
  const [category, setCategory] = useState('FRANCHISE');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [gettingLocation, setGettingLocation] = useState(false);

  console.log('User data from Redux:', user);
  console.log('Redux User ID:', reduxUserId);
  console.log('Context User ID:', userId);
  console.log('Address:', address);

  // ✅ Determine which userId to use (priority: context > redux)
  const finalUserId = userId || reduxUserId;

  // ✅ Pre-fill form when user data is available
  useEffect(() => {
    if (user || finalUserId) {
      console.log('User data found, prefilling form...');
      prefillFormWithUserData();
      setLoading(false);
    } else {
      console.log('No user data found');
      setTimeout(() => {
        setLoading(false);
      }, 2000);
    }
  }, [user, finalUserId]);

  const prefillFormWithUserData = () => {
    console.log('Prefilling form with user data:', user);
    
    // Pre-fill station name with user's username
    if (user?.username) {
      setStationName(`${user.username}'s Charging Station`);
    } else if (user?.name) {
      setStationName(`${user.name}'s Charging Station`);
    } else {
      setStationName('My Charging Station');
    }
    
    // Pre-fill location with user's address if available
    if (address && address.length > 0) {
      const primaryAddress = address[0];
      if (primaryAddress.street || primaryAddress.city || primaryAddress.state) {
        const locationParts = [
          primaryAddress.street,
          primaryAddress.city,
          primaryAddress.state,
          primaryAddress.zipCode
        ].filter(Boolean);
        
        if (locationParts.length > 0) {
          setLocation(locationParts.join(', '));
        }
      }
    }
  };

  // ✅ Request location permission
  const requestLocationPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app needs access to your location to set franchise coordinates.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  };

  // ✅ Get current location
  const getCurrentLocation = () => {
    setGettingLocation(true);
    
    requestLocationPermission().then(granted => {
      if (granted) {
        Geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setLatitude(latitude.toString());
            setLongitude(longitude.toString());
            setGettingLocation(false);
            Alert.alert('Success', 'Location captured successfully!');
          },
          (error) => {
            console.log('Error getting location:', error);
            setGettingLocation(false);
            Alert.alert('Error', 'Failed to get current location. Please enter coordinates manually.');
          },
          { 
            enableHighAccuracy: true, 
            timeout: 15000, 
            maximumAge: 10000 
          }
        );
      } else {
        setGettingLocation(false);
        Alert.alert('Permission Denied', 'Location permission is required to get current coordinates.');
      }
    });
  };

  // ✅ Validate coordinates
  const validateCoordinates = (lat: string, lng: string) => {
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);
    
    if (isNaN(latNum) || isNaN(lngNum)) {
      return 'Please enter valid numeric coordinates';
    }
    
    if (latNum < -90 || latNum > 90) {
      return 'Latitude must be between -90 and 90';
    }
    
    if (lngNum < -180 || lngNum > 180) {
      return 'Longitude must be between -180 and 180';
    }
    
    return null;
  };

  const validateForm = () => {
    if (!stationName.trim()) {
      return 'Please enter station name';
    }
    if (!location.trim()) {
      return 'Please enter location';
    }
    if (!numberOfChargers.trim() || isNaN(Number(numberOfChargers)) || Number(numberOfChargers) <= 0) {
      return 'Please enter valid number of chargers';
    }
    if (!powerCapacity.trim()) {
      return 'Please enter power capacity';
    }
    if (!category.trim()) {
      return 'Please select category';
    }
    
    // Validate coordinates
    const coordError = validateCoordinates(latitude, longitude);
    if (coordError) {
      return coordError;
    }
    
    return null;
  };

  const handleSubmit = async () => {
    // Check if we have user data and userId
    if (!user || !finalUserId) {
      Alert.alert('Error', 'User data not available. Please try again later.');
      return;
    }

    const validationError = validateForm();
    if (validationError) {
      Alert.alert('Error', validationError);
      return;
    }

    setSubmitting(true);
    try {      
      // Prepare franchise data for API with userId from context
      const franchiseData = {
        category: category,
        franchiseName: user?.username || user?.name || "User Franchise",
        sitename: siteName.trim(),
        stationName: stationName.trim(),
        address: location.trim(),
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        mobileNumber: user?.mobileNumber || "",
        email: user?.email || "",
        status: false,
        user: {
          id: finalUserId // ✅ Using userId from app context
        }
      };
      
      console.log('Submitting franchise data to API:', franchiseData);
      
      // Call the API
      const result = await StationsService.requestFranchise(franchiseData);
      
      if (result.success) {
        console.log('Franchise submitted successfully:', result.data);
        
        // Create the new franchise object to pass to the list screen
        const newFranchise = {
          id: result.data.id || Date.now().toString(),
          name: franchiseData.stationName,
          location: franchiseData.address,
          active: 0,
          total: parseInt(numberOfChargers) || 0,
          chargerTypes: chargerTypes,
          powerCapacity: powerCapacity.trim(),
          status: 'pending',
          timestamp: new Date().toISOString(),
          image: require('../../assets/images/franchises/f1.png')
        };

        Alert.alert('Success', 'Franchise request submitted successfully!');
        
        // Navigate directly to franchises list with the new franchise data
        navigation.navigate(strings.franchises, {
          newFranchise: newFranchise
        });
      } else {
        throw new Error(result.message);
      }
      
    } catch (error) {
      console.log('Error submitting franchise:', error);
      Alert.alert('Error', error.message || 'Failed to submit franchise request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ✅ Get display user data from Redux
  const getDisplayUserData = () => {
    if (!user) {
      return {
        username: 'Not available',
        email: 'Not available',
        mobile: 'Not available',
        userId: finalUserId || 'Not available'
      };
    }

    return {
      username: user.username || user.name || 'N/A',
      email: user.email || 'N/A',
      mobile: user.mobileNumber || 'N/A',
      userId: finalUserId || 'N/A'
    };
  };

  const displayUser = getDisplayUserData();

  // Show loading while checking user data
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={pallette.primary} />
        <Text style={styles.loadingText}>Loading user data...</Text>
      </View>
    );
  }

  return (
    <RootScroll>
      <Header
        onback={() => navigation.goBack()}
        hastitle={true}
        onSkip={() => {}}
        skippable={false}
        title="Request Franchise"
      />
      
      {/* User Details Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>User Details</Text>
        {!user && (
          <View style={styles.warningContainer}>
            <Text style={styles.warningText}>User data not available. Some fields may not be pre-filled.</Text>
          </View>
        )}
        <View style={styles.userDetail}>
          <Text style={styles.label}>Username:</Text>
          <Text style={styles.value}>{displayUser.username}</Text>
        </View>
        <View style={styles.userDetail}>
          <Text style={styles.label}>Email:</Text>
          <Text style={styles.value}>{displayUser.email}</Text>
        </View>
        <View style={styles.userDetail}>
          <Text style={styles.label}>Mobile:</Text>
          <Text style={styles.value}>{displayUser.mobile}</Text>
        </View>
        <View style={styles.userDetail}>
          <Text style={styles.label}>User ID:</Text>
          <Text style={styles.value}>{displayUser.userId}</Text>
        </View>
      </View>

      {/* Franchise Details Form */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Franchise Details</Text>
        
        {/* Category Dropdown */}
        <Text style={styles.inputLabel}>Category *</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={category}
            onValueChange={(itemValue) => setCategory(itemValue)}
            style={styles.picker}
            dropdownIconColor={pallette.primary}
          >
            <Picker.Item label="Franchise" value="FRANCHISE" />
            <Picker.Item label="site" value="Site" />
            <Picker.Item label="Station" value="Station" />
          </Picker>
        </View>

        <Text style={styles.inputLabel}>Site Name *</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Enter your site name"
          value={siteName}
          onChangeText={setSiteName}
          placeholderTextColor={pallette.grey}
        />

        <Text style={styles.inputLabel}>Station Name *</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Enter your charging station name"
          value={stationName}
          onChangeText={setStationName}
          placeholderTextColor={pallette.grey}
        />

        <Text style={styles.inputLabel}>Location Address *</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          placeholder="Enter complete address location"
          value={location}
          onChangeText={setLocation}
          placeholderTextColor={pallette.grey}
          multiline
          numberOfLines={3}
        />

        {/* Coordinates Section */}
        <Text style={styles.inputLabel}>Coordinates *</Text>
        
        {/* Get Current Location Button */}
        <TouchableOpacity 
          style={styles.locationButton}
          onPress={getCurrentLocation}
          disabled={gettingLocation}
        >
          {gettingLocation ? (
            <ActivityIndicator size="small" color={pallette.white} />
          ) : (
            <Text style={styles.locationButtonText}>Get Current Location</Text>
          )}
        </TouchableOpacity>

        <View style={styles.coordinatesRow}>
          <View style={styles.coordinateColumn}>
            <Text style={styles.coordinateLabel}>Latitude</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g., 16.4375"
              value={latitude}
              onChangeText={setLatitude}
              keyboardType="numeric"
              placeholderTextColor={pallette.grey}
            />
          </View>
          <View style={styles.coordinateColumn}>
            <Text style={styles.coordinateLabel}>Longitude</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g., 81.7031"
              value={longitude}
              onChangeText={setLongitude}
              keyboardType="numeric"
              placeholderTextColor={pallette.grey}
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.column}>
            <Text style={styles.inputLabel}>No. Of Chargers *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g., 4"
              value={numberOfChargers}
              onChangeText={setNumberOfChargers}
              keyboardType="number-pad"
              placeholderTextColor={pallette.grey}
            />
          </View>
          <View style={styles.column}>
            <Text style={styles.inputLabel}>Charger Type</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={chargerTypes}
                onValueChange={(itemValue) => setChargerTypes(itemValue)}
                style={styles.picker}
                dropdownIconColor={pallette.primary}
              >
                <Picker.Item label="AC" value="AC" />
                <Picker.Item label="DC" value="DC" />
                <Picker.Item label="Both" value="BOTH" />
              </Picker>
            </View>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.column}>
            <Text style={styles.inputLabel}>Power Capacity *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g., 50 kW"
              value={powerCapacity}
              onChangeText={setPowerCapacity}
              placeholderTextColor={pallette.grey}
            />
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.submitButton, (!user || !finalUserId || submitting) && styles.disabledButton]} 
          onPress={handleSubmit}
          disabled={!user || !finalUserId || submitting}
        >
          {submitting ? (
            <ActivityIndicator size="small" color={pallette.white} />
          ) : (
            <Text style={styles.submitButtonText}>
              {(!user || !finalUserId) ? 'Waiting for User Data...' : 'Submit Request'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </RootScroll>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: pallette.white,
    borderRadius: w * 0.04,
    padding: w * 0.05,
    margin: w * 0.025,
    shadowColor: pallette.black,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: adjust(18),
    fontFamily: medium,
    color: pallette.black,
    marginBottom: h * 0.02,
  },
  userDetail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: h * 0.01,
  },
  label: {
    fontSize: adjust(14),
    color: pallette.grey,
    fontFamily: regular,
  },
  value: {
    fontSize: adjust(14),
    color: pallette.black,
    fontFamily: medium,
  },
  inputLabel: {
    fontSize: adjust(14),
    color: pallette.black,
    fontFamily: medium,
    marginBottom: h * 0.01,
    marginTop: h * 0.02,
  },
  coordinateLabel: {
    fontSize: adjust(12),
    color: pallette.black,
    fontFamily: regular,
    marginBottom: h * 0.005,
  },
  textInput: {
    borderWidth: 1,
    borderColor: pallette.grey,
    borderRadius: w * 0.02,
    padding: w * 0.04,
    fontSize: adjust(14),
    fontFamily: regular,
    color: pallette.black,
    backgroundColor: pallette.lightgrey,
  },
  textArea: {
    height: h * 0.1,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: pallette.grey,
    borderRadius: w * 0.02,
    overflow: 'hidden',
    backgroundColor: pallette.lightgrey,
    marginBottom: h * 0.01,
  },
  picker: {
    height: h * 0.06,
    color: pallette.black,
  },
  locationButton: {
    backgroundColor: pallette.primary,
    height: h * 0.05,
    borderRadius: w * 0.02,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: h * 0.02,
    flexDirection: 'row',
  },
  locationButtonText: {
    color: pallette.white,
    fontSize: adjust(12),
    fontFamily: medium,
  },
  coordinatesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: h * 0.02,
  },
  coordinateColumn: {
    flex: 0.48,
  },
  submitButton: {
    backgroundColor: pallette.primary,
    height: h * 0.065,
    borderRadius: w * 0.04,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: h * 0.03,
  },
  secondaryButton: {
    backgroundColor: pallette.white,
    borderWidth: 2,
    borderColor: pallette.primary,
    marginTop: h * 0.015,
  },
  disabledButton: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: pallette.white,
    fontSize: adjust(14),
    fontFamily: medium,
  },
  secondaryButtonText: {
    color: pallette.primary,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  column: {
    flex: 0.48,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: adjust(16),
    fontFamily: regular,
    color: pallette.grey,
    marginTop: 10,
  },
  warningContainer: {
    backgroundColor: pallette.lightYellow,
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  warningText: {
    fontSize: adjust(12),
    color: pallette.darkYellow,
    fontFamily: regular,
    textAlign: 'center',
  },
});

export default FranchiseRequestForm;