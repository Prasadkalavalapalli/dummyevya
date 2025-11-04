import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useNavigation } from "@react-navigation/native";
import { h, w } from "../../constants/dimensions";
import { pallette } from "../../utils/pallette";
import { regular, medium, semibold, bold } from "../../utils/fonts";
import strings from "../../utils/strings";
import { useAppContext } from "../../contexts/app-context";

import StationsService from "../../axios/Apis";
import ErrorMessage from "../../extra/errormessages";
import { useCharging } from "../../contexts/ChargingContext";
import SessionModel from "../ChargingScreen/SessionModel";
import { useSelector } from "react-redux";

// ===================================================================
// INTERFACES
// ===================================================================
interface ChargingData {
  stationName: string;
  address: string;
  date: string;
  timeSlot: string;
  isCharging: boolean;
}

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
  station: any;
  connector: any;
  onChargingStarted: (chargingData: ChargingData) => void;
  onChargingStopped: () => void;
  isLoading?: boolean;
}

// ===================================================================
// CONSTANTS & HELPERS
// ===================================================================
const DEFAULT_VALUES = {
  BOOKING_ID: "--------",
  STATION_NAME: "--------",
  STATION_ADDRESS: "--------",
  STATION_PROVIDER: "--------",
  COST: "0.00",
  UNITS: "0.00",
};

const formatDate = () => {
  return new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatTime = () => {
  return new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const generateBookingId = () => Math.random().toString(36).substring(2, 10).toUpperCase();

// ===================================================================
// COMPONENTS
// ===================================================================
const CircularProgress = ({ size, strokeWidth, percentage, power }: any) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (percentage / 100) * circumference;

  return (
    <View style={styles.progressContainer}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={pallette.mediumgrey} strokeWidth={strokeWidth} fill="none" />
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
      <Image source={require("../../assets/images/icons/charge.png")} style={styles.chargeIcon} />
      <Text style={styles.powerText}>{power}</Text>
      <Text style={styles.powerTagText}>kW</Text>
      <Text style={styles.percentageText}>{percentage}%</Text>
    </View>
  );
};

// ===================================================================
// MAIN COMPONENT
// ===================================================================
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
  station,
  connector,
  onChargingStarted,
  onChargingStopped,
  isLoading = false,
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState<string | null>(null);
  const [alertMessage, setAlertMessage] = useState("");
  const [isStopping, setIsStopping] = useState(false);
 const { mobileNumber,user } = useSelector((state: any) => state.auth);
  const { userId } = useAppContext().contextState;
  const { startCharging, stopCharging, chargingSession } = useCharging();
  const navigation = useNavigation();

  const progressSize = h * 0.25;
  const progressStrokeWidth = w * 0.03;

  const getEndTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30);
    return now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Debug logging
  useEffect(() => {
    console.log('🔍 ChargingStatus Debug:');
    console.log('📍 Station from props:', station);
    console.log('🔌 Connector from props:', connector);
    console.log('📋 Charging Session from context:', chargingSession);
  }, [station, connector, chargingSession]);

  // Initialize charging session - Context will handle storage
  useEffect(() => {
    if (station && connector && !chargingSession) {     
      const chargingData = {
        stationName: station?.name || station?.siteName || "Charging Station",
        address: station?.address || "Station Address",
        station: station,
        connector: connector,
        bookingId: generateBookingId(),
      };
      
      startCharging(chargingData);
      
      // Call the parent callback
      onChargingStarted({
        stationName: chargingData.stationName,
        address: chargingData.address,
        date: "Today",
        timeSlot: `${formatTime()} - ${getEndTime()}`,
        isCharging: true,
      });
    }
  }, [station, connector, chargingSession, onChargingStarted, startCharging]);

  const handleStopCharging = async (): Promise<void> => {
    if (isStopping) return;
    
    setIsStopping(true);
    
    try {
      if (!userId) {
        setAlertMessage("User ID missing");
        setIsModalVisible(true);
        setIsStopping(false);
        return;
      }

      if (!connector?.portId) {
        setAlertMessage("Port info missing");
        setIsModalVisible(true);
        setIsStopping(false);
        return;
      }

      const stationId = station.chargers[0].stationId;
      const payload = {
        stationId,
        portId: connector.portId,
        connectorId: connector.slot || connector.connectorId,
        transactionId:chargingSession?.transactionId,
        requestType: "RemoteStop",
        idTag:user.mobileNumber,
        userId,
      };
      const response = await StationsService.occprequests(payload);
      console.log(payload)
      if (response.data?.statusCode === 200 && response.data?.status === "Accepted") {
        setAlertMessage("Charging stopped successfully");
        setIsModalVisible(true);
        console.log(response.data)
        // Clear everything
        await stopCharging();
        onChargingStopped();
        onStopCharging?.();
        setIsModalVisible(true);
      } else {
        setAlertMessage(response.data?.message || "Stop request failed");
        
      }
    } catch (err: any) {
      console.error('❌ Error stopping charging:', err);
      setAlertMessage("Error stopping charging. Please try again.");
      setIsModalVisible(true);
    } finally {
      setIsStopping(false);
    }
  };

  const handleFeedbackSelect = (feedback: string) => setSelectedFeedback(feedback);
  
  const handleModalClose = () => {
    setIsModalVisible(false);
    navigation.navigate(strings.home as never);
  };

  // Use data from chargingSession if available, otherwise use props
  const currentStation = chargingSession?.station || station;
  const currentConnector = chargingSession?.connector || connector;

  const sessionData = {
    bookingId: chargingSession?.bookingId || generateBookingId(),
    date: formatDate(),
    time: formatTime(),
    stationName: currentStation?.name || chargingSession?.stationName || DEFAULT_VALUES.STATION_NAME,
    stationAddress: currentStation?.address || chargingSession?.address || DEFAULT_VALUES.STATION_ADDRESS,
    stationProvider: currentStation?.managerName || DEFAULT_VALUES.STATION_PROVIDER,
    chargingCost: cost || DEFAULT_VALUES.COST,
    totalCost: totalCost || DEFAULT_VALUES.COST,
    units: units || DEFAULT_VALUES.UNITS,
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text>Loading charging session...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {alertMessage ? <ErrorMessage message={alertMessage} /> : null}
      <CircularProgress size={progressSize} strokeWidth={progressStrokeWidth} percentage={percentage} power={power} />

      {/* Details */}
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

      {/* Vehicle */}
      <View style={styles.vehicleContainer}>
        <Image source={require("../../assets/images/curveev.png")} style={styles.vehicleImage} />
        <View>
          <Text style={styles.vehicleName}>{vehicleName}</Text>
          <Text style={styles.vehicleNumber}>{vehicleNumber}</Text>
        </View>
      </View>

      {/* Stop Button */}
      <TouchableOpacity 
        style={[styles.stopButton, isStopping && styles.stopButtonDisabled]} 
        onPress={handleStopCharging}
        disabled={isStopping}
      >
        <Text style={styles.stopButtonText}>
          {isStopping ? "Stopping..." : "Stop Charging"}
        </Text>
      </TouchableOpacity>

      {/* Modal Component */}
      <SessionModel
        isVisible={isModalVisible}
        onClose={handleModalClose}
        selectedFeedback={selectedFeedback}
        onFeedbackSelect={handleFeedbackSelect}
        sessionData={sessionData}
        chargingTime={chargingTime}
        getEndTime={getEndTime}
      />
    </View>
  );
};

export default ChargingStatus;

// ===================================================================
// STYLES
// ===================================================================
const styles = StyleSheet.create({ 
  container: { 
    flex: 1, 
    alignItems: "center", 
    justifyContent: "center", 
    backgroundColor: pallette.white, 
    padding: 20 
  },
  noSessionText: {
    fontSize: 18,
    fontFamily: bold,
    color: pallette.black,
    marginBottom: 10,
  },
  noSessionSubtext: {
    fontSize: 14,
    fontFamily: regular,
    color: pallette.grey,
    marginBottom: 20,
    textAlign: 'center',
  },
  homeButton: {
    backgroundColor: pallette.primary,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  homeButtonText: {
    color: pallette.white,
    fontSize: 16,
    fontFamily: bold,
  },
  progressContainer: { 
    alignItems: "center", 
    marginBottom: 20 
  },
  chargeIcon: { 
    position: "absolute", 
    top: "20%", 
    height: h * 0.05, 
    width: w * 0.07, 
    resizeMode: 'contain' 
  },
  powerText: { 
    position: "absolute", 
    top: "40%", 
    fontSize: 22, 
    fontFamily: bold, 
    textAlign: "center",
    color: pallette.black
  },
  powerTagText: { 
    position: "absolute", 
    top: "50%", 
    fontSize: 16, 
    fontFamily: medium, 
    textAlign: "center",
    color: pallette.black
  },
  percentageText: { 
    position: "absolute", 
    top: "65%", 
    fontSize: 16, 
    fontFamily: medium,
    color: pallette.primary, 
    textAlign: "center" 
  },
  detailsContainer: { 
    width: "100%", 
    flexDirection: "row", 
    flexWrap: "wrap", 
    justifyContent: "space-between", 
    marginBottom: 20 
  },
  detailBox: { 
    width: "48%", 
    backgroundColor: pallette.lightgrey, 
    paddingVertical: h * 0.03, 
    paddingHorizontal: w * 0.03, 
    borderRadius: 8, 
    alignItems: 'flex-start', 
    marginBottom: 10, 
    gap: h * 0.01 
  },
  detailLabel: { 
    fontSize: 14, 
    fontFamily: regular,
    color: pallette.grey 
  },
  detailValue: { 
    fontSize: 16, 
    fontFamily: semibold,
    color: pallette.black
  },
  vehicleContainer: { 
    flexDirection: "row", 
    alignItems: "center", 
    width: "100%", 
    paddingVertical: h * 0.02, 
    paddingHorizontal: w * 0.03, 
    borderWidth: 1, 
    borderColor: pallette.mediumgrey, 
    borderRadius: 10, 
    marginBottom: 20 
  },
  vehicleImage: { 
    width: 50, 
    height: 30, 
    marginRight: 10 
  },
  vehicleName: { 
    fontSize: 16, 
    fontFamily: semibold,
    color: pallette.black
  },
  vehicleNumber: { 
    fontSize: 14, 
    fontFamily: regular,
    color: pallette.grey 
  },
  stopButton: { 
    backgroundColor: pallette.primary, 
    padding: 15, 
    borderRadius: 10, 
    width: "95%", 
    alignItems: "center" 
  },
  stopButtonDisabled: {
    backgroundColor: pallette.mediumgrey,
  },
  stopButtonText: { 
    color: pallette.white, 
    fontSize: 16, 
    fontFamily: bold 
  },
});