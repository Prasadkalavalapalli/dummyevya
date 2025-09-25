import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
  TouchableWithoutFeedback,
  Linking,

} from "react-native";
import { h, w } from "../constants/dimensions";
import { pallette } from "../utils/pallette";
import { adjust } from "../helpers/common-functions";
import { bold } from "../utils/fonts";
import Icon from "react-native-vector-icons/Ionicons";
import { Picker } from "@react-native-picker/picker";

interface Props {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: { issue: string; category: string; description: string; email?: string }) => void;
}

const NeedHelpPopup: React.FC<Props> = ({ visible, onClose, onSubmit }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General");
  const [email, setEmail] = useState("john.doe@example.com"); // default

  const handleSubmit = () => {
    if (!title || !description) {
      Alert.alert("Error", "Please fill out both fields.");
      return;
    }

    onSubmit({ issue: title, category, description, email });
    setTitle("");
    setDescription("");
    setCategory("General");
    onClose();
  };

  const handleCall = () => {
    Linking.openURL("tel:+919876543210");
  };

  const handleEmail = () => {
    Linking.openURL("mailto:support@evya.com");
  };

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay} />
      </TouchableWithoutFeedback>

      <View style={styles.modalContainer}>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Icon name="close" size={26} color="#999" />
        </TouchableOpacity>

        <View style={styles.iconContainer}>
          <Icon name="headset" size={29} color={pallette.white} />
        </View>

        <Text style={styles.title}>Contact Us</Text>

        <View style={styles.contactOptions}>
          <TouchableOpacity style={styles.row} onPress={handleCall}>
            <Icon name="call-outline" size={22} color={pallette.black} />
            <Text style={styles.contactText}>+91-9876543210</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.row} onPress={handleEmail}>
            <Icon name="mail-outline" size={22} color={pallette.black} />
            <Text style={styles.contactText}>support@evya.com</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.formBox}>
          <TextInput
            style={styles.input}
            placeholder="Enter Issue Title"
            value={title}
            onChangeText={setTitle}
            placeholderTextColor="#777"
          />

          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={category}
              onValueChange={(itemValue) => setCategory(itemValue)}
              style={{ height: 40, width: "100%" }}
            >
              <Picker.Item label="General" value="General" />
              <Picker.Item label="Hardware" value="Hardware" />
              <Picker.Item label="Software" value="Software" />
              <Picker.Item label="Billing" value="Billing" />
            </Picker>
          </View>

          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Enter Description"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            placeholderTextColor="#777"
          />

          <TextInput
            style={styles.input}
            placeholder="Email (optional)"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            placeholderTextColor="#777"
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Submit</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

export default NeedHelpPopup;

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "#00000077" },
  modalContainer: {
    position: "absolute",
    top: h * 0.04,
    left: w * 0.1,
    width: w * 0.8,
    backgroundColor: pallette.white,
    borderRadius: 16,
    padding: 15,
    alignItems: "center",
    elevation: 10,
  },
  closeButton: { position: "absolute", top: 10, right: 10, zIndex: 10 },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: pallette.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  title: { fontSize: adjust(18), fontFamily: bold, color: pallette.primary, marginBottom: 15 },
  contactOptions: { marginBottom: 20, width: "100%" },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 12, justifyContent: "center" },
  contactText: { fontSize: adjust(15), marginLeft: 8, color: pallette.black },
  formBox: { backgroundColor: "#f9f9f9", padding: 12, borderRadius: 10, width: "100%", marginBottom: 0 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10, marginBottom: 10, fontSize: 14, color: "#000" },
  textArea: { height: h * 0.18, textAlignVertical: "top" },
  pickerContainer: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, marginBottom: 10, overflow: "hidden" },
  button: { backgroundColor: pallette.primary, paddingVertical: 10, paddingHorizontal: 50, borderRadius: 10, alignItems: "center", marginBottom: 10, width: "100%" },
  buttonText: { color: pallette.white, fontSize: adjust(15), fontFamily: bold },
});
