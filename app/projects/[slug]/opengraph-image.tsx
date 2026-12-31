import { ImageResponse } from "next/og";
import { projects, getProject } from "@/data/projects";
import { site } from "@/data/site";
import { OgBarcode, OgSeal, ogColors, ogFonts, ogSize } from "@/lib/og";

// Without this export the image route falls back to request-time rendering.
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export const size = ogSize;
export const alt = `Boarding pass for a project by ${site.name}`;
export const contentType = "image/png";

const BODY = 860;
const STUB = size.width - BODY;

/** Lines a title needs at a font size, from a cautious average letter width. */
function titleLines(title: string, fontSize: number) {
  const perLine = Math.floor((BODY - 104) / (fontSize * 0.58));
  let lines = 1;
  let used = 0;
  for (const word of title.split(" ")) {
    if (word.length > perLine) return Infinity;
    const next = used ? used + 1 + word.length : word.length;
    if (used && next > perLine) {
      lines++;
      used = word.length;
    } else {
      used = next;
    }
  }
  return lines;
}

/** The largest size that keeps the title clear of the cells below it. */
function titleSize(title: string) {
  if (titleLines(title, 136) === 1) return 136;
  return [112, 96, 88].find((s) => titleLines(title, s) <= 2) ?? 78;
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <span style={{ fontSize: 30, color: ogColors.inkSoft }}>{label}</span>
      <span style={{ fontSize: 38, fontWeight: 700, letterSpacing: "-0.01em" }}>{value}</span>
    </div>
  );
}

function Punch({ top }: { top: number }) {
  return (
    <div
      style={{
        position: "absolute", left: BODY - 26, top, width: 52, height: 52,
        borderRadius: 26, backgroundColor: ogColors.punch,
      }}
    />
  );
}

export default async function ProjectOpengraphImage({ params }: { params: { slug: string } }) {
  const project = getProject(params.slug);
  if (!project) return new Response("Not found", { status: 404 });

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative", display: "flex", width: "100%", height: "100%", overflow: "hidden",
          backgroundColor: ogColors.paper, color: ogColors.ink, fontFamily: "Hanken", fontWeight: 500,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: BODY, height: "100%" }}>
          <div
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between", height: 104,
              padding: "0 56px 0 48px", backgroundColor: ogColors.wine, color: ogColors.paper,
            }}
          >
            <span style={{ fontFamily: "Gloock", fontWeight: 400, fontSize: 48 }}>Boarding pass</span>
            <span style={{ fontSize: 34 }}>{project.category.replace("Project", "project")}</span>
          </div>
          <div
            style={{
              display: "flex", flexDirection: "column", justifyContent: "space-between", flexGrow: 1,
              padding: "34px 56px 46px 48px",
            }}
          >
            <div
              style={{
                display: "flex", fontFamily: "Gloock", fontWeight: 400, fontSize: titleSize(project.title),
                lineHeight: 1, letterSpacing: "-0.02em",
              }}
            >
              {project.title}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
              <div style={{ display: "flex", gap: 52 }}>
                <Cell label="Passenger" value={site.name} />
                <Cell label="Role" value={project.role} />
              </div>
              <OgBarcode width={BODY - 104} height={64} />
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 44,
            width: STUB, height: "100%", backgroundColor: ogColors.oxblood, color: ogColors.paper,
          }}
        >
          <OgSeal size={252} />
          <span style={{ fontFamily: "Gloock", fontWeight: 400, fontSize: 43 }}>{site.domain}</span>
        </div>

        <svg width="4" height="630" viewBox="0 0 4 630" style={{ position: "absolute", left: BODY - 2, top: 0 }}>
          <path d="M2 40V590" stroke="#D8B9B0" strokeWidth="4" strokeDasharray="13 9" />
        </svg>
        <Punch top={-26} />
        <Punch top={size.height - 26} />
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  );
}
