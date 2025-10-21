import React, { useRef, forwardRef, useImperativeHandle, useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Animated,
  Dimensions,
  Linking,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "../../contexts/LocationContext";
import { w, h } from "../../constants/dimensions";
import { adjust } from "../../helpers/common-functions";
import { bold, medium, semibold } from "../../utils/fonts";
import { pallette } from "../../utils/pallette";
import strings from "../../utils/strings";
import { fetchStations } from "../../redux/stationsSlice";
import AlertMessage from '../../extra/alertmessage';

const { width } = Dimensions.get("window");
const CARD_WIDTH = width * 0.9;
const CARD_MARGIN = w * 0.01;

const EVChargingStations = forwardRef((props, ref) => {
  const { onCardScroll, onStationSelect, selectedStation } = props;
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { currentLocation } = useLocation();
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const { stations, loading: stationsLoading } = useSelector(
    (state: any) => state.stations
  );

  // Sync with selected station from map
  useEffect(() => {
    if (selectedStation && flatListRef.current && stations.length > 0) {
      const stationIndex = stations.findIndex(s => s.id === selectedStation.id);
      if (stationIndex !== -1 && stationIndex !== currentIndex) {
        setCurrentIndex(stationIndex);
        flatListRef.current.scrollToIndex({
          index: stationIndex,
          animated: true,
          viewPosition: 0.5
        });
      }
    }
  }, [selectedStation, stations]);

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    scrollToIndex: (index) => {
      if (flatListRef.current && index >= 0 && index < stations.length) {
        setCurrentIndex(index);
        flatListRef.current.scrollToIndex({
          index: index,
          animated: true,
          viewPosition: 0.5
        });
        
        const station = stations[index];
        if (station && onCardScroll) {
          onCardScroll(station);
        }
      }
    }
  }));

 const openGoogleMaps = (station) => {
    if (station?.coordinates?.latitude && station?.coordinates?.longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${station.coordinates.latitude},${station.coordinates.longitude}`;
      Linking.openURL(url);
    } else {
      alert("Coordinates not available");
    }
  };
  const handleStationCardPress = (station) => {
    if (onStationSelect) {
      onStationSelect(station);
    }
    navigation.navigate(strings.hometab, {
      screen: strings.stationdetails,
      params: { station: station.originalData || station },
    });
  };

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    {
      useNativeDriver: true,
      listener: (event) => {
        const contentOffsetX = event.nativeEvent.contentOffset.x;
        const index = Math.round(contentOffsetX / (CARD_WIDTH + CARD_MARGIN * 2));
        if (index >= 0 && index < stations.length && index !== currentIndex) {
          setCurrentIndex(index);
          const station = stations[index];
          if (onCardScroll && station) {
            onCardScroll(station);
          }
        }
      }
    }
  );

  const renderStationCard = ({ item, index }) => {
    const inputRange = [
      (index - 1) * (CARD_WIDTH + CARD_MARGIN * 2),
      index * (CARD_WIDTH + CARD_MARGIN * 2),
      (index + 1) * (CARD_WIDTH + CARD_MARGIN * 2),
    ];

    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.9, 1.0, 0.9],
      extrapolate: "clamp",
    });

    const opacity = scrollX.interpolate({
      inputRange,
      outputRange: [0.7, 1, 0.7],
      extrapolate: "clamp",
    });

    const isSelected = selectedStation?.id === item.id;

    return (
      <Animated.View
        style={[
          styles.stationCard,
          {
            transform: [{ scale }],
            opacity,
            borderColor: isSelected ? pallette.primary : 'transparent',
            borderWidth: isSelected ? 1 : 0,
          },
        ]}
      >
        <TouchableOpacity 
          onPress={() => handleStationCardPress(item)}
          activeOpacity={0.8}
        >
          <View style={styles.cardHeader}>
            <Text style={styles.stationName} numberOfLines={1}>
              {item.name}
            </Text>
            <View
              style={[
                styles.statusIndicator,
                {
                  backgroundColor: item.available > 0 ? "#E6F4EA" : "#FFEBEB",
                },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  {
                    color: item.available > 0 ? "#4CAF50" : "#F44336",
                  },
                ]}
              >
                {item.available}/{item.totalPorts}{" "}
                {item.available > 0 ? "Available" : "Unavailable"}
              </Text>
            </View>
          </View>

          <Text style={styles.stationAddress} numberOfLines={2}>
            {item.address}
          </Text>

          <View style={styles.detailsRow}>
            <Text style={styles.detailText}>{item.current_type}</Text>
            <Text style={styles.detailText}>⚡{item.power}</Text>
            <Text style={styles.detailText}>{item.price}/kWh</Text>
          </View>

          <View style={styles.footer}>
            <View style={styles.connectorContainer}>
              {item.connectors && item.connectors.slice(0, 3).map((conn, idx) => (
                <View key={idx} style={styles.connectorTag}>
                  <Text style={styles.connectorText}>{conn}</Text>
                </View>
              ))}
              {item.connectors && item.connectors.length > 3 && (
                <View style={styles.connectorTag}>
                  <Text style={styles.connectorText}>
                    +{item.connectors.length - 3}
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity 
              onPress={() => openGoogleMaps(item)}
              activeOpacity={0.7}
            >
              <View style={styles.distanceContainer}>
                <Image
                  source={require("../../assets/images/icons/location.png")}
                  style={styles.icon}
                />
                <Text style={styles.distance}> Navigate</Text>
              </View>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  if (stationsLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={pallette.primary} />
        <Text style={styles.loadingText}>Loading stations...</Text>
      </View>
    );
  }

  if (stations.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.noStationsText}>No charging stations found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Nearby Charging Stations</Text>
      <Animated.FlatList
        ref={flatListRef}
        data={stations}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderStationCard}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        snapToInterval={CARD_WIDTH + CARD_MARGIN * 2}
        decelerationRate="fast"
        onScroll={handleScroll}
        scrollEventThrottle={16}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={5}
        initialScrollIndex={currentIndex}
        getItemLayout={(data, index) => ({
          length: CARD_WIDTH + CARD_MARGIN * 2,
          offset: (CARD_WIDTH + CARD_MARGIN * 2) * index,
          index,
        })}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: adjust(13),
    fontFamily: bold,
    color: pallette.black,
    marginLeft: w * 0.05,
    marginBottom: 5,
    // marginTop: 2,
  },
  icon: {
    height: w * 0.05,
    width: w * 0.05,
    resizeMode: "contain",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    color: pallette.primary,
    fontSize: 14,
  },
  noStationsText: {
    color: pallette.grey,
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: CARD_MARGIN,
  },
  stationCard: {
    width: CARD_WIDTH,
    backgroundColor: pallette.white,
    borderRadius: w * 0.04,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginHorizontal: CARD_MARGIN,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    marginBottom:10,
    
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 3,
  },
  stationName: {
    fontSize: adjust(14),
    fontFamily: bold,
    color: pallette.black,
    flex: 1,
    marginRight: 12,
  },
  statusIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusText: {
    fontSize: adjust(12),
    fontFamily: semibold,
  },
  stationAddress: {
    fontSize: adjust(12),
    color: pallette.grey,
    marginBottom: 7,
    lineHeight: 18,
  },
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    // marginBottom: 12,
  },
  detailText: {
    fontSize: adjust(10),
    color: "#000",
    fontFamily: bold,
  },
  connectorContainer: {
    flexDirection: "row",
    flexWrap: 'wrap',
    flex: 1,
    marginRight: 12,
  },
  connectorTag: {
    backgroundColor: "#F0F0F0",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 6,
    // marginBottom: 4,
  },
  connectorText: {
    fontSize: adjust(11),
    color: "#333",
    fontFamily: medium,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  distanceContainer: {
    backgroundColor: pallette.primary,
    paddingHorizontal: w * 0.02,
    paddingVertical: w * 0.01,
    borderRadius: w * 0.03,
    flexDirection: "row",
    alignItems: "center",
  },
  distance: {
    color: pallette.white,
    fontFamily: bold,
    fontSize: adjust(13),
  },
});

export default EVChargingStations;