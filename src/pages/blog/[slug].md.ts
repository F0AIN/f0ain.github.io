import type { APIRoute } from "astro";

export function getStaticPaths() {
  const sources = import.meta.glob<string>("./*.md", {
    query: "?raw",
    import: "default",
    eager: true,
  });

  return Object.entries(sources).map(([path, source]) => ({
    params: { slug: path.slice(2, -3) },
    props: { source },
  }));
}

export const GET: APIRoute = ({ props }) =>
  // GitHub Pages may serve static Markdown without a charset. Mark it as UTF-8.
  new Response("\uFEFF" + props.source, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
