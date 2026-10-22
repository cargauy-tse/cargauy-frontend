import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../../lib/store";

export type EmpresaActivaState = {
  id: string | null;
};

const initialState: EmpresaActivaState = { id: null };

const empresaActivaSlice = createSlice({
  name: "empresaActiva",
  initialState,
  reducers: {
    seleccionarEmpresa: (state, { payload }: PayloadAction<string | null>) => {
      state.id = payload;
    },
  },
  extraReducers: (build) => {
    build.addCase("auth/cerrarSesion", () => initialState);
  },
});

export const { seleccionarEmpresa } = empresaActivaSlice.actions;
export const empresaActivaReducer = empresaActivaSlice.reducer;

export const selectEmpresaActivaId = (state: RootState) => state.empresaActiva.id;
export const selectEmpresaRehidratada = (state: RootState) => state.empresaActiva._persist?.rehydrated ?? false;
