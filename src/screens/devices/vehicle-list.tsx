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
import { pallette } from "../../utils/pallette";
import { nav } from "../../helpers/common-functions";
import strings from "../../utils/strings";
import { useSelector, useDispatch } from "react-redux";
import { useNavigation } from "@react-navigation/native";

interface Vehicle {
  id: string;
  make: string;
  isPrimary?: boolean;
  model: string;
  registrationNo: string;
  image: string;
}

const AnimatedCard: React.FC<{ item: Vehicle; navigation: any }> = ({
  item,
  navigation,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.timing(scaleAnim, {
      toValue: 0.96,
      duration: 120,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  const onPressOut = () => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 120,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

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
            {item?.make}{" "}
            {item.isPrimary && <Text style={styles.primaryText}>Primary</Text>}
          </Text>
          <Text style={styles.vehicleName}>{item?.model}</Text>
          <Text style={styles.vehicleNumber}>{item?.registrationNo}</Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

const VehicleListScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useDispatch();
  const { vehicles } = useSelector((state: any) => state.auth);

  return (
    <View style={styles.container}>
      <FlatList
        data={vehicles || []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <AnimatedCard item={item} navigation={navigation} />}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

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

// ✨ Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
    padding: 16,
  },
  listContainer: {
    paddingBottom: 20,
  },
  vehicleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
    color: "#333",
  },
  primaryText: {
    fontSize: 12,
    color: pallette.primary,
    fontWeight: "600",
  },
  vehicleName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },
  vehicleNumber: {
    fontSize: 14,
    color: "#777",
  },
  arrow: {
    fontSize: 22,
    color: "#999",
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
    backgroundColor: "#fff",
    shadowColor: "#1CA96A",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  addButtonText: {
    color: pallette.primary,
    fontSize: 16,
    fontWeight: "700",
  },
});

export default VehicleListScreen;
