"use client";

import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { persistStore } from "redux-persist";
import { makeStore } from "../../lib/store";
import { CargarSesion } from "./CargarSesion";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore);
  // El estado con el que se renderizó en el servidor. Las partes que hidratan
  // tarde (streaming) pueden encontrarse con la sesión ya cargada por
  // CargarSesion o con la persistencia ya rehidratada: con serverState
  // hidratan con este estado y recién después se actualizan
  const [estadoInicial] = useState(() => store.getState());
  useState(() => persistStore(store));
  return (
    <Provider store={store} serverState={estadoInicial}>
      <CargarSesion />
      {children}
    </Provider>
  );
}
