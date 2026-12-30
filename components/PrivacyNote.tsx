import { site } from "@/data/site";

/** Tells visitors what is counted. Shown under every page. */
export default function PrivacyNote() {
  return (
    <>
      This site counts visits, what gets clicked and rough location (city), without storing your IP address.
      {site.clarityId && (
        <>
          {" "}Microsoft Clarity also records how pages are used, with cookies.{" "}
          <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener noreferrer">Microsoft privacy</a>
        </>
      )}
    </>
  );
}
