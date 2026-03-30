import React, { useRef } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableWithoutFeedback,
  StyleSheet,
  Animated,
  Easing,
} from "react-native";
import { h, w } from "../../constants/dimensions";
import { pallette, semibold, bold } from "../../utils/pallette";
import { nav } from "../../helpers/common-functions";
import strings from "../../utils/strings";
import { useSelector } from "react-redux";

/**
 * Vehicle type interface
 */
interface Vehicle {
  id: string;
  make: string;
  isPrimary?: boolean;
  model: string;
  registrationNo: string;
  image: string;
}

/**
 * AnimatedCard Component
 * - Handles individual vehicle card display
 * - Includes press animation and navigation to Vehicle Details page
 */
const AnimatedCard: React.FC<{ item: Vehicle; navigation: any }> = ({ item, navigation }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  /** Scale down card on press in */
  const onPressIn = () => {
    Animated.timing(scaleAnim, {
      toValue: 0.96,
      duration: 120,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  /** Scale back card on press out */
  const onPressOut = () => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 120,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  /** Navigate to Vehicle Details screen */
  const handleNavigate = () => {
    navigation.navigate(strings.Vehiclepage, { vehicle: item });
  };

  return (
    <TouchableWithoutFeedback
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onPress={handleNavigate}
    >
      <Animated.View style={[styles.vehicleCard, { transform: [{ scale: scaleAnim }] }]}>
        <Image
          source={item.image ? { uri: item.image } : require("../../assets/images/home/vehicle.png")}
          style={styles.vehicleImage}
        />
        <View style={styles.vehicleInfo}>
          <Text style={styles.ownerText}>
            {item.make}{" "}
            {item.isPrimary && <Text style={styles.primaryText}>Primary</Text>}
          </Text>
          <Text style={styles.vehicleName}>{item.model}</Text>
          <Text style={styles.vehicleNumber}>{item.registrationNo}</Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

/**
 * VehicleListScreen Component
 * - Displays list of vehicles for the user
 * - Provides button to add new vehicle
 */
const VehicleListScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  // Fetch vehicles from Redux store
  const { vehicles } = useSelector((state: any) => state.auth);
console.log(vehicles)
  return (
    <View style={styles.container}>
      {/* Vehicle List */}
      <FlatList
        data={vehicles || []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <AnimatedCard item={item} navigation={navigation} />}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      {/* Add Vehicle Button */}
      <TouchableWithoutFeedback
        onPress={() => nav(navigation, strings.addvehicle, { from: "vehicles" })}
      >
        <View style={styles.addButton}>
          <Text style={styles.addButtonText}>+ Add Vehicle</Text>
        </View>
      </TouchableWithoutFeedback>
    </View>
  );
};

export default VehicleListScreen;

// -------------------------------
// Styles
// -------------------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  listContainer: {
    paddingBottom: 20,
  },
  vehicleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: pallette.white,
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: pallette.mediumgrey,
  },
  vehicleImage: {
    width: w * 0.2,
    height: h * 0.07,
    resizeMode: "contain",
    marginRight: 12,
  },
  vehicleInfo: {
    flex: 1,
  },
  ownerText: {
    fontSize: 14,
    color: pallette.black,
    fontFamily: semibold,
  },
  primaryText: {
    fontSize: 12,
    color: pallette.primary,
    fontFamily: semibold,
  },
  vehicleName: {
    fontSize: 16,
    fontFamily: bold,
    color: pallette.black,
  },
  vehicleNumber: {
    fontSize: 14,
    color: pallette.grey,
    fontFamily: semibold,
  },
  arrow: {
    fontSize: 22,
    color: pallette.grey,
  },
  addButton: {
    borderWidth: 1.5,
    borderColor: pallette.primary,
    paddingVertical: h * 0.018,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    backgroundColor: pallette.white,
    shadowColor: pallette.primary,
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  addButtonText: {
    color: pallette.primary,
    fontSize: 16,
    fontFamily: bold,
  },
});
