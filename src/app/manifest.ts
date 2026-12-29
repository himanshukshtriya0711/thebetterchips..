import type { MetadataRoute } from "next";

/** Name, colours and icon when someone puts the site on their phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Better Chips", short_name: "Better Chips", description: "Long banana chips fried in rice bran oil, never palm oil.",
    start_url: "/", display: "browser", background_color: "#ffc20e", theme_color: "#141212",
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
  };
}
