import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../../lib/store";
import type { Sesion } from "./types";

export type AuthState = {
  sesion: Sesion | null;
  /** true hasta que se sabe si hay sesión (GET /auth/me al abrir la app). */
  cargando: boolean;
};

const initialState: AuthState = { sesion: null, cargando: true };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    establecerSesion: (state, { payload }: PayloadAction<Sesion>) => {
      state.sesion = payload;
      state.cargando = false;
    },
    cerrarSesion: (state) => {
      state.sesion = null;
      state.cargando = false;
    },
  },
});

export const { establecerSesion, cerrarSesion } = authSlice.actions;
export const authReducer = authSlice.reducer;

export const selectSesion = (state: RootState) => state.auth.sesion;
export const selectCargandoSesion = (state: RootState) => state.auth.cargando;
export const selectEstaAutenticado = (state: RootState) => state.auth.sesion !== null;
