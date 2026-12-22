/*
 * Small brass marks. They are material, not status: neither one changes with
 * what the pings find.
 */

/** The wordmark: a flat thali with seven bowls, placed by the same formula as the live plate. */
export function ThaliMark({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" className="shrink-0">
      <circle cx="12" cy="12" r="11.25" fill="#D4AF62" stroke="#86611F" strokeWidth="1" />
      <circle cx="12" cy="12" r="8.6" fill="#E6CB86" stroke="#86611F" strokeOpacity=".5" strokeWidth=".75" />
      <g fill="#BF9445" stroke="#86611F" strokeWidth=".5">
        <circle cx="12" cy="7" r="1.7" />
        <circle cx="15.91" cy="8.88" r="1.7" />
        <circle cx="16.87" cy="13.11" r="1.7" />
        <circle cx="14.17" cy="16.51" r="1.7" />
        <circle cx="9.83" cy="16.51" r="1.7" />
        <circle cx="7.13" cy="13.11" r="1.4" />
        <circle cx="8.09" cy="8.88" r="1.4" />
      </g>
      <circle cx="12" cy="12" r="2.3" fill="#F7F1E1" stroke="#86611F" strokeOpacity=".5" strokeWidth=".5" />
    </svg>
  );
}

/** The chef's-pick seal. */
export function PickSeal() {
  return (
    <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false" className="shrink-0">
      <circle cx="9" cy="9" r="8.25" fill="#D4AF62" stroke="#86611F" strokeWidth="1" />
      <circle cx="9" cy="9" r="5" fill="none" stroke="#86611F" strokeOpacity=".6" strokeWidth=".9" />
      <circle cx="9" cy="9" r="1.6" fill="#86611F" />
    </svg>
  );
}
