import { Award, Calendar, ExternalLink } from "lucide-react";
import Image from "next/image";
import type { ExperienceEntry } from "@/lib/types";

function formatDate(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsed.valueOf())
    ? date
    : new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(parsed);
}

function formatDateRange(entry: ExperienceEntry) {
  if (!entry.startDate && !entry.endDate) return null;
  const start = entry.startDate ? formatDate(entry.startDate) : null;
  const end = entry.endDate
    ? formatDate(entry.endDate)
    : entry.status === "current"
      ? "Present"
      : null;

  if (start && end) return `${start} – ${end}`;
  return start ?? end;
}

export function ExperienceCard({ entry }: { entry: ExperienceEntry }) {
  const dateRange = formatDateRange(entry);
  const hasHighlights = Boolean(entry.teamDetails || entry.problemStatement || entry.result);

  return (
    <article className="experience-card">
      <div className="experience-card-header">
        <div>
          <p className="eyebrow">{entry.organization}</p>
          <h3>{entry.role}</h3>
        </div>
        <div className="experience-card-meta">
          <span className="status-chip">{entry.status}</span>
          {dateRange ? (
            <p className="experience-date">
              <Calendar aria-hidden="true" size={14} />
              {dateRange}
            </p>
          ) : null}
        </div>
      </div>

      <p className="experience-description">{entry.description}</p>

      {hasHighlights ? (
        <div className="experience-highlights">
          {entry.teamDetails ? (
            <p>
              <strong>Team</strong>
              {entry.teamDetails}
            </p>
          ) : null}
          {entry.problemStatement ? (
            <p>
              <strong>Problem</strong>
              {entry.problemStatement}
            </p>
          ) : null}
          {entry.result ? (
            <p>
              <strong>Result</strong>
              {entry.result}
            </p>
          ) : null}
        </div>
      ) : null}

      {entry.responsibilities?.length ? (
        <ul className="dot-list experience-responsibilities">
          {entry.responsibilities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}

      {entry.technologies?.length ? (
        <div className="tag-list experience-tags">
          {entry.technologies.map((tech) => (
            <span key={tech}>{tech}</span>
          ))}
        </div>
      ) : null}

      {entry.images?.length ? (
        <div className="experience-gallery">
          {entry.images.map((image) => (
            <figure className="screenshot-card" key={image.src}>
              <div className="screenshot-image">
                <Image
                  alt={image.alt}
                  fill
                  sizes="(max-width: 820px) 100vw, 400px"
                  src={image.src}
                />
              </div>
              {image.alt ? <figcaption>{image.alt}</figcaption> : null}
            </figure>
          ))}
        </div>
      ) : null}

      {entry.certificateUrl || entry.links?.length ? (
        <div className="action-row">
          {entry.certificateUrl ? (
            <a href={entry.certificateUrl} rel="noreferrer" target="_blank">
              <Award size={16} /> View certificate
            </a>
          ) : null}
          {entry.links?.map((link) => (
            <a href={link.url} key={link.url} rel="noreferrer" target="_blank">
              <ExternalLink size={16} /> {link.label}
            </a>
          ))}
        </div>
      ) : null}
    </article>
  );
}
