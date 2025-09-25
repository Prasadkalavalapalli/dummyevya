import {PixelRatio, Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {w} from '../constants/dimensions';
import DeviceInfo from 'react-native-device-info';
const scale = w / 320;

const adjust = (size: number) => {
  const newSize = size * scale;
  if (Platform.OS === 'ios') {
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  } else {
    return Math.round(PixelRatio.roundToNearestPixel(newSize)) - 2;
  }
};

const saveData = async (key: string, value: any) => {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(key, jsonValue);
  } catch (e) {
    // saving error
  }
};

const getData = async (key: string) => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue != null ? JSON.parse(jsonValue) : undefined;
  } catch (e) {
    // error reading value
    return undefined;
  }
};

const storeValue = async (key: string, value: any) => {
  try {
    await AsyncStorage.setItem(key, value);
  } catch (e) {
    // saving error
  }
};

const getValue = async (key: string) => {
  try {
    const value = await AsyncStorage.getItem(key);
    return value != null ? value : undefined;
  } catch (e) {
    // error reading value
    return undefined;
  }
};

const nav = (navigation: any, route?: string, params?: any) => {
  const {navigate, goBack} = navigation;
  route ? navigate(route, params) : goBack();
};


const getDeviceDetails = async () => {
  const deviceId = await DeviceInfo.getUniqueId();
  const osVersion = DeviceInfo.getSystemVersion();
  const appVersion = DeviceInfo.getVersion();

  const details = {
    deviceId,
    deviceType: Platform.OS,
    osVersion,
    appVersion,
  };
  return details;
};


export {adjust, getData, getValue, saveData, storeValue, nav, getDeviceDetails};
