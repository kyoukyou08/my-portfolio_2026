"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { photographs } from "@/data/photographs";
import { projects } from "@/data/projects";
import PhotoCard from "@/components/PhotoCard";
import ProjectCard from "@/components/ProjectCard";
import ContourField from "@/components/lab/ContourField";
import PencilMark from "@/components/PencilMark";
import { shuffle } from "@/lib/shuffle";

type HomeItem =
  | { type: "photo"; photoIndex: number }
  | { type: "project"; projectIndex: number };

type FeedFilter = "all" | "photos" | "works";

function createHomeFeed(): HomeItem[] {
  const items: HomeItem[] = [];
  let photoIndex = 0;

  projects.forEach((_, projectIndex) => {
    const nextPhotoIndex = projectIndex === 0
      ? Math.min(3, photographs.length)
      : Math.round((projectIndex / projects.length) * photographs.length);

    while (photoIndex < nextPhotoIndex) {
      items.push({ type: "photo", photoIndex });
      photoIndex += 1;
    }

    items.push({ type: "project", projectIndex });
  });

  while (photoIndex < photographs.length) {
    items.push({ type: "photo", photoIndex });
    photoIndex += 1;
  }

  return items;
}

export default function HomePage() {
  const [feed, setFeed] = useState(createHomeFeed);
  const [activeFilter, setActiveFilter] = useState<FeedFilter>("all");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    setFeed(shuffle(createHomeFeed()));
  }, []);

  const priorityPhotoIndices = new Set(
    feed
      .filter((item): item is Extract<HomeItem, { type: "photo" }> => item.type === "photo")
      .slice(0, 4)
      .map((item) => item.photoIndex),
  );
  const tabs = [
    { id: "all", label: "すべて", count: feed.length },
    { id: "photos", label: "写真", count: photographs.length },
    { id: "works", label: "制作/記事", count: projects.length },
  ] as const;
  const filteredFeed = feed.filter((item) => (
    activeFilter === "all"
    || (activeFilter === "photos" && item.type === "photo")
    || (activeFilter === "works" && item.type === "project")
  ));

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;

    switch (event.key) {
      case "ArrowRight":
        nextIndex = (index + 1) % tabs.length;
        break;
      case "ArrowLeft":
        nextIndex = (index - 1 + tabs.length) % tabs.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    setActiveFilter(tabs[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <section className="home-feed section-wrap">
      <header className="home-hero">
        <div className="home-hero-head">
          <h1>Kyosuke Tazawa</h1>
          <p>Engineer / Photographer</p>
        </div>
        <div className="home-hero-stage">
          <ContourField controls={false} />
          <p className="home-hero-hint" aria-hidden="true">
            <svg viewBox="0 0 60 30" aria-hidden="true"><path d="M2 26 C 14 24, 30 22, 40 12 M40 12 L 34 13 M40 12 L 39 18" /></svg>
            自分だけの山をつくろう
          </p>
        </div>
      </header>

      <div className="home-feed-heading">
        <h2>Index</h2>
        <span>{filteredFeed.length}件</span>
      </div>
      <div className="home-filter-tabs" role="tablist" aria-label="作品カテゴリ">
        {tabs.map((tab, index) => {
          const isSelected = activeFilter === tab.id;

          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              className="home-filter-tab"
              type="button"
              role="tab"
              id={`home-filter-${tab.id}`}
              aria-selected={isSelected}
              aria-controls="home-work-panel"
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveFilter(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              <span>{tab.label}</span>
              <span className="home-filter-count">{String(tab.count).padStart(2, "0")}</span>
              {isSelected && <PencilMark seed={index * 7 + 3} />}
            </button>
          );
        })}
      </div>
      <div
        className="home-work-grid"
        id="home-work-panel"
        role="tabpanel"
        aria-labelledby={`home-filter-${activeFilter}`}
        tabIndex={0}
      >
        {filteredFeed.map((item) => {
          if (item.type === "project") {
            const project = projects[item.projectIndex];
            return (
              <ProjectCard
                key={`project-${project.name}`}
                project={project}
                index={item.projectIndex}
                variant="tile"
              />
            );
          }

          const photo = photographs[item.photoIndex];
          return (
            <PhotoCard
              key={photo.src ?? photo.slug}
              photo={photo}
              index={item.photoIndex}
              priority={priorityPhotoIndices.has(item.photoIndex)}
            />
          );
        })}
      </div>
    </section>
  );
}
