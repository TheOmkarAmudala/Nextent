import { pictureSrc } from "../lib/api";

/* A photo with a small caption chip in the corner. photo, when set, is one uploaded from the dashboard. */
export default function Tile({ caption, image, photo, className = "", style }) {
  return (
    <figure className={`tile m-0 ${className}`} style={style}>
      <img src={pictureSrc({ photo, image })} alt={caption} loading="lazy" decoding="async" />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
