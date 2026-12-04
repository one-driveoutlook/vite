
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./App.css";

// Basic anti-inspection deterrents for production browsers
if (import.meta.env.PROD && typeof window !== "undefined") {

  // Disable right-click except in editable fields
  document.addEventListener("contextmenu", (event) => {
    const target = event.target;

    if (
      target instanceof Element &&
      target.closest("input, textarea, [contenteditable='true']")
    ) {
      return;
    }

    event.preventDefault();
  });

  // Discourage common developer-tools shortcuts
  document.addEventListener(
    "keydown",
    (event) => {
      const key = event.key.toLowerCase();

      const blocked =
        event.key === "F12" ||
        (event.ctrlKey && event.shiftKey &&
          ["i", "j", "c", "k"].includes(key)) ||
        (event.metaKey && event.altKey &&
          ["i", "j", "c"].includes(key)) ||
        ((event.ctrlKey || event.metaKey) && key === "u");

      if (blocked) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
