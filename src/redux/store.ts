// store.ts
import { configureStore, combineReducers } from "@reduxjs/toolkit";
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import storageSession from "redux-persist/lib/storage/session";
import authSlice from "./userSlice.ts";

// Persist config for only authSlice
const authPersistConfig = {
  key: "auth",
  storage: storageSession,
  // whitelist: ["user", "token"], // Only persist needed fields
};

// Combine reducers
const rootReducer = combineReducers({
  authSlice: persistReducer(authPersistConfig, authSlice),
});

// Configure store with persist support
const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

// Export persistor
export const persistor = persistStore(store);

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
