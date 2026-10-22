"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CmsBatch, CmsProject } from "../lib/content";
import ActionIcon from "./ActionIcon";
import PageHeroBackground from "./PageHeroBackground";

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
        <PageHeroBackground />
        <div className="mx-auto max-w-7xl px-5">
          <p className="section-label text-[#e5c24a]">Community</p>
          <h1 className="mt-3 text-5xl md:text-6xl">Projects</h1>
        </div>
      </section>
      <section id="project-directory" className="scroll-mt-24 py-16">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex items-end justify-between gap-2 md:gap-8">
            <div
              className="grid min-w-0 flex-1 grid-cols-2 gap-1.5 md:flex md:flex-wrap md:gap-2"
              aria-label="Project category filter"
            >
              {Object.entries(labels).map(([value, label]) => {
                const categoryValue = value as keyof typeof labels;

                return (
                  <button
                    key={value}
                    type="button"
                    aria-label={label}
                    aria-pressed={category === value}
                    onClick={() => setCategory(categoryValue)}
                    className={`min-h-11 min-w-0 rounded-xl border px-2 py-2 text-[0.68rem] font-bold leading-tight transition focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#b58b18] md:rounded-full md:px-4 md:text-sm ${category === value ? "border-[#062e67] bg-[#062e67] text-white" : "border-slate-300 bg-white text-[#062e67]"}`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <label className="block w-28 flex-none md:w-72">
              <span className="text-[0.65rem] font-bold text-[#062e67] md:text-sm">
                Filter by batch
              </span>
              <select
                value={batch}
                onChange={(event) => setBatch(event.target.value)}
                className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs md:mt-2 md:rounded-xl md:px-4 md:py-3 md:text-base"
              >
                <option value="">All batches</option>
                {batches.map((item) => (
                  <option value={item._id} key={item._id}>
                    {item.displayName}
                  </option>
                ))}
              </select>
            </label>
          </div>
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
