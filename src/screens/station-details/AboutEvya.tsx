import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { pallette } from "../../utils/pallette";
import { regular, medium, semibold } from "../../utils/fonts";
import { adjust } from "../../helpers/common-functions";
import Header from "../../components/header-with-skip";

const AboutEvya= () => {
  const navigation = useNavigation();

  const handleContactPress = () => {
    Linking.openURL("mailto:evya@evya.com");
  };

  const handleWebsitePress = () => {
    Linking.openURL("https://evya.energy");
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      
       <Header
              onback={() => {navigation.goBack()}}
              active={1}
              onSkip={() => {}}
              skippable={false}
              hastitle={true}
              title={'About Evya'}
            />


      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <Image 
            source={require('../../assets/images/logo.png')} // Add your logo
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.companyName}>Evya</Text>
          <Text style={styles.tagline}>Powering Your Electric Journey</Text>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Our Mission</Text>
          <Text style={styles.paragraph}>
            At Evya, we're committed to accelerating the transition to sustainable transportation by providing reliable, accessible, and smart electric vehicle charging solutions.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What We Do</Text>
          <Text style={styles.paragraph}>
            Evya offers a comprehensive EV charging ecosystem that includes:
          </Text>
          <Text style={styles.bulletPoint}>• Network of smart charging stations</Text>
          <Text style={styles.bulletPoint}>• Mobile app for seamless charging experience</Text>
          <Text style={styles.bulletPoint}>• Real-time station availability and status</Text>
          <Text style={styles.bulletPoint}>• Secure payment processing</Text>
          <Text style={styles.bulletPoint}>• 24/7 customer support</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Our Vision</Text>
          <Text style={styles.paragraph}>
            To create a world where electric vehicle charging is as convenient and accessible as traditional refueling, making sustainable transportation the preferred choice for everyone.
          </Text>
        </View>

        {/* Features Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Why Choose Evya?</Text>
          
          <View style={styles.featureCard}>
            <Text style={styles.featureTitle}> Fast Charging</Text>
            <Text style={styles.featureDescription}>
              High-speed charging stations to get you back on the road quickly
            </Text>
          </View>

          <View style={styles.featureCard}>
            <Text style={styles.featureTitle}> Smart Navigation</Text>
            <Text style={styles.featureDescription}>
              Find available charging stations with real-time status updates
            </Text>
          </View>

          <View style={styles.featureCard}>
            <Text style={styles.featureTitle}> Easy Payments</Text>
            <Text style={styles.featureDescription}>
              Secure and convenient payment options for hassle-free charging
            </Text>
          </View>

          <View style={styles.featureCard}>
            <Text style={styles.featureTitle}> Eco-Friendly</Text>
            <Text style={styles.featureDescription}>
              Contributing to a cleaner environment with every charge
            </Text>
          </View>
        </View>

        {/* Contact Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Get In Touch</Text>
          
          <TouchableOpacity style={styles.contactButton} onPress={handleContactPress}>
            <Text style={styles.contactButtonText}> Contact Support</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactButton} onPress={handleWebsitePress}>
            <Text style={styles.contactButtonText}> Visit Our Website</Text>
          </TouchableOpacity>

          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>Email:</Text>
            <Text style={styles.contactValue}>evya@evya.com</Text>
            
            <Text style={styles.contactLabel}>Phone:</Text>
            <Text style={styles.contactValue}>+91-91607 21823</Text>
            
            <Text style={styles.contactLabel}>Address:</Text>
            <Text style={styles.contactValue}>Evya Headquarters, Tech Park, City, State - PIN</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.version}>Version 1.0.0</Text>
          <Text style={styles.copyright}>© 2024 Evya. All rights reserved.</Text>
        </View>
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

  //   flexDirection: "row",
  //   alignItems: "center",
  //   justifyContent: "space-between",
  //   paddingHorizontal: 20,
  //   paddingVertical: 15,
  //   backgroundColor: pallette.white,
  //   borderBottomWidth: 1,
  //   borderBottomColor: pallette.lightgrey,
  // },
  // backButton: {
  //   padding: 5,
  // },
  // backText: {
  //   fontSize: adjust(20),
  //   color: pallette.black,
  //   fontFamily: medium,
  // },
  // headerTitle: {
  //   fontSize: adjust(18),
  //   color: pallette.black,
  //   fontFamily: semibold,
  // },
  // placeholder: {
  //   width: 30,
  // },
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
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: adjust(16),
    color: pallette.black,
    fontFamily: semibold,
    marginBottom: 12,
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
  featureCard: {
    backgroundColor: pallette.secondary,
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: pallette.primary,
  },
  featureTitle: {
    fontSize: adjust(14),
    color: pallette.black,
    fontFamily: semibold,
    marginBottom: 5,
  },
  featureDescription: {
    fontSize: adjust(12),
    color: pallette.grey,
    fontFamily: regular,
    lineHeight: 16,
  },
  contactButton: {
    backgroundColor: pallette.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  contactButtonText: {
    fontSize: adjust(14),
    color: pallette.white,
    fontFamily: medium,
  },
  contactInfo: {
    marginTop: 15,
  },
  contactLabel: {
    fontSize: adjust(12),
    color: pallette.grey,
    fontFamily: medium,
    marginTop: 8,
  },
  contactValue: {
    fontSize: adjust(14),
    color: pallette.black,
    fontFamily: regular,
  },
  footer: {
    alignItems: "center",
    paddingVertical: 30,
    borderTopWidth: 1,
    borderTopColor: pallette.lightgrey,
    marginTop: 10,
  },
  version: {
    fontSize: adjust(12),
    color: pallette.grey,
    fontFamily: regular,
    marginBottom: 5,
  },
  copyright: {
    fontSize: adjust(12),
    color: pallette.grey,
    fontFamily: regular,
  },
});

export default AboutEvya;