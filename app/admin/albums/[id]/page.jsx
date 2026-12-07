"use client";

import { useParams } from "next/navigation";
import AlbumForm from "@/components/admin/albums/AlbumForm";

export default function EditAlbumPage() {
  const params = useParams();
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return null;
  return <AlbumForm albumId={id} />;
}
