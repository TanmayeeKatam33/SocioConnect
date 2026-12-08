export default function StarRating({
  value = 0,
  onChange,
  readOnly = false,
  size = "text-3xl",
}) {
  const stars = [1, 2, 3, 4, 5];

  function handleClick(star) {
    if (readOnly || !onChange) {
      return;
    }

    onChange(star);
  }

  function handleKeyDown(event, star) {
    if (readOnly || !onChange) {
      return;
    }

    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      onChange(Math.min(5, star + 1));
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      onChange(Math.max(1, star - 1));
    }
  }

  return (
    <div
      className="flex flex-wrap items-center gap-1"
      role="radiogroup"
      aria-label="Star rating"
    >
      {stars.map((star) => {
        const selected = star <= value;
        const active = star === value;

        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            onClick={() => handleClick(star)}
            onKeyDown={(event) => handleKeyDown(event, star)}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            aria-checked={active}
            role="radio"
            tabIndex={
              readOnly
                ? -1
                : active || (value === 0 && star === 1)
                  ? 0
                  : -1
            }
            className={`${size} rounded-md leading-none transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60a5fa] focus-visible:ring-offset-2 ${
              selected
                ? "text-[#f5b800] drop-shadow-[0_1px_1px_rgba(245,184,0,0.15)]"
                : "text-[#cbd5e1]"
            } ${
              readOnly
                ? "cursor-default"
                : "cursor-pointer hover:scale-110 hover:text-[#ffd24d] active:scale-95"
            }`}
          >
            ★
          </button>
        );
      })}

      {value > 0 && (
        <span className="ml-2 rounded-lg border border-[#dbe6fb] bg-[#eff6ff] px-2.5 py-1 text-sm font-semibold text-[#2563eb]">
          {value}/5
        </span>
      )}
    </div>
  );
}