import { windowAt } from "../windows/content";
import { featuredProjects, projects } from "./projects";

export function checkPortfolioData() {
  for (const { slug } of projects) {
    if (!windowAt(`/projects/${slug}`)) {
      console.warn(
        `[portfolio] Project "${slug}" has no window, so all projects leaves it out`,
      );
    }
  }

  const orders = new Set<number>();
  for (const project of featuredProjects) {
    if (project.featuredOrder != null) {
      if (orders.has(project.featuredOrder)) {
        console.warn(
          `[portfolio] Duplicate featuredOrder ${project.featuredOrder} on "${project.slug}"`,
        );
      }
      orders.add(project.featuredOrder);
    }
  }
}
