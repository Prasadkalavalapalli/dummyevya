import React, { useEffect } from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { w } from "../../constants/dimensions";
import { pallette } from "../../utils/pallette";
import { nav } from "../../helpers/common-functions";
import strings from "../../utils/strings";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CommonActions } from "@react-navigation/native";
import { useDispatch, useSelector } from 'react-redux';
import { getUserDetails, logout } from '../../redux/AuthSlice';
import { useAppContext } from '../../contexts/app-context';
import { ID } from '../../constants/dimensions';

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
  const dispatch = useDispatch();
  const { logout: contextLogout } = useAppContext();
  
  // ✅ Get all data from Redux only
  const { user,  vehicles, address, account } = useSelector((state: any) => state.auth);
const { contextState, } = useAppContext();
    const { userId, } = contextState;
  const menuItems: MenuItem[] = [
    { 
      id: "1", 
      title: "My Bookings", 
      icon: "calendar-check", 
      onPress: () => nav(navigation, strings.mybookings) 
    },
    { 
      id: "2", 
      title: "Favourite Stations", 
      icon: "heart", 
      onPress: () => {},  
      gap: true
    },
    { 
      id: "3", 
      title: "My Devices", 
      icon: "car-alt", 
      onPress: () => nav(navigation, strings.devices) 
    },
    { 
      id: "4", 
      title: "My Address", 
      icon: "map-marker-alt", 
      onPress: () => nav(navigation, strings.address)
    },
    { 
      id: "5", 
      title: "Profile", 
      icon: "user-alt", 
      onPress: () => nav(navigation, strings.profile, { from: 'account' }) 
    },
    { 
      id: "6", 
      title: "Payment Methods", 
      icon: "credit-card", 
      onPress: () => {}, 
      gap: true 
    },
    { 
      id: "7", 
      title: "Help Center", 
      icon: "headset", 
      onPress: () => nav(navigation, strings.help) 
    },
    { 
      id: "8", 
      title: "Privacy Policy", 
      icon: "clipboard-list", 
      onPress: () => nav(navigation, strings.privacypolicy) 
    },
    { 
      id: "9", 
      title: "About Evya", 
      icon: "info-circle", 
      onPress: () => nav(navigation, strings.aboutevya), 
      gap: true 
    },
  ];

  console.log(userId)
  useEffect(() => {
    if (userId && (!user || Object.keys(user).length === 0)) {
      console.log('Fetching user data for ID:', userId);
      dispatch(getUserDetails(userId));
    }
  
  }, [userId, user, dispatch]);

  const handleLogout = async () => {
    try {
      // Clear async storage
      await AsyncStorage.removeItem(ID);
      
      // Clear Redux state
      dispatch(logout());
      
      // Clear Context state
      await contextLogout();
      
      // Navigate to landing page
      setTimeout(() => {
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{name: strings.landing}],
          }),
        );
      }, 100);
      
    } catch (error) {
      console.error('Logout error:', error);
      // Force navigation even if there's an error
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{name: strings.landing}],
        }),
      );
    }
  };

  // ✅ Simplified: Get display data from Redux only
  const getDisplayData = () => {
    if (!user) {
      return { username: "Guest User", mobileNumber: "" };
    }

    const username = user.username || user.name || "Guest User";
    const mobileNumber = user.mobileNumber || user.phone || "";

    return { username, mobileNumber };
  };

  const { username, mobileNumber } = getDisplayData();

  return (
    <View style={styles.container}>
      {/* Profile Section */}
      <TouchableOpacity 
        style={styles.profileSection} 
        onPress={() => nav(navigation, strings.profile, { from: 'account' })}
      >
        <Image 
          source={require('../../assets/images/account/avatar.png')} 
          style={styles.profileImage} 
        />
        <View style={styles.profileInfo}>
          <Text style={styles.userName}>{username}</Text>
          <Text style={styles.phoneNumber}>
            {mobileNumber ? `+91 ${mobileNumber}` : "Add phone number"}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#999" />
      </TouchableOpacity>

      {/* Menu List */}
      <View style={styles.menuList}>
        {menuItems.map((item) => (
          <TouchableOpacity 
            key={item.id} 
            style={[
              styles.menuItem, 
              {marginBottom: item.gap ? 20 : 8}
            ]} 
            onPress={item.onPress}
          >
            <FontAwesome5 
              name={item.icon} 
              size={18} 
              color="#444" 
              style={styles.menuIcon} 
            />
            <Text style={styles.menuText}>{item.title}</Text>
            <Ionicons name="chevron-forward" size={18} color="#999" />
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout Button */}
      <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
        <Ionicons name="log-out-outline" size={18} color="#D9534F" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

// Styles (keep the same)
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