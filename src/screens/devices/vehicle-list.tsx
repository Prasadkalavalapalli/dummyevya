import React, { useContext } from "react";
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet } from "react-native";
import { h, w } from "../../constants/dimensions";
import { pallette } from "../../utils/pallette";
import { nav } from "../../helpers/common-functions";
import strings from "../../utils/strings";
import { AppContext } from "../../contexts/app-context";

interface Vehicle {
  id: string;
  make: string;
  isPrimary?: boolean;
  model: string;
  registrationNo: string;
  image: string;
}

const vehicles: Vehicle[] = [
  { id: "1", make: "Rohith", isPrimary: true, model: "TATA Nexon EV", registrationNo: "TS08EV9876", image: require('../../assets/images/devices/v3.png') },
  { id: "2", make: "Geethika", model: "Ather 450 Apex", registrationNo: "AP28EV9876", image: require('../../assets/images/devices/v2.png') },
  { id: "3", make: "My Comet", model: "MG Comet EV", registrationNo: "TS08EV3356", image: require('../../assets/images/devices/v1.png') },
];

const VehicleItem: React.FC<{ item: Vehicle }> = ({ item }) => (
  <View style={styles.vehicleCard}>
    <Image source={require('../../assets/images/home/vehicle.png')} style={styles.vehicleImage} />
    <View style={styles.vehicleInfo}>
      <Text style={styles.ownerText}>
        {item?.make} {item.isPrimary && <Text style={styles.primaryText}>Primary</Text>}
      </Text>
      <Text style={styles.vehicleName}>{item?.model}</Text>
      <Text style={styles.vehicleNumber}>{item?.registrationNo}</Text>
    </View>
    <TouchableOpacity>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  </View>
);

const VehicleListScreen: React.FC = ({navigation}: any) => {
  const context = useContext(AppContext);
  const contextstate = context?.contextState;
  console.log(contextstate);
  
  return (
    <View style={styles.container}>
      {/* Vehicle List */}
      <FlatList
        data={contextstate?.vehicles || []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <VehicleItem item={item} />}
        contentContainerStyle={styles.listContainer}
      />

      {/* Add Vehicle Button */}
      <TouchableOpacity onPress={() => nav(navigation, strings.addvehicle,{from: 'vehicles'})} style={styles.addButton}>
        <Text style={styles.addButtonText}>+ Add Vehicle</Text>
      </TouchableOpacity>
    </View>
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
  },
  listContainer: {
    paddingBottom: 16,
  },
  vehicleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#eee",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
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
    color: "#444",
  },
  primaryText: {
    fontSize: 12,
    color: "#1CA96A",
    fontWeight: "600",
    marginLeft: 6,
  },
  vehicleName: {
    fontSize: 16,
    fontWeight: "600",
  },
  vehicleNumber: {
    fontSize: 14,
    color: "#666",
  },
  arrow: {
    fontSize: 20,
    color: "#999",
  },
  addButton: {
    borderWidth: 1,
    borderColor: pallette.primary,
    paddingVertical: h * 0.02,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  addButtonText: {
    color: "#1CA96A",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default VehicleListScreen;
