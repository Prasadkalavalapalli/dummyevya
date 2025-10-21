import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { h, w } from "../../constants/dimensions";
import { nav } from "../../helpers/common-functions";
import strings from "../../utils/strings";
import StationsService from "../../axios/Apis";
import { useAppContext } from "../../contexts/app-context";

const ScheduleCard = ({ item, onClick }: any) => (
  <TouchableOpacity
    onPress={() => {
      console.log("Clicked booking:", item);
      onClick(item);
    }}
    style={styles.card}
  >
    <View style={styles.dateContainer}>
      <Text style={styles.dateText}>{item.date || "--"}</Text>
      <Text style={styles.monthText}>{item.month || ""}</Text>
    </View>
    <View style={styles.dayContainer}>
      <Text style={styles.dayText}>{item.day || ""}</Text>
      <Text style={styles.timeText}>{item.timeSlot || ""}</Text>
      <Text style={styles.durationText}>{item.duration || ""}</Text>
    </View>
    <Image
      source={require("../../assets/images/icons/right.png")}
      style={styles.icon}
    />
  </TouchableOpacity>
);

const ScheduleList = ({ navigation, activeTab }: any) => {
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState<any[]>([]);
  const { contextState } = useAppContext();
  const { userId } = contextState;
  // const userId = 1146; // Replace with dynamic user ID if needed

  const loadBookings = async () => {
    setLoading(true);
    try {
      let response;
      if (activeTab === "Upcoming") {
        response = await StationsService.getUpcomingReservations(userId);
      } else if (activeTab === "Completed") {
        response = await StationsService.getCompletedReservations(userId);
      } else {
        response = await StationsService.getCancelledReservations(userId);
      }

      console.log("API Response:", response);

      const list = (response?.data || []).map((b: any) => {
        const startTime = b.startTime || b.startDateTime;
        const endTime = b.endTime || b.expiryDateTime;

        const formatted = formatSchedule(startTime, endTime);

        return {
          ...formatted,
          reservationId: b.reservationId,
          status: b.status,
          id: b.id,
        };
      });

      setBookings(list);
    } catch (error) {
      console.error("Error loading bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, [activeTab]);

  if (loading) {
    return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;
  }

  return (
    <FlatList
      data={bookings}
      keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
      renderItem={({ item }) => (
        <ScheduleCard
          item={item}
          onClick={() =>
            nav(navigation, strings.bookingdetails, {
              reservationId: item.reservationId,
            })
          }
        />
      )}
      contentContainerStyle={styles.listContainer}
      ListEmptyComponent={
        <Text style={{ textAlign: "center", marginTop: 40, color: "#888" }}>
          No {activeTab} bookings found
        </Text>
      }
    />
  );
};

const formatSchedule = (start: string, end: string) => {
  if (!start || !end)
    return { date: "--", month: "--", day: "--", timeSlot: "--", duration: "--" };

  const startDate = new Date(start);
  const endDate = new Date(end);

  const day = startDate.toLocaleDateString("en-US", { weekday: "long" });
  const date = startDate.getDate().toString().padStart(2, "0");
  const month = startDate.toLocaleDateString("en-US", { month: "short" }).toUpperCase();

  const options = { hour: "2-digit", minute: "2-digit" };
  const timeSlot = `${startDate.toLocaleTimeString([], options)} - ${endDate.toLocaleTimeString(
    [],
    options
  )}`;

  const durationMins = Math.round((endDate.getTime() - startDate.getTime()) / 60000);
  const duration = `${durationMins} mins`;

  return { date, month, day, timeSlot, duration };
};

const styles = StyleSheet.create({
  listContainer: {
    padding: 16,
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
  dayContainer: {
    width: w * 0.6,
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
  icon: {
    height: w * 0.04,
    width: w * 0.04,
    resizeMode: "contain",
  },
});

export default ScheduleList;
