
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import {h, w} from '../../constants/dimensions';
import {bold, medium, regular} from '../../utils/fonts';
import {adjust, nav} from '../../helpers/common-functions';
import {pallette} from '../../utils/pallette';
import strings from '../../utils/strings';
import Icon from 'react-native-vector-icons/Ionicons';
import NeedHelpPopup from '../../extra/NeedHelpScreen';


/**
 * Charging process status enumeration
 */
const CHARGING_STATUS = {
  WAITING: 0,
  CONNECTED: 1,
  ACCEPTED: 2,
  CHARGING: 3
} as const;

/**
 * Animation timing constants
 */
const ANIMATION_TIMING = {
  STATUS_UPDATE_INTERVAL: 3000,
  NAVIGATION_DELAY: 100
} as const;


/**
 * Props for Connect Charger Screen Component
 */
interface ConnectChargerProps {
  route: any;
  navigation: any;
}

/**
 * Props for Status Row Component
 */
interface StatusRowProps {
  status: number;
  targetStatus: number;
  loadingText: string;
  successText: string;
  iconName: string;
}


/**
 * Reusable component for displaying charging process status steps
 */
const StatusRow: React.FC<StatusRowProps> = ({
  status,
  targetStatus,
  loadingText,
  successText,
  iconName
}) => {
  const isCompleted = status >= targetStatus;
  const isLoading = status === targetStatus - 1;
  const isPending = status < targetStatus - 1;

  return (
    <View style={styles.statusRow}>
      {isLoading ? (
        <ActivityIndicator size={w * 0.05} color={pallette.primary} />
      ) : isCompleted ? (
        <Icon name={iconName} size={20} color={pallette.primary} />
      ) : (
        <ActivityIndicator size={w * 0.05} color={pallette.grey} />
      )}
      <Text style={[
        styles.statusText,
        isCompleted ? styles.completedStatus : styles.pendingStatus
      ]}>
        {isCompleted ? successText : loadingText}
      </Text>
    </View>
  );
};


/**
 * Reusable component for action buttons (Help, Cancel)
 */
interface ActionButtonProps {
  type: 'primary' | 'secondary';
  text: string;
  onPress: () => void;
}

const ActionButton: React.FC<ActionButtonProps> = ({ type, text, onPress }) => (
  <TouchableOpacity
    style={[
      styles.actionButton,
      type === 'primary' ? styles.primaryButton : styles.secondaryButton
    ]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <Text style={[
      styles.buttonText,
      type === 'primary' ? styles.primaryButtonText : styles.secondaryButtonText
    ]}>
      {text}
    </Text>
  </TouchableOpacity>
);


/**
 * Screen that guides user through the charger connection process with status updates
 * Automatically navigates to check-in screen when charging starts
 */
const ConnectCharger: React.FC<ConnectChargerProps> = ({route, navigation}) => {
  const [currentStatus, setCurrentStatus] = useState<number>(CHARGING_STATUS.WAITING);
  const [isHelpVisible, setIsHelpVisible] = useState<boolean>(false);
  
  const { station, connector,Charger} = route.params || {};
const button='pay & charge'
  /**
   * Simulates charging process progression through status updates
   */
  useEffect(() => {
    const statusInterval = setInterval(() => {
      setCurrentStatus(prevStatus => 
        prevStatus !== CHARGING_STATUS.CHARGING ? prevStatus + 1 : prevStatus
      );
    }, ANIMATION_TIMING.STATUS_UPDATE_INTERVAL);

    return () => clearInterval(statusInterval);
  }, []);

  /**
   * Navigates to check-in screen when charging status is reached
   */
  useEffect(() => {
    if (currentStatus === CHARGING_STATUS.CHARGING) {
      setTimeout(() => {
        nav(navigation, strings.checkin, { 
          station, 
          connector,Charger,button
        });
      }, ANIMATION_TIMING.NAVIGATION_DELAY);
    }
  }, [currentStatus, navigation, station, connector]);

  /**
   * Handles help button press to show assistance popup
   */
  const handleHelpPress = (): void => {
    setIsHelpVisible(true);
  };

  /**
   * Handles cancellation of charging process
   */
  const handleCancelPress = (): void => {
    navigation.goBack();
  };

  /**
   * Handles closing the help popup
   */
  const handleCloseHelp = (): void => {
    setIsHelpVisible(false);
  };

  return (
    <View style={styles.container}>
      {/* Charging Illustration */}
      <Image
        source={require('../../assets/images/carcharging.png')}
        style={styles.chargingImage}
      />
      
      {/* Screen Title */}
      <Text style={styles.screenTitle}>Connect charger to your vehicle</Text>

      {/* Status Progress Section */}
      <View style={styles.statusContainer}>
        <StatusRow
          status={currentStatus}
          targetStatus={CHARGING_STATUS.CONNECTED}
          loadingText="Waiting for connector"
          successText="Connected"
          iconName="checkmark-circle"
        />

        <StatusRow
          status={currentStatus}
          targetStatus={CHARGING_STATUS.ACCEPTED}
          loadingText="Charger is accepted"
          successText="Charger accepted"
          iconName="checkmark-circle"
        />

        <StatusRow
          status={currentStatus}
          targetStatus={CHARGING_STATUS.CHARGING}
          loadingText="Charging is starting"
          successText="Charging started"
          iconName="checkmark-circle"
        />
      </View>

      {/* Action Buttons Section */}
      <ActionButton
        type="primary"
        text="Need Help"
        onPress={handleHelpPress}
      />

      <ActionButton
        type="secondary"
        text="Cancel Charging"
        onPress={handleCancelPress}
      />

      {/* Help Popup Modal */}
      <NeedHelpPopup
        visible={isHelpVisible}
        onClose={handleCloseHelp}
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
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: pallette.white,
    padding: 20,
  },
  chargingImage: {
    width: w * 0.9,
    height: h * 0.3,
    resizeMode: 'contain',
    marginBottom: 20,
  },
  screenTitle: {
    fontSize: adjust(22),
    fontFamily: bold,
    marginBottom: 15,
    color: pallette.black,
    textAlign: 'center',
  },
  statusContainer: {
    backgroundColor: pallette.lightgrey,
    width: '100%',
    padding: 20,
    borderRadius: 10,
    marginVertical: h * 0.02,
  },
  statusRow: {
    flexDirection: 'row',
    gap: w * 0.02,
    alignItems: 'center',
    marginVertical: h * 0.015,
  },
  statusText: {
    fontSize: adjust(14),
    fontFamily: medium,
  },
  completedStatus: {
    color: pallette.primary,
  },
  pendingStatus: {
    color: pallette.grey,
  },
  actionButton: {
    paddingVertical: h * 0.02,
    paddingHorizontal: 40,
    borderRadius: 10,
    marginBottom: 12,
    width: w * 0.9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: pallette.primary,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: pallette.primary,
    backgroundColor: pallette.white,
  },
  buttonText: {
    fontSize: adjust(14),
    fontFamily: medium,
  },
  primaryButtonText: {
    color: pallette.white,
  },
  secondaryButtonText: {
    color: pallette.primary,
  },
});

export default ConnectCharger;