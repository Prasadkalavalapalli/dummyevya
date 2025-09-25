import {Alert, StyleSheet, Text, View} from 'react-native';
import React, {useRef, useState} from 'react';
import RootScroll from '../../components/scroll-view';
import {mainstyles} from '../../helpers/app-styles';
import {adjust} from '../../helpers/common-functions';
import {pallette} from '../../utils/pallette';
import {semibold} from '../../utils/fonts';
import {Camera, CameraType, CameraApi} from 'react-native-camera-kit';
import {h, w} from '../../constants/dimensions';

const Scan = () => {
  const cameraRef = useRef<CameraApi>(null);
  const [doScanBarcode, setDoScanBarcode] = useState(true);
  return (
    <RootScroll>
      <Camera
        style={styles.camera}
        ref={cameraRef}
        scanBarcode={true}
        onReadCode={event => Alert.alert('QR code found')}
        showFrame={true}
        laserColor={pallette.primary}
        frameColor={pallette.black}
      />
    </RootScroll>
  );
};

export default Scan;

const styles = StyleSheet.create({
  camera: {
    height: h,
    width: w,
  },
});
