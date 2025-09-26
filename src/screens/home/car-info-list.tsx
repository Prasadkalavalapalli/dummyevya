import {FlatList, StyleSheet, View, TouchableOpacity, Text} from 'react-native';
import React, {useRef} from 'react';
import CarInfo from './car-info';
import {h, w} from '../../constants/dimensions';
import {pallette} from '../../utils/pallette';
import { nav } from '../../helpers/common-functions';
import strings from '../../utils/strings';

const CarList = ({
  vehicles,
  active,
  setActive,
  navigation
}: {
  vehicles: any;
  active: any;
  setActive: any;
  navigation: any
}) => {
  const flatListRef = useRef(null);
  
  // Add a dummy item at the end for the "+ Add" card
  const extendedVehicles = [...vehicles, {isAddCard: true}];

  return (
    <>
      <FlatList
        ref={flatListRef}
        data={extendedVehicles}
        renderItem={({item, index}) => {
          if (item.isAddCard) {
            return (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {flatListRef.current?.scrollToIndex({ index: 0, animated: true }),nav(navigation, strings.addvehicle,{from: 'vehicles'})}}
                style={styles.addCard}>
                <Text style={styles.addCardText}>+ Add Vehicle</Text>
              </TouchableOpacity>
            );
          }
          return <CarInfo info={item} />;
        }}
        keyExtractor={(item, index) => index.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled
        onMomentumScrollEnd={event => {
          const newIndex = Math.round(
            event.nativeEvent.contentOffset.x /
              event.nativeEvent.layoutMeasurement.width,
          );
          setActive(newIndex);
        }}
        initialNumToRender={1}
      />

      <View style={styles.row}>
        {vehicles.map((_: any, index: number) => (
          <View
            key={index}
            style={{
              height: 5,
              width: index == active ? w * 0.04 : 5,
              borderRadius: 5,
              backgroundColor:
                index == active ? pallette.primary : pallette.grey,
              marginHorizontal: w * 0.01,
            }}
          />
        ))}
      </View>
    </>
  );
};

export default CarList;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignSelf: 'center',
    marginTop: 0,
  },
  addCard: {
    width: w * 0.4,
    height: h * 0.2,
    backgroundColor: pallette.lightgrey,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: w * 0.05,
    borderRadius: 12,
    marginVertical: h * 0.01,
  },
  addCardText: {
    color: pallette.primary,
    fontSize: 18,
    fontWeight: '600',
  },
});
