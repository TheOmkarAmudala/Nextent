import { Link } from "react-router-dom";
import Tile from "./Tile";

export default function EventCard({ event, className = "" }) {
  return (
    <article
      className={`group relative flex-none overflow-hidden rounded-[20px] border border-[#F2D9CC] bg-white text-ink transition-[transform,border-color] duration-[450ms] ease-soft hover:-translate-y-[3px] hover:border-ink ${className}`}
    >
      <Link to={`/event/${event.id}`} className="absolute inset-0 z-[1] rounded-[inherit]" aria-label={event.title} />
      <Tile
        caption={event.caption}
        image={event.image}
        photo={event.photo}
        className="h-[clamp(180px,26vh,240px)] rounded-none [--tile:#E9E7E3] group-hover:[&_img]:scale-[1.03]"
      />
      <div className="grid gap-2.5 p-6">
        <span className="tag tag-accent justify-self-start">{event.date || "Date TBC"}</span>
        <h3>{event.title}</h3>
        <p className="text-[13px] font-medium text-gray-ink">{event.type} · {event.venue || "Venue TBC · Hyderabad"}</p>
        <Link to={`/event/${event.id}#register`} className="relative z-[2] font-semibold hover:text-o-deep">
          Register →
        </Link>
      </div>
    </article>
  );
}
