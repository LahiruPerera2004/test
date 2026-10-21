"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CmsBatch, CmsProject } from "../lib/content";
import ActionIcon from "./ActionIcon";

const labels = {
  all: "All projects",
  infrastructure: "Infrastructure",
  service: "Service based",
  social: "Social service",
} as const;

export function ProjectsDirectory({
  projects,
  batches,
}: {
  projects: CmsProject[];
  batches: CmsBatch[];
}) {
  const [category, setCategory] = useState<keyof typeof labels>("all");
  const [batch, setBatch] = useState("");
  useEffect(() => {
    const selectCategoryFromHash = () => {
      const hash = window.location.hash.slice(1);
      if (
        hash === "infrastructure" ||
        hash === "service" ||
        hash === "social"
      ) {
        setCategory(hash);
        requestAnimationFrame(() =>
          document
            .getElementById("project-directory")
            ?.scrollIntoView({ block: "start" }),
        );
      }
    };

    selectCategoryFromHash();
    window.addEventListener("hashchange", selectCategoryFromHash);
    return () =>
      window.removeEventListener("hashchange", selectCategoryFromHash);
  }, []);
  const visibleProjects = useMemo(
    () =>
      projects.filter(
        (project) =>
          (category === "all" || project.category === category) &&
          (!batch || project.batch === batch),
      ),
    [batch, category, projects],
  );
  const batchName = (id: string) =>
    batches.find((item) => item._id === id)?.displayName || "RCU batch";

  return (
    <main>
      <section className="page-hero py-24 text-white md:py-32">
        <div className="mx-auto max-w-7xl px-5">
          <p className="section-label text-[#e5c24a]">Community</p>
          <h1 className="mt-3 text-5xl md:text-6xl">Projects</h1>
        </div>
      </section>
      <section id="project-directory" className="scroll-mt-24 py-16">
        <div className="mx-auto max-w-7xl px-5">
          <div
            className="flex flex-wrap gap-2"
            aria-label="Project category filter"
          >
            {Object.entries(labels).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={category === value}
                onClick={() => setCategory(value as keyof typeof labels)}
                className={`rounded-full border px-4 py-2 text-sm font-bold transition focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#b58b18] ${category === value ? "border-[#062e67] bg-[#062e67] text-white" : "border-slate-300 bg-white text-[#062e67]"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="mt-5 block max-w-sm">
            <span className="text-sm font-bold text-[#062e67]">
              Filter by batch
            </span>
            <select
              value={batch}
              onChange={(event) => setBatch(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
            >
              <option value="">All batches</option>
              {batches.map((item) => (
                <option value={item._id} key={item._id}>
                  {item.displayName}
                </option>
              ))}
            </select>
          </label>
          <p className="mt-6 text-sm text-slate-500" aria-live="polite">
            {visibleProjects.length}{" "}
            {visibleProjects.length === 1 ? "project" : "projects"} found
          </p>
          {visibleProjects.length ? (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleProjects.map((project) => (
                <Link
                  key={project._id}
                  href={`/projects/${encodeURIComponent(project.slug)}`}
                  className="overflow-hidden rounded-[var(--radius-card)] border border-slate-200 bg-white transition hover:-translate-y-1 hover:border-[#e5b634] hover:shadow-lg focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#b58b18]"
                >
                  {project.image && (
                    <img
                      src={project.image}
                      alt=""
                      className="h-48 w-full object-cover"
                    />
                  )}
                  <div className="p-6">
                    <p className="section-label">
                      {labels[project.category]} · {batchName(project.batch)}
                    </p>
                    <h2 className="mt-3 text-2xl text-[#062e67]">
                      {project.title}
                    </h2>
                    <p className="mt-3 line-clamp-3 leading-7 text-slate-600">
                      {project.summary}
                    </p>
                    <span className="mt-5 inline-block text-sm font-bold text-[#062e67]">
                      View project <ActionIcon name="arrow-right" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-[var(--radius-card)] border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
              <h2 className="text-xl text-[#062e67]">
                No projects match these filters.
              </h2>
              <p className="mt-2 text-slate-600">
                Choose another category or clear the batch filter.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
