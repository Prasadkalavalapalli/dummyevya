import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useState} from 'react';
import RootScroll from '../../components/scroll-view';
import Header from '../../components/header-with-skip';
import {adjust, nav} from '../../helpers/common-functions';
import {pallette} from '../../utils/pallette';
import {bold, medium, regular, semibold} from '../../utils/fonts';
import {h, w} from '../../constants/dimensions';
import {RadioButton, TextInputProps} from 'react-native-paper';
import strings from '../../utils/strings';

interface InputProps extends TextInputProps {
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
  ...props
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
      {...props}
    />
  </View>
);

const RequestFranchise = ({navigation}: any) => {
  const [contact, setContact] = useState('');
  const [selected, setSelected] = useState('');
  const locations = [
    'Shopping Mall',
    'Parking Area',
    'Park',
    'Restaurant',
    'Apartments',
    'Office',
    'Other',
  ];
  const franchises = [
    {
      image: require('../../assets/images/franchises/f1.png'),
      name: 'Evya PC EVX1',
      location: 'Panjagutta Metro',
      active: '3',
      total: '4'
    },
    {
      image: require('../../assets/images/franchises/f2.png'),
      name: 'Evya PC EVX1',
      location: 'My Parking',
      active: '3',
      total: '4'
    },
    {
      image: require('../../assets/images/franchises/f3.png'),
      name: 'Evya PC EVX1',
      location: 'Medical Store',
      active: '3',
      total: '4'
    },
  ]
  return (
    <RootScroll>
      <Header
        onback={() => navigation.goBack()}
        active={1}
        onSkip={() => {}}
        skippable={false}
        hastitle={true}
        title={'Request Franchise'}
      />
      <>
        <View style={styles.inputContainer}>
          <Text style={styles.label}>{`Location`}</Text>
          <TouchableOpacity style={styles.selectModelButton}>
            <Text style={styles.selectModelButtonText}>{`Select`}</Text>
            <Image
              source={require('../../assets/images/icons/right.png')}
              style={styles.icon}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.inputContainer}>
          <Text style={styles.label}>{`Location Type`}</Text>
          <View style={styles.selectTypeContainer}>

          {locations.map((location, index) => (
            <TouchableOpacity style={styles.selectType}>
              <RadioButton color={pallette.primary} uncheckedColor={pallette.mediumgrey} status={selected == location ? 'checked' : 'unchecked'} onPress={() => setSelected(location)} value={location} />
              <Text style={styles.selectModelButtonText}>{location}</Text>
            </TouchableOpacity>
          ))}
          </View>
        </View>
        <InputField
          label="Contact Number"
          value={contact}
          onValueChange={setContact}
        />
      </>
      <TouchableOpacity onPress={() => nav(navigation, strings.franchises, {franchises})} style={styles.button}>
        <Text style={styles.buttonText}>{`Request`}</Text>
      </TouchableOpacity>
    </RootScroll>
  );
};

export default RequestFranchise;

const styles = StyleSheet.create({
  imageContainer: {
    height: h * 0.4,
    width: w * 0.6,
    alignSelf: 'center',
    marginTop: h * 0.05,
  },
  image: {
    height: '100%',
    width: '100%',
    resizeMode: 'contain',
  },
  textContainer: {
    width: w * 0.8,
    alignSelf: 'center',
  },
  heading: {
    fontSize: adjust(22),
    color: pallette.black,
    fontFamily: bold,
    textAlign: 'center',
  },
  subHeading: {
    fontSize: adjust(14),
    color: pallette.grey,
    fontFamily: medium,
    textAlign: 'center',
  },
  button: {
    height: h * 0.065,
    width: w * 0.9,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: w * 0.04,
    marginVertical: h * 0.02,
    backgroundColor: pallette.primary,
  },
  buttonText: {
    color: pallette.white,
    fontSize: adjust(12),
    fontFamily: regular,
  },
  inputContainer: {
    marginVertical: h * 0.015,
    paddingHorizontal: w * 0.03,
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
    borderColor: pallette.primary,
    backgroundColor: pallette.lightgrey,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  icon: {
    height: h * 0.02,
    width: h * 0.02,
    resizeMode: 'contain',
  },
  selectModelButton: {
    height: h * 0.065,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: w * 0.04,
    backgroundColor: pallette.lightgrey,
    paddingHorizontal: w * 0.04,
  },
  selectModelButtonText: {
    color: pallette.grey,
    fontSize: adjust(12),
    fontFamily: regular,
  },
  selectTypeContainer: {
    backgroundColor: pallette.lightgrey,
    paddingVertical: w * 0.04,
    gap: h * 0.01,
    borderRadius: w * 0.04
  },
  selectType: {
    // padding: w * 0.04,
    flexDirection: 'row',
    alignItems: 'center',
    // borderRadius: w * 0.04,
    // backgroundColor: pallette.lightgrey,
    paddingHorizontal: w * 0.04,
  },
});
