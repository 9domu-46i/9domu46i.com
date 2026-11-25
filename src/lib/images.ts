import type { ImageMetadata } from "astro";

const modules = import.meta.glob<{ default: ImageMetadata }>(
  "../img/{products,works}/*.{jpg,jpeg,png,webp,gif}",
  { eager: true },
);

const imagesByName = new Map(
  Object.entries(modules).map(([path, module]) => [
    path.replace(/^.*\//, "").replace(/\.[^.]+$/, ""),
    module.default,
  ]),
);

export function findImage(name?: string): ImageMetadata | undefined {
  return name ? imagesByName.get(name) : undefined;
}
