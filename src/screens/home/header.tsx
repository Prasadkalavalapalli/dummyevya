import React, { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { h, w } from '../../constants/dimensions';
import LinearGradient from 'react-native-linear-gradient';
import { pallette } from '../../utils/pallette';
import { adjust } from '../../helpers/common-functions';
import { medium } from '../../utils/fonts';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useLocation } from '../../contexts/LocationContext';
import { useNavigation } from '@react-navigation/native';
import strings from '../../utils/strings';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const Header = ({ franchises, profile }) => {
  const navigation = useNavigation();
  const [isExpanded, setIsExpanded] = useState(false);
  const { displayLocation, fullLocation, loading, error, refreshLocation } = useLocation();

  const toggleLocationExpansion = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (fullLocation) {
      setIsExpanded(!isExpanded);
    }
  };

  const handleLocationPress = () => {
    if (error || loading) {
      refreshLocation();
    } else {
      toggleLocationExpansion();
    }
  };

  return (
    <View style={styles.stickyHeader}>
      <View style={styles.container}>
        {/* Left: Location */}
        <TouchableOpacity
          style={styles.locationContainer}
          onPress={handleLocationPress}
          activeOpacity={0.7}
        >
          <Ionicons
            name="location-sharp"
            size={20}
            color={error ? pallette.error : '#000'}
          />
          <View style={{ flexShrink: 1 }}>
            <Text
              style={[
                styles.locationText,
                error && styles.errorText,
                loading && styles.loadingText,
              ]}
              numberOfLines={1}
            >
              {loading ? 'Fetching location...' : error || fullLocation || displayLocation}
            </Text>

            {/* Expanded full address below */}
            {isExpanded && fullLocation && (
              <Text style={styles.fullLocationText}>
                {fullLocation}
              </Text>
            )}
          </View>

          {!loading && !error && fullLocation && (
            <Ionicons
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={16}
              color={'#666'}
              style={styles.expandIcon}
            />
          )}

          {(error || loading) && (
            <Ionicons
              name="refresh"
              size={16}
              color={pallette.primary}
              style={styles.refreshIcon}
            />
          )}
        </TouchableOpacity>

        {/* Center: Franchise Button */}
        <LinearGradient
          start={{ x: 0, y: 0 }}
          style={styles.franchiseLinear}
          colors={[pallette.l1, pallette.l2, pallette.l3, pallette.l4, pallette.l5]}
        >
          <TouchableOpacity onPress={() => franchises()} style={styles.franchiseButton}>
            <Image
              source={require('../../assets/images/icons/franchise.png')}
              style={styles.franchiseImage}
            />
            <Text style={styles.franchiseText}>{`Franchises`}</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Right: Profile + Help */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity onPress={() => profile()}>
            <Ionicons name="person-outline" size={28} color={'#000'} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate(strings.help)}>
            <Ionicons name="headset-outline" size={28} color={'#000'} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default Header;

const styles = StyleSheet.create({
  stickyHeader: {
    backgroundColor: '#fff',
  },
  container: {
    paddingTop: h * 0.05,
    paddingHorizontal: h * 0.02,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 60,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    paddingRight: 5,
  },
  locationText: {
    fontSize: adjust(12),
    color: '#333',
    fontFamily: medium,
    marginLeft: w * 0.01,
    flexShrink: 1,
  },
  fullLocationText: {
    fontSize: adjust(11),
    color: '#666',
    marginLeft: w * 0.01,
    marginTop: 2,
    flexWrap: 'wrap',
  },
  errorText: {
    color: pallette.error,
  },
  loadingText: {
    color: pallette.grey,
  },
  expandIcon: {
    marginLeft: 4,
    alignSelf: 'center',
  },
  refreshIcon: {
    marginLeft: 4,
    alignSelf: 'center',
  },
  franchiseLinear: {
    maxWidth: w * 0.35,
    borderRadius: w * 0.02,
    marginHorizontal: 5,
  },
  franchiseButton: {
    paddingHorizontal: w * 0.04,
    paddingVertical: h * 0.01,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: w * 0.02,
  },
  franchiseText: {
    fontSize: adjust(11),
    color: pallette.white,
    fontFamily: medium,
  },
  franchiseImage: {
    height: h * 0.02,
    width: h * 0.02,
    resizeMode: 'contain',
  },
  buttonsContainer: {
    width: '25%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: w * 0.03,
  },
});
