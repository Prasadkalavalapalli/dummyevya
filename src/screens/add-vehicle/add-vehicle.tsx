import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Modal,
  Alert,
} from 'react-native';
import { h, w } from '../../constants/dimensions';
import { pallette } from '../../utils/pallette';
import { adjust, nav } from '../../helpers/common-functions';
import { regular, semibold } from '../../utils/fonts';
import strings from '../../utils/strings';
import axios from 'axios';
import { AppContext } from '../../contexts/app-context';
import BackArrow from '../../extra/backarrow';
import { useDispatch, useSelector } from 'react-redux';
import { getUserDetails } from '../../redux/AuthSlice';

// Scroll wrapper
const RootScroll: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
    {children}
  </ScrollView>
);

// Input field
interface InputProps {
  label: string;
  value: string;
  placeholder?: string;
  hasicon?: boolean;
  onValueChange: (val: string) => void;
}
const InputField: React.FC<InputProps> = ({
  label,
  value,
  placeholder,
  hasicon,
  onValueChange,
}) => (
  <View style={styles.inputContainer}>
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      {hasicon && (
        <TouchableOpacity>
          <Image
            source={require('../../assets/images/icons/info.png')}
            style={styles.icon}
          />
        </TouchableOpacity>
      )}
    </View>
    <TextInput
      placeholder={placeholder || label}
      placeholderTextColor={pallette.grey}
      style={styles.input}
      value={value}
      onChangeText={onValueChange}
    />
  </View>
);

const AddVehicleScreen: React.FC<any> = ({ navigation, route }) => {
  const { from } = route?.params || '';
  const context = useContext(AppContext);
 const dispatch=useDispatch();
const { vehicles } = useSelector((state: any) => state.auth);
console.log(vehicles);
 const saveAll = vehicles;
  const [active, setActive] = useState(from === 'vehicles' ? 1 : 0);
  const [skip, setSkip] = useState(from === 'vehicles' ? false : true);
  const [title, setTitle] = useState('Add Vehicle');
  const [rc, setRc] = useState('');
  const [vin, setVin] = useState('');
  const [nickname, setNickname] = useState('');
  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState<any>(null);
  const [model, setModel] = useState<any>(null);
  const [year, setYear] = useState<number | null>(null);
  const [brands, setBrands] = useState([]);
  const [filteredBrands, setFilteredBrands] = useState([]);
  const [models, setModels] = useState([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [vinUsed, setVinUsed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showBatteryPopup, setShowBatteryPopup] = useState(false);
  const [vinDecoding, setVinDecoding] = useState(false);

  useEffect(() => {
    fetchBrands();
  }, []);

  useEffect(() => {
    if (search) {
      const filtered = brands.filter((item: any) =>
        item.brandName.toLowerCase().includes(search.toLowerCase())
      );
      setFilteredBrands(filtered);
    } else {
      setFilteredBrands(brands);
    }
  }, [search, brands]);

  const fetchBrands = async () => {
    try {
      const res = await axios.get(`https://backend.chargeevya.com/api/mobile/evBrand`);
      if (res?.data?.success) {
        setBrands(res.data.data);
        setFilteredBrands(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching brands', err);
    }
  };

  const decodeVin = async (vinNumber: string) => {
    if (vinNumber.length !== 17) return;
    try {
      setVinDecoding(true);
      setLoadingModels(true);
      const res = await axios.get(
        `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVin/${vinNumber}?format=json`
      );
      if (res?.data?.Results) {
        const results = res.data.Results;
        const make = results.find((r: any) => r.Variable === 'Make')?.Value || '';
        const modelValue = results.find((r: any) => r.Variable === 'Model')?.Value || '';
        const yearValue = results.find((r: any) => r.Variable === 'Model Year')?.Value || '';

        if (make) {
          const foundBrand = brands.find((b: any) =>
            b.brandName.toLowerCase().includes(make.toLowerCase())
          );
          if (foundBrand) {
            setBrand(foundBrand);
            setModels(foundBrand.models || []);
          } else setBrand({ brandName: make });
        }

        if (modelValue) setModel({ modelName: modelValue });
        if (yearValue) setYear(Number(yearValue) || null);

        setVinUsed(true);
        Alert.alert('Success', 'Vehicle details auto-filled from VIN');
      }
    } catch (err) {
      console.error('Error decoding VIN', err);
      Alert.alert('Error', 'Failed to decode VIN. Please try manual selection.');
    } finally {
      setVinDecoding(false);
      setLoadingModels(false);
    }
  };

  const handleContinue = (toIndex: number, item?: any) => {
    setActive(toIndex);
    setSkip(false);
    if (toIndex === 3 && item) {
      setBrand(item);
      setModel(null);
      setModels(item.models || []);
      setVinUsed(false);
    }
    if (toIndex === 1 && item) setModel(item);
    setTitle(toIndex === 1 ? 'Add Vehicle' : toIndex === 2 ? 'Select Make' : 'Select Model');
  };

  const addVehicle = async () => {
    try {
      setLoading(true);
      const userId = context?.contextState?.userId;
      if (!userId) {
        Alert.alert('Error', 'User not found. Please login again.');
        return;
      }
      const obj = {
        userId,
        connectorType: 'Type2',
        vehicleType: 'Electric Car',
        description: nickname || '',
        make: brand?.brandName || '',
        model: model?.modelName || model?.model || '',
        year: year ? year.toString() : '',
        registrationNo: rc || '',
        vin: vin || '',
      };
      if (!obj.make || !obj.model || !obj.year) {
        Alert.alert('Error', 'Please provide Make, Model, and Year before continuing.');
        return;
      }

      const response = await axios.post(`https://backend.chargeevya.com/api/mobile/addEV`, obj);
      if (response?.data?.success) {
        Alert.alert('Success', 'EV Added Successfully', [
          { text: 'Ok', onPress: () => getVehicles() },
        ]);
      } else {
        Alert.alert('Error', response?.data?.message || 'Failed to add vehicle');
      }
    } catch (err: any) {
      console.error('Error adding vehicle', err);
      Alert.alert('Error', err.response?.data?.message || 'Failed to add vehicle. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getVehicles = async () => {
    try {
      const userId = context?.contextState?.userId;
      if (!userId) return;
      const [evRes] = await Promise.all([
        // axios.get(`https://backend.chargeevya.com/api/mobile/myEV/${userId}`),
        // axios.get(`https://backend.chargeevya.com/api/mobile/userDetails/${userId}`),
        dispatch(getUserDetails(userId))
      ]);
      if (evRes) {
        // saveAll(evRes.data.data, userRes.data.data);
        from === 'vehicles' ? navigation.goBack() : nav(navigation, strings.app);
      }
    } catch (err) {
      console.error('Error fetching vehicles', err);
    }
  };

  const allowManualSelection = () => {
    setVinUsed(false);
    setBrand(null);
    setModel(null);
    setYear(null);
    Alert.alert('Manual Selection', 'You can now manually select make and model');
  };

  const getBrandName = () => vinUsed && brand ? brand.brandName : brand?.brandName || 'Select Make';
  const getModelName = () => vinUsed && model ? model.modelName || model.model : model?.modelName || model?.model || 'Select Model';

  const BatteryPopup = () => (
    <Modal
      visible={showBatteryPopup}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowBatteryPopup(false)}
    >
      <View style={styles.popupContainer}>
        <View style={styles.popupContent}>
          <Text style={styles.popupTitle}>VIN Information</Text>
          <Image
            source={require('../../assets/images/home/vindetails.png')}
            style={styles.batteryImage}
            resizeMode="contain"
          />
          <TouchableOpacity
            style={styles.popupButton}
            onPress={() => setShowBatteryPopup(false)}
          >
            <Text style={styles.popupButtonText}>Got it</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={{ flex: 1, backgroundColor: pallette.white }}>
      {/* Sticky Header */}
      <View style={styles.stickyHeader}>
        <BackArrow
          onPress={() => {
            if (active > 1) {
              setActive(1);
              setTitle('Add Vehicle');
            } else {
              navigation.goBack();
            }
          }}
        />
        <Text style={styles.stickyTitle}>{title}</Text>
      </View>

      {/* Scrollable Content */}
      <RootScroll>
        <View style={styles.container}>
          {active === 0 && (
            <>
              <Text style={[styles.title, { marginTop: 20 }]}>
                Enhance your experience by adding your vehicles
              </Text>
              <Image
                source={require('../../assets/images/account/addvehicle.png')}
                style={styles.avatar}
              />
            </>
          )}

          {active === 1 && (
            <>
              <View style={styles.inputContainer}>
                <View style={styles.row}>
                  <Text style={styles.label}>VIN Number</Text>
                  <TouchableOpacity onPress={() => setShowBatteryPopup(true)}>
                    <Image
                      source={require('../../assets/images/icons/info.png')}
                      style={styles.icon}
                    />
                  </TouchableOpacity>
                </View>
                <TextInput
                  placeholder="Enter 17-digit VIN"
                  placeholderTextColor={pallette.grey}
                  style={styles.input}
                  value={vin}
                  onChangeText={(val) => {
                    setVin(val);
                    if (val.length === 17) decodeVin(val);
                    else if (val.length === 0) setVinUsed(false);
                  }}
                  maxLength={17}
                />
                {vinDecoding && (
                  <View style={styles.loaderContainer}>
                    <ActivityIndicator size="small" color={pallette.primary} />
                    <Text style={styles.loaderText}>Decoding VIN...</Text>
                  </View>
                )}
              </View>
              <BatteryPopup />

              {vinUsed && (
                <TouchableOpacity
                  onPress={allowManualSelection}
                  style={styles.manualSelectionButton}
                >
                  <Text style={styles.manualSelectionText}>
                    Want to manually select make/model instead?
                  </Text>
                </TouchableOpacity>
              )}

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Select Make & Model</Text>
                <TouchableOpacity
                  onPress={() => handleContinue(2)}
                  style={styles.selectModelButton}
                  disabled={vinUsed}
                >
                  <Text style={[styles.selectModelButtonText, !brand && { color: pallette.grey }]}>
                    {getBrandName()}
                  </Text>
                  <Image
                    source={require('../../assets/images/icons/right.png')}
                    style={[styles.icon, vinUsed && { opacity: 0.3 }]}
                  />
                </TouchableOpacity>

                {brand && (
                  <TouchableOpacity
                    onPress={() => handleContinue(3)}
                    style={[styles.selectModelButton, { marginTop: 10 }]}
                    disabled={vinUsed || !brand.models || brand.models.length === 0}
                  >
                    <Text style={[styles.selectModelButtonText, !model && { color: pallette.grey }]}>
                      {getModelName()}
                    </Text>
                    <Image
                      source={require('../../assets/images/icons/right.png')}
                      style={[styles.icon, (vinUsed || !brand.models || brand.models.length === 0) && { opacity: 0.3 }]}
                    />
                  </TouchableOpacity>
                )}
              </View>

              <InputField label="Registration Number" value={rc} onValueChange={setRc} />
              <InputField label="Description" value={nickname} onValueChange={setNickname} placeholder="e.g., My Tesla Model 3" />
              <InputField
                label="Year"
                value={year ? year.toString() : ''}
                onValueChange={(val) => setYear(Number(val) || null)}
                placeholder="Enter Year"
              />
            </>
          )}

          {/* Brand Search */}
          {active === 2 && (
            <>
              <TextInput
                placeholder="Search for make"
                placeholderTextColor={pallette.grey}
                style={styles.input}
                value={search}
                onChangeText={setSearch}
              />
              {filteredBrands.map((Item: any, index: number) => (
                <View key={index} style={styles.inputContainer}>
                  <TouchableOpacity onPress={() => handleContinue(3, Item)} style={styles.selectModelButton}>
                    <Text style={styles.selectModelButtonText}>{Item?.brandName}</Text>
                    <Image source={require('../../assets/images/icons/right.png')} style={styles.icon} />
                  </TouchableOpacity>
                </View>
              ))}
            </>
          )}

          {/* Model Selection */}
          {active === 3 && (
            <>
              <Text style={[styles.label, { marginBottom: 10 }]}>
                Select a model for {brand?.brandName}
              </Text>
              {loadingModels ? (
                <View style={styles.loaderContainer}>
                  <ActivityIndicator size="small" color={pallette.primary} />
                  <Text style={styles.loaderText}>Loading models...</Text>
                </View>
              ) : (
                models.map((Item: any, index: number) => (
                  <View key={index} style={styles.inputContainer}>
                    <TouchableOpacity onPress={() => handleContinue(1, Item)} style={styles.selectModelButton}>
                      <Text style={styles.selectModelButtonText}>{Item?.model || Item?.modelName}</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
              {models.length === 0 && (
                <Text style={[styles.selectModelButtonText, { textAlign: 'center', marginTop: 20 }]}>
                  No models available for this brand
                </Text>
              )}
            </>
          )}

          {/* Add Vehicle Button */}
          {active !== 2 && active !== 3 && (
            <TouchableOpacity
              disabled={(active === 1 && (!brand || !model || !year)) || loading}
              onPress={() => (active === 0 ? handleContinue(1) : addVehicle())}
              style={[styles.otpButton, { backgroundColor: active === 1 && (!brand || !model || !year) ? pallette.mediumgrey : pallette.primary }]}
            >
              {loading ? <ActivityIndicator color={pallette.white} /> : <Text style={styles.otpButtonText}>{active === 0 ? 'Continue' : 'Add Vehicle'}</Text>}
            </TouchableOpacity>
          )}
        </View>
      </RootScroll>
    </View>
  );
};

const styles = StyleSheet.create({
  scrollView: { backgroundColor: pallette.white },
  container: { padding: 20, backgroundColor: pallette.white, minHeight: h },
  title: { fontSize: adjust(30), color: pallette.black, fontFamily: semibold, textAlign: 'center' },
  avatar: { width: w * 0.5, height: h * 0.5, alignSelf: 'center', resizeMode: 'contain' },
  otpButton: { height: h * 0.065, justifyContent: 'center', alignItems: 'center', borderRadius: w * 0.04, marginVertical: h * 0.02 },
  otpButtonText: { color: pallette.white, fontSize: adjust(12), fontFamily: regular },
  inputContainer: { marginVertical: h * 0.015, backgroundColor: pallette.white },
  label: { color: pallette.black, fontSize: adjust(12), fontFamily: semibold, marginBottom: 5 },
  input: { height: h * 0.06, paddingVertical: h * 0.01, paddingHorizontal: w * 0.04, borderRadius: w * 0.04, color: pallette.black, fontSize: adjust(14), fontFamily: regular, borderWidth: 1, borderColor: pallette.lightgrey, backgroundColor: pallette.lightgrey },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: pallette.white },
  icon: { height: h * 0.02, width: h * 0.02, resizeMode: 'contain', tintColor: pallette.grey },
  selectModelButton: { height: h * 0.065, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderRadius: w * 0.04, backgroundColor: pallette.lightgrey, paddingHorizontal: w * 0.04, borderWidth: 1, borderColor: pallette.lightgrey },
  selectModelButtonText: { color: pallette.black, fontSize: adjust(12), fontFamily: regular },
  manualSelectionButton: { padding: 10, backgroundColor: pallette.lightgrey, borderRadius: 5, marginBottom: 15, alignItems: 'center', borderWidth: 1, borderColor: pallette.lightgrey },
  manualSelectionText: { color: pallette.primary, fontSize: adjust(12), fontFamily: regular },
  loaderContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 10, backgroundColor: pallette.white },
  loaderText: { marginLeft: 10, color: pallette.grey, fontSize: adjust(12), fontFamily: regular },
  popupContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.5)', padding: 20 },
  popupContent: { backgroundColor: 'white', borderRadius: 15, padding: 20, alignItems: 'center', width: '90%', maxWidth: 400 },
  popupTitle: { fontSize: adjust(18), fontFamily: semibold, color: pallette.black, marginBottom: 15, textAlign: 'center' },
  batteryImage: { width: 320, height: 420, marginVertical: 10 },
  popupButton: { backgroundColor: pallette.primary, paddingVertical: 12, paddingHorizontal: 30, borderRadius: 25, marginTop: 10 },
  popupButtonText: { color: 'white', fontSize: adjust(14), fontFamily: semibold },

  // Sticky header
  stickyHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: pallette.white, borderBottomWidth: 1, borderBottomColor: pallette.lightgrey, zIndex: 10 },
  stickyTitle: { fontSize: adjust(20), fontFamily: semibold, color: pallette.black, marginLeft: 10 },
});

export default AddVehicleScreen;
