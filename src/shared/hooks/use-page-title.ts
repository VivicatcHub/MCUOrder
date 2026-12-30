import { useEffect } from "react";

/** The build writes the first title; this one follows the visitor around. */
export function usePageTitle(pageTitle: string | null) {
  useEffect(() => {
    if (pageTitle) document.title = pageTitle;
  }, [pageTitle]);
}
