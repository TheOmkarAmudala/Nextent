import { Link } from "react-router-dom";
import { pictureSrc } from "../lib/api";

/* A role card. The whole card opens the role; "Apply now" goes straight to the form. */
export default function RoleCard({ role }) {
  return (
    <article className="group relative grid gap-[18px] rounded-[20px] border border-line-light bg-white p-7 text-ink transition-[transform,border-color] duration-[450ms] ease-soft hover:-translate-y-[3px] hover:border-ink">
      <Link to={`/role/${role.id}`} className="absolute inset-0 z-[1] rounded-[inherit]" aria-label={role.title} />
      <div className="flex items-center justify-between">
        {role.photo ? (
          <img src={pictureSrc(role)} alt="" className="size-12 rounded-xl object-cover" />
        ) : (
          <span className="grid size-12 place-items-center rounded-xl bg-chip font-semibold text-gray-ink transition-colors group-hover:bg-o group-hover:text-ink">
            {role.initials}
          </span>
        )}
        <span className="tag tag-accent">New</span>
      </div>
      <div>
        <h3>{role.title}</h3>
        <p className="text-[13px] font-medium text-gray-ink">
          {role.company || "Startup name"} · {role.location}
          {role.mode !== "Remote" ? ` · ${role.mode}` : ""}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <span className="tag">{role.category}</span>
        <span className="tag">{role.duration || "3 months"}</span>
        <span className="tag">{role.stipend ? `Stipend ${role.stipend}` : "Stipend TBC"}</span>
      </div>
      <div className="flex justify-between border-t border-line-light pt-4 font-semibold">
        <span className="text-[13px] font-medium text-gray-ink">Apply by: {role.applyBy || "date TBC"}</span>
        <Link to={`/apply?role=${role.id}`} className="relative z-[2] hover:text-o-deep">
          Apply now →
        </Link>
      </div>
    </article>
  );
}
