import { apiSlice, PUBLIC_CONTENT_TTL } from "@/redux/api/apiSlice";

const albumListTag = { type: "Album", id: "LIST" };

export const albumsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPublishedAlbums: builder.query({
      query: () => "api/albums/",
      keepUnusedDataFor: PUBLIC_CONTENT_TTL,
      providesTags: [albumListTag],
    }),
    getAdminAlbums: builder.query({
      query: () => "api/admin/albums/",
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: "Album", id })), albumListTag]
          : [albumListTag],
    }),
    getAdminAlbum: builder.query({
      query: (id) => `api/admin/albums/${id}/`,
      providesTags: (_result, _error, id) => [{ type: "Album", id }],
    }),
    createAlbum: builder.mutation({
      query: (body) => ({
        url: "api/admin/albums/",
        method: "POST",
        body,
      }),
      invalidatesTags: [albumListTag, "Dashboard"],
    }),
    updateAlbum: builder.mutation({
      query: ({ id, body }) => ({
        url: `api/admin/albums/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Album", id },
        albumListTag,
        "Dashboard",
      ],
    }),
    deleteAlbum: builder.mutation({
      query: (id) => ({
        url: `api/admin/albums/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: [albumListTag, "Dashboard"],
    }),
  }),
});

export const {
  useGetPublishedAlbumsQuery,
  useGetAdminAlbumsQuery,
  useGetAdminAlbumQuery,
  useCreateAlbumMutation,
  useUpdateAlbumMutation,
  useDeleteAlbumMutation,
} = albumsApi;
