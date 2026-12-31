import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nick Munene — Engineer, builder, systems thinker",
    short_name: "Nick Munene",
    description: "Software engineering, applied AI and connected systems.",
    start_url: "/",
    display: "standalone",
    background_color: "#f3ebdd",
    theme_color: "#f3ebdd",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
