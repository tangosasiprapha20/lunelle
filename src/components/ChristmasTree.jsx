export default function ChristmasTree({ className = "" }) {
  return (
    <svg
      className={`christmas-tree ${className}`.trim()}
      viewBox="0 0 84 108"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m42 3 5.1 10.3 11.4 1.7-8.2 8 1.9 11.3L42 29l-10.2 5.3 1.9-11.3-8.2-8 11.4-1.7L42 3Z" fill="#D6AE5B" />
      <path d="m42 19 30 35H57l20 24H7l20-24H12l30-35Z" fill="#1C6847" />
      <path d="m42 33 18.5 22H51l15 18H18l15-18h-9.5L42 33Z" fill="#2A8058" />
      <path d="M37 76h10v20H37z" fill="#80563A" />
      <path d="M24 49c5.5 2 9.2 5.4 12 10m24-6c-5.3 1-8.1 3.8-11 7" stroke="#E8D6A9" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="42" cy="43" r="3.1" fill="#A83A42" />
      <circle cx="30" cy="59" r="3" fill="#E8C46E" />
      <circle cx="54" cy="63" r="3.2" fill="#A83A42" />
      <circle cx="36" cy="73" r="2.8" fill="#F4E9D1" />
      <circle cx="47" cy="54" r="2.5" fill="#F4E9D1" />
      <path d="M18 98h48" stroke="#D6AE5B" strokeWidth="2" strokeLinecap="round" opacity=".65" />
    </svg>
  );
}
