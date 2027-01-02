interface Props {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const button = "rounded-lg border border-[#d9c7a3] bg-white px-4 py-2 text-sm font-semibold text-[#33261a] disabled:opacity-40";

// Stays the same width however many pages there are
export default function Pagination({ currentPage, totalPages, onPageChange }: Props) {
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center justify-between">
      <button type="button" className={button} disabled={currentPage <= 1} onClick={() => onPageChange(currentPage - 1)}>
        Newer
      </button>
      <span className="text-sm text-slate-500">
        Page {currentPage} of {totalPages}
      </span>
      <button type="button" className={button} disabled={currentPage >= totalPages} onClick={() => onPageChange(currentPage + 1)}>
        Older
      </button>
    </nav>
  );
}