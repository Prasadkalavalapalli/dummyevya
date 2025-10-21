import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  RefreshControl,
} from "react-native";
import axios from "axios";
import { pallette } from "../utils/pallette";
import NeedHelpPopup from "./NeedHelpScreen";
import { useNavigation } from "@react-navigation/native";
import Header from "../components/header-with-skip";

interface Note {
  id: number;
  title: string;
  notes: string;
}

interface Ticket {
  id: number;
  ticketId: string; // string as backend returns
  issue: string;
  category: string;
  email?: string;
  status: string;
  comment?: string | null;
  notes?: Note[] | null;
  createdDate?: string | null;
}

const HelpScreen: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [activeTab, setActiveTab] = useState<"open" | "closed">("open");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [popupVisible, setPopupVisible] = useState(false);
const navigation=useNavigation();
  // Fetch tickets from backend
  const fetchTickets = async () => {
    try {
      if (!refreshing) setLoading(true);
      const res = await axios.get<Ticket[]>(
        "https://backend.chargeevya.com/services/issues/tickets"
      );
      console.log("Fetched tickets:", res.data);
      setTickets(res.data || []);
    } catch (error) {
      console.error("Error fetching tickets:", error);
      Alert.alert("Error", "Unable to fetch tickets");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  // Filter tickets based on tab
  const filteredTickets = tickets.filter(
    (t) =>
      t.status &&
      (activeTab === "open"
        ? t.status.toLowerCase() === "open"
        : ["closed", "resolved"].includes(t.status.toLowerCase()))
  );

  // Add new ticket
  const addTicket = async (ticketData: Partial<Ticket> & { type: string; userId: number }) => {
    try {
      setLoading(true);
      const res = await axios.post(
        "https://backend.chargeevya.com/services/issues/createticket",
        ticketData
      );
      Alert.alert("Success", `Ticket #${res.data.ticketId} created successfully`);

      // Append new ticket to state so it shows immediately
      setTickets((prev) => [res.data, ...prev]);
    } catch (error: any) {
      console.error("Error creating ticket:", error.response || error);
      Alert.alert("Error", error?.response?.data?.message || "Unable to create ticket");
    } finally {
      setLoading(false);
    }
  };

  const renderTicket = ({ item }: { item: Ticket }) => (
    <View style={styles.ticketCard}>
      <View style={styles.ticketHeader}>
        <Text style={styles.ticketId}>#{item.ticketId}</Text>
        <Text
          style={[
            styles.ticketStatus,
            { color: item.status.toLowerCase() === "closed" ? "green" : pallette.primary },
          ]}
        >
          {item.status?.toUpperCase()}
        </Text>
      </View>
      <Text style={styles.ticketCategory}>{item.category}</Text>
      <Text style={styles.ticketIssue}>{item.issue}</Text>
      {item.comment ? <Text style={styles.comment}>💬 {item.comment}</Text> : null}
      {item.notes?.length ? (
        <View style={styles.notesContainer}>
          {item.notes.map((n) => (
            <Text key={n.id} style={styles.noteItem}>
              📝 {n.title}: {n.notes}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View>
        
       <Header
              onback={() => {navigation.goBack()}}
              active={1}
              onSkip={() => {}}
              skippable={false}
              hastitle={true}
              title={'Help Center'}
            />
            <View  style={styles.header}>
        <TouchableOpacity style={styles.addButton} onPress={() => setPopupVisible(true)}>
          <Text style={styles.addButtonText}>＋ Add</Text>
        </TouchableOpacity></View>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "open" && styles.activeTab]}
          onPress={() => setActiveTab("open")}
        >
          <Text style={[styles.tabText, activeTab === "open" && styles.activeTabText]}>
            Open Issues
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "closed" && styles.activeTab]}
          onPress={() => setActiveTab("closed")}
        >
          <Text style={[styles.tabText, activeTab === "closed" && styles.activeTabText]}>
            Closed / Resolved
          </Text>
        </TouchableOpacity>
      </View>

      {/* Ticket List */}
      {loading ? (
        <ActivityIndicator size="large" color={pallette.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={filteredTickets}
          keyExtractor={(item) => item.ticketId}
          renderItem={renderTicket}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchTickets();
              }}
              tintColor={pallette.primary}
            />
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No {activeTab === "open" ? "open" : "closed"} tickets
            </Text>
          }
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}

      {/* NeedHelpPopup */}
      <NeedHelpPopup
  visible={popupVisible}
  onClose={() => setPopupVisible(false)}
  onSubmit={(ticketData) => {
    // Automatically add default fields
    addTicket({
      ...ticketData,
      type: "Ticket",
      userId: 1051,
      status: "Open",
      orgId: 1,
      priority: "High",       // optional, can skip if not needed
    });
    setPopupVisible(false);
  }}
/>

    </SafeAreaView>
  );
};

export default HelpScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 15, paddingTop:24, },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  addButton: {
    backgroundColor: pallette.primary,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    // elevation: 4,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
    letterSpacing: 0.5,
  },
  headerText: {
    fontSize: 22,
    fontWeight: "bold",
    color: pallette.primary,
  },
  tabContainer: {
    flexDirection: "row",
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
  },
  activeTab: {},
  tabText: { fontSize: 16, color: "#555" },
  activeTabText: { color: pallette.primary, fontWeight: "bold" },
  ticketCard: {
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    padding: 15,
    marginVertical: 8,
    elevation: 2,
  },
  ticketHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  ticketId: { fontWeight: "bold", fontSize: 16 },
  ticketStatus: { fontSize: 12, fontWeight: "600" },
  ticketCategory: { fontSize: 14, fontWeight: "600", marginTop: 5 },
  ticketIssue: { fontSize: 14, marginTop: 4 },
  comment: { fontSize: 13, color: "#444", marginTop: 5 },
  notesContainer: { marginTop: 5 },
  noteItem: { fontSize: 13, color: "#555", marginTop: 2 },
  emptyText: { textAlign: "center", marginTop: 20, fontSize: 16, color: "#777" },
});
