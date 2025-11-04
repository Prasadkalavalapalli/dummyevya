import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { h, w } from '../../constants/dimensions';
import { pallette } from '../../utils/pallette';
import { adjust } from '../../helpers/common-functions';
import { bold, medium, semibold, regular } from '../../utils/fonts';
import Header from '../../components/header-with-skip';
import ErrorMessage from '../../extra/errormessages';
import BookingSuccessPopup from '../../extra/BookingSuccessPopup';
import StationsService from '../../axios/Apis';
import { useAppContext } from '../../contexts/app-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AlertMessage from '../../extra/alertmessage';
import { useSelector } from 'react-redux';

/**
 * Props for Book Charger Screen Component
 */
interface BookChargerScreenProps {
  route: any;
  navigation: any;
}

/**
 * Time slot configuration constants
 */
const TIME_CONFIG = {
  START_HOUR: 6,
  END_HOUR: 22,
  INTERVAL_MINUTES: 15,
  COST_PER_MINUTE: 1,
  AUTO_SCROLL_DELAY: 100
};

/**
 * Default values for missing data
 */
const DEFAULT_VALUES = {
  SITE_NAME: 'Unknown Site',
  CONNECTOR_NAME: 'Connector details not available',
  ADDRESS: 'Address not available',
  CONNECTOR_TYPE: 'Unknown',
  POWER_CAPACITY: 'Unknown',
  PRICE: '₹0/kWh'
};

/**
 * Generates time slots from configured start to end hours in specified intervals
 */
const generateTimeSlots = (): string[] => {
  const times: string[] = [];
  
  for (let hour = TIME_CONFIG.START_HOUR; hour <= TIME_CONFIG.END_HOUR; hour++) {
    for (let minute = 0; minute < 60; minute += TIME_CONFIG.INTERVAL_MINUTES) {
      const period = hour >= 12 ? 'pm' : 'am';
      const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
      times.push(
        `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`
      );
    }
  }
  
  return times;
};

/**
 * Converts time string to minutes for sorting and calculations
 */
const convertTimeToMinutes = (time: string): number => {
  const [timePart, ampm] = time.split(' ');
  const [hours, minutes] = timePart.split(':').map(Number);
  
  let totalMinutes = hours * 60 + minutes;
  
  if (ampm === 'pm' && hours !== 12) totalMinutes += 12 * 60;
  if (ampm === 'am' && hours === 12) totalMinutes -= 12 * 60;
  
  return totalMinutes;
};

/**
 * Converts minutes back to formatted time string
 */
const convertMinutesToTimeString = (minutes: number): string => {
  let hours = Math.floor(minutes / 60);
  let mins = minutes % 60;
  let ampm = 'am';
  
  if (hours >= 12) {
    ampm = 'pm';
    if (hours > 12) hours -= 12;
  }
  if (hours === 0) hours = 12;
  
  return `${hours}:${mins.toString().padStart(2, '0')} ${ampm}`;
};

/**
 * Converts 12-hour time string to ISO format (2025-10-23T17:30:00.000Z)
 */
const convertToISOFormat = (timeString: string): string => {
  const [timePart, period] = timeString.split(' ');
  const [hours, minutes] = timePart.split(':').map(Number);
  
  // Create a date object for today in UTC
  const today = new Date();
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();
  const day = today.getUTCDate();
  
  // Convert to 24-hour format
  let hour24 = hours;
  if (period === 'pm' && hours !== 12) {
    hour24 = hours + 12;
  } else if (period === 'am' && hours === 12) {
    hour24 = 0;
  }
  
  // Create UTC date directly - no timezone conversion
  const utcDate = new Date(Date.UTC(year, month, day, hour24, minutes, 0, 0));
  
  return utcDate.toISOString();
};
/**
 * Converts ISO date string to display time format
 */
const convertISOToDisplayTime = (isoString: string): string => {
  const date = new Date(isoString);
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const period = hours >= 12 ? 'pm' : 'am';
  const displayHour = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
  
  return `${displayHour}:${minutes.toString().padStart(2, '0')} ${period}`;
};

/**
 * Gets current time in the same format as time slots
 */
const getCurrentTimeSlot = (): string => {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const period = hours >= 12 ? 'pm' : 'am';
  const displayHour = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
  
  // Round down to the nearest TIME_CONFIG.INTERVAL_MINUTES
  const roundedMinutes = Math.floor(minutes / TIME_CONFIG.INTERVAL_MINUTES) * TIME_CONFIG.INTERVAL_MINUTES;
  
  return `${displayHour}:${roundedMinutes.toString().padStart(2, '0')} ${period}`;
};

/**
 * Checks if a time slot is in the past compared to current time
 */
const isTimeSlotInPast = (timeSlot: string): boolean => {
  const currentTimeMinutes = convertTimeToMinutes(getCurrentTimeSlot());
  const slotTimeMinutes = convertTimeToMinutes(timeSlot);
  return slotTimeMinutes < currentTimeMinutes;
};

/**
 * Screen for booking EV charger time slots with real-time availability
 * Handles slot selection, reservation API calls, and success confirmation
 */
const BookChargerScreen: React.FC<BookChargerScreenProps> = ({ route, navigation }) => {
  const { station, connector } = route.params || {};
  
  const { contextState } = useAppContext();
  const { userId } = contextState;
  
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showSuccessPopup, setShowSuccessPopup] = useState<boolean>(false);
  const [bookingData, setBookingData] = useState<any>(null);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const { mobileNumber,user } = useSelector((state: any) => state.auth);
  const scrollRef = useRef<ScrollView>(null);
  const timeSlots = generateTimeSlots();
  // Extract station and connector information with fallbacks
  const siteName = station?.name || station?.siteName || DEFAULT_VALUES.SITE_NAME;
  const connectorName = connector?.connectorName || DEFAULT_VALUES.CONNECTOR_NAME;
  const address = station?.address || station?.locations?.[0]?.address || DEFAULT_VALUES.ADDRESS;
  const connectorType = connector?.connectorType || DEFAULT_VALUES.CONNECTOR_TYPE;
  const powerCapacity = connector?.currentType || connector?.powerType || DEFAULT_VALUES.POWER_CAPACITY;
  const price = connector?.price || DEFAULT_VALUES.PRICE;
  const portId = connector?.portId || null;
  const stationId = station?.stationId || station?.chargers?.[0]?.stationId;

   
  /**
   * Fetches booked time slots from API and sets up initial UI state
   */
  useEffect(() => {
    const fetchBookedSlots = async (): Promise<void> => {
      try {
        setIsLoading(true);
        
        if (!portId) {
          setBookedSlots([]);
          return;
        }

        const response = await StationsService.getPortReservations(portId);
        const reservations = response?.data || [];
        console.log('Reservations:', reservations);
        
        const bookedSlotsList = reservations.flatMap((reservation: any) => {
          const startTime = new Date(reservation.startTime);
          const endTime = new Date(reservation.endTime);
          const slots: string[] = [];
          
          console.log('Processing reservation:', {
            startTime: reservation.startTime,
            endTime: reservation.endTime,
            localStart: startTime.toString(),
            localEnd: endTime.toString()
          });
          
          let currentTime = new Date(startTime);
          
          while (currentTime < endTime) {
            // Use UTC hours to avoid timezone issues
            const hours = currentTime.getUTCHours();
            const minutes = currentTime.getUTCMinutes();
            const period = hours >= 12 ? 'pm' : 'am';
            const displayHour = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
            const timeString = `${displayHour}:${minutes.toString().padStart(2, '0')} ${period}`;
            
            console.log('Generated time slot:', timeString, 'from UTC:', hours, minutes);
            
            slots.push(timeString);
            currentTime.setMinutes(currentTime.getMinutes() + TIME_CONFIG.INTERVAL_MINUTES);
          }
          return slots;
        });

        console.log('Final booked slots:', bookedSlotsList);
        setBookedSlots(bookedSlotsList);

        // Auto-scroll to current time for better user experience
        setTimeout(() => {
          const currentTimeSlot = getCurrentTimeSlot();
          const currentIndex = timeSlots.findIndex(time => time === currentTimeSlot);
          if (currentIndex !== -1 && scrollRef.current) {
            const row = Math.floor(currentIndex / 4);
            const scrollToY = row * 60;
            scrollRef.current.scrollTo({ y: scrollToY, animated: true });
          }
        }, TIME_CONFIG.AUTO_SCROLL_DELAY);

      } catch (error) {
        console.error('Error fetching booked slots:', error);
        setAlertMessage("Failed to load availability data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchBookedSlots();
  }, [portId]);


  /**
 * Checks if selected slots form a continuous time period
 */
const areSlotsContinuous = (slots: string[]): boolean => {
  if (slots.length <= 1) return true;
  
  const sortedSlots = [...slots].sort((a, b) => convertTimeToMinutes(a) - convertTimeToMinutes(b));
  
  for (let i = 1; i < sortedSlots.length; i++) {
    const currentTime = convertTimeToMinutes(sortedSlots[i]);
    const previousTime = convertTimeToMinutes(sortedSlots[i - 1]);
    
    if (currentTime - previousTime !== TIME_CONFIG.INTERVAL_MINUTES) {
      return false;
    }
  }
  
  return true;
};


  /**
   * Checks if a time slot is already booked
   */
  const isTimeSlotBooked = (time: string): boolean => {
    return bookedSlots.includes(time);
  };

  /**
   * Checks if a time slot is available for selection (not booked and not in past)
   */
  const isTimeSlotAvailable = (time: string): boolean => {
    return !isTimeSlotBooked(time) && !isTimeSlotInPast(time);
  };

  /**
 * Handles time slot selection/deselection with validation for continuous slots
 */
/**
 * Handles time slot selection/deselection with validation for continuous slots
 */
const handleTimeSlotSelection = (time: string): void => {
  if (!isTimeSlotAvailable(time)) {
    if (isTimeSlotBooked(time)) {
      Alert.alert('Slot Unavailable', 'This time slot is already booked.');
    } else if (isTimeSlotInPast(time)) {
      Alert.alert('Invalid Time', 'Cannot select time slots that have already passed.');
    }
    return;
  }

  setSelectedSlots(prevSelected => {
    const isCurrentlySelected = prevSelected.includes(time);
    
    if (isCurrentlySelected) {
      // Deselect the slot - clear error message when deselecting
      setAlertMessage("");
      return prevSelected.filter(t => t !== time);
    } else {
      // Add new slot and check if it's continuous
      const newSelected = [...prevSelected, time];
      const sortedNewSelected = newSelected.sort((a, b) => convertTimeToMinutes(a) - convertTimeToMinutes(b));
      
      // Check if the new selection is continuous
      if (!areSlotsContinuous(sortedNewSelected)) {
        setAlertMessage('Please select continuous time slots only. Gaps between slots are not allowed.');
        return prevSelected; // Return previous state without the new slot
      }
      
      // Clear any previous error message if selection is valid
      setAlertMessage("");
      
      return sortedNewSelected;
    }
  });
};
const handleConnectConfirmation = async (): Promise<void> => {
  if (selectedSlots.length === 0) {
    Alert.alert("Select a Slot", "Please select at least one slot before booking.");
    return;
  }

  try {
    setIsLoading(true);
    
    const sortedSelectedSlots = [...selectedSlots].sort(
      (a, b) => convertTimeToMinutes(a) - convertTimeToMinutes(b)
    );

    const startTime = sortedSelectedSlots[0];
    const endTime = convertMinutesToTimeString(
      convertTimeToMinutes(sortedSelectedSlots[sortedSelectedSlots.length - 1]) + TIME_CONFIG.INTERVAL_MINUTES
    );

    // Convert time strings to ISO format
    const startTimeISO = convertToISOFormat(startTime);
    const endTimeISO = convertToISOFormat(endTime);

    // Add this line - calculate durationMinutes
    const durationMinutes = selectedSlots.length * TIME_CONFIG.INTERVAL_MINUTES;

    const RemoteStartPayload = {
      stationId: stationId,
      portId: portId,
      connectorId: connector?.slot || connector?.connectorId,
      requestType: "RemoteStart",
      idTag:user.mobileNumber ,
      userId: userId,
      startTime: startTimeISO,
      expiryDateTime: endTimeISO,
      durationMinutes: durationMinutes // Now this variable exists
    };
    
    navigation.navigate("Connect Charger", { 
      station: station, 
      connector: connector,
      payload: RemoteStartPayload,
    });
  } catch (error) {
    setAlertMessage("Something went wrong. Please try again.");
  } finally {
    setIsLoading(false);
  }
};

  /**
   * Processes booking request and shows success popup on success
   */
  const handleBookingConfirmation = async (): Promise<void> => {
    if (selectedSlots.length === 0) {
      Alert.alert("Select a Slot", "Please select at least one slot before booking.");
      return;
    }

    try {
      setIsLoading(true);
      
      const sortedSelectedSlots = [...selectedSlots].sort(
        (a, b) => convertTimeToMinutes(a) - convertTimeToMinutes(b)
      );

      const startTime = sortedSelectedSlots[0];
      const endTime = convertMinutesToTimeString(
        convertTimeToMinutes(sortedSelectedSlots[sortedSelectedSlots.length - 1]) + TIME_CONFIG.INTERVAL_MINUTES
      );

      // Convert time strings to ISO format
      const startTimeISO = convertToISOFormat(startTime);
      const endTimeISO = convertToISOFormat(endTime);

      const reserveNowPayload = {
        stationId: stationId,
        portId: portId,
        connectorId: connector?.slot || connector?.connectorId,
        requestType: "ReserveNow",
        idTag: user.mobileNumber ,
        userId: userId,
        startDate: startTimeISO,
        endDate: endTimeISO
      };

      const response = await StationsService.occprequests(reserveNowPayload);

      console.log(reserveNowPayload)
      console.log(response.data)
      
      if (response.data?.statusCode === 200 && response.data?.status === "Accepted") {
        const durationMinutes = selectedSlots.length * TIME_CONFIG.INTERVAL_MINUTES;
        const totalCost = (durationMinutes * TIME_CONFIG.COST_PER_MINUTE).toFixed(2);
        
        const bookingInfo = {
          bookingId: Math.floor(Math.random() * 1000000).toString(),
          day: new Date().toLocaleDateString('en-US', { weekday: 'long' }),
          date: new Date().toLocaleDateString(),
          timeSlot: `${startTime} - ${endTime}`,
          duration: `${durationMinutes} mins`,
          stationName: siteName,
          address: address,
          connectorType: connectorType,
          price: price,
          powerLevel: powerCapacity,
          totalCost: `₹${totalCost}`,
        };

        setBookingData(bookingInfo);
        setShowSuccessPopup(true);
        setAlertMessage("Your reservation has been confirmed successfully");
      } else {
        setAlertMessage(response.data?.message || "Failed to make reservation. Please try again.");
      }

    } catch (error) {
      setAlertMessage("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handles success popup close and navigation
   */
  const handlePopupClose = (): void => {
    setShowSuccessPopup(false);
    setSelectedSlots([]);
    navigation.goBack();
  };

  // Calculate derived values for display
  const sortedSelectedSlots = [...selectedSlots].sort(
    (a, b) => convertTimeToMinutes(a) - convertTimeToMinutes(b)
  );

  const durationMinutes = selectedSlots.length * TIME_CONFIG.INTERVAL_MINUTES;
  const totalCost = (durationMinutes * TIME_CONFIG.COST_PER_MINUTE).toFixed(2);

  const startTime = sortedSelectedSlots.length > 0 ? sortedSelectedSlots[0] : '';
  const endTime = sortedSelectedSlots.length > 0
    ? convertMinutesToTimeString(convertTimeToMinutes(sortedSelectedSlots[sortedSelectedSlots.length - 1]) + TIME_CONFIG.INTERVAL_MINUTES)
    : 'End Time';

  return (
    <View style={styles.container}>
      <Header
        onback={() => navigation.goBack()}
        active={1}
        onSkip={() => {}}
        skippable={false}
        hastitle={true}
        title={'Book Charger'}
      />

      {/* Error Message Display */}
      {alertMessage ? <ErrorMessage message={alertMessage} /> : null}

      {/* Station Information Card */}
      <View style={styles.stationCard}>
        <Text style={styles.stationName}>{siteName}</Text>
        <View style={styles.infoRow}>
          <Icon name="ev-station" size={24} color={pallette.primary} />
          <View style={styles.infoDetails}>
            <View style={styles.detailsRow}>
              <Text style={styles.connectorText}>{connectorName}</Text>
              <Text style={styles.connectorType}>{connectorType} • {powerCapacity}</Text>
              <Text style={styles.costText}>{price}</Text>
            </View>
            <Text style={styles.addressText}>
              <Icon name="location-on" size={14} color={pallette.grey} /> {address}
            </Text>
          </View>
        </View>
      </View>

      {/* Time Selection Section */}
      <View style={styles.timeSection}>
        <Text style={styles.sectionTitle}>Select Time Slot</Text>

        {/* <View style={styles.availabilityInfo}>
          <View style={styles.availabilityRow}>
            <View style={[styles.availabilityIndicator, styles.availableIndicator]} />
            <Text style={styles.availabilityText}>Available</Text>
          </View>
          <View style={styles.availabilityRow}>
            <View style={[styles.availabilityIndicator, styles.bookedIndicator]} />
            <Text style={styles.availabilityText}>Booked</Text>
          </View>
          <View style={styles.availabilityRow}>
            <View style={[styles.availabilityIndicator, styles.pastTimeIndicator]} />
            <Text style={styles.availabilityText}>Past Time</Text>
          </View>
        </View> */}

        <View style={styles.timeHeader}>
          <View style={styles.timeBox}>
            <Text style={styles.timeLabel}>Start Time</Text>
            <Text style={styles.timeValue}>
              {startTime}
            </Text>
          </View>
          <View style={styles.timeBox}>
            <Text style={styles.timeLabel}>Duration</Text>
            <Text style={styles.durationValue}>
              {durationMinutes > 0 ? `${durationMinutes} Mins` : '--'}
            </Text>
          </View>
          <View style={styles.timeBox}>
            <Text style={styles.timeLabel}>End Time</Text>
            <Text style={styles.timeValue}>{endTime}</Text>
          </View>
        </View>

        <ScrollView 
          ref={scrollRef} 
          style={styles.timeGridContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.timeGrid}>
            {timeSlots.map(time => {
              const isSelected = selectedSlots.includes(time);
              const isBooked = isTimeSlotBooked(time);
              const isPast = isTimeSlotInPast(time);
              const isAvailable = isTimeSlotAvailable(time);

              return (
                <TouchableOpacity
                  key={time}
                  disabled={!isAvailable}
                  onPress={() => handleTimeSlotSelection(time)}
                  style={[
                    styles.timeSlot,
                    isSelected && styles.selectedTimeSlot,
                    isBooked && styles.bookedTimeSlot,
                    isPast && styles.pastTimeSlot,
                    !isAvailable && styles.disabledTimeSlot,
                  ]}
                >
                  <Text
                    style={[
                      styles.timeSlotText,
                      isSelected && styles.selectedTimeSlotText,
                      isBooked && styles.bookedTimeSlotText,
                      isPast && styles.pastTimeSlotText,
                      !isAvailable && styles.disabledTimeSlotText,
                    ]}
                  >
                    {time}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {/* Footer Section */}
      <View style={styles.footer}>
        <View style={styles.priceContainer}>
          <Text style={styles.totalText}>Total Charging Cost</Text>
          <Text style={styles.priceText}>₹ {totalCost}</Text>
        </View>
        
        <View style={styles.termsContainer}>
          <Text style={styles.termsText}>*Terms & Conditions apply</Text>
          <TouchableOpacity>
            <Text style={styles.detailsLink}>View cost breakdown</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.actionBar}>
          <TouchableOpacity
            disabled={selectedSlots.length === 0 || isLoading}
            onPress={handleBookingConfirmation}
            style={[
              styles.bookButton,
              (selectedSlots.length === 0 || isLoading) && styles.bookButtonDisabled,
            ]}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={pallette.white} />
            ) : (
              <Text style={styles.bookButtonText}>
                {selectedSlots.length === 0 ? 'Select Time Slot' : ' Book Now'}
              </Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            disabled={selectedSlots.length === 0 || isLoading}
            style={[
              styles.connectButton,
              (selectedSlots.length === 0 || isLoading) && styles.disabledButton,
            ]}
            onPress={handleConnectConfirmation}
          >
            <Text style={[
              styles.connectButtonText,
              (selectedSlots.length === 0 || isLoading) && styles.disabledButtonText
            ]}>
              Connect
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Booking Success Popup */}
      <BookingSuccessPopup
        visible={showSuccessPopup}
        onClose={handlePopupClose}
        bookingData={bookingData}
      />
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: pallette.white,
    padding: 16,
  },
  actionBar: {
    flexDirection: "row",
    paddingTop: 16,
    backgroundColor: pallette.white,
  },
  bookButton: {
    flex: 1,
    backgroundColor: pallette.primary,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  connectButton: {
    flex: 1,
    backgroundColor: pallette.primary,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  disabledButton: {
    backgroundColor: pallette.mediumgrey,
  },
  bookButtonDisabled: {
    backgroundColor: pallette.mediumgrey,
  },
  bookButtonText: {
    color: pallette.white,
    fontSize: 16,
    fontFamily: bold,
  },
  connectButtonText: {
    color: pallette.white,
    fontSize: 16,
    fontFamily: bold,
  },
  disabledButtonText: {
    color: pallette.grey,
  },
  stationCard: {
    backgroundColor: pallette.lightgrey,
    padding: 16,
    borderRadius: 12,
    marginBottom: 14,
    shadowColor: pallette.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  stationName: {
    fontSize: adjust(16),
    fontFamily: bold,
    color: pallette.black,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoDetails: {
    flex: 1,
    marginLeft: 12,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  connectorText: {
    fontSize: adjust(14),
    fontFamily: semibold,
    color: pallette.black,
    flex: 1,
    marginRight: 8,
  },
  connectorType: {
    fontSize: adjust(13),
    fontFamily: regular,
    color: pallette.grey,
    marginRight: 8,
  },
  costText: {
    fontSize: adjust(14),
    fontFamily: bold,
    color: pallette.primary,
  },
  addressText: {
    fontSize: adjust(13),
    fontFamily: regular,
    color: pallette.grey,
  },
  timeSection: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: adjust(16),
    fontFamily: bold,
    color: pallette.black,
    marginBottom: 10,
  },
  availabilityInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  availabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  availabilityIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 4,
  },
  availableIndicator: {
    backgroundColor: pallette.white,
    borderWidth: 1,
    borderColor: pallette.mediumgrey,
  },
  bookedIndicator: {
    backgroundColor: pallette.red,
  },
  pastTimeIndicator: {
    backgroundColor: pallette.mediumgrey,
  },
  availabilityText: {
    fontSize: adjust(10),
    fontFamily: regular,
    color: pallette.grey,
  },
  timeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    backgroundColor: pallette.lightgrey,
    padding: 16,
    borderRadius: 12,
  },
  timeBox: {
    alignItems: 'center',
    flex: 1,
  },
  timeLabel: {
    fontSize: adjust(12),
    fontFamily: regular,
    color: pallette.grey,
    marginBottom: 4,
  },
  timeValue: {
    fontSize: adjust(14),
    fontFamily: semibold,
    color: pallette.black,
  },
  durationValue: {
    fontSize: adjust(14),
    fontFamily: bold,
    color: pallette.primary,
  },
  timeGridContainer: {
    maxHeight: h * 0.35,
    marginBottom: 20,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  timeSlot: {
    width: '23%',
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: pallette.white,
    borderWidth: 1,
    borderColor: pallette.mediumgrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedTimeSlot: {
    backgroundColor: pallette.secondary,
    borderColor: pallette.primary,
  },
  bookedTimeSlot: {
    backgroundColor: pallette.red,
  },
  pastTimeSlot: {
    backgroundColor: pallette.mediumgrey,
  },
  disabledTimeSlot: {
    opacity: 0.6,
  },
  timeSlotText: {
    fontSize: adjust(12),
    fontFamily: regular,
    color: pallette.black,
  },
  selectedTimeSlotText: {
    color: pallette.primary,
    fontFamily: semibold,
  },
  bookedTimeSlotText: {
    color: pallette.white,
    fontFamily: semibold,
  },
  pastTimeSlotText: {
    color: pallette.grey,
    fontFamily: regular,
  },
  disabledTimeSlotText: {
    color: pallette.grey,
  },
  footer: {
    backgroundColor: pallette.white,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: pallette.mediumgrey,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  totalText: {
    fontSize: adjust(16),
    fontFamily: medium,
    color: pallette.black,
  },
  priceText: {
    fontSize: adjust(18),
    fontFamily: bold,
    color: pallette.primary,
  },
  termsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  termsText: {
    fontSize: adjust(12),
    fontFamily: regular,
    color: pallette.grey,
  },
  detailsLink: {
    fontSize: adjust(12),
    fontFamily: medium,
    color: pallette.primary,
  },
});

export default BookChargerScreen;