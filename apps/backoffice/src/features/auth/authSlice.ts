import { createSlice } from "@reduxjs/toolkit";
import type { RootState } from "../../lib/store";
import { authApi } from "./authApi";
import type { Sesion } from "./types";

type AuthState = { sesion: Sesion | null };

const initialState: AuthState = { sesion: null };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    cerrarSesion: (state) => {
      state.sesion = null;
    },
  },
  extraReducers: (builder) => {
    builder.addMatcher(authApi.endpoints.login.matchFulfilled, (state, { payload }) => {
      state.sesion = payload;
    });
  },
});

export const { cerrarSesion } = authSlice.actions;
export const authReducer = authSlice.reducer;

export const selectSesion = (state: RootState) => state.auth.sesion;
export const selectEstaAutenticado = (state: RootState) => state.auth.sesion !== null;
