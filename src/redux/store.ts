import { configureStore } from "@reduxjs/toolkit";
import stationsReducer from "./stationsSlice"; // 👈 your slice file
import AuthReducer from "./AuthSlice";

export const store = configureStore({
  reducer: {
    stations: stationsReducer,
    auth: AuthReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
