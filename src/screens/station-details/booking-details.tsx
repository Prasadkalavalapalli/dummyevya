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

const BookingDetailsComponent: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { reservationId } = route.params || {};
  const [bookingData, setBookingData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [alertMsg, setAlertMsg] = useState("");
  const [alertComponent, setAlertComponent] = useState<ReactNode>(null);

  useEffect(() => {
    loadBookingDetails();
  }, []);

  const loadBookingDetails = async () => {
    try {
      setLoading(true);
      const response = await StationsService.getReservationById(reservationId);
      setBookingData(response?.data || {});
      console.log(response?.data);
    } catch (error) {
      console.error("Error loading booking details:", error);
      setBookingData({});
    } finally {
      setLoading(false);
    }
  };

  const handleReservationCancel = async () => {
    setAlertComponent(
      <AlertMessage
        message="Are you sure you want to cancel your reservation?"
        showConfirm={true}
        onClose={async (confirmed) => {
          setAlertComponent(null); // Close popup
          if (!confirmed) return;

          const cancelPayload = {
            stationId: bookingData?.stationId,
            requestType: "CancelReservation",
            reservationId: bookingData?.reservationId,
          };

          try {
            setLoading(true);
            const response = await StationsService.occprequests(cancelPayload);
              console.log("cancel",response.data);
            if (response.data?.statusCode === 200 && response.data?.status === "Accepted") {
              setAlertMsg("Your reservation has been canceled successfully");
              // Refresh booking details after cancel
              loadBookingDetails();
            } else {
              setAlertMsg("Failed to cancel reservation contact the support team");
            }
          } catch (error) {
            console.error(error);
            setAlertMsg("Something went wrong");
          } finally {
            setLoading(false);
          }
        }}
      />
    );
  };

  const handleNavigateToSite = () => {
    const latitude = bookingData?.latitude || 17.43133;
    const longitude = bookingData?.longitude || 78.45443;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
    Linking.openURL(url).catch((err) =>
      console.error("Failed to open Google Maps", err)
    );
  };

  const formatDate = (start: string, end: string) => {
    if (!start || !end)
      return { day: "----", date: "--", month: "---", time: "---- - ----", duration: "----" };

    const startDate = new Date(start);
    const endDate = new Date(end);
    const day = startDate.toLocaleDateString("en-US", { weekday: "long" });
    const date = startDate.getDate().toString().padStart(2, "0");
    const month = startDate.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
    const options = { hour: "2-digit", minute: "2-digit" };
    const time = `${startDate.toLocaleTimeString("en-US", options)} - ${endDate.toLocaleTimeString(
      "en-US",
      options
    )}`;
    const durationMins = Math.round((endDate.getTime() - startDate.getTime()) / 60000);
    const duration = `${durationMins} Mins`;
    return { day, date, month, time, duration };
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={pallette.primary} />
      </View>
    );
  }

  const safe = (val: any) => (val ? val : "----");
  const isReversed = bookingData?.status?.toLowerCase() === "reserved";
  const { day, date, month, time, duration } = formatDate(
    bookingData?.startTime,
    bookingData?.endTime
  );

  return (
    <View style={styles.container}>
      <Text style={styles.bookingId}>Booking ID: {safe(bookingData?.reservationId)}</Text>
      <Text style={styles.date}>
        Date: {safe(bookingData?.startTime?.slice(0, 10))} | Time: {time}
      </Text>

      <View style={styles.card}>
        <View style={styles.dateContainer}>
          <Text style={styles.dateText}>{date}</Text>
          <Text style={styles.monthText}>{month}</Text>
        </View>
        <View>
          <Text style={styles.dayText}>{day}</Text>
          <Text style={styles.timeText}>{time}</Text>
          <Text style={styles.durationText}>{duration}</Text>
        </View>
      </View>

      <Text style={styles.stationTitle}>{safe(bookingData?.stationName)}</Text>
      <Text style={styles.address}>{safe(bookingData?.address)}</Text>

      <View style={styles.infoContainer}>
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>{safe(bookingData?.connector_type)}</Text>
          <Image source={require("../../assets/images/chargers/c1.png")} style={styles.icon} />
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Price</Text>
          <Text style={styles.infoValue}>----</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Level 1 (AC)</Text>
          <Text style={styles.infoValue}>{safe(bookingData?.currentType)}</Text>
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
          style={[
            styles.cancelButton,
            !isReversed && styles.disabledButton,
            { borderWidth: 0.7, borderColor: pallette.primary },
          ]}
          onPress={() => isReversed && handleReservationCancel()}
          disabled={!isReversed}
        >
          <Text style={[styles.cancelText, !isReversed && styles.disabledText]}>
            Cancel Reservation
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navigateButton, !isReversed && styles.disabledButton]}
          onPress={() => isReversed && handleNavigateToSite()}
          disabled={!isReversed}
        >
          <Text style={[styles.navigateText, !isReversed && styles.disabledText]}>
            Navigate
          </Text>
        </TouchableOpacity>
      </View>

      {alertMsg ? <ErrorMessage message={alertMsg} /> : null}
      {alertComponent}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  loaderContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  bookingId: { fontSize: 16, fontWeight: "600", color: "#333" },
  date: { fontSize: 14, color: "#666", marginBottom: 12 },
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
  icon: { height: w * 0.04, width: w * 0.04, resizeMode: "contain" },
  dateContainer: {
    backgroundColor: "#34A853",
    borderRadius: 8,
    paddingVertical: h * 0.02,
    paddingHorizontal: 16,
    marginRight: 16,
    alignItems: "center",
  },
  dateText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  monthText: { color: "#fff", fontSize: 12 },
  dayText: { fontSize: 18, fontWeight: "600", color: "#000" },
  timeText: { fontSize: 14, color: "#666" },
  durationText: { fontSize: 12, color: "#999" },
  stationTitle: { fontSize: 18, fontWeight: "bold", color: "#000", marginBottom: 4 },
  address: { fontSize: 14, color: "#666", marginBottom: 12 },
  infoContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#f8f8f8",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  infoBox: { alignItems: "center", flex: 1, gap: h * 0.01 },
  infoTitle: { fontSize: 14, fontWeight: "600", color: "#666" },
  infoValue: { fontSize: 14, fontWeight: "bold", color: "#000" },
  costContainer: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    borderRadius: 8,
    marginVertical: 12,
    gap: h * 0.02,
  },
  costRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  costLabel: { fontSize: 14, color: "#666" },
  costValue: { fontSize: 14, fontWeight: "bold", color: "#000" },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    marginTop: h * 0.02,
  },
  totalLabel: { fontSize: 14, fontWeight: "600", color: "#000" },
  totalValue: { fontSize: 16, fontWeight: "bold", color: "#000" },
  buttonContainer: { flexDirection: "row", justifyContent: "space-between" },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    alignItems: "center",
    marginRight: 8,
  },
  cancelText: { fontSize: 16, fontWeight: "600", color: pallette.primary },
  navigateButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: "#34A853",
    borderRadius: 8,
    alignItems: "center",
  },
  navigateText: { fontSize: 16, fontWeight: "600", color: "#fff" },
  disabledButton: { opacity: 0.5 },
  disabledText: { color: "#aaa" },
});

export default BookingDetailsComponent;
