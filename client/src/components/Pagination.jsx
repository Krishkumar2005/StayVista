function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i += 1) {
    if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 1) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  const baseBtn = "min-w-[36px] h-9 px-2.5 rounded-sm border border-line bg-white text-sm text-ink-600 disabled:opacity-40 disabled:cursor-not-allowed";

  return (
    <nav className="flex justify-center items-center gap-1.5 mt-9" aria-label="Pagination">
      <button className={baseBtn} disabled={currentPage <= 1} onClick={() => onPageChange(currentPage - 1)}>
        Prev
      </button>

      {pages.map((page, index) =>
        page === "..." ? (
          <span key={`ellipsis-${index}`} className="text-ink-600 px-1">…</span>
        ) : (
          <button
            key={page}
            className={`${baseBtn} ${page === currentPage ? "bg-pine-900 text-white border-pine-900" : ""}`}
            onClick={() => onPageChange(page)}
          >
            {page}
          </button>
        )
      )}

      <button className={baseBtn} disabled={currentPage >= totalPages} onClick={() => onPageChange(currentPage + 1)}>
        Next
      </button>
    </nav>
  );
}

export default Pagination;
