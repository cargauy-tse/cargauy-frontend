import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { DetalleSesion, LoginRequest } from "./types";

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: fetchBaseQuery({ baseUrl: process.env.NEXT_PUBLIC_API_URL }),
  endpoints: (builder) => ({
    login: builder.mutation<DetalleSesion, LoginRequest>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
    }),
  }),
});

export const { useLoginMutation } = authApi;
