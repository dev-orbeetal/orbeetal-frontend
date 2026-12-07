import { apiSlice, PUBLIC_CONTENT_TTL } from "@/redux/api/apiSlice";

const slideListTag = { type: "Slide", id: "LIST" };

export const slidesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPublishedSlides: builder.query({
      query: () => "api/slides/",
      keepUnusedDataFor: PUBLIC_CONTENT_TTL,
      providesTags: [slideListTag],
    }),
  }),
});

export const { useGetPublishedSlidesQuery } = slidesApi;
