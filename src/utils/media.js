import config from "../config.js";

export function toAbsoluteUrl(url) {
  if (!url) return null;
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("data:") ||
    url.startsWith("blob:")
  ) {
    return url;
  }
  return `${config.BASE_URL}${url.startsWith("/") ? url : `/${url}`}`;
}

export function getMediaUrl(media, formats = ["large", "medium", "small", "thumbnail"]) {
  if (!media) return null;
  if (typeof media === "string") return toAbsoluteUrl(media);
  if (Array.isArray(media)) media = media[0];
  if (!media) return null;
  if (media.url) return toAbsoluteUrl(media.url);
  if (media.formats) {
    for (const f of formats) {
      if (media.formats[f]?.url) return toAbsoluteUrl(media.formats[f].url);
    }
  }
  return null;
}

export function hasMedia(media) {
  return Boolean(getMediaUrl(media));
}
