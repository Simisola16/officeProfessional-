export default function PaginationBar({
  page,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  itemLabel = 'items',
  compact = false,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  const getPageNumbers = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = new Set([1, totalPages, safePage, safePage - 1, safePage + 1]);
    const sorted = [...pages]
      .filter((p) => p >= 1 && p <= totalPages)
      .sort((a, b) => a - b);

    const out = [];
    for (let i = 0; i < sorted.length; i++) {
      if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
        out.push(`ellipsis-${sorted[i - 1]}`);
      }
      out.push(sorted[i]);
    }
    return out;
  };

  if (totalItems === 0) return null;

  return (
    <div className={`adm-pagination ${compact ? 'is-compact' : ''}`} role="navigation" aria-label="Pagination">
      <div className="adm-pagination-meta">
        <span>
          Showing <strong>{start}</strong>&ndash;<strong>{end}</strong> of <strong>{totalItems}</strong> {itemLabel}
        </span>

        {onPageSizeChange && !compact && (
          <label className="adm-page-size-wrap">
            <span className="adm-page-size-label">Per page:</span>
            <select
              className="adm-page-size-select"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label="Items per page"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="adm-pagination-controls">
        {!compact && (
          <button
            type="button"
            className="adm-page-btn adm-page-nav-edge"
            disabled={safePage <= 1}
            onClick={() => onPageChange(1)}
            aria-label="First page"
          >
            &laquo;
          </button>
        )}
        <button
          type="button"
          className="adm-page-btn"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          aria-label="Previous page"
        >
          Prev
        </button>

        <div className="adm-page-numbers">
          {getPageNumbers().map((entry) =>
            typeof entry === 'string' ? (
              <span key={entry} className="adm-page-ellipsis" aria-hidden="true">
                &hellip;
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                className={`adm-page-btn ${safePage === entry ? 'is-active' : ''}`}
                aria-current={safePage === entry ? 'page' : undefined}
                onClick={() => onPageChange(entry)}
              >
                {entry}
              </button>
            )
          )}
        </div>

        <span className="adm-page-mobile-indicator">
          Page {safePage} / {totalPages}
        </span>

        <button
          type="button"
          className="adm-page-btn"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          aria-label="Next page"
        >
          Next
        </button>
        {!compact && (
          <button
            type="button"
            className="adm-page-btn adm-page-nav-edge"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(totalPages)}
            aria-label="Last page"
          >
            &raquo;
          </button>
        )}
      </div>
    </div>
  );
}
