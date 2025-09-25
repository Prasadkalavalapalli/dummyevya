import React, { useContext } from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet, FlatList } from "react-native";
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { ID, w } from "../../constants/dimensions";
import { pallette } from "../../utils/pallette";
import { nav } from "../../helpers/common-functions";
import strings from "../../utils/strings";
import { AppContext } from "../../contexts/app-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CommonActions } from "@react-navigation/native";


interface MenuItem {
  id: string;
  title: string;
  icon: string;
  onPress: () => void;
  gap?: boolean;
}

interface AccoutTabsProps {
  navigation: any;
}

const AccountTabs: React.FC<AccoutTabsProps> = ({navigation}) => {
  const context = useContext(AppContext);
  const logout = context?.logout;
  const menuItems: MenuItem[] = [
    { id: "1", title: "My Bookings", icon: "calendar-check", onPress: () => {} },
    { id: "2", title: "Favourite Stations", icon: "heart", onPress: () => {},  gap: true},
    { id: "3", title: "My Devices", icon: "car-alt", onPress: () => nav(navigation,strings.devices) },
    { id: "4", title: "My Address", icon: "map-marker-alt", onPress: () => {}, gap: true },
    { id: "5", title: "Profile", icon: "user-alt", onPress: () => nav(navigation,strings.profile,{userdetails: context?.contextState?.userdetails, from: 'account'}) },
    { id: "6", title: "Payment Methods", icon: "credit-card", onPress: () => {}, gap: true },
    { id: "7", title: "Help Center", icon: "headset", onPress: () => {} },
    { id: "8", title: "Privacy Policy", icon: "clipboard-list", onPress: () => {} },
    { id: "9", title: "About Evya", icon: "info-circle", onPress: () => {}, gap: true },
  ];

  const removeUser = async () => {
    await AsyncStorage.removeItem(ID);
    logout()
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{name: strings.landing}],
      }),
    );

  }

  return (
    <View style={styles.container}>
      {/* User Profile Section */}
      <TouchableOpacity style={styles.profileSection}>
        <Image source={require('../../assets/images/account/avatar.png')} style={styles.profileImage} />
        <View style={styles.profileInfo}>
          <Text style={styles.userName}>{context?.contextState?.userdetails?.fullname}</Text>
          <Text style={styles.phoneNumber}>{context?.contextState?.userdetails?.mobileNumber}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#999" />
      </TouchableOpacity>

      {/* Menu List */}
      <FlatList
        data={menuItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.menuItem,{marginBottom: item.gap ? 20 : 0}]} onPress={item.onPress}>
            <FontAwesome5 name={item.icon} size={18} color="#444" style={styles.menuIcon} />
            <Text style={styles.menuText}>{item.title}</Text>
            <Ionicons name="chevron-forward" size={18} color="#999" />
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.menuList}
      />

      {/* Logout Button */}
      <TouchableOpacity onPress={() => removeUser()} style={styles.logoutButton}>
        <Ionicons name="log-out-outline" size={18} color="#D9534F" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
  },
  profileImage: {
    width: w * 0.2,
    height: w * 0.2,
    borderRadius: 25,
    marginRight: 12,
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
  },
  phoneNumber: {
    fontSize: 14,
    color: "#666",
  },
  menuList: {
    marginTop: 12,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: pallette.lightgrey,
    padding: 14,
    marginBottom: 8,
  },
  menuIcon: {
    width: 24,
    textAlign: "center",
    marginRight: 12,
  },
  menuText: {
    flex: 1,
    color:'#000',
    fontSize: 16,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: w * 0.04,
    borderRadius: 8,
    marginTop: 16,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#D9534F",
    marginLeft: 6,
  },
});

export default AccountTabs;
