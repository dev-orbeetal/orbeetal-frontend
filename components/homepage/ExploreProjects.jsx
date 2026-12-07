"use client";

import Link from "next/link";
import { ArrowUpRight, LayoutGrid } from "lucide-react";

export default function ExploreProjects({ projects = [] }) {
  if (!projects.length) return null;

  return (
    <div className="mt-16 flex justify-center">
      <Link href="/portfolio" className="explore-launch btn btn-primary">
        <LayoutGrid size={16} aria-hidden />
        <span>Explore all projects</span>
        <span className="explore-launch-count">{projects.length}</span>
        <ArrowUpRight size={16} className="explore-launch-arrow" aria-hidden />
      </Link>
    </div>
  );
}
