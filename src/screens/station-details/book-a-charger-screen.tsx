import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { h, w } from '../../constants/dimensions';
import { pallette } from '../../utils/pallette';
import { adjust } from '../../helpers/common-functions';
import { bold, medium, semibold } from '../../utils/fonts';
import BackArrow from '../../extra/backarrow';
import Icon from 'react-native-vector-icons/MaterialIcons';
import BookingSuccessPopup from '../../extra/BookingSuccessPopup';
import Header from '../../components/header-with-skip';

const BookChargerScreen: React.FC = ({ route, navigation }: any) => {
  const { station, connector } = route.params || {};
  console.log(connector);
  const siteName = station?.name || 'Unknown Site';
  const connectorName = connector?.connectorName || 'Connector details not available';
  const address = station?.address || 'Address not available';
  const connectorType = connector?.connectorType|| 'Unknown';
  const powerCapacity = connector?.currentType || 'Unknown';
  const price = connector?.price || '₹0/kWh';
  const portId = connector?.portId|| null;

  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPopup, setShowPopup] = useState(false); 
  const [bookingData, setBookingData] = useState<any>(null); // ✅ store booking details
  const scrollRef = useRef<ScrollView>(null);

  // Generate time slots from 6:00 AM to 10:00 PM in 15-minute intervals
  const generateTimeSlots = () => {
    const times = [];
    for (let hour = 6; hour <= 22; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        const period = hour >= 12 ? 'pm' : 'am';
        const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
        times.push(
          `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`
        );
      }
    }
    return times;
  };

  const times = generateTimeSlots();

  // Convert timestamp to time string
  const timestampToTimeString = (timestamp: number) => {
    const date = new Date(timestamp);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const period = hours >= 12 ? 'pm' : 'am';
    const displayHour = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    return `${displayHour}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  useEffect(() => {
    const fetchBookedSlots = async () => {
      try {
        setLoading(true);
        
        // Mock response
        const mockResponse = {
          portId: 213,
          reservations: [
            { startTime: 1753879597000, endTime: 1753883197000 }, 
            { startTime: 1753886400000, endTime: 1753890000000 }, 
            { startTime: 1753893600000, endTime: 1753897200000 }, 
            { startTime: 1753894500000, endTime: 1753898100000 }, 
            { startTime: 1753895400000, endTime: 1753899000000 }, 
          ]
        };

        const booked = mockResponse.reservations.flatMap(res => {
          const start = new Date(res.startTime);
          const end = new Date(res.endTime);
          const slots = [];
          
          let current = new Date(start);
          while (current < end) {
            const hours = current.getHours();
            const minutes = current.getMinutes();
            const period = hours >= 12 ? 'pm' : 'am';
            const displayHour = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
            const timeString = `${displayHour}:${minutes.toString().padStart(2, '0')} ${period}`;
            slots.push(timeString);
            current.setMinutes(current.getMinutes() + 15);
          }
          return slots;
        });

        setBookedSlots(booked);

        // Auto-scroll
        setTimeout(() => {
          const nineAMIndex = times.findIndex(time => time === '9:00 am');
          if (nineAMIndex !== -1 && scrollRef.current) {
            const row = Math.floor(nineAMIndex / 4);
            const scrollToY = row * 60;
            scrollRef.current.scrollTo({ y: scrollToY, animated: true });
          }
        }, 100);

      } catch (error) {
        console.error('Error fetching booked slots:', error);
        Alert.alert('Error', 'Failed to load availability data');
      } finally {
        setLoading(false);
      }
    };

    fetchBookedSlots();
  }, [portId]);

  const convertToMinutes = (time: string) => {
    const [hm, ampm] = time.split(' ');
    let [hours, minutes] = hm.split(':').map(Number);
    if (ampm === 'pm' && hours !== 12) hours += 12;
    if (ampm === 'am' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  };

  const convertToTimeString = (minutes: number) => {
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

  const isTimeBooked = (time: string) => bookedSlots.includes(time);

  const handleTimeSelection = (time: string) => {
    if (isTimeBooked(time)) {
      Alert.alert('Slot Unavailable', 'This time slot is already booked.');
      return;
    }

    if (selectedSlots.includes(time)) {
      setSelectedSlots(selectedSlots.filter(t => t !== time));
    } else {
      setSelectedSlots([...selectedSlots, time]);
    }
  };

  const sortedSelected = [...selectedSlots].sort(
    (a, b) => convertToMinutes(a) - convertToMinutes(b)
  );

  const durationMins = selectedSlots.length * 15;
  const costPerMinute = 1; 
  const totalCost = (durationMins * costPerMinute).toFixed(2);

  const endTime =
    sortedSelected.length > 0
      ? convertToTimeString(convertToMinutes(sortedSelected[sortedSelected.length - 1]) + 15)
      : 'End Time';

  const handleBooking = () => {
    if (selectedSlots.length === 0) {
      Alert.alert("Select a Slot", "Please select at least one slot before booking.");
      return;
    }

    const bookingInfo = {
      bookingId: Math.floor(Math.random() * 1000000).toString(),
      day: new Date().toLocaleDateString('en-US', { weekday: 'long' }),
      date: new Date().toLocaleDateString(),
      timeSlot: `${sortedSelected[0]} - ${endTime}`,
      duration: `${durationMins} mins`,
      stationName: siteName,
      address: address,
      connectorType: connectorType,
      price: price,
      powerLevel: powerCapacity,
      totalCost: `₹${totalCost}`,
    };

    setBookingData(bookingInfo);
    setShowPopup(true);
  };

  if (loading) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <Text>Loading availability...</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
     <Header
        onback={() => navigation.goBack()} // You can leave empty if BackArrow is inside Header
        active={1}
        onSkip={() => {}}
        skippable={false}
        hastitle={true}
        title={'Book Charger'}

      />

      {/* Station info card */}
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
              <Icon name="location-on" size={14} color="#666" /> {address}
            </Text>
          </View>
        </View>
      </View>

      {/* Time selection */}
      <View style={styles.timeSection}>
        <Text style={styles.sectionTitle}>Select Time Slot</Text>

        <View style={styles.bookedInfo}>
          <View style={styles.slotBookedIndicator} />
          <Text style={styles.bookedInfoText}>Booked slots</Text>
        </View>

        <View style={styles.timeHeader}>
          <View style={styles.timeBox}>
            <Text style={styles.timeLabel}>Start Time</Text>
            <Text style={styles.timeValue}>
              {sortedSelected[0] || '--:-- --'}
            </Text>
         
          </View>
          <View style={styles.timeBox}>
            <Text style={styles.timeLabel}>Duration</Text>
            <Text style={styles.durationValue}>
              {durationMins > 0 ? `${durationMins} Mins` : '--'}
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
            {times.map(time => {
              const selected = selectedSlots.includes(time);
              const booked = isTimeBooked(time);

              return (
                <TouchableOpacity
                  key={time}
                  disabled={booked}
                  onPress={() => handleTimeSelection(time)}
                  style={[
                    styles.timeSlot,
                    selected && styles.selectedTimeSlot,
                    booked && styles.bookedTimeSlot,
                  ]}
                >
                  <Text
                    style={[
                      styles.timeSlotText,
                      selected && styles.selectedTimeSlotText,
                      booked && styles.bookedTimeSlotText,
                    ]}
                  >
                    {time}
                  </Text>
                  {booked && <View style={styles.slotBookedIndicator} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {/* Footer */}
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
        
        <TouchableOpacity
          disabled={selectedSlots.length === 0}
          onPress={handleBooking} // ✅ show popup instead of navigating
          style={[
            styles.bookButton,
            selectedSlots.length === 0 && styles.bookButtonDisabled,
          ]}
        >
          <Text style={styles.bookButtonText}>
            {selectedSlots.length === 0 ? 'Select Time Slot' : 'Pay & Book Now'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ✅ Popup */}
      <BookingSuccessPopup
        visible={showPopup}
        onClose={() => setShowPopup(false)}
        bookingData={bookingData}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { 
    flex: 1, 
    backgroundColor: pallette.white,
    padding: 16,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    marginTop: 10,
  },
  headerTitle: {
    fontSize: adjust(18),
    fontFamily: bold,
    color: pallette.black,
    marginLeft: 12,
  },
  stationCard: {
    backgroundColor: pallette.lightgrey,
    padding: 16,
    borderRadius: 12,
    marginBottom: 14,
    shadowColor: '#000',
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
    color: '#666',
    marginRight: 8,
  },
  costText: {
    fontSize: adjust(14),
    fontFamily: bold,
    color: pallette.primary,
  },
  addressText: {
    fontSize: adjust(13),
    color: '#666',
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
  bookedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  bookedInfoText: {
    fontSize: adjust(12),
    color: '#666',
    marginLeft: 6,
  },
  timeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  timeBox: {
    alignItems: 'center',
    flex: 1,
  },
  timeLabel: {
    fontSize: adjust(12),
    color: '#666',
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
    borderColor: '#e9ecef',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  selectedTimeSlot: {
    backgroundColor: pallette.primary + '20',
    borderColor: pallette.primary,
  },
  bookedTimeSlot: {
    backgroundColor: '#f8d7da',
    borderColor: '#f5c6cb',
  },
  timeSlotText: {
    fontSize: adjust(12),
    color: pallette.black,
  },
  selectedTimeSlotText: {
    color: pallette.primary,
    fontFamily: semibold,
  },
  bookedTimeSlotText: {
    color: '#721c24',
    textDecorationLine: 'line-through',
  },
  slotBookedIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#dc3545',
  },
  footer: {
    backgroundColor: pallette.white,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  totalText: {
    fontSize: adjust(16),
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
    marginBottom: 20,
  },
  termsText: {
    fontSize: adjust(12),
    color: '#6c757d',
  },
  detailsLink: {
    fontSize: adjust(12),
    color: pallette.primary,
    fontFamily: medium,
  },
  bookButton: {
    backgroundColor: pallette.primary,
    padding: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  bookButtonDisabled: {
    backgroundColor: '#6c757d',
  },
  bookButtonText: {
    color: pallette.white,
    fontSize: adjust(16),
    fontFamily: bold,
  },
});

export default BookChargerScreen;