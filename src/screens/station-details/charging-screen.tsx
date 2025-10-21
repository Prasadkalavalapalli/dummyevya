import { StyleSheet } from 'react-native';
import React from 'react';
import RootScroll from '../../components/scroll-view';
import Header from '../../components/header-with-skip';
import ChargingStatus from './charging-status';
import BackArrow from '../../extra/backarrow'; // adjust path
import { useNavigation } from '@react-navigation/native';

const Charging = () => {
  const navigation=useNavigation();
  return (
    <RootScroll>
      <Header
        onback={() => navigation.goBack()} // You can leave empty if BackArrow is inside Header
        active={1}
        onSkip={() => {}}
        skippable={false}
        hastitle={true}
        title={'Charging'}

      />
      <ChargingStatus
        power={60}
        percentage={26}
        chargingTime={'00:12:16'}
        totalTime={'00:23:16'}
        cost={'12.00'}
        totalCost={'20.00'}
        units={12}
        totalUnits={23}
        speed={5.5}
        vehicleName={'Tata Curve EV'}
        vehicleNumber={'TS08EV9876'}
        onStopCharging={() => {}}
      />
    </RootScroll>
  );
};

export default Charging;

const styles = StyleSheet.create({});
