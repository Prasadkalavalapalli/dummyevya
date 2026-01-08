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
import { bold, regular, medium } from "../../utils/fonts";

// =============================================================================
// INTERFACE DEFINITIONS
// =============================================================================

/**
 * Props for Booking Success Popup Component
 */
interface BookingSuccessPopupProps {
  visible: boolean;
  onClose: () => void;
  bookingData: any;
}

// =============================================================================
// COMPONENT: BOOKING SUCCESS POPUP
// =============================================================================

/**
 * Displays booking confirmation details in a modal popup after successful reservation
 */
const BookingSuccessPopup: React.FC<BookingSuccessPopupProps> = ({ 
  visible, 
  onClose, 
  bookingData 
}) => {
  const {
    bookingId = "--------",
    day = "--------",
    timeSlot = "--------",
    duration = "--------",
    stationName = "--------",
    address = "--------",
    connectorType = "--------",
    price = "--------",
    powerLevel = "--------",
    totalCost = "--------"
  } = bookingData || {};

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header Section */}
          <View style={styles.header}>
            <Text style={styles.successTitle}>Booking Successful!</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Icon name="close" size={24} color={pallette.black} />
            </TouchableOpacity>
          </View>

          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Booking ID */}
            <Text style={styles.bookingId}>Booking ID: {bookingId}</Text>

            <View style={styles.divider} />

            {/* Date and Time Information */}
            <Text style={styles.day}>{day}</Text>
            <Text style={styles.time}>{timeSlot}</Text>
            <Text style={styles.duration}>{duration}</Text>

            <View style={styles.divider} />

            {/* Station Details */}
            <Text style={styles.stationName} numberOfLines={1}>{stationName}</Text>
            <Text style={styles.address}>{address}</Text>

            {/* Charger Specifications */}
            <View style={styles.chargerTable}>
              <View style={styles.tableRow}>
                <Text style={styles.connectorType}>{connectorType}</Text>
                <Text style={styles.price}>{price}</Text>
                <Text style={styles.powerLevel}>{powerLevel}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            {/* Cost Summary */}
            <Text style={styles.totalCostLabel}>Total Charging Cost</Text>
            <Text style={styles.totalCostAmount}>{totalCost}</Text>
            
            <View style={styles.divider} />
            
            {/* Action Links */}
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

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: pallette.white,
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
    borderBottomColor: pallette.mediumgrey,
  },
  successTitle: {
    fontSize: 20,
    fontFamily: bold,
    color: pallette.black,
  },
  closeButton: {
    padding: 4,
  },
  scrollContent: {
    padding: 20,
  },
  bookingId: {
    fontSize: 16,
    fontFamily: regular,
    color: pallette.grey,
    textAlign: "center",
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: pallette.mediumgrey,
    marginVertical: 16,
  },
  day: {
    fontSize: 18,
    fontFamily: bold,
    color: pallette.black,
    marginBottom: 8,
    textAlign: "center",
  },
  time: {
    fontSize: 16,
    fontFamily: regular,
    color: pallette.black,
    textAlign: "center",
    marginBottom: 4,
  },
  duration: {
    fontSize: 14,
    fontFamily: regular,
    color: pallette.grey,
    textAlign: "center",
    marginBottom: 16,
  },
  stationName: {
    fontSize: 16,
    fontFamily: bold,
    color: pallette.black,
    marginBottom: 8,
  },
  address: {
    fontSize: 14,
    fontFamily: regular,
    color: pallette.grey,
    lineHeight: 20,
    marginBottom: 16,
  },
  chargerTable: {
    borderWidth: 1,
    borderColor: pallette.mediumgrey,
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
    color: pallette.black,
    flex: 1,
  },
  price: {
    fontSize: 16,
    fontFamily: regular,
    color: pallette.black,
    flex: 1,
    textAlign: "center",
  },
  powerLevel: {
    fontSize: 16,
    fontFamily: bold,
    color: pallette.black,
    flex: 1,
    textAlign: "right",
  },
  totalCostLabel: {
    fontSize: 16,
    fontFamily: regular,
    color: pallette.black,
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
    fontFamily: regular,
    color: pallette.primary,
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