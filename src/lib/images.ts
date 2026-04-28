type ImageTransformOptions = {
  width?: number;
  height?: number;
  quality?: number;
  resize?: "cover" | "contain" | "fill";
};

const SUPABASE_STORAGE_PATH = "/storage/v1/object/public/";
const SUPABASE_IMAGE_WIDTHS = [320, 640, 960, 1280, 1600] as const;

export const getOptimizedImageUrl = (src: string | undefined, options: ImageTransformOptions = {}) => {
  if (!src) return "/placeholder.svg";

  try {
    const url = new URL(src, typeof window === "undefined" ? "https://apro.al" : window.location.origin);
    if (!url.pathname.includes(SUPABASE_STORAGE_PATH)) return src;

    url.pathname = url.pathname.replace(SUPABASE_STORAGE_PATH, "/storage/v1/render/image/public/");
    if (options.width) url.searchParams.set("width", String(options.width));
    if (options.height) url.searchParams.set("height", String(options.height));
    if (options.quality) url.searchParams.set("quality", String(options.quality));
    if (options.resize) url.searchParams.set("resize", options.resize);
    return url.toString();
  } catch {
    return src;
  }
};

export const getOptimizedImageSrcSet = (src: string | undefined, quality = 78) =>
  src
    ? SUPABASE_IMAGE_WIDTHS.map((width) => `${getOptimizedImageUrl(src, { width, quality })} ${width}w`).join(", ")
    : undefined;

