"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import {
  useCreateAlbumMutation,
  useGetAdminAlbumQuery,
  useUpdateAlbumMutation,
} from "@/redux/features/cms/albumsApi";
import {
  ADMIN_INPUT,
  fieldErrors,
  formErrorMessage,
  validateAdminRecord,
} from "../form";

const EMPTY = {
  name: "",
  description: "",
  source_url: "",
  sort_order: 0,
  is_active: true,
};

export default function AlbumForm({ albumId }) {
  const router = useRouter();
  const isEdit = Boolean(albumId);
  const { data, isLoading, error } = useGetAdminAlbumQuery(albumId, { skip: !isEdit });
  const [createAlbum, createState] = useCreateAlbumMutation();
  const [updateAlbum, updateState] = useUpdateAlbumMutation();
  const pending = createState.isLoading || updateState.isLoading;
  const saveError = createState.error || updateState.error;

  const [values, setValues] = useState(EMPTY);
  const [clientErrors, setClientErrors] = useState({});
  const [existing, setExisting] = useState([]);
  const [removeIds, setRemoveIds] = useState([]);
  const [coverId, setCoverId] = useState(null);
  const [files, setFiles] = useState([]);

  useEffect(() => {
    if (!data) return;
    setValues({
      name: data.name || "",
      description: data.description || "",
      source_url: data.source_url || "",
      sort_order: data.sort_order ?? 0,
      is_active: Boolean(data.is_active),
    });
    setExisting(data.photos || []);
    setRemoveIds([]);
    setCoverId(null);
    setFiles([]);
  }, [data]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setValues((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : name === "sort_order" ? Number(value) : value,
    }));
  }

  function toggleRemove(id) {
    setRemoveIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
    if (coverId === id) setCoverId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const next = validateAdminRecord(values, {
      required: { name: "Enter an album title." },
      urls: ["source_url"],
    });
    const kept = existing.filter((photo) => !removeIds.includes(photo.id));
    if (!isEdit && files.length === 0) next.photos = "Add at least one photo.";
    if (isEdit && kept.length === 0 && files.length === 0) {
      next.photos = "An album needs at least one photo.";
    }
    setClientErrors(next);
    if (Object.keys(next).length) return;

    const body = new FormData();
    body.append("name", values.name);
    body.append("description", values.description);
    body.append("source_url", values.source_url);
    body.append("sort_order", String(values.sort_order));
    body.append("is_active", values.is_active ? "true" : "false");
    if (removeIds.length) body.append("remove_photo_ids", removeIds.join(","));
    if (coverId) body.append("cover_photo_id", String(coverId));
    files.forEach((file) => body.append("photos", file));

    try {
      if (isEdit) {
        await updateAlbum({ id: albumId, body }).unwrap();
      } else {
        await createAlbum(body).unwrap();
      }
      router.push("/admin/albums");
    } catch {
      /* field errors */
    }
  }

  const errors = { ...fieldErrors(saveError), ...clientErrors };
  const visible = existing.filter((photo) => !removeIds.includes(photo.id));

  if (isEdit && isLoading) {
    return (
      <p className="flex items-center gap-2 text-sm font-semibold text-ink-500">
        <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden />
        Loading album…
      </p>
    );
  }

  if (isEdit && error) {
    return (
      <div className="card p-6">
        <p className="font-semibold text-ink-900">This album could not be loaded.</p>
        <Link href="/admin/albums" className="btn btn-ghost btn-sm mt-4">
          Back to albums
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
      <div className="card space-y-4 p-6">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink-700">Title</span>
          <input name="name" value={values.name} onChange={handleChange} className={ADMIN_INPUT} required />
          {errors.name && <p className="mt-1 text-xs font-semibold text-red-700">{errors.name}</p>}
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink-700">Story</span>
          <textarea
            name="description"
            value={values.description}
            onChange={handleChange}
            rows={5}
            className={ADMIN_INPUT}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink-700">Source URL</span>
          <input
            name="source_url"
            type="url"
            value={values.source_url}
            onChange={handleChange}
            className={ADMIN_INPUT}
            placeholder="https://"
          />
          {errors.source_url && (
            <p className="mt-1 text-xs font-semibold text-red-700">{errors.source_url}</p>
          )}
        </label>
      </div>

      <div className="card space-y-4 p-6">
        <div>
          <h2 className="text-sm font-semibold text-ink-700">Photos</h2>
          <p className="mt-1 text-xs text-ink-500">
            The cover is the first photo visitors see on the homepage. JPG, PNG, WEBP, or GIF, up to 5MB each.
          </p>
        </div>
        {visible.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {visible.map((photo, index) => {
              const isCover = coverId ? photo.id === coverId : index === 0;
              return (
                <li key={photo.id} className="overflow-hidden rounded-xl border border-line">
                  <img src={photo.url} alt="" className="aspect-square w-full object-cover" />
                  <div className="flex items-center justify-between gap-2 p-2">
                    <span className="text-xs font-semibold text-ink-500">{isCover ? "Cover" : ""}</span>
                    <span className="flex gap-2">
                      {!isCover && (
                        <button
                          type="button"
                          className="text-xs font-bold text-primary"
                          onClick={() => setCoverId(photo.id)}
                        >
                          Make cover
                        </button>
                      )}
                      <button
                        type="button"
                        className="text-xs font-bold text-red-700"
                        onClick={() => toggleRemove(photo.id)}
                      >
                        Remove
                      </button>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {removeIds.length > 0 && (
          <p className="text-xs font-semibold text-ink-500">
            {removeIds.length} photo{removeIds.length === 1 ? "" : "s"} will be removed when you save.
          </p>
        )}
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink-700">
            {isEdit ? "Add photos" : "Upload photos"}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            onChange={(event) => setFiles([...event.target.files])}
            className="block w-full text-sm text-ink-700"
          />
          {files.length > 0 && (
            <p className="mt-1 text-xs text-ink-500">
              {files.length} new photo{files.length === 1 ? "" : "s"} selected.
            </p>
          )}
          {errors.photos && <p className="mt-1 text-xs font-semibold text-red-700">{errors.photos}</p>}
        </label>
      </div>

      <div className="card flex flex-wrap items-center gap-6 p-6">
        <label className="block w-32">
          <span className="mb-1.5 block text-sm font-semibold text-ink-700">Display order</span>
          <input
            type="number"
            min="0"
            name="sort_order"
            value={values.sort_order}
            onChange={handleChange}
            className={ADMIN_INPUT}
          />
        </label>
        <label className="mt-6 flex items-center gap-2 text-sm font-semibold text-ink-700">
          <input type="checkbox" name="is_active" checked={values.is_active} onChange={handleChange} />
          Active on homepage
        </label>
      </div>

      {saveError && Object.keys(errors).length === 0 && (
        <p className="alert-error">{formErrorMessage(saveError)}</p>
      )}

      <div className="admin-form-actions flex flex-wrap gap-3">
        <button type="submit" className="btn btn-teal rounded-lg" disabled={pending}>
          {pending ? "Saving…" : isEdit ? "Save changes" : "Create album"}
        </button>
        <Link href="/admin/albums" className="btn btn-ghost rounded-lg">
          Cancel
        </Link>
      </div>
    </form>
  );
}
