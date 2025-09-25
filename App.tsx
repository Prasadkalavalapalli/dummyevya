import { StatusBar, StyleSheet } from "react-native";
import React from "react";
import { PaperProvider } from "react-native-paper";
import { AppProvider } from "./src/contexts/app-context";
import { LocationProvider } from "./src/contexts/LocationContext";
import RootNav from "./src/routes/root-navigation";
import Toast from "react-native-toast-message";
import { Provider } from "react-redux";
import { store } from "./src/redux/store"; // 👈 make sure this file exists

const App = () => {
  return (
    <Provider store={store}> 
      <LocationProvider>
        <PaperProvider>
          <AppProvider>
            <StatusBar barStyle={"dark-content"} />
            <RootNav />
            <Toast />
          </AppProvider>
        </PaperProvider>
      </LocationProvider>
    </Provider>
  );
};

export default App;

const styles = StyleSheet.create({});
