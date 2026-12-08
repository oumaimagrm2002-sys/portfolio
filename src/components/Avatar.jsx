import { useState } from "react";
import { profile } from "../data/portfolio.js";

/** Shows profile.photo; falls back to initials if the image is missing. */
export default function Avatar() {
  const [failed, setFailed] = useState(false);
  if (!profile.photo || failed) {
    return <div className="avatar-fallback">{profile.initials}</div>;
  }
  return (
    <img
      src={profile.photo}
      alt={`${profile.firstName} ${profile.lastName}`}
      onError={() => setFailed(true)}
      decoding="async"
      loading="eager"
    />
  );
}
