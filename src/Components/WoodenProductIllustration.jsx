import { useId } from "react";

export default function WoodenProductIllustration({ kind, name }) {
  const gradientId = `wood-${useId().replace(/:/g, "")}`;

  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label={`${name} concept illustration`}
      className="h-full w-full"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#e9bd7a" />
          <stop offset="0.48" stopColor="#a96935" />
          <stop offset="1" stopColor="#63381f" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" rx="24" fill="#fff7ed" />
      <ellipse cx="200" cy="238" rx="135" ry="15" fill="#3f2418" opacity=".12" />

      {kind === "chakla" ? (
        <>
          <rect x="112" y="185" width="38" height="43" rx="12" fill={`url(#${gradientId})`} />
          <rect x="250" y="185" width="38" height="43" rx="12" fill={`url(#${gradientId})`} />
          <ellipse cx="200" cy="181" rx="130" ry="34" fill="#754321" />
          <rect x="70" y="119" width="260" height="63" rx="32" fill={`url(#${gradientId})`} />
          <ellipse cx="200" cy="119" rx="130" ry="37" fill="#d7a260" />
          <ellipse cx="200" cy="119" rx="105" ry="25" fill="none" stroke="#8c542d" strokeWidth="3" opacity=".75" />
        </>
      ) : kind === "spoon" ? (
        <>
          <path d="M151 184 282 77" stroke={`url(#${gradientId})`} strokeWidth="27" strokeLinecap="round" />
          <path d="M151 184 282 77" stroke="#f1cc91" strokeWidth="5" strokeLinecap="round" opacity=".55" />
          <ellipse cx="125" cy="205" rx="49" ry="35" transform="rotate(-35 125 205)" fill="#754321" />
          <ellipse cx="125" cy="201" rx="38" ry="25" transform="rotate(-35 125 201)" fill={`url(#${gradientId})`} />
        </>
      ) : kind === "set" ? (
        <>
          <rect x="130" y="75" width="140" height="35" rx="18" fill={`url(#${gradientId})`} />
          <rect x="95" y="86" width="48" height="13" rx="7" fill="#7a4928" />
          <rect x="257" y="86" width="48" height="13" rx="7" fill="#7a4928" />
          <ellipse cx="125" cy="190" rx="64" ry="21" fill="#754321" />
          <rect x="61" y="157" width="128" height="34" rx="17" fill={`url(#${gradientId})`} />
          <ellipse cx="125" cy="157" rx="64" ry="21" fill="#d7a260" />
          <path d="M226 196 292 122" stroke={`url(#${gradientId})`} strokeWidth="15" strokeLinecap="round" />
          <ellipse cx="218" cy="207" rx="28" ry="20" transform="rotate(-35 218 207)" fill="#a96935" />
        </>
      ) : (
        <>
          <rect x="96" y="126" width="208" height="54" rx="27" fill={`url(#${gradientId})`} />
          <rect x="28" y="145" width="94" height="16" rx="8" fill="#754321" />
          <rect x="278" y="145" width="94" height="16" rx="8" fill="#754321" />
          <rect x="52" y="137" width="31" height="32" rx="12" fill="#c68b4b" />
          <rect x="317" y="137" width="31" height="32" rx="12" fill="#c68b4b" />
          <path d="M124 140h151" stroke="#f1cc91" strokeWidth="5" strokeLinecap="round" opacity=".55" />
        </>
      )}
    </svg>
  );
}
