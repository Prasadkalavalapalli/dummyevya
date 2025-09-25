import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { h, w } from "../../constants/dimensions";
import { pallette } from "../../utils/pallette";

const BookingDetailsComponent: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* Booking ID and Date */}
      <Text style={styles.bookingId}>Booking ID: 12345678</Text>
      <Text style={styles.date}>Date: Sep 07, 2024 | 12:55pm</Text>

      {/* Schedule Card */}
      <View style={styles.card}>
        <View style={styles.dateContainer}>
          <Text style={styles.dateText}>08</Text>
          <Text style={styles.monthText}>SEP</Text>
        </View>
        <View>
          <Text style={styles.dayText}>Wednesday</Text>
          <Text style={styles.timeText}>12:15 am - 12:45 am</Text>
          <Text style={styles.durationText}>45 Mins</Text>
        </View>
      </View>

      {/* Charging Station Details */}
      <Text style={styles.stationTitle}>GoGreen EV Charging Point</Text>
      <Text style={styles.address}>
        Road Number 12, Indian Oil Petrol Pump Indira Nagar, Gachibowli, Hyderabad - 500033
      </Text>

      {/* Charging Info */}
      <View style={styles.infoContainer}>
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>CCS2</Text>
          <Image source={require('../../assets/images/chargers/c1.png')} style={styles.icon} />
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Price</Text>
          <Text style={styles.infoValue}>₹20/kW</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Level 1 (AC)</Text>
          <Text style={styles.infoValue}>Upto 60 kW</Text>
        </View>
      </View>

      {/* Cost Breakdown */}
      <View style={styles.costContainer}>
        <View style={styles.costRow}>
          <Text style={styles.costLabel}>Charging Cost</Text>
          <Text style={styles.costValue}>₹ 20.00</Text>
        </View>
        <View style={styles.costRow}>
          <Text style={styles.costLabel}>GST</Text>
          <Text style={styles.costValue}>₹ 2.50</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total (Paid via Wallet)</Text>
          <Text style={styles.totalValue}>₹ 22.50</Text>
        </View>
      </View>

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={[styles.cancelButton,{borderWidth: 0.7,
          borderColor: pallette.primary
        }]}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navigateButton}>
          <Text style={styles.navigateText}>Navigate</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  bookingId: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  date: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 12,
  },
  dateContainer: {
    backgroundColor: "#34A853",
    borderRadius: 8,
    paddingVertical: h * 0.02,
    paddingHorizontal: 16,
    marginRight: 16,
    alignItems: "center",
  },
  dateText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  monthText: {
    color: "#fff",
    fontSize: 12,
  },
  dayText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
  },
  timeText: {
    fontSize: 14,
    color: "#666",
  },
  durationText: {
    fontSize: 12,
    color: "#999",
  },
  stationTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 4,
  },
  address: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  infoContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#f8f8f8",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  infoBox: {
    alignItems: "center",
    flex: 1,
    gap: h * 0.01
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  icon: {
    height: w * 0.04,
    width: w * 0.04,
    resizeMode: 'contain'
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#000",
  },
  costContainer: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    borderRadius: 8,
    marginVertical: 12,
    gap: h * 0.02

  },
  costRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  costLabel: {
    fontSize: 14,
    color: "#666",
  },
  costValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#000",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    marginTop: h * 0.02,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    alignItems: "center",
    marginRight: 8,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: "600",
    color: pallette.primary,
  },
  navigateButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: "#34A853",
    borderRadius: 8,
    alignItems: "center",
  },
  navigateText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
});

export default BookingDetailsComponent;
