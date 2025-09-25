import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { pallette } from "../../utils/pallette";
import { bold, regular } from "../../utils/fonts";

const BookingSuccessPopup = ({ visible, onClose, bookingData }) => {
  const {
    bookingId = "12345678",
    day = "Wednesday",
    timeSlot = "12:15 am - 12:45 am",
    duration = "45 Mins",
    stationName = "GoGreen EV Charging Point",
    address = "Road Number 12, Indian Oil Petrol Pump Indira Nagar, Gachibowli, Hyderabad - 50...",
    connectorType = "CCS2",
    price = "₹20/kW",
    powerLevel = "Upto 60 kW",
    totalCost = "₹22.50"
  } = bookingData || {};

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.successTitle}>Booking Successful!</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Icon name="close" size={24} color="#000" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent}>
            {/* Booking ID */}
            <Text style={styles.bookingId}>Booking ID: {bookingId}</Text>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Day */}
            <Text style={styles.day}>{day}</Text>
            
            {/* Time and Duration */}
            <Text style={styles.time}>{timeSlot}</Text>
            <Text style={styles.duration}>{duration}</Text>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Station Details */}
            <Text style={styles.stationName}>{stationName}</Text>
            <Text style={styles.address}>{address}</Text>

            {/* Charger Details Table */}
            <View style={styles.chargerTable}>
              <View style={styles.tableRow}>
                <Text style={styles.connectorType}>{connectorType}</Text>
                <Text style={styles.price}>{price}</Text>
                <Text style={styles.powerLevel}>{powerLevel}</Text>
              </View>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Total Cost */}
            <Text style={styles.totalCostLabel}>Total Charging Cost</Text>
            {/* Total Cost Amount */}
            <Text style={styles.totalCostAmount}>{totalCost}</Text>
             {/* Divider */}
            <View style={styles.divider} />
            {/* Links */}
            <View style={styles.linksContainer}>
              <TouchableOpacity style={styles.linkButton}>
                <Text style={styles.linkText}>View T&C</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.linkButton}>
                <Text style={styles.linkText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.linkButton}>
                <Text style={styles.linkText}>Navigate</Text>
              </TouchableOpacity>
            </View>

           

          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 12,
    width: "100%",
    maxHeight: "80%",
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  successTitle: {
    fontSize: 20,
    fontFamily: bold,
    color: "#000",
  },
  closeButton: {
    padding: 4,
  },
  scrollContent: {
    padding: 20,
  },
  bookingId: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 16,
    fontFamily: regular,
  },
  divider: {
    height: 1,
    backgroundColor: "#ddd",
    marginVertical: 16,
  },
  day: {
    fontSize: 18,
    fontFamily: bold,
    color: "#000",
    marginBottom: 8,
    textAlign: "center",
  },
  time: {
    fontSize: 16,
    fontFamily: regular,
    color: "#000",
    textAlign: "center",
    marginBottom: 4,
  },
  duration: {
    fontSize: 14,
    color: "#666",
    fontFamily: regular,
    textAlign: "center",
    marginBottom: 16,
  },
  stationName: {
    fontSize: 16,
    fontFamily: bold,
    color: "#000",
    marginBottom: 8,
  },
  address: {
    fontSize: 14,
    color: "#666",
    fontFamily: regular,
    lineHeight: 20,
    marginBottom: 16,
  },
  chargerTable: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginBottom: 16,
  },
  tableRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
  },
  connectorType: {
    fontSize: 16,
    fontFamily: regular,
    color: "#000",
    flex: 1,
  },
  price: {
    fontSize: 16,
    fontFamily: regular,
    color: "#000",
    flex: 1,
    textAlign: "center",
  },
  powerLevel: {
    fontSize: 16,
    fontFamily: bold,
    color: "#000",
    flex: 1,
    textAlign: "right",
  },
  totalCostLabel: {
    fontSize: 16,
    fontFamily: regular,
    color: "#000",
    marginBottom: 12,
  },
  linksContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  linkButton: {
    padding: 4,
  },
  linkText: {
    fontSize: 14,
    color: pallette.primary,
    fontFamily: regular,
  },
  totalCostAmount: {
    fontSize: 20,
    fontFamily: bold,
    color: pallette.primary,
    textAlign: "center",
    marginTop: 8,
  },
});

export default BookingSuccessPopup;