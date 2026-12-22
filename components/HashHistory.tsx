"use client";

import { useEffect } from "react";

// A plain "#" link makes a history entry without the router's state, and Next ignores a return to such an entry
// (the address changes, the page does not). Writing the entry again lets the router add its state.
export default function HashHistory() {
  useEffect(() => {
    const onHash = () => {
      if (!history.state) history.replaceState(null, "", location.href);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return null;
}
