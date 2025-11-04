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
import { bold, medium, regular, semibold } from "../../utils/fonts";
import { pallette } from "../../utils/pallette";
import strings from "../../utils/strings";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width * 0.9;
const CARD_MARGIN = w * 0.02;

/**
 * EVChargingStations Component - Displays horizontal list of nearby charging stations
 * Supports smooth scrolling, station selection, and navigation integration
 */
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

  /**
   * Synchronizes the carousel with the selected station from map
   * Automatically scrolls to the selected station when changed externally
   */
  useEffect(() => {
    if (selectedStation && flatListRef.current && stations.length > 0) {
      const stationIndex = stations.findIndex(station => station.id === selectedStation.id);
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

  /**
   * Exposes component methods to parent for external control
   */
  useImperativeHandle(ref, () => ({
    /**
     * Scrolls the carousel to a specific station index
     * @param {number} index - Index of the station to scroll to
     */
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

  /**
   * Opens Google Maps navigation to the selected charging station
   * @param {Object} station - Station object containing coordinates
   */
  const handleNavigationToStation = (station: any): void => {
    if (station?.coordinates?.latitude && station?.coordinates?.longitude) {
      const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${station.coordinates.latitude},${station.coordinates.longitude}`;
      Linking.openURL(mapsUrl);
    }
  };

  /**
   * Handles station card press - navigates to station details and notifies parent
   * @param {Object} station - Selected station object
   */
  const handleStationCardPress = (station: any): void => {
    if (onStationSelect) {
      onStationSelect(station);
    }
    navigation.navigate(strings.hometab, {
      screen: strings.stationdetails,
      params: { station: station.originalData || station },
    });
  };

  /**
   * Handles scroll events and updates current index with animation
   */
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

  /**
   * Renders individual station card with animated properties
   * @param {Object} param0 - Item and index from FlatList
   * @returns {JSX.Element} Animated station card component
   */
  const renderStationCard = ({ item, index }: { item: any; index: number }): JSX.Element => {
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
    const isStationAvailable = item.available > 0;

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
          {/* Card Header with Station Name and Status */}
          <View style={styles.cardHeader}>
            <Text style={styles.stationName} numberOfLines={1}>
              {item.name}
            </Text>
            <View
              style={[
                styles.statusIndicator,
                {
                  backgroundColor: isStationAvailable ? pallette.secondary : `${pallette.red}15`,
                },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  {
                    color: isStationAvailable ? pallette.primary : pallette.red,
                  },
                ]}
              >
                {item.available}/{item.totalPorts}{" "}
                {isStationAvailable ? "Available" : "Unavailable"}
              </Text>
            </View>
          </View>

          {/* Station Address */}
          <Text style={styles.stationAddress} numberOfLines={2}>
            {item.address}
          </Text>

          {/* Station Details Row */}
          <View style={styles.detailsRow}>
            <Text style={styles.detailText}>{item.current_type}</Text>
            <Text style={styles.detailText}>⚡{item.power}</Text>
            <Text style={styles.detailText}>{item.price}/kWh</Text>
          </View>

          {/* Card Footer with Connectors and Navigation */}
          <View style={styles.footer}>
            <View style={styles.connectorContainer}>
              {item.connectors && item.connectors.slice(0, 3).map((connector: string, index: number) => (
                <View key={index} style={styles.connectorTag}>
                  <Text style={styles.connectorText}>{connector}</Text>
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
              onPress={() => handleNavigationToStation(item)}
              activeOpacity={0.7}
            >
              <View style={styles.navigateButton}>
                <Image
                  source={require("../../assets/images/icons/location.png")}
                  style={styles.navigationIcon}
                />
                <Text style={styles.navigateText}>Navigate</Text>
              </View>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  // Display loading state
  if (stationsLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={pallette.primary} />
        <Text style={styles.loadingText}>Loading stations...</Text>
      </View>
    );
  }

  // Display empty state
  if (stations.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>No charging stations found</Text>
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
    marginBottom: 5,
  },
  sectionTitle: {
    fontSize: adjust(13),
    fontFamily: bold,
    color: pallette.black,
    marginLeft: w * 0.05,
    marginBottom: 5,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    color: pallette.primary,
    fontSize: 14,
    fontFamily: medium,
  },
  emptyText: {
    color: pallette.grey,
    fontSize: 16,
    fontFamily: medium,
  },
  listContent: {
    paddingHorizontal: CARD_MARGIN,
  },
  stationCard: {
    width: CARD_WIDTH,
    backgroundColor: pallette.white,
    borderRadius: w * 0.04,
    paddingHorizontal: 20,
    paddingVertical: 5,
    marginHorizontal: CARD_MARGIN,
    shadowColor: pallette.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    marginBottom: 10,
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
    fontFamily: regular,
  },
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  detailText: {
    fontSize: adjust(10),
    color: pallette.black,
    fontFamily: bold,
  },
  connectorContainer: {
    flexDirection: "row",
    flexWrap: 'wrap',
    flex: 1,
    marginRight: 12,
  },
  connectorTag: {
    backgroundColor: pallette.lightgrey,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 6,
  },
  connectorText: {
    fontSize: adjust(11),
    color: pallette.black,
    fontFamily: medium,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  navigateButton: {
    backgroundColor: pallette.primary,
    paddingHorizontal: w * 0.02,
    paddingVertical: w * 0.01,
    borderRadius: w * 0.03,
    flexDirection: "row",
    alignItems: "center",
  },
  navigationIcon: {
    height: w * 0.05,
    width: w * 0.05,
    resizeMode: "contain",
    tintColor: pallette.white,
  },
  navigateText: {
    color: pallette.white,
    fontFamily: bold,
    fontSize: adjust(13),
    marginLeft: 4,
  },
});

export default EVChargingStations;