import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Modal,
} from "react-native";
import { useNavigation } from "@react-navigation/native"; // 👈 import navigation

const FeedBackCheckIn = () => {
  const navigation = useNavigation(); // 👈 hook for navigation
  const [visible, setVisible] = useState(true);
  const [selected, setSelected] = useState(null);
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setVisible(false); // close modal
      setSelected(null);
      setDescription("");
      navigation.goBack(); // 👈 go back to previous screen
    }, 2000);
  };

  return (
    <View style={styles.screen}>
      <Modal transparent visible={visible} animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.card}>
            {!submitted ? (
              <>
                <Text style={styles.title}>
                  Is this charger working properly?
                </Text>
                <Text
                  style={{
                    padding: 3,
                    fontSize: 16,
                    color: "black",
                    marginBottom: 10,
                  }}
                >
                  Your feedback helps the next customer.
                </Text>

                <View style={styles.optionContainer}>
                  <TouchableOpacity
                    style={[
                      styles.option,
                      selected === "working" && styles.active,
                    ]}
                    onPress={() => setSelected("working")}
                  >
                    <Text style={styles.optionText}>Working</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.option,
                      selected === "notworking" && styles.active,
                    ]}
                    onPress={() => setSelected("notworking")}
                  >
                    <Text style={styles.optionText}>Not Working</Text>
                  </TouchableOpacity>
                </View>

                <TextInput
                  style={styles.input}
                  placeholder="Add a description (optional)"
                  value={description}
                  onChangeText={setDescription}
                />

                <TouchableOpacity
                  style={[styles.submitBtn, !selected && styles.disabled]}
                  onPress={handleSubmit}
                  disabled={!selected}
                >
                  <Text style={styles.submitText}>Submit</Text>
                </TouchableOpacity>
              </>
            ) : (
              <View style={styles.center}>
                <Text style={styles.thankYou}>✅ Thank you!</Text>
                <Text style={styles.smallText}>
                  Your feedback helps the next customer.
                </Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", alignItems: "center" },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  card: {
    width: 350,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    textAlign: "center",
  },
  optionContainer: { flexDirection: "row", marginBottom: 15 },
  option: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 10,
    marginHorizontal: 5,
  },
  active: { backgroundColor: "#4CAF50", borderColor: "#4CAF50" },
  optionText: { color: "#000" },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 10,
    marginBottom: 15,
  },
  submitBtn: {
    backgroundColor: "#4CAF50",
    padding: 12,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
  },
  disabled: { backgroundColor: "#a5d6a7" },
  submitText: { color: "#fff", fontWeight: "600" },
  center: { alignItems: "center" },
  thankYou: {
    fontSize: 20,
    fontWeight: "700",
    color: "#4CAF50",
    marginBottom: 10,
  },
  smallText: { fontSize: 14, color: "#555", textAlign: "center" },
});

export default FeedBackCheckIn;
