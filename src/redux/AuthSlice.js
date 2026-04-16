                  import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
                  import StationsService from '../axios/Apis';

                  // Types
                  interface Vehicle {
                    id: string;
                    make: string;
                    model: string;
                    year: number;
                    licensePlate: string;
                  }

                  interface Address {
                    id: string;
                    type: string;
                    street: string;
                    city: string;
                    state: string;
                    zipCode: string;
                    isDefault: boolean;
                  }

                  interface Account {
                    id: string;
                    balance: number;
                    status: string;
                    createdAt: string;
                  }

                  interface User {
                    id: string;
                    name: string;
                    email: string;
                    phone?: string;
                    profileImage?: string;
                    createdAt?: string;
                    updatedAt?: string;
                    username?: string;
                    mobileNumber?: string;
                    fullname?: string;
                  }

                  interface UserDetails {
                    user: User;
                    vehicles: Vehicle[];
                    address: Address[];
                    account: Account;
                  }

                  // Async Thunks

                  // ✅ CORRECTED: Get Complete User Details 
                  export const getUserDetails = createAsyncThunk(
                    'auth/getUserDetails',
                    async (userId: string, { rejectWithValue }) => {
                      try {
                        // ✅ Call both APIs
                        const userResponse = await StationsService.getUserDetails(userId);
                        const vehicleResponse = await StationsService.getUserVehicles(userId);

                        if (userResponse.success) {
                          const apiData = userResponse.data.data;

                          // ✅ get vehicles from separate API
                          // const vehiclesData = vehicleResponse?.data || [];

                          const userData: UserDetails = {
                            user: {
                              id: apiData.id,
                              name: apiData.fullname || '',
                              email: apiData.email,
                              phone: apiData.mobileNumber,
                              profileImage: apiData.profileImage,
                              createdAt: apiData.createdAt,
                              updatedAt: apiData.updatedAt,
                              username: apiData.username,
                              mobileNumber: apiData.mobileNumber,
                              fullname: apiData.fullname,

                              // 🔥 attach vehicles inside user
                              vehicles: apiData.vehicle,
                            },

                            // 🔥 keep this for existing screens
                            vehicles: apiData.vehicle,

                            address: apiData.address || [],
                            account: apiData.account || null,
                          };

                          return userData;
                        } else {
                          return rejectWithValue(userResponse.message || 'User not found');
                        }
                      } catch (error) {
                        return rejectWithValue(error.message || 'Failed to fetch user details');
                      }
                    }
                  );

                  export const sendOtp = createAsyncThunk(
                    'auth/sendOtp',
                    async (mobileNumber: string, { rejectWithValue }) => {
                      try {
                        const response = await StationsService.sendOtp(mobileNumber);
                        if (response.success) {
                          return response;
                        } else {
                          return rejectWithValue(response.message);
                        }
                      } catch (error) {
                        return rejectWithValue(error.message);
                      }
                    }
                  );

                  export const verifyOtp = createAsyncThunk(
                    'auth/verifyOtp',
                    async (otp: string, { rejectWithValue }) => {
                      try {
                        const response = await StationsService.verifyOtp(otp);
                        if (response.success) {
                          return response;
                        } else {
                          return rejectWithValue(response.message);
                        }
                      } catch (error) {
                        return rejectWithValue(error.message);
                      }
                    }
                  );

                  export const registerUser = createAsyncThunk(
                    'auth/registerUser',
                    async (userData: any, { rejectWithValue }) => {
                      try {
                        const response = await StationsService.registerUser(userData);
                        if (response.success) {
                          return response;
                        } else {
                          return rejectWithValue(response.message);
                        }
                      } catch (error) {
                        return rejectWithValue(error.message);
                      }
                    }
                  );

                  export const updateProfile = createAsyncThunk(
                    'auth/updateProfile',
                    async (userData, { rejectWithValue }) => {
                      try {
                        const response = await StationsService.updateProfile(userData);
                        if (response.success) {
                          return response;
                        } else {
                          return rejectWithValue(response.message);
                        }
                      } catch (error) {
                        return rejectWithValue(error.message);
                      }
                    }
                  );

                  // Auth Slice
                  const authSlice = createSlice({
                    name: 'auth',
                    initialState: {
                      // Auth state
                      userId: null ,
                      mobileNumber: '',
                      isAuthenticated: false,
                      loading: false,
                      otpSent: false,
                      otpVerified: false,
                      error: null ,
                      timer: 60,
                      
                      // User data (structured)
                      user: null ,
                      vehicles: [] ,
                      address: [] ,
                      account: null,
                      
                      // Data loading states
                      userDataLoaded: false,
                    },
                    reducers: {
                      logout: (state) => {
                        // Clear all state
                        state.user = null;
                        state.userId = null;
                        state.isAuthenticated = false;
                        state.otpSent = false;
                        state.otpVerified = false;
                        state.error = null;
                        state.vehicles = [];
                        state.address = [];
                        state.account = null;
                        state.userDataLoaded = false;
                      },
                      clearError: (state) => {
                        state.error = null;
                      },
                      setMobileNumber: (state, action) => {
                        state.mobileNumber = action.payload;
                      },
                      setTimer: (state, action) => {
                        state.timer = action.payload;
                      },
                      resetAuthState: (state) => {
                        state.otpSent = false;
                        state.otpVerified = false;
                        state.error = null;
                        state.loading = false;
                      },
                      setUserId: (state, action) => {
                        state.userId = action.payload;
                        state.isAuthenticated = true;
                      },
                      // Selective updates for specific data
                      updateVehicles: (state, action) => {
                        state.vehicles = action.payload;
                      },
                      updateAddress: (state, action) => {
                        state.address = action.payload;
                      },
                      updateAccount: (state, action) => {
                        state.account = action.payload;
                      },
                      updateUserBasicInfo: (state, action) => {
                        if (state.user) {
                          state.user = { ...state.user, ...action.payload };
                        }
                      },
                    },
                    extraReducers: (builder) => {
                      builder
                        // Send OTP
                        .addCase(sendOtp.pending, (state) => {
                          state.loading = true;
                          state.error = null;
                        })
                        .addCase(sendOtp.fulfilled, (state) => {
                          state.loading = false;
                          state.otpSent = true;
                          state.timer = 60;
                        })
                        .addCase(sendOtp.rejected, (state, action) => {
                          state.loading = false;
                          state.otpSent = false;
                          state.error = action.payload ;
                        })
                        // Verify OTP
                        .addCase(verifyOtp.pending, (state) => {
                          state.loading = true;
                          state.error = null;
                        })
                        .addCase(verifyOtp.fulfilled, (state, action) => {
                          state.loading = false;
                          state.otpVerified = true;
                          state.userId = action.payload.data?.userId || action.payload?.userId || state.userId;
                          state.isAuthenticated = true;
                        })
                        .addCase(verifyOtp.rejected, (state, action) => {
                          state.loading = false;
                          state.otpVerified = false;
                          state.error = action.payload;
                        })
                        // Register User
                        .addCase(registerUser.pending, (state) => {
                          state.loading = true;
                          state.error = null;
                        })
                        .addCase(registerUser.fulfilled, (state, action) => {
                          state.loading = false;
                          if (action.payload.data) {
                            state.userId = action.payload.data?.userId || state.userId;
                            state.isAuthenticated = true;
                          }
                        })
                        .addCase(registerUser.rejected, (state, action) => {
                          state.loading = false;
                          state.error = action.payload ;
                        })
                        // Update Profile
                        .addCase(updateProfile.pending, (state) => {
                          state.loading = true;
                          state.error = null;
                        })
                        .addCase(updateProfile.fulfilled, (state, action) => {
                          state.loading = false;
                          if (action.payload.data && state.user) {
                            state.user = { ...state.user, ...action.payload.data };
                          }
                        })
                        .addCase(updateProfile.rejected, (state, action) => {
                          state.loading = false;
                          state.error = action.payload ;
                        })
                        // Get User Details - Complete data loading
                        .addCase(getUserDetails.pending, (state) => {
                          state.loading = true;
                          state.error = null;
                        })
                        .addCase(getUserDetails.fulfilled, (state, action) => {
                          state.loading = false;
                          state.error = null;
                          state.userDataLoaded = true;
                          
                          // ✅ CORRECTED: Store all data in structured format
                          state.user = action.payload.user;
                          state.vehicles = action.payload.vehicles;
                          state.address = action.payload.address;
                          state.account = action.payload.account;
                          
                          console.log('Redux state after getUserDetails:', {
                            user: state.user,
                            vehicles: state.vehicles,
                            address: state.address,
                            account: state.account
                          });
                        })
                        .addCase(getUserDetails.rejected, (state, action) => {
                          state.loading = false;
                          state.error = action.payload ;
                          state.userDataLoaded = false;
                        });
                    },
                  });

                  export const {
                    logout,
                    clearError,
                    setMobileNumber,
                    setTimer,
                    resetAuthState,
                    setUserId,
                    updateVehicles,
                    updateAddress,
                    updateAccount,
                    updateUserBasicInfo,
                  } = authSlice.actions;

                  export default authSlice.reducer;