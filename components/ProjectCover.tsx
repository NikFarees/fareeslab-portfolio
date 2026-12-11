import type { Project } from "@/data/projects";

/**
 * Cover for private client work that has no screenshots we can show.
 * Draws the system's main steps as a small flow instead of a stand-in image.
 * sm (cards): steps run top to bottom. lg (detail page): steps run left to right.
 */
export default function ProjectCover({
  project,
  size = "sm",
}: {
  project: Project;
  size?: "sm" | "lg";
}) {
  const steps = project.flow ?? [];
  const lg = size === "lg";
  const last = steps.length - 1;

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[#1c1b18] text-[#d6d1c4] ${
        lg ? "p-6 md:p-9" : "px-4 py-3.5"
      }`}
      role="img"
      aria-label={`${project.title}: ${steps.join(", then ")}`}
    >
      {/* faint dot grid, like a whiteboard sketch */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage: "radial-gradient(#86806f 1px, transparent 1px)",
          backgroundSize: lg ? "22px 22px" : "14px 14px",
        }}
      />

      {lg ? (
        <ol className="relative grid gap-3 sm:grid-cols-2 md:flex md:items-stretch md:gap-0">
          {steps.map((step, i) => (
            <li key={step} className="flex min-w-0 flex-1 items-center">
              <div
                className={`flex h-full min-w-0 flex-1 flex-col gap-4 rounded-[11px] border px-4 py-4 ${
                  i === last ? "border-accent/70 bg-accent/15" : "border-[#3a372f] bg-[#24221c]"
                }`}
              >
                <span className={`font-mono text-[11.5px] ${i === last ? "text-accent" : "text-[#86806f]"}`}>
                  step {i + 1}
                </span>
                <span className="text-[16px] font-medium leading-snug text-[#ece7da]">{step}</span>
              </div>
              {i < last && (
                <span aria-hidden className="mx-3 hidden flex-none text-[#5d594e] md:block">
                  →
                </span>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <ol className="relative flex h-full flex-col justify-center">
          {steps.map((step, i) => (
            <li key={step} className="relative flex items-center gap-3 py-[3px]">
              {/* connector line between dots */}
              {i < last && (
                <span aria-hidden className="absolute left-[4.5px] top-1/2 h-full w-px bg-[#3a372f]" />
              )}
              <span
                aria-hidden
                className={`relative h-2.5 w-2.5 flex-none rounded-full border ${
                  i === last ? "border-accent bg-accent" : "border-[#5d594e] bg-[#1c1b18]"
                }`}
              />
              <span
                className={`truncate text-[13px] leading-[1.45] ${
                  i === last ? "font-medium text-[#ece7da]" : "text-[#b9b3a4]"
                }`}
              >
                {step}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
