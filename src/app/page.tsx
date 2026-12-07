"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { photographs } from "@/data/photographs";
import { projects } from "@/data/projects";
import PhotoCard from "@/components/PhotoCard";
import ProjectCard from "@/components/ProjectCard";
import { shuffle } from "@/lib/shuffle";

type HomeItem =
  | { type: "photo"; photoIndex: number }
  | { type: "project"; projectIndex: number };

type FeedFilter = "all" | "photos" | "engineering";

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
    { id: "all", label: "ALL", count: feed.length },
    { id: "photos", label: "PHOTOGRAPHY", count: photographs.length },
    { id: "engineering", label: "ENGINEERING", count: projects.length },
  ] as const;
  const filteredFeed = feed.filter((item) => (
    activeFilter === "all"
    || (activeFilter === "photos" && item.type === "photo")
    || (activeFilter === "engineering" && item.type === "project")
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
      <header className="home-feed-heading">
        <div>
          <p className="eyebrow">ENGINEERING / PHOTOGRAPHY</p>
          <h1>つくること、見ること。</h1>
        </div>
        <span>{String(filteredFeed.length).padStart(2, "0")} SELECTED WORKS</span>
      </header>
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
              />
            );
          }

          const photo = photographs[item.photoIndex];
          return (
            <PhotoCard
              key={photo.src ?? `${photo.title}-${item.photoIndex}`}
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
