import { createSlice, isFulfilled, isPending, isRejected } from '@reduxjs/toolkit'
import { createAppAsyncThunk } from '@/app/createAppAsyncThunk'
import type { RootState } from '@/app/store'
import { authService } from '@/services/authService'
import { customerService } from '@/services/customerService'
import { requestGoogleCredential } from '@/services/googleAuth'
import type { AddressInput, Customer, ProfileUpdate } from '@/types/user.types'
import { getErrorMessage } from '@/utils/errors'
import type {
  AuthSession,
  AuthState,
  LoginCredentials,
  OtpRequestPayload,
  OtpRequestResult,
  OtpVerifyPayload,
  RegisterPayload,
} from './authTypes'

const initialState: AuthState = {
  user: null,
  token: null,
  expiresAt: null,
  status: 'idle',
  error: null,
  otp: { status: 'idle', mobile: null, expiresAt: null },
  profileStatus: 'idle',
}

export const loginWithEmail = createAppAsyncThunk<AuthSession, LoginCredentials>(
  'auth/loginWithEmail',
  async (credentials, { rejectWithValue }) => {
    try {
      return await authService.login(credentials)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const registerCustomer = createAppAsyncThunk<AuthSession, RegisterPayload>(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.register(payload)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const requestOtp = createAppAsyncThunk<OtpRequestResult, OtpRequestPayload>(
  'auth/requestOtp',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.requestOtp(payload)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const verifyOtp = createAppAsyncThunk<AuthSession, OtpVerifyPayload>(
  'auth/verifyOtp',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.verifyOtp(payload)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const loginWithGoogle = createAppAsyncThunk<AuthSession, void>(
  'auth/loginWithGoogle',
  async (_, { rejectWithValue }) => {
    try {
      const credential = await requestGoogleCredential()
      return await authService.googleSignIn(credential)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const refreshCurrentUser = createAppAsyncThunk<Customer, void>(
  'auth/refreshCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      return await authService.me()
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
  { condition: (_, { getState }) => getState().auth.token !== null },
)

export const logout = createAppAsyncThunk<void, void>('auth/logout', async () => {
  try {
    await authService.logout()
  } catch {
    // Local session is cleared regardless of the server response.
  }
})

export const updateProfile = createAppAsyncThunk<Customer, ProfileUpdate>(
  'auth/updateProfile',
  async (update, { rejectWithValue }) => {
    try {
      return await customerService.updateProfile(update)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const addAddress = createAppAsyncThunk<Customer, AddressInput>(
  'auth/addAddress',
  async (input, { rejectWithValue }) => {
    try {
      return await customerService.addAddress(input)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const removeAddress = createAppAsyncThunk<Customer, string>(
  'auth/removeAddress',
  async (addressId, { rejectWithValue }) => {
    try {
      return await customerService.removeAddress(addressId)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const setDefaultAddress = createAppAsyncThunk<Customer, string>(
  'auth/setDefaultAddress',
  async (addressId, { rejectWithValue }) => {
    try {
      return await customerService.setDefaultAddress(addressId)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const sessionThunks = [loginWithEmail, registerCustomer, verifyOtp, loginWithGoogle] as const
const profileThunks = [updateProfile, addAddress, removeAddress, setDefaultAddress] as const

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionExpired: () => initialState,
    clearAuthError: (state) => {
      state.error = null
    },
    resetOtp: (state) => {
      state.otp = initialState.otp
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(requestOtp.pending, (state) => {
        state.otp.status = 'loading'
        state.error = null
      })
      .addCase(requestOtp.fulfilled, (state, action) => {
        state.otp = {
          status: 'succeeded',
          mobile: action.payload.mobile,
          expiresAt: new Date(Date.now() + action.payload.expiresInSeconds * 1000).toISOString(),
        }
      })
      .addCase(requestOtp.rejected, (state, action) => {
        state.otp.status = 'failed'
        state.error = action.payload ?? 'Could not send OTP.'
      })
      .addCase(refreshCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload
      })
      .addCase(refreshCurrentUser.rejected, () => initialState)
      .addCase(logout.fulfilled, () => initialState)
      .addMatcher(isPending(...sessionThunks), (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addMatcher(isFulfilled(...sessionThunks), (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.token = action.payload.token
        state.expiresAt = action.payload.expiresAt
        state.otp = initialState.otp
      })
      .addMatcher(isRejected(...sessionThunks), (state, action) => {
        state.status = 'failed'
        state.error = typeof action.payload === 'string' ? action.payload : 'Authentication failed.'
      })
      .addMatcher(isPending(...profileThunks), (state) => {
        state.profileStatus = 'loading'
      })
      .addMatcher(isFulfilled(...profileThunks), (state, action) => {
        state.profileStatus = 'succeeded'
        state.user = action.payload
      })
      .addMatcher(isRejected(...profileThunks), (state) => {
        state.profileStatus = 'failed'
      })
  },
})

export const { sessionExpired, clearAuthError, resetOtp } = authSlice.actions
export default authSlice.reducer

export const selectCurrentUser = (state: RootState) => state.auth.user
export const selectAuthToken = (state: RootState) => state.auth.token
export const selectIsAuthenticated = (state: RootState) => state.auth.user !== null && state.auth.token !== null
export const selectIsAdmin = (state: RootState) => state.auth.user?.role === 'admin' && state.auth.token !== null
export const selectAuthStatus = (state: RootState) => state.auth.status
export const selectAuthError = (state: RootState) => state.auth.error
export const selectOtpState = (state: RootState) => state.auth.otp
export const selectProfileStatus = (state: RootState) => state.auth.profileStatus
