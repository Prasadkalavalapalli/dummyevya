import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, Modal } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { h, w } from "../../constants/dimensions";
import { pallette } from "../../utils/pallette";

interface ChargingStatusProps {
  power: number;
  percentage: number;
  chargingTime: string;
  totalTime: string;
  cost: string;
  totalCost: string;
  units: number;
  totalUnits: number;
  speed: number;
  vehicleName: string;
  vehicleNumber: string;
  onStopCharging: () => void;
}

const ChargingStatus: React.FC<ChargingStatusProps> = ({
  power,
  percentage,
  chargingTime,
  totalTime,
  cost,
  totalCost,
  units,
  totalUnits,
  speed,
  vehicleName,
  vehicleNumber,
  onStopCharging,
}) => {
  const size = h * 0.25;
  const strokeWidth = w * 0.03;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (percentage / 100) * circumference;

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState<string | null>(null);

  const handleStopCharging = () => {
    setModalVisible(true);
    onStopCharging();
  };

  return (
    <View style={styles.container}>
      {/* Circular Progress Indicator */}
      <View style={styles.progressContainer}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={pallette.mediumgrey}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={pallette.primary}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
        <Image source={require('../../assets/images/icons/charge.png')} style={styles.chargeIcon} />
        <Text style={styles.powerText}>{power}</Text>
        <Text style={styles.powerTagText}>kW</Text>
        <Text style={styles.percentageText}>{percentage}%</Text>
      </View>

      {/* Charging Details */}
      <View style={styles.detailsContainer}>
        <View style={styles.detailBox}>
          <Text style={styles.detailLabel}>Charging Time</Text>
          <Text style={styles.detailValue}>
            {chargingTime} / {totalTime}
          </Text>
        </View>
        <View style={styles.detailBox}>
          <Text style={styles.detailLabel}>Cost</Text>
          <Text style={styles.detailValue}>
            ₹{cost} / ₹{totalCost}
          </Text>
        </View>
        <View style={styles.detailBox}>
          <Text style={styles.detailLabel}>Units</Text>
          <Text style={styles.detailValue}>
            {units} / {totalUnits}
          </Text>
        </View>
        <View style={styles.detailBox}>
          <Text style={styles.detailLabel}>Speed</Text>
          <Text style={styles.detailValue}>{speed} kWh</Text>
        </View>
      </View>

      {/* Vehicle Info */}
      <View style={styles.vehicleContainer}>
        <Image
          source={require('../../assets/images/curveev.png')} // Replace with actual image
          style={styles.vehicleImage}
        />
        <View>
          <Text style={styles.vehicleName}>{vehicleName}</Text>
          <Text style={styles.vehicleNumber}>{vehicleNumber}</Text>
        </View>
      </View>

      {/* Stop Charging Button */}
      <TouchableOpacity style={styles.stopButton} onPress={handleStopCharging}>
        <Text style={styles.stopButtonText}>Stop Charging</Text>
      </TouchableOpacity>

      {/* Popup Modal */}
      <Modal transparent visible={modalVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeButton}>
              <Text style={{ fontSize: 18 }}>✕</Text>
            </TouchableOpacity>
            <Image
              source={require('../../assets/images/icons/charge.png')}
              style={{ height: 40, width: 40, marginBottom: 10 }}
            />
            <Text style={styles.modalTitle}>Thanks for choosing Evya!</Text>
            <Text style={styles.modalSubtitle}>GoGreen EV Charging Point</Text>

            <TouchableOpacity>
              <Text style={styles.sessionDetails}>Session Details →</Text>
            </TouchableOpacity>

            <Text style={styles.feedbackTitle}>How was your experience?</Text>

            {/* Feedback Buttons */}
            <View style={styles.feedbackRow}>
              {[
                { label: "Excellent", emoji: "😊" },
                { label: "Good", emoji: "🙂" },
                { label: "Bad", emoji: "😐" },
                { label: "Very Bad", emoji: "😡" },
              ].map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.feedbackButton,
                    selectedFeedback === item.label && styles.feedbackButtonActive,
                  ]}
                  onPress={() => setSelectedFeedback(item.label)}
                >
                  <Text style={styles.feedbackEmoji}>{item.emoji}</Text>
                  <Text
                    style={[
                      styles.feedbackLabel,
                      selectedFeedback === item.label && { color: pallette.primary },
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#fff", padding: 20 },
  progressContainer: { alignItems: "center", marginBottom: 20 },
  chargeIcon: { position: "absolute", top: "20%", height: h * 0.05, width: w * 0.07, resizeMode: 'contain' },
  powerText: { position: "absolute", top: "40%", fontSize: 22, fontWeight: "bold", textAlign: "center" },
  powerTagText: { position: "absolute", top: "50%", fontSize: 22, fontWeight: "bold", textAlign: "center" },
  percentageText: { position: "absolute", top: "65%", fontSize: 16, color: "green", textAlign: "center" },
  detailsContainer: { width: "100%", flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginBottom: 20 },
  detailBox: { width: "48%", backgroundColor: "#F7F7F7", paddingVertical: h * 0.03, paddingHorizontal: w * 0.03, borderRadius: 8, alignItems: 'flex-start', marginBottom: 10, gap: h * 0.01 },
  detailLabel: { fontSize: 14, color: "#777" },
  detailValue: { fontSize: 16, fontWeight: "bold" },
  vehicleContainer: { flexDirection: "row", alignItems: "center", width: "100%", paddingVertical: h * 0.02, paddingHorizontal: w * 0.03, borderWidth: 1, borderColor: "#ddd", borderRadius: 10, marginBottom: 20 },
  vehicleImage: { width: 50, height: 30, marginRight: 10 },
  vehicleName: { fontSize: 16, fontWeight: "bold" },
  vehicleNumber: { fontSize: 14, color: "#777" },
  stopButton: { backgroundColor: pallette.primary, padding: 15, borderRadius: 10, width: "95%", alignItems: "center" },
  stopButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },

  // Modal styles
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center" },
  modalContainer: { width: "85%", backgroundColor: "#fff", borderRadius: 20, padding: 20, alignItems: "center" },
  closeButton: { position: "absolute", top: 10, right: 10 },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: "green", marginTop: 10 },
  modalSubtitle: { fontSize: 14, fontWeight: "bold", marginTop: 5 },
  sessionDetails: { fontSize: 14, color: pallette.primary, marginVertical: 10 },
  feedbackTitle: { fontSize: 14, marginBottom: 10, marginTop: 10 },
  feedbackRow: { flexDirection: "row", justifyContent: "space-between", width: "100%", marginBottom: 15 },
  feedbackButton: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 10 },
  feedbackButtonActive: { backgroundColor: "#F0F8FF" },
  feedbackEmoji: { fontSize: 20 },
  feedbackLabel: { fontSize: 12, color: "#777", marginTop: 5 },
});

export default ChargingStatus;