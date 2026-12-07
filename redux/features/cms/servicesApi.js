import { apiSlice, PUBLIC_CONTENT_TTL } from "@/redux/api/apiSlice";

const serviceListTag = { type: "Service", id: "LIST" };

export const servicesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPublishedServices: builder.query({
      query: () => "api/services/",
      keepUnusedDataFor: PUBLIC_CONTENT_TTL,
      providesTags: [serviceListTag],
    }),
  }),
});

export const { useGetPublishedServicesQuery } = servicesApi;
