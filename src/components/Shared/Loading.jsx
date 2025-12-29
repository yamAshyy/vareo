import React, { useEffect, useState } from "react";
import "./loading.css";

export default function Loading({ visible }) {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    if (!visible) {
      // Agora SIM começa o fade, mas só quando o App mandar
      setFadeOut(true);
    }
  }, [visible]);

  return (
    <div className={`loading-screen ${fadeOut ? "fade-out" : ""}`}>
      <img
        src="/loading-image.png"
        alt="Loading..."
        className="loading-image"
      />
    </div>
  );
}
