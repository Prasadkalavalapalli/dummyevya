import React from "react";
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity } from "react-native";
import { h, w } from "../../constants/dimensions";
import { nav } from "../../helpers/common-functions";
import strings from "../../utils/strings";

interface ScheduleItem {
  date: string;
  day: string;
  time: string;
  duration: string;
}

const scheduleData: ScheduleItem[] = [
  { date: "SEP 08", day: "Wednesday", time: "12:15 am - 12:45 am", duration: "45 Mins" },
  { date: "SEP 10", day: "Friday", time: "12:15 am - 12:45 am", duration: "45 Mins" },
  { date: "SEP 12", day: "Sunday", time: "12:15 am - 12:45 am", duration: "45 Mins" },
];

const ScheduleCard: React.FC<{ item: ScheduleItem, onClick: Function }> = ({ item, onClick }) => (
  <TouchableOpacity onPress={() => onClick()} style={styles.card}>
    <View style={styles.dateContainer}>
      <Text style={styles.dateText}>{item.date.split(" ")[1]}</Text>
      <Text style={styles.monthText}>{item.date.split(" ")[0]}</Text>
    </View>
    <View style={styles.dayContainer}>
      <Text style={styles.dayText}>{item.day}</Text>
      <Text style={styles.timeText}>{item.time}</Text>
      <Text style={styles.durationText}>{item.duration}</Text>
    </View>
    <Image source={require('../../assets/images/icons/right.png')} style={styles.icon} />
  </TouchableOpacity>
);

const ScheduleList: React.FC<{navigation: any}> = ({navigation}) => {
  return (
    <FlatList
      data={scheduleData}
      keyExtractor={(item) => item.date}
      renderItem={({ item }) => <ScheduleCard onClick={() => nav(navigation, strings.bookingdetails)} item={item} />}
      contentContainerStyle={styles.listContainer}
    />
  );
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
    width: w * 0.6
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
    resizeMode: 'contain',
  }
});

export default ScheduleList;
