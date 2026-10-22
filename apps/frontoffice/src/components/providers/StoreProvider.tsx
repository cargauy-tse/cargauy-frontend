"use client";

import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { persistStore } from "redux-persist";
import { makeStore } from "../../lib/store";
import { CargarSesion } from "./CargarSesion";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore);
  useState(() => persistStore(store));
  return (
    <Provider store={store}>
      <CargarSesion />
      {children}
    </Provider>
  );
}
