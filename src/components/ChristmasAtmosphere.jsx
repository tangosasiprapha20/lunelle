const snowflakes = [
  { left: "8%", delay: "-4s", duration: "17s", size: "5px" },
  { left: "19%", delay: "-13s", duration: "22s", size: "4px" },
  { left: "34%", delay: "-7s", duration: "19s", size: "6px" },
  { left: "48%", delay: "-17s", duration: "24s", size: "4px" },
  { left: "63%", delay: "-2s", duration: "20s", size: "5px" },
  { left: "76%", delay: "-10s", duration: "23s", size: "4px" },
  { left: "91%", delay: "-15s", duration: "18s", size: "6px" },
];

export default function ChristmasAtmosphere() {
  return (
    <div className="christmas-atmosphere" aria-hidden="true">
      {snowflakes.map((flake, index) => (
        <span
          className="christmas-snowflake"
          key={index}
          style={{
            left: flake.left,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            width: flake.size,
            height: flake.size,
          }}
        />
      ))}
      <span className="christmas-twinkle christmas-twinkle-one">✦</span>
      <span className="christmas-twinkle christmas-twinkle-two">✧</span>
      <span className="christmas-twinkle christmas-twinkle-three">✦</span>
    </div>
  );
}
