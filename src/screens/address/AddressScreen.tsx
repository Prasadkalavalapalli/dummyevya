import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';

import { adjust } from '../../helpers/common-functions';
import { regular, semibold } from '../../utils/fonts';
import {h, w} from '../../constants/dimensions';
import {pallette} from '../../utils/pallette';
import RootScroll from '../../components/scroll-view';
import Header from '../../components/header-with-skip';
import Toast from 'react-native-toast-message';
import StationsService from '../../axios/Apis';
import { useAppContext } from '../../contexts/app-context';
import { getUserDetails } from '../../redux/AuthSlice';

const AddressScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();
  
  const { address: addresses } = useSelector((state: any) => state.auth);
  const { contextState } = useAppContext();
  const { userId } = contextState;
  
  console.log('Redux addresses:', addresses);

  // Use local state instead of route params
  const [existingAddress, setExistingAddress] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [addressType, setAddressType] = useState('home');
  
  // Address states for form
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('India');
  const [pincode, setPincode] = useState('');
  const [addressName, setAddressName] = useState('Home');
  const [loading, setLoading] = useState(false);
  const [currentMode, setCurrentMode] = useState('list');

  // Initialize form with existing address data
  useEffect(() => {
    console.log('Edit mode effect triggered:', { 
      existingAddress, 
      currentMode, 
      isEditMode,
      existingAddressId: existingAddress?.id 
    });
    
    if (existingAddress && currentMode === 'form') {
      console.log('Setting form data from existing address:', existingAddress);
      setAddress(existingAddress.address || '');
      setCity(existingAddress.city || '');
      setState(existingAddress.state || '');
      setCountry(existingAddress.country || 'India');
      setPincode(existingAddress.zipCode || existingAddress.pincode || '');
      setAddressName(existingAddress.addressName || (addressType === 'work' ? 'Work' : 'Home'));
    } else if (currentMode === 'form' && !isEditMode) {
      // Reset form for new address only when not in edit mode
      console.log('Resetting form for new address');
      setAddress('');
      setCity('');
      setState('');
      setCountry('India');
      setPincode('');
      setAddressName(addressType === 'work' ? 'Work' : 'Home');
    }
  }, [existingAddress, currentMode, isEditMode, addressType]);

  // Helper function to check if field has data
  const hasData = (field) => field && field.trim().length > 0;

  const validateAddress = () => {
    if (!address || address.trim().length === 0) {
      return 'Please enter your address';
    }
    if (!city || city.trim().length === 0) {
      return 'Please enter your city';
    }
    if (!state || state.trim().length === 0) {
      return 'Please enter your state';
    }
    if (!country || country.trim().length === 0) {
      return 'Please enter your country';
    }
    if (!pincode || pincode.length !== 6) {
      return 'Please enter a valid 6-digit pincode';
    }
    return null;
  };

  // Refresh addresses after API calls
  const refreshUserData = async () => {
    dispatch(getUserDetails(userId));
  };

  // SEPARATE FUNCTION FOR ADDING NEW ADDRESS
  const handleAddAddress = async () => {
    const validationError = validateAddress();
    if (validationError) {
      Toast.show({type: 'error', text1: validationError});
      return;
    }

    setLoading(true);
    try {
      const addressData = {
        userId: userId,
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        country: country.trim(),
        zipCode: pincode,
        addressName: addressName,
      };

      console.log('Adding new address:', addressData);

      const response = await StationsService.addAddress(userId, addressData);
      
      console.log('Add address response:', response);

      if (response.success || response.status === 'success') {
        Toast.show({
          type: 'success', 
          text1: 'Address saved successfully!'
        });

        await refreshUserData();

        setTimeout(() => {
          setCurrentMode('list');
          // Reset form state
          setAddress('');
          setCity('');
          setState('');
          setCountry('India');
          setPincode('');
          setAddressName('Home');
        }, 1500);
      } else {
        throw new Error(response.message || 'Failed to save address');
      }

    } catch (error) {
      console.log('Add address error:', error);
      Toast.show({
        type: 'error', 
        text1: error.response?.data?.message || error.message || 'Failed to save address. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  // SEPARATE FUNCTION FOR UPDATING ADDRESS
  const handleUpdateAddress = async () => {
    const validationError = validateAddress();
    if (validationError) {
      Toast.show({type: 'error', text1: validationError});
      return;
    }

    setLoading(true);
    try {
      const addressData = {
        userId: userId,
        id: existingAddress.id, // Use the existing address ID
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        country: country.trim(),
        zipCode: pincode,
        addressName: addressName,
      };

      console.log('Updating address with ID:', existingAddress.id, 'Data:', addressData);

      const response = await StationsService.updateUserDetails(addressData);
      
      console.log('Update address response:', response);

      if (response.success || response.status === 'success') {
        Toast.show({
          type: 'success', 
          text1: 'Address updated successfully!'
        });

        await refreshUserData();

        setTimeout(() => {
          setCurrentMode('list');
          setExistingAddress(null);
          setIsEditMode(false);
        }, 1500);
      } else {
        throw new Error(response.message || 'Failed to update address');
      }

    } catch (error) {
      console.log('Update address error:', error);
      Toast.show({
        type: 'error', 
        text1: error.response?.data?.message || error.message || 'Failed to update address. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  // MAIN SAVE FUNCTION - CALLS THE CORRECT FUNCTION BASED ON MODE
  const handleSaveAddress = () => {
    console.log('Save button clicked - Edit Mode:', isEditMode, 'Address ID:', existingAddress?.id);
    if (isEditMode && existingAddress?.id) {
      handleUpdateAddress();
    } else {
      handleAddAddress();
    }
  };

  const handleDeleteAddress = (addressId) => {
    Alert.alert(
      'Delete Address',
      'Are you sure you want to delete this address?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => deleteAddress(addressId)
        }
      ]
    );
  };

  const deleteAddress = async (addressId) => {
    try {
      setLoading(true);
      const response = await StationsService.deleteAddress(userId, addressId);
      
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Address deleted successfully!'
        });
        
        await refreshUserData();
      } else {
        throw new Error(response.message || 'Failed to delete address');
      }
    } catch (error) {
      console.log('Delete address error:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to delete address. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddressTypeChange = (type) => {
    setAddressName(type);
  };

  // FIXED: Enhanced edit button handler using local state
  const handleEditAddress = (item) => {
    console.log('Editing address with ID:', item.id, 'Data:', item);
    
    // Set the address to edit in local state
    setExistingAddress(item);
    setIsEditMode(true);
    setAddressType(item.addressName === 'Work' ? 'work' : 'home');
    
    // Set the form data immediately
    setAddress(item.address || '');
    setCity(item.city || '');
    setState(item.state || '');
    setCountry(item.country || 'India');
    setPincode(item.zipCode || item.pincode || '');
    setAddressName(item.addressName || 'Home');
    
    // Switch to form mode
    setCurrentMode('form');
    
    console.log('Edit mode set - should update form with address data');
  };

  // Function to add new address
  const handleAddNewAddress = () => {
    console.log('Adding new address');
    setExistingAddress(null);
    setIsEditMode(false);
    setAddressType('home');
    setAddress('');
    setCity('');
    setState('');
    setCountry('India');
    setPincode('');
    setAddressName('Home');
    setCurrentMode('form');
  };

  const renderAddressItem = ({ item }) => (
    <View style={styles.addressCard}>
      <View style={styles.addressHeader}>
        <Text style={styles.addressType}>
          {item.addressName || 'Home'}
        </Text>
        <View style={styles.addressActions}>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => handleEditAddress(item)}
          >
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={() => handleDeleteAddress(item.id)}
          >
            <Text style={styles.deleteButtonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <Text style={styles.addressText}>{item.address}</Text>
      <View style={styles.addressDetails}>
        <Text style={styles.addressDetail}>
          {[item.city, item.state, item.country].filter(Boolean).join(', ')}
        </Text>
        {item.zipCode && (
          <Text style={styles.addressDetail}>Pincode: {item.zipCode}</Text>
        )}
      </View>
    </View>
  );

  const renderEmptyAddresses = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No addresses saved yet</Text>
      <Text style={styles.emptySubText}>
        Add your first address to get started
      </Text>
    </View>
  );

  const renderForm = () => (
    <View style={styles.container}>
      {/* Enhanced Debug info */}

      {/* Address Type Selection */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Address Type</Text>
        <View style={styles.addressTypeContainer}>
          <TouchableOpacity
            style={[
              styles.addressTypeButton,
              addressName === 'Home' && styles.addressTypeButtonActive
            ]}
            onPress={() => handleAddressTypeChange('Home')}
          >
            <Text style={[
              styles.addressTypeText,
              addressName === 'Home' && styles.addressTypeTextActive
            ]}>
              Home
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.addressTypeButton,
              addressName === 'Work' && styles.addressTypeButtonActive
            ]}
            onPress={() => handleAddressTypeChange('Work')}
          >
            <Text style={[
              styles.addressTypeText,
              addressName === 'Work' && styles.addressTypeTextActive
            ]}>
              Work
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Complete Address</Text>
        <TextInput
          placeholder="Enter your complete address"
          placeholderTextColor={pallette.grey}
          style={[
            styles.input,
            styles.multilineInput,
            hasData(address) && styles.inputWithData
          ]}
          value={address}
          onChangeText={setAddress}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />
      </View>

      <View style={styles.row}>
        <View style={[styles.inputContainer, styles.flex1, styles.rightMargin]}>
          <Text style={styles.label}>City</Text>
          <TextInput
            placeholder="Enter city"
            placeholderTextColor={pallette.grey}
            style={[
              styles.input,
              hasData(city) && styles.inputWithData
            ]}
            value={city}
            onChangeText={setCity}
          />
        </View>

        <View style={[styles.inputContainer, styles.flex1]}>
          <Text style={styles.label}>State</Text>
          <TextInput
            placeholder="Enter state"
            placeholderTextColor={pallette.grey}
            style={[
              styles.input,
              hasData(state) && styles.inputWithData
            ]}
            value={state}
            onChangeText={setState}
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={[styles.inputContainer, styles.flex1, styles.rightMargin]}>
          <Text style={styles.label}>Country</Text>
          <TextInput
            placeholder="Enter country"
            placeholderTextColor={pallette.grey}
            style={[
              styles.input,
              hasData(country) && styles.inputWithData
            ]}
            value={country}
            onChangeText={setCountry}
          />
        </View>

        <View style={[styles.inputContainer, styles.flex1]}>
          <Text style={styles.label}>Pincode</Text>
          <TextInput
            placeholder="6-digit pincode"
            placeholderTextColor={pallette.grey}
            style={[
              styles.input,
              hasData(pincode) && styles.inputWithData
            ]}
            value={pincode}
            onChangeText={setPincode}
            keyboardType="number-pad"
            maxLength={6}
          />
        </View>
      </View>

      <TouchableOpacity
        onPress={handleSaveAddress}
        disabled={loading}
        style={[styles.saveButton, loading && styles.disabledButton]}>
        {loading ? (
          <ActivityIndicator color={pallette.white} size="small" />
        ) : (
          <Text style={styles.saveButtonText}>
            {isEditMode ? 'Update Address' : 'Save Address'}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => {
          setCurrentMode('list');
          setExistingAddress(null);
          setIsEditMode(false);
        }}
        style={styles.backButton}>
        <Text style={styles.backButtonText}>Back to Address List</Text>
      </TouchableOpacity>
    </View>
  );

  const renderList = () => (
    <View style={styles.container}>
      <View style={styles.listHeader}>
        <Text style={styles.title}>My Addresses</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={handleAddNewAddress}
        >
          <Text style={styles.addButtonText}>+ Add New</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={addresses}
        renderItem={renderAddressItem}
        keyExtractor={(item) => item.id?.toString()}
        ListEmptyComponent={renderEmptyAddresses}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );

  return (
    <RootScroll>
      <Header
        onback={() => {
          if (currentMode === 'form') {
            setCurrentMode('list');
            setExistingAddress(null);
            setIsEditMode(false);
          } else {
            navigation.goBack();
          }
        }}
        active={1}
        onSkip={() => {}}
        skippable={false}
        hastitle={true}
        title={currentMode === 'list' ? 'My Addresses' : (isEditMode ? 'Edit Address' : 'Add Address')}
      />
      
      {currentMode === 'list' ? renderList() : renderForm()}
      
      <Toast position="top" visibilityTime={3000} />
    </RootScroll>
  );
};

// ... your styles remain exactly the same ...

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: pallette.white,
  },
  title: {
    fontSize: adjust(24),
    color: pallette.black,
    fontFamily: semibold,
    textAlign: 'center',
    marginBottom: 30,
    marginTop: 10,
  },
  // Debug styles
  debugContainer: {
    backgroundColor: '#f0f0f0',
    padding: 8,
    borderRadius: 4,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: pallette.primary,
  },
  debugText: {
    fontSize: adjust(10),
    color: pallette.grey,
    fontFamily: regular,
  },
  // ... rest of your styles remain exactly the same
  inputContainer: {
    marginVertical: h * 0.015,
  },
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
    borderColor: pallette.lightgrey,
    backgroundColor: pallette.lightgrey,
    borderWidth: 1,
  },
  inputWithData: {
    borderColor: pallette.primary,
    backgroundColor: pallette.white,
  },
  multilineInput: {
    height: h * 0.12,
    textAlignVertical: 'top',
  },
  saveButton: {
    height: h * 0.065,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: w * 0.04,
    marginVertical: h * 0.02,
    backgroundColor: pallette.primary,
  },
  disabledButton: {
    backgroundColor: pallette.grey,
    opacity: 0.6,
  },
  saveButtonText: {
    color: pallette.white,
    fontSize: adjust(12),
    fontFamily: regular,
  },
  backButton: {
    height: h * 0.065,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: w * 0.04,
    marginVertical: h * 0.01,
    backgroundColor: pallette.mediumgrey,
  },
  backButtonText: {
    color: pallette.black,
    fontSize: adjust(12),
    fontFamily: regular,
  },
  // Address Type Styles
  addressTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  addressTypeButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: pallette.lightgrey,
    borderRadius: 8,
    marginHorizontal: 5,
    backgroundColor: pallette.white,
  },
  addressTypeButtonActive: {
    borderColor: pallette.primary,
    backgroundColor: pallette.primary + '20',
  },
  addressTypeText: {
    fontSize: adjust(14),
    fontFamily: regular,
    color: pallette.black,
  },
  addressTypeTextActive: {
    color: pallette.primary,
    fontFamily: semibold,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  flex1: {
    flex: 1,
  },
  rightMargin: {
    marginRight: 10,
  },
  // List Styles
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  addButton: {
    backgroundColor: pallette.primary,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: pallette.white,
    fontSize: adjust(12),
    fontFamily: semibold,
  },
  listContainer: {
    paddingBottom: 20,
  },
  addressCard: {
    backgroundColor: pallette.white,
    borderWidth: 1,
    borderColor: pallette.lightgrey,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: pallette.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  addressType: {
    fontSize: adjust(16),
    fontFamily: semibold,
    color: pallette.primary,
  },
  addressActions: {
    flexDirection: 'row',
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: pallette.primary + '20',
    borderRadius: 6,
    marginRight: 8,
  },
  editButtonText: {
    color: pallette.primary,
    fontSize: adjust(12),
    fontFamily: regular,
  },
  deleteButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: pallette.red+ '20',
    borderRadius: 6,
  },
  deleteButtonText: {
    color: pallette.red,
    fontSize: adjust(12),
    fontFamily: regular,
  },
  addressText: {
    fontSize: adjust(14),
    fontFamily: regular,
    color: pallette.black,
    marginBottom: 8,
    lineHeight: 20,
  },
  addressDetails: {
    borderTopWidth: 1,
    borderTopColor: pallette.lightgrey,
    paddingTop: 8,
  },
  addressDetail: {
    fontSize: adjust(12),
    fontFamily: regular,
    color: pallette.grey,
    marginBottom: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: adjust(16),
    fontFamily: semibold,
    color: pallette.grey,
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: adjust(14),
    fontFamily: regular,
    color: pallette.grey,
    textAlign: 'center',
  },
});

export default AddressScreen;