import { useState } from "react";
import { profile } from "../data/portfolio.js";

/** Small logo next to the name: profile photo, or initials if the photo is missing. */
export default function LogoMark() {
  const [failed, setFailed] = useState(false);
  if (!profile.photo || failed) {
    return <span className="logo-mark">{profile.initials}</span>;
  }
  return (
    <span className="logo-mark logo-photo">
      <img src={profile.photo} alt="" onError={() => setFailed(true)} decoding="async" />
    </span>
  );
}
