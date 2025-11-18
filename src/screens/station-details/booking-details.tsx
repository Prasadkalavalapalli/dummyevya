import React, { useEffect, useState, ReactNode } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  ActivityIndicator,
} from "react-native";
import { h, w } from "../../constants/dimensions";
import { pallette } from "../../utils/pallette";
import { useNavigation, useRoute } from "@react-navigation/native";
import StationsService from "../../axios/Apis";
import AlertMessage from "../../extra/alertmessage";
import ErrorMessage from "../../extra/errormessages";
import { bold, medium, regular, semibold } from "../../utils/fonts";
import { useSelector } from "react-redux";

/**
 * Converts ISO UTC date string to readable 12-hour time (e.g. "5:30 PM")
 * Keeps UTC time as-is — no timezone conversion
 */
const convertISOToDisplaySameTime = (isoString: string): string => {
  if (!isoString) return "--";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "--";
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${minutes.toString().padStart(2, "0")} ${period}`;
};

/**
 * BookingDetailsComponent - Displays detailed information about a specific booking
 * Handles booking cancellation, navigation, and displays booking status
 */
const BookingDetailsComponent: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { reservationId } = route.params || {};
  console.log(reservationId);
  const { mobileNumber, user } = useSelector((state: any) => state.auth);
  const [bookingData, setBookingData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isStartingCharge, setIsStartingCharge] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertComponent, setAlertComponent] = useState<ReactNode>(null);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  useEffect(() => {
    fetchBookingDetails();
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  // Clear alert message after 3 seconds
  useEffect(() => {
    if (alertMessage) {
      const timer = setTimeout(() => {
        setAlertMessage("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [alertMessage]);

  const getCurrentISTISO = (): string => {
    const now = new Date();
    const timezoneOffset = 5.5 * 60 * 60 * 1000; // IST offset: +5:30 hours
    return new Date(now.getTime() + timezoneOffset).toISOString();
  };

  // FIXED: Proper time comparison using Date objects
  const isWithinReservationTime = (): boolean => {
    if (!bookingData?.startTime || !bookingData?.endTime) return false;
    
    const now =   new Date(getCurrentISTISO());// Use Date object directly
    const startTime = new Date(bookingData.startTime);
    const endTime = new Date(bookingData.endTime);
    
    console.log("Time Comparison:", {
      now:  new Date(getCurrentISTISO()) ,
      start: startTime.toISOString(),
      end: endTime.toISOString(),
      isWithin: now >= startTime && now <= endTime
    });
    
    return now >= startTime && now <= endTime;
  };

  const isReservationEnded = (): boolean => {
    if (!bookingData?.endTime) return false;
    const now = new Date();
    return now > new Date(bookingData.endTime);
  };

  const isReservationUpcoming = (): boolean => {
    if (!bookingData?.startTime) return false;
    const now = new Date();
    return now < new Date(bookingData.startTime);
  };

  const fetchBookingDetails = async (): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await StationsService.getReservationById(reservationId);
     
      // FIX: Handle array response - take the first item
      if (Array.isArray(response?.data) && response.data.length > 0) {
        setBookingData(response.data[0]);
      } else {
        setBookingData({});
      }
    } catch (error) {
      console.error("Error fetching booking details:", error);
      setBookingData({});
    } finally {
      setIsLoading(false);
    }
  };

  const handleReservationCancellation = async (): Promise<void> => {
    setAlertComponent(
      <AlertMessage
        message="Are you sure you want to cancel your reservation?"
        showConfirm={true}
        onClose={async (confirmed: boolean) => {
          setAlertComponent(null);
          if (!confirmed) return;

          const cancelPayload = {
            stationId: bookingData?.stationId,
            requestType: "CancelReservation",
            reservationId: bookingData?.reservationId,
          };

          try {
            setIsLoading(true);
            const response = await StationsService.occprequests(cancelPayload);
            if (response.data?.statusCode === 200 && response.data?.status === "Accepted") {
              setAlertMessage("Your reservation has been canceled successfully");
              fetchBookingDetails();
            } else {
              setAlertMessage("Failed to cancel reservation. Please contact support.");
            }
          } catch {
            setAlertMessage("Something went wrong. Please try again.");
          } finally {
            setIsLoading(false);
          }
        }}
      />
    );
  };

  const handleStartCharging = async (): Promise<void> => {
    try {
      setIsStartingCharge(true);
      setAlertMessage(""); // Clear previous alert message
      
      const startChargingPayload = {
        stationId: bookingData?.stationId,
        portId: bookingData?.portId,
        connectorId: bookingData?.connectorId,
        reservationId: bookingData?.reservationId, 
        startTime:  new Date(bookingData.startTime),
        endTime:new Date(bookingData.endTime),
        requestType: "RemoteStart",
        idTag: user.mobileNumber,
        userId: bookingData?.userId,
      };
  
      const response = await StationsService.occprequests(startChargingPayload);
      console.log('Start Charging Payload:', startChargingPayload);
      console.log('Start Charging Response:', response.data);
      
      if (response.data?.statusCode === 200 && response.data?.status === "Accepted") {
        setAlertMessage("Charging started successfully!");
        setBookingData(prev => ({
          ...prev,
          status: "Charging"
        }));
        
        // Navigate to Connect Charger screen with proper parameters
        navigation.navigate("Charging", { 
           stationId: bookingData?.stationId,
          connectorId: bookingData?.connectorId,
          reservationId: bookingData?.reservationId,
          startTime: bookingData.startTime,
          endTime: bookingData.endTime,
            transactionId: response.data?.transactionId,
          });
        // navigation.navigate("Connect Charger", { 
        //   stationId: bookingData?.stationId,
        //   connectorId: bookingData?.connectorId,
        //   reservationId: bookingData?.reservationId,
        //   startTime: bookingData.startTime,
        //   endTime: bookingData.endTime
        // });
      } else {
        setAlertMessage(response.data?.message || "Failed to start charging. Please try again.");
      }
    } catch (error) {
      console.log('Start Charging Error:', error);
      setAlertMessage("Something went wrong. Please try again.");
    } finally {
      setIsStartingCharge(false);
    }
  };
   

  const handleNavigationToSite = (): void => {
    const latitude = bookingData?.latitude || 17.43133;
    const longitude = bookingData?.longitude || 78.45443;
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
    Linking.openURL(mapsUrl).catch(() => setAlertMessage("Failed to open navigation app."));
  };

  /**
   * Formats start/end timestamps into readable date and time (UTC)
   */
  const formatBookingDateTime = (start: string, end: string) => {
    const defaults = {
      day: "----",
      date: "--",
      month: "---",
      time: "---- - ----",
      duration: "----",
    };
    if (!start || !end) return defaults;

    const startDate = new Date(start);
    const endDate = new Date(end);
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return defaults;

    const day = startDate.toLocaleDateString("en-US", { weekday: "long" });
    const date = startDate.getUTCDate().toString().padStart(2, "0");
    const month = startDate.toLocaleString("default", { month: "short" }).toUpperCase();

    const startTime = convertISOToDisplaySameTime(start);
    const endTime = convertISOToDisplaySameTime(end);
    const time = `${startTime} - ${endTime}`;

    const durationMinutes = Math.round((endDate.getTime() - startDate.getTime()) / 60000);
    const duration = `${durationMinutes} Mins`;

    return { day, date, month, time, duration };
  };

  const getSafeValue = (value: any): string => (value ? value : "----");

  if (isLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={pallette.primary} />
      </View>
    );
  }

  const isReservationActive = bookingData?.status?.toLowerCase() === "reserved";
  const { day, date, month, time, duration } = formatBookingDateTime(
    bookingData?.startTime,
    bookingData?.endTime
  );

  // FIXED: Simplified button visibility logic
  const withinReservationTime = isWithinReservationTime();
  const reservationUpcoming = isReservationUpcoming();
  const reservationEnded = isReservationEnded();
  
  // Show start charge button only when reservation is active AND within the time window
  const showStartChargeButton = isReservationActive && withinReservationTime;
  console.log("showStartChargeButton",showStartChargeButton);
  // Show navigate button when reservation is active but NOT within charging time (upcoming)
  const showNavigateButton = isReservationActive && reservationUpcoming;
  console.log("showNavigateButton",showNavigateButton);


  return (
    <View style={styles.container}>
      <Text style={styles.bookingId}>
        Booking ID: {getSafeValue(bookingData?.reservationId)}
      </Text>
      <Text style={styles.date}>
        Date: {getSafeValue(bookingData?.startTime?.slice(0, 10))} | Time: {time}
      </Text>

      <View style={styles.dateTimeCard}>
        <View style={styles.dateContainer}>
          <Text style={styles.dateText}>{date}</Text>
          <Text style={styles.monthText}>{month}</Text>
        </View>
        <View style={styles.timeDetails}>
          <Text style={styles.dayText}>{day}</Text>
          <Text style={styles.timeText}>{time}</Text>
          <Text style={styles.durationText}>{duration}</Text>
          {isReservationActive && (
            <Text
              style={[
                styles.statusText,
                withinReservationTime && styles.activeStatus,
                reservationUpcoming && styles.upcomingStatus,
                reservationEnded && styles.endedStatus,
              ]}
            >
              {withinReservationTime
                ? "Active Now"
                : reservationUpcoming
                ? "Upcoming"
                : reservationEnded
                ? "Ended"
                : "----"}
            </Text>
          )}
        </View>
      </View>

      <Text style={styles.stationTitle}>{getSafeValue(bookingData?.stationName)}</Text>
      <Text style={styles.address}>{getSafeValue(bookingData?.address)}</Text>

      <View style={styles.detailsContainer}>
        <View style={styles.detailBox}>
          <Text style={styles.detailTitle}>{getSafeValue(bookingData?.connector_type)}</Text>
          <Image
            source={require("../../assets/images/chargers/c1.png")}
            style={styles.connectorIcon}
          />
        </View>
        <View style={styles.detailBox}>
          <Text style={styles.detailTitle}>Price</Text>
          <Text style={styles.detailValue}>----</Text>
        </View>
        <View style={styles.detailBox}>
          <Text style={styles.detailTitle}>Level 1 (AC)</Text>
          <Text style={styles.detailValue}>{getSafeValue(bookingData?.currentType)}</Text>
        </View>
      </View>

      <View style={styles.costContainer}>
        <View style={styles.costRow}>
          <Text style={styles.costLabel}>Charging Cost</Text>
          <Text style={styles.costValue}>----</Text>
        </View>
        <View style={styles.costRow}>
          <Text style={styles.costLabel}>GST</Text>
          <Text style={styles.costValue}>----</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total (Paid via Wallet)</Text>
          <Text style={styles.totalValue}>----</Text>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.cancelButton, !isReservationActive && styles.disabledButton]}
          onPress={() => isReservationActive && handleReservationCancellation()}
          disabled={!isReservationActive}
        >
          <Text
            style={[
              styles.cancelButtonText,
              !isReservationActive && styles.disabledText,
            ]}
          >
            Cancel Reservation
          </Text>
        </TouchableOpacity>

        {showNavigateButton && (
          <TouchableOpacity
            style={styles.navigateButton}
            onPress={handleNavigationToSite}
          >
            <Text style={styles.navigateButtonText}>
              Navigate
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {showStartChargeButton && (
        <TouchableOpacity
          style={[styles.startChargeButton, isStartingCharge && styles.disabledButton]}
          onPress={handleStartCharging}
          disabled={isStartingCharge}
        >
          {isStartingCharge ? (
            <ActivityIndicator size="small" color={pallette.white} />
          ) : (
            <Text style={styles.startChargeButtonText}>Start Charge</Text>
          )}
        </TouchableOpacity>
      )}

      {alertMessage ? (
        <ErrorMessage 
          message={alertMessage} 
          onDismiss={() => setAlertMessage("")}
        />
      ) : null}
      
      {alertComponent}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: pallette.white },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: pallette.white,
  },
  bookingId: { fontSize: 16, fontFamily: semibold, color: pallette.black, marginBottom: 4 },
  date: { fontSize: 14, fontFamily: regular, color: pallette.grey, marginBottom: 16 },
  dateTimeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: pallette.white,
    padding: 16,
    borderRadius: 10,
    shadowColor: pallette.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 16,
  },
  dateContainer: {
    backgroundColor: pallette.primary,
    borderRadius: 8,
    paddingVertical: h * 0.02,
    paddingHorizontal: 16,
    marginRight: 16,
    alignItems: "center",
    minWidth: 60,
  },
  timeDetails: { flex: 1 },
  dateText: { color: pallette.white, fontSize: 18, fontFamily: bold },
  monthText: { color: pallette.white, fontSize: 12, fontFamily: regular, marginTop: 2 },
  dayText: { fontSize: 18, fontFamily: semibold, color: pallette.black, marginBottom: 4 },
  timeText: { fontSize: 14, fontFamily: regular, color: pallette.grey, marginBottom: 2 },
  durationText: { fontSize: 12, fontFamily: regular, color: pallette.mediumgrey },
  statusText: {
    fontSize: 12,
    fontFamily: medium,
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  activeStatus: { backgroundColor: pallette.primary, color: pallette.white },
  upcomingStatus: { backgroundColor: pallette.lightred, color: pallette.white },
  endedStatus: { backgroundColor: pallette.red, color: pallette.white },
  stationTitle: { fontSize: 18, fontFamily: bold, color: pallette.black, marginBottom: 4 },
  address: { fontSize: 14, fontFamily: regular, color: pallette.grey, marginBottom: 16 },
  detailsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: pallette.lightgrey,
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  detailBox: { alignItems: "center", flex: 1, gap: h * 0.01 },
  detailTitle: { fontSize: 14, fontFamily: medium, color: pallette.grey },
  detailValue: { fontSize: 14, fontFamily: bold, color: pallette.black },
  connectorIcon: { height: w * 0.04, width: w * 0.04, resizeMode: "contain" },
  costContainer: {
    backgroundColor: pallette.white,
    paddingVertical: 16,
    borderRadius: 8,
    marginBottom: 16,
    gap: 12,
  },
  costRow: { flexDirection: "row", justifyContent: "space-between" },
  costLabel: { fontSize: 14, fontFamily: regular, color: pallette.grey },
  costValue: { fontSize: 14, fontFamily: bold, color: pallette.black },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: pallette.mediumgrey,
  },
  totalLabel: { fontSize: 14, fontFamily: semibold, color: pallette.black },
  totalValue: { fontSize: 16, fontFamily: bold, color: pallette.black },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: pallette.white,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: pallette.primary,
  },
  cancelButtonText: { fontSize: 16, fontFamily: semibold, color: pallette.primary },
  navigateButton: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: pallette.primary,
    borderRadius: 8,
    alignItems: "center",
  },
  navigateButtonText: { fontSize: 16, fontFamily: semibold, color: pallette.white },
  startChargeButton: {
    paddingVertical: 14,
    backgroundColor: pallette.primary,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
    minHeight: 50,
    justifyContent: "center",
  },
  startChargeButtonText: { fontSize: 16, fontFamily: semibold, color: pallette.white },
  disabledButton: { opacity: 0.5 },
  disabledText: { color: pallette.mediumgrey },
});

export default BookingDetailsComponent;