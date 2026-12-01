import { apiSlice, PUBLIC_CONTENT_TTL } from "@/redux/api/apiSlice";

const homepageTag = { type: "Homepage", id: "CONTENT" };

export const siteApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSite: builder.query({
      query: () => "api/site/",
      keepUnusedDataFor: PUBLIC_CONTENT_TTL,
      providesTags: [homepageTag],
    }),
  }),
});

export const { useGetSiteQuery } = siteApi;
