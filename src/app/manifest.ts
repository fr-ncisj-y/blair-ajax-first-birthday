import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Wild One — Blair Ajax's 1st Birthday",
    short_name: "Wild One",
    description: "Please join us to celebrate Blair Ajax's 1st Birthday.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#293b26",
    theme_color: "#293b26",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
