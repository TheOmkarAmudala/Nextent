import { IMG } from "../data/images";

/* A photo with a small caption chip in the corner. */
export default function Tile({ caption, image, className = "", style }) {
  return (
    <figure className={`tile m-0 ${className}`} style={style}>
      <img src={IMG[image]} alt={caption} loading="lazy" decoding="async" />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
