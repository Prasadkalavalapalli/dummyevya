import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { pallette } from "../../utils/pallette";
import { regular, medium, semibold } from "../../utils/fonts";
import { adjust } from "../../helpers/common-functions";
import Header from "../../components/header-with-skip";

const PrivacyPolicy = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
       <Header
                    onback={() => {navigation.goBack()}}
                    active={1}
                    onSkip={() => {}}
                    skippable={false}
                    hastitle={true}
                    title={'Privacy Policy'}
                  />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
         <View style={styles.logoSection}>
                  <Image 
                    source={require('../../assets/images/logo.png')} // Add your logo
                    style={styles.logo}
                    resizeMode="contain"
                  />
                  <Text style={styles.companyName}>Evya</Text>
                  <Text style={styles.tagline}>Powering Your Electric Journey</Text>
                </View>
        
        <Text style={styles.sectionTitle}>1. Information We Collect</Text>
        <Text style={styles.paragraph}>
          We collect information that you provide directly to us when you use our EV charging services, including:
        </Text>
        <Text style={styles.bulletPoint}>• Personal details (name, email, phone number)</Text>
        <Text style={styles.bulletPoint}>• Vehicle information and charging preferences</Text>
        <Text style={styles.bulletPoint}>• Payment information for transactions</Text>
        <Text style={styles.bulletPoint}>• Location data to find nearby charging stations</Text>

        <Text style={styles.sectionTitle}>2. How We Use Your Information</Text>
        <Text style={styles.paragraph}>
          We use the collected information to:
        </Text>
        <Text style={styles.bulletPoint}>• Provide and maintain our EV charging services</Text>
        <Text style={styles.bulletPoint}>• Process payments and manage your account</Text>
        <Text style={styles.bulletPoint}>• Send important updates and notifications</Text>
        <Text style={styles.bulletPoint}>• Improve our services and user experience</Text>
        <Text style={styles.bulletPoint}>• Ensure the security of our platform</Text>

        <Text style={styles.sectionTitle}>3. Data Sharing and Disclosure</Text>
        <Text style={styles.paragraph}>
          We do not sell your personal information. We may share your data with:
        </Text>
        <Text style={styles.bulletPoint}>• Service providers who assist in our operations</Text>
        <Text style={styles.bulletPoint}>• Charging station operators for service provision</Text>
        <Text style={styles.bulletPoint}>• Legal authorities when required by law</Text>

        <Text style={styles.sectionTitle}>4. Data Security</Text>
        <Text style={styles.paragraph}>
          We implement appropriate security measures to protect your personal information from unauthorized access, alteration, or disclosure.
        </Text>

        <Text style={styles.sectionTitle}>5. Your Rights</Text>
        <Text style={styles.paragraph}>
          You have the right to:
        </Text>
        <Text style={styles.bulletPoint}>• Access and update your personal information</Text>
        <Text style={styles.bulletPoint}>• Request deletion of your data</Text>
        <Text style={styles.bulletPoint}>• Opt-out of marketing communications</Text>
        <Text style={styles.bulletPoint}>• Withdraw consent for data processing</Text>

        <Text style={styles.sectionTitle}>6. Contact Us</Text>
        <Text style={styles.paragraph}>
          If you have any questions about this Privacy Policy, please contact us at:
        </Text>
        <Text style={styles.contactInfo}>evya@evya.com</Text>
        <Text style={styles.contactInfo}>+91-91607 21823</Text>

        <View style={styles.spacer} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: pallette.white,
    paddingTop:24,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  logoSection: {
    alignItems: "center",
    paddingVertical: 30,
    borderBottomWidth: 1,
    borderBottomColor: pallette.lightgrey,
    marginBottom: 20,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 15,
  },
  companyName: {
    fontSize: adjust(24),
    color: pallette.primary,
    fontFamily: semibold,
    marginBottom: 5,
  },
  tagline: {
    fontSize: adjust(14),
    color: pallette.grey,
    fontFamily: regular,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: pallette.white,
    borderBottomWidth: 1,
    borderBottomColor: pallette.lightgrey,
  },
  backButton: {
    padding: 5,
  },
  backText: {
    fontSize: adjust(20),
    color: pallette.black,
    fontFamily: medium,
  },
  headerTitle: {
    fontSize: adjust(18),
    color: pallette.black,
    fontFamily: semibold,
  },
  placeholder: {
    width: 30,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  lastUpdated: {
    fontSize: adjust(12),
    color: pallette.grey,
    fontFamily: regular,
    marginBottom: 20,
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: adjust(16),
    color: pallette.black,
    fontFamily: semibold,
    // marginTop: 5,
    marginBottom: 8,
  },
  paragraph: {
    fontSize: adjust(14),
    color: pallette.black,
    fontFamily: regular,
    lineHeight: 20,
    marginBottom: 10,
  },
  bulletPoint: {
    fontSize: adjust(14),
    color: pallette.black,
    fontFamily: regular,
    lineHeight: 20,
    marginLeft: 10,
    marginBottom: 5,
  },
  contactInfo: {
    fontSize: adjust(14),
    color: pallette.primary,
    fontFamily: medium,
    marginBottom: 5,
  },
  spacer: {
    height: 30,
  },
});

export default PrivacyPolicy;