
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Linking
} from "react-native";
import { h, w } from "../../constants/dimensions";
import { pallette } from "../../utils/pallette";
import TopTabs from "../../components/top-tabs";
import Icon from "react-native-vector-icons/MaterialIcons";
import { bold, regular } from "../../utils/fonts";
import BackArrow from "../../extra/backarrow";
import strings from "../../utils/strings";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";

// Connector Card Component
const ConnectorCard = ({ slot, connectorType, price, status, currentType, capacity, selected, onPress }) => {
  const connectorIcon = require("../../assets/images/chargers/c1.png");

   const getStatusInfo = () => {
    switch (status) {
      case "Available":
        return { 
          bgColor: "#E6F4EA", 
          textColor: "#4CAF50", 
          text: "Available", 
          headerBg: "#E6F4EA" 
        };
      case "In Use":
        return { 
          bgColor: "#FFF6E6", 
          textColor: "#FF9800", 
          text: "In Use", 
          headerBg: "#FFF6E6" 
        };
      case "Inoperative":
      case "Unavailable":
        return { 
          bgColor: "#F5F5F5", 
          textColor: "#9E9E9E", 
          text: "Inactive", 
          headerBg: "#F5F5F5" 
        };
      default:
        return { 
          bgColor: "#F5F5F5", 
          textColor: "#9E9E9E", 
          text: status, 
          headerBg: "#F5F5F5" 
        };
    }
  };
   const statusInfo = getStatusInfo();
  const isSelected = selected?.slot === slot;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      disabled={status !== "Available" && status !== "In Use"}
        style={[
        styles.connectorCard,
        { borderColor: isSelected ? "#4CAF50" : "#E0E0E0", borderWidth: 1.5 },
        (status === "Inoperative" || status === "Unavailable") && { opacity: 0.7 },
      ]}
    >
      <View style={[
        styles.headerContainer,
        { backgroundColor: isSelected ? "#4CAF50" : statusInfo.headerBg }
      ]}>
         <Text style={[
          styles.slotText,
          { color: isSelected ? "#fff" : "#000" }
        ]}>
          {slot}{isSelected ? " • Selected" : ""}
        </Text>
        <Text style={[
          styles.statusText,
          { color: isSelected ? "#fff" : statusInfo.textColor }
        ]}>
          {statusInfo.text}
        </Text>
      </View>
      
      {/* Details Row */}
      <View style={styles.detailsContainer}>
        <View style={styles.detailColumn}>
        <Image 
          source={require("../../assets/images/chargers/c1.png")} 
          style={styles.connectorIcon} 
          resizeMode="contain"
        />
        <Text style={styles.detailValue}>{connectorType}</Text>
      </View>
      <View style={styles.separator} />
        {/* Price */}
        <View style={styles.detailColumn}>
          <Text style={styles.detailLabel}>Price</Text>
          <Text style={styles.detailValue}>{price}</Text>
        </View>
        
        <View style={styles.separator} />
        
        {/* Current Type */}
        <View style={styles.detailColumn}>
          <Text style={styles.detailLabel}>Level</Text>
          <Text style={styles.detailValue}>{currentType || "AC/DC"}</Text>
        </View>
        
        <View style={styles.separator} />
        
        {/* Capacity */}
        <View style={styles.detailColumn}>
          <Text style={styles.detailLabel}>Power</Text>
          <Text style={styles.detailValue}>{capacity || "Varies"}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// Charger Tab Component
const ChargerTab = ({ name, isActive, onPress }) => {
  return (
    <TouchableOpacity
      style={[styles.chargerTab, isActive && styles.chargerTabActive]}
      onPress={onPress}
    >
      <Text style={[styles.chargerTabText, isActive && styles.chargerTabTextActive]}>
        {name}
      </Text>
    </TouchableOpacity>
  );
};

// Amenities Component
const AmenitiesSection = () => {
  const amenities = [
    { name: "Restrooms", icon: "wc" },
    { name: "Lounge", icon: "weekend" },
    { name: "Wi-Fi", icon: "wifi" },
    { name: "Shopping", icon: "shopping-cart" },
    { name: "Cafe", icon: "local-cafe" },
    { name: "Mechanic", icon: "handyman" },
  ];

  return (
    <View style={styles.amenitiesSection}>
      <Text style={styles.sectionTitle}>Amenities</Text>
      <View style={styles.amenitiesGrid}>
        {amenities.map((amenity, index) => (
          <View key={index} style={styles.amenityItem}>
            <Icon name={amenity.icon} size={24} color={pallette.primary} />
            <Text style={styles.amenityText}>{amenity.name}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// Contact Details Component
const ContactSection = ({ station }) => {
  return (
    <View style={styles.contactSection}>
      <Text style={styles.sectionTitle}>Contact Details</Text>
      
      <View style={styles.contactItem}>
        <Icon name="location-on" size={20} color={pallette.primary} />
        <View style={styles.contactText}>
          <Text style={styles.contactLabel}>Location</Text>
          <Text style={styles.contactValue}>
            {station.locations && station.locations[0]?.address || "Address not available"}
          </Text>
        </View>
      </View>
      
      <View style={styles.contactItem}>
        <Icon name="phone" size={20} color={pallette.primary} />
        <View style={styles.contactText}>
          <Text style={styles.contactLabel}>Contact Details</Text>
          <Text style={styles.contactValue}>{station.managerPhone || "Not available"}</Text>
          <Text style={styles.contactValue}>{station.managerEmail || "Not available"}</Text>
        </View>
      </View>
    </View>
  );
};

// Main Screen Component
const EVChargingScreen = ({navigation, route }) => {
  const { station } = route.params;
  console.log(station)
  // Transform API data to match our component structure
  
  const transformedStation = {
    id: station.siteId,
    name: station.siteName,
    address: station.locations && station.locations[0]?.address || "Address not available",
    image: require("../../assets/images/chargingstation.png"),
    coordinates: {
  latitude: station.locations && station.locations[0]?.latitude,
  longitude: station.locations && station.locations[0]?.longitude,
},
    chargers: station.stations.map((stationItem, index) => ({
      name: stationItem.stationName || `Charger ${index + 1}`,
      connectors: stationItem.ports.map((port, portIndex) => ({
        slot: `Slot ${portIndex + 1}`,
        type: port.connectorType,
        price: `₹${port.billingAmount}/${port["billing units"] || "kW"}`,
        status: port.statusNotifications && port.statusNotifications[0]?.status || "Unknown",
        currentType: port.powerType,
        capacity: `${port["power capacity"]}kW`,
        portid: port.portId,
      }))
    }))
  };
  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Reset state when screen is focused
      setSelectedCharger(transformedStation.chargers[0]);
      setSelectedConnector(null);
      setActiveTab(0);
    });

    return unsubscribe;
  }, [navigation, transformedStation]);

  const tabs = ["Chargers", "Information"];
  const [activeTab, setActiveTab] = useState(0);
  const [selectedCharger, setSelectedCharger] = useState(transformedStation.chargers[0]);
  const [selectedConnector, setSelectedConnector] = useState(null);
console.log(selectedConnector);
  const handleSelectConnector = (connector) => {
    setSelectedConnector({
      ...connector,
      fullSlot: `${selectedCharger.name} - ${connector.slot}`
    });
  };
  const openGoogleMaps = (station) => {
    if (station?.coordinates?.latitude && station?.coordinates?.longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${station.coordinates.latitude},${station.coordinates.longitude}`;
      Linking.openURL(url);
    } else {
      alert("Coordinates not available");
    }}
  // Check if selected connector is available for connecting
  const isConnectorAvailableForConnect = selectedConnector?.status === "Available";
  
  // Check if selected connector is available for booking (both Available and In Use)
  const isConnectorAvailableForBooking = selectedConnector && 
    (selectedConnector.status === "Available" || selectedConnector.status === "In Use");

  return (
    <View style={styles.container}>
      <View style={{ marginTop: h * 0.02, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 }}>
        <BackArrow onPress={() => navigation.goBack()} />
        <Text style={{ fontSize: 18, fontWeight: 'bold', marginLeft: 8, color: pallette.black }}>
          Station Details
        </Text>
      </View>
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Station Image */}
        <View style={styles.stationImageContainer}>
          <Image source={transformedStation.image} style={styles.stationImage} />
        </View>
        
        {/* Station Info */}
        <View style={styles.stationInfo}>
          <View style={styles.stationHeader}>
            <Text style={styles.stationName}>{transformedStation.name}</Text>
            <View style={styles.actionIcons}>
              <TouchableOpacity style={styles.iconButton}>
                <Icon name="favorite-border" size={24} color={pallette.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <Icon name="share" size={24} color={pallette.primary} />
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={styles.addressContainer}>
            <Icon name="location-on" size={16} color="#666" />
            <Text style={styles.addressText}>{transformedStation.address}</Text>
          </View>
        </View>
        
        {/* Main Tabs */}
        <TopTabs tabs={tabs} onTabChange={setActiveTab} />
        
        {/* Tab Content */}
        {activeTab === 0 ? (
          <View style={styles.chargersContainer}>
            {/* Charger Selection Tabs */}
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.chargerTabsContainer}
            >
              {transformedStation.chargers.map((charger, index) => (
                <ChargerTab
                  key={index}
                  name={charger.name}
                  isActive={selectedCharger.name === charger.name}
                  onPress={() => {
                    setSelectedCharger(charger);
                    setSelectedConnector(null);
                  }}
                />
              ))}
            </ScrollView>
            
            {/* Selected Charger's Connectors */}
            <View style={styles.connectorsSection}>
              <Text style={styles.sectionTitle}>Select a Connector</Text>
              <FlatList
                data={selectedCharger.connectors}
                keyExtractor={(item, index) => `${item.slot}-${index}`}
                renderItem={({ item }) => (
                  <ConnectorCard
                    slot={item.slot}
                    connectorType={item.type}
                    price={item.price}
                    status={item.status}
                    currentType={item.currentType}
                    capacity={item.capacity}
                    selected={selectedConnector}
                    onPress={() => handleSelectConnector(item)}
                  />
                )}
                // numColumns={2}
                // columnWrapperStyle={styles.row}
                // scrollEnabled={false}
              />
            </View>
          </View>
        ) : (
          <View style={styles.infoSection}>
            <AmenitiesSection />
            <ContactSection station={station} />
          </View>
        )}
      </ScrollView>
      
      {/* Bottom Action Buttons */}
      <View style={styles.actionBar}>
         <TouchableOpacity
          style={[
            styles.actionButton, 
            styles.bookButton,
            !isConnectorAvailableForBooking && styles.disabledButton
          ]}
          onPress={() => {
            if (isConnectorAvailableForBooking) {
              navigation.navigate("Book Charger", {
                station: transformedStation,
                connector: selectedCharger,
              });
            }
          }}
          disabled={!isConnectorAvailableForBooking}
        >
          <Text style={[
            styles.bookButtonText,
            !isConnectorAvailableForBooking && styles.disabledButtonText
          ]}>
            Book
          </Text>
        </TouchableOpacity> 
        
      {/*  <TouchableOpacity
            style={[
              styles.actionButton,
              styles.bookButton,
              // !isConnectorAvailableForBooking && styles.disabledButton
            ]}
            onPress={() => navigation.navigate(strings.hometab, { screen: strings.feedbackcheckin})}
          >

  
  <View>
    {/* <Image source={require('../../assets/images/icons/location.png')} style={styles.icon} /> 
    <Text
      style={[
        styles.bookButtonText,
        // !isConnectorAvailableForBooking && styles.disabledButtonText
      ]}
    >
      Check In
    </Text>
  </View>
</TouchableOpacity>
         <TouchableOpacity
  style={[
    styles.actionButton,
    styles.bookButton,
    !isConnectorAvailableForBooking && styles.disabledButton
  ]}
  onPress={() => {
    if (isConnectorAvailableForBooking) {
      openGoogleMaps(transformedStation);
    }
  }}
>

  
  <View>
    {/* <Image source={require('../../assets/images/icons/location.png')} style={styles.icon} />
    <Text
      style={[
        styles.bookButtonText,
        !isConnectorAvailableForBooking && styles.disabledButtonText
      ]}
    >
      Navigate
    </Text>
  </View>
</TouchableOpacity>*/}

  


        <TouchableOpacity
          style={[
            styles.actionButton, 
            styles.connectButton,
            !isConnectorAvailableForConnect && styles.disabledButton
          ]}
          onPress={() => {
            if (isConnectorAvailableForConnect) {
              navigation.navigate("Connect Charger", {
                station: transformedStation,
                connector: selectedConnector,
              });
            }
          }}
          disabled={!isConnectorAvailableForConnect}
        >
          <Text style={[
            styles.connectButtonText,
            !isConnectorAvailableForConnect && styles.disabledButtonText
          ]}>
            Connect
          </Text>
        </TouchableOpacity> 
      </View>
    </View>
  );
};



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
    icon: {
    height: w * 0.05,
    width: w * 0.05,
    resizeMode: 'contain'
  },
  distanceContainer: {
    backgroundColor: pallette.primary,
    paddingHorizontal: w * 0.2,
    paddingVertical: w * 0.04,
    borderRadius: w * 0.02,
    flexDirection: 'row',
    alignItems: 'center',
    
  },
  distance: {
    color: pallette.white,
    fontSize: 16,
    fontFamily: bold,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 6,
  },
  stationImageContainer: {
    alignItems: "center",
    marginVertical: 0,
  },
  stationImage: {
    width: w * 0.9,
    height: h * 0.25,
    resizeMode: "contain",
  },
  stationInfo: {
  paddingHorizontal: 16, // left & right only
},
  stationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 0,
  },
  stationName: {
    fontSize: 22,
    fontFamily: bold,
    color: "#000",
  },
  actionIcons: {
    flexDirection: "row",
  },
  iconButton: {
    marginLeft: 16,
  },
  addressContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  addressText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 4,
  },
  chargersContainer: {
    padding: 16,
  },
  chargerTabsContainer: {
    flexDirection: "row",
    marginBottom: 16,
  },
  chargerTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    marginRight: 8,
  },
  chargerTabActive: {
    backgroundColor: pallette.primary,
  },
  chargerTabText: {
    color: "#666",
    fontWeight: "500",
  },
  chargerTabTextActive: {
    color: "#fff",
  },
  connectorsSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: bold,
    // marginBottom: 16,
    color: "#000",
  },
  connectorHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  slotText: {
    fontSize: 16,
    fontFamily: bold,
    color: "#000",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  connectorContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  connectorInfo: {
    flex: 1,
  },
  connectorTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  connectorImage: {
    width: 24,
    height: 24,
    marginRight: 8,
  },
  smallIcon: {
    width: 16,
    height: 16,
    marginRight: 4,
  },
  connectorType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: "#000",
  },
  connectorDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  detailText: {
    fontSize: 14,
    color: "#666",
    fontWeight: '500',
  },
  priceContainer: {
    marginTop: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: pallette.primary,
  },
  selectedIndicator: {
    marginLeft: 8,
  },
  infoSection: {
    padding: 16,
  },
  amenitiesSection: {
    marginBottom: 24,
  },
  amenitiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  amenityItem: {
    width: "30%",
    alignItems: "center",
    marginBottom: 16,
  },
  amenityText: {
    marginTop: 8,
    fontSize: 14,
    textAlign: "center",
  },
  contactSection: {
    marginBottom: 24,
  },
  contactItem: {
    flexDirection: "row",
    marginBottom: 16,
  },
  contactText: {
    marginLeft: 12,
    flex: 1,
  },
  contactLabel: {
    fontSize: 16,
    fontFamily: bold,
    marginBottom: 4,
    color: "#000",
  },
  contactValue: {
    fontSize: 14,
    color: "#666",
  },
  actionBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    padding: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  actionButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
    connectorCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    margin: 6,
    flex: 1,
    overflow: "hidden",
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  // slotText: {
  //   fontSize: 14,
  //   fontWeight: "600",
  // },
  // statusText: {
  //   fontSize: 14,
  //   fontWeight: "600",
  // },
  connectorTypeContainer: {
    flexDirection: "row",
    alignItems: "center",
    // paddingHorizontal: 16,
    // marginTop: 12,
    // marginBottom: 12,
  },
  connectorIcon: {
    width: 23,
    height: 23,
    marginRight: 8,
  },
  connectorTypeText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  detailsContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  detailColumn: {
    flex: 1,
    alignItems: "center",
  },
  detailLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  separator: {
    width: 1,
    height: "100%",
    backgroundColor: "#E0E0E0",
  },

  bookButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: pallette.primary,
    marginRight: 12,
  },
  connectButton: {
    backgroundColor: pallette.primary,
  },
  disabledButton: {
    backgroundColor: "#ccc",
    borderColor: "#ccc",
  },
  bookButtonText: {
    color: pallette.primary,
    fontSize: 16,
    fontFamily: bold,
  },
  connectButtonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: bold,
  },
  disabledButtonText: {
    color: "#888",
  },
  selectedText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: "600",
    color: "#4CAF50",
  },
  
});

export default EVChargingScreen;