import React from "react";
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet } from "react-native";
import { h, w } from "../../constants/dimensions";
import { pallette } from "../../utils/pallette";

interface Device {
  id: string;
  owner: string;
  isPrimary?: boolean;
  name: string;
  numberPlate: string;
  image: string;
}
  
const vehicles: Device[] = [
  // { id: "1", owner: "Rohith", isPrimary: true, name: "TATA Nexon EV", numberPlate: "TS08EV9876", image: require('../../assets/images/devices/d3.png') },
  // { id: "2", owner: "Geethika", name: "Ather 450 Apex", numberPlate: "AP28EV9876", image: require('../../assets/images/devices/d2.png') },
  // { id: "3", owner: "My Comet", name: "MG Comet EV", numberPlate: "TS08EV3356", image: require('../../assets/images/devices/d1.png') },
];

const DeviceItem: React.FC<{ item: Device }> = ({ item }) => (
  <View style={styles.vehicleCard}>
    <Image source={item.image} style={styles.vehicleImage} />
    <View style={styles.vehicleInfo}>
      <Text style={styles.ownerText}>
        {item.owner} {item.isPrimary && <Text style={styles.primaryText}>Primary</Text>}
      </Text>
      <Text style={styles.vehicleName}>{item.name}</Text>
      <Text style={styles.vehicleNumber}>{item.numberPlate}</Text>
    </View>
    <TouchableOpacity>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  </View>
);

const DeviceListScreen: React.FC  = () => {
  return (
    <View style={styles.container}>
      {/* Vehicle List */}
      <FlatList
        data={vehicles}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <DeviceItem item={item} />}
        contentContainerStyle={styles.listContainer}
      />

      {/* Add Vehicle Button */}
      <TouchableOpacity style={styles.addButton}>
        <Text style={styles.addButtonText}>+ Add Charger</Text>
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
    color: pallette.primary,
    fontSize: 16,
    fontWeight: "600",
  },
});

export default DeviceListScreen;
