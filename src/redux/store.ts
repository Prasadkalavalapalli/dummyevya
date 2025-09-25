import { configureStore } from "@reduxjs/toolkit";
import stationsReducer from "./stationsSlice"; // 👈 your slice file

export const store = configureStore({
  reducer: {
    stations: stationsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
