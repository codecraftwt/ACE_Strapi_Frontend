import { getMediaUrl } from "../../../utils/media.js";

export default function MediaImage({
  media,
  url,
  formats,
  alt = "",
  className = "",
  placeholderClassName = "",
  placeholderText = "Image not available",
}) {
  const resolved = url ?? getMediaUrl(media, formats);

  if (!resolved) {
    return (
      <div
        className={`media-image-placeholder ${placeholderClassName}`}
        role="img"
        aria-label={alt || placeholderText}
      >
        <span>{placeholderText}</span>
      </div>
    );
  }

  return <img src={resolved} alt={alt} className={className} loading="lazy" />;
}
