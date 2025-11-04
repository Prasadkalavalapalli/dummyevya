// import React from 'react';
// import {
//   Image,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import LinearGradient from 'react-native-linear-gradient';
// import Icon from 'react-native-vector-icons/Ionicons';
// import {pallette} from '../../utils/pallette';
// import {h, w} from '../../constants/dimensions';
// import {adjust} from '../../helpers/common-functions';
// import {regular, semibold} from '../../utils/fonts';

// interface OnGoingBookingProps {
//   stationName: string;
//   address: string;
//   date: string;
//   timeSlot: string;
//   onNavigatePress: () => void;
//   onBookingPress: () => void;
//   show: boolean;
// }

// /**
//  * OnGoingBooking Component
//  * Displays ongoing booking information with gradient background
//  * Receives all data as props for maximum reusability
//  * Only renders when show prop is true
//  */
// const OnGoingBooking: React.FC<OnGoingBookingProps> = ({
//   stationName,
//   address,
//   date,
//   timeSlot,
//   onNavigatePress,
//   onBookingPress,
//   show,
// }) => {
//   if (!show) return null;

//   return (
//     <TouchableOpacity
//       style={styles.container}
//       onPress={onBookingPress}
//       activeOpacity={0.8}>
//       <LinearGradient
//         start={{x: 0, y: 0}}
//         end={{x: 1, y: 0}}
//         style={styles.gradient}
//         colors={[pallette.l1, pallette.l2, pallette.l3, pallette.l4, pallette.l5]}>
        
//         {/* Ticket Icon */}
//         <View style={styles.iconContainer}>
//           <Image
//             source={require('../../assets/images/home/ticket.png')}
//             style={styles.statusIcon}
//           />
//         </View>

//         {/* Booking Info */}
//         <View style={styles.textContainer}>
//           <Text style={styles.title}>
//             {date} • {timeSlot}
//           </Text>
//           <Text style={styles.subtitle}>
//             {stationName} • {address}
//           </Text>
//         </View>

//         {/* Actions */}
//         <View style={styles.actionsContainer}>
//           <TouchableOpacity
//             style={styles.navButton}
//             onPress={onNavigatePress}
//             activeOpacity={0.7}>
//             <Icon
//               name="navigate-outline"
//               color={pallette.white}
//               size={w * 0.045}
//             />
//           </TouchableOpacity>

//           <Icon
//             name="chevron-forward-outline"
//             color={pallette.white}
//             size={w * 0.05}
//           />
//         </View>
//       </LinearGradient>
//     </TouchableOpacity>
//   );
// };

// export default OnGoingBooking;

// const styles = StyleSheet.create({
//   container: {
//     marginHorizontal: w * 0.03,
//     marginVertical: h * 0.01,
//     shadowColor: pallette.black,
//     shadowOffset: {width: 0, height: 2},
//     shadowOpacity: 0.1,
//     shadowRadius: 3,
//     elevation: 3,
//   },
//   gradient: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: w * 0.03,
//     borderRadius: w * 0.03,
//     minHeight: h * 0.08,
//   },
//   iconContainer: {
//     backgroundColor: pallette.white,
//     padding: w * 0.03,
//     borderRadius: w * 0.02,
//     marginRight: w * 0.03,
//   },
//   textContainer: {
//     flex: 1,
//     justifyContent: 'center',
//   },
//   title: {
//     color: pallette.white,
//     fontSize: adjust(13),
//     fontFamily: semibold,
//     marginBottom: h * 0.005,
//   },
//   subtitle: {
//     color: pallette.white,
//     fontSize: adjust(11),
//     fontFamily: regular,
//     opacity: 0.9,
//     lineHeight: adjust(14),
//   },
//   statusIcon: {
//     height: h * 0.025,
//     width: h * 0.025,
//     resizeMode: 'contain',
//   },
//   actionsContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginLeft: w * 0.02,
//   },
//   navButton: {
//     padding: w * 0.02,
//     marginRight: w * 0.02,
//     backgroundColor: 'rgba(255,255,255,0.2)',
//     borderRadius: w * 0.015,
//   },
// });
