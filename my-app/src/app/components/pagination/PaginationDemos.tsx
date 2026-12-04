"use client";

import { useState } from "react";
import { Pagination } from "@/components/ui/navigation/Pagination";
import { Demo } from "../demo";

function PagerDemo({ pageCount, start = 1, caption }: { pageCount: number; start?: number; caption: string }) {
  const [page, setPage] = useState(start);
  return (
    <Demo>
      <Pagination page={page} pageCount={pageCount} onPageChange={setPage} label={caption} />
      <figcaption>
        {caption} · page {page} of {pageCount}
      </figcaption>
    </Demo>
  );
}

export function PaginationDemos() {
  return (
    <>
      <PagerDemo pageCount={5} caption="5 pages or fewer: all shown, no « »" />
      <PagerDemo pageCount={20} start={8} caption="Many pages: « » jump to first / last, … for gaps" />
      <PagerDemo pageCount={20} caption="First page: « ‹ disabled" />
    </>
  );
}
