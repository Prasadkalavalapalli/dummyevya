import React from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { WebView } from "react-native-webview";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useNavigation, useRoute } from "@react-navigation/native";

const WebViewScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { url, title } = route.params || {}; // receive url & optional title

  return (
    <View style={styles.container}>
      {/* Custom Header
      <View style={styles.header}>
        // <TouchableOpacity
        //   style={styles.backButton}
        //   onPress={() => navigation.goBack()}
        // >
        //   <Icon name="arrow-back" size={24} color="#000" />
        //   <Text style={styles.backText}>Back</Text>
        // </TouchableOpacity>
        <Text style={styles.title}>{title || "Web Page"}</Text>
        <View style={{ width: 60 }} /> 
      </View> */}

      {/* WebView */}
      <WebView
        source={{ uri: url }}
        style={{ flex: 1 }}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
      />
    </View>
  );
};

export default WebViewScreen;

const styles = StyleSheet.create({
  container: { flex: 1 },
  // header: {
  //   flexDirection: "row",
  //   alignItems: "center",
  //   justifyContent: "space-between",
  //   paddingHorizontal: 12,
  //   paddingVertical: 10,
  //   borderBottomWidth: 1,
  //   borderBottomColor: "#ccc",
  // },
  // backButton: { flexDirection: "row", alignItems: "center" },
  // backText: { marginLeft: 6, fontSize: 16 },
  // title: { fontSize: 18, fontWeight: "bold" },
});
