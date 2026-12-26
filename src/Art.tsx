export default function Art() {
  return (
    <svg viewBox="0 0 380 205" aria-hidden="true" className="art">
      <defs>
        <linearGradient id="side">
          <stop stopColor="#5534c8" />
          <stop offset="1" stopColor="#8d65fe" />
        </linearGradient>
        <linearGradient id="face" x2="0.9" y2="0.8">
          <stop stopColor="#9576fc" />
          <stop offset="1" stopColor="#6846eb" />
        </linearGradient>
        <linearGradient id="cap" x2="1" y2="1">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#ddd6ff" />
        </linearGradient>
        <pattern
          id="isogrid"
          width="66"
          height="33"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 16.5L33 0L66 16.5L33 33Z"
            fill="none"
            stroke="#9e8ddf"
            strokeWidth=".7"
          />
        </pattern>
        <filter id="blur" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <path fill="url(#isogrid)" opacity=".39" d="M0 0h380v205H0z" />
      <ellipse
        cx="212"
        cy="163"
        rx="95"
        ry="20"
        fill="#5237b2"
        opacity=".2"
        filter="url(#blur)"
      />
      <g stroke="#8867ec" fill="none" strokeWidth="1.5" strokeDasharray="4 4">
        <path d="M24 149l90-45m139-38 66-33M260 131l90 45M50 26l95 48" />
      </g>
      {[
        [46, 138],
        [320, 33],
        [330, 166],
        [61, 32],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4" fill="#a890ff" stroke="#795ae7" />
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={"translate(200 " + (130 - i * 37) + ")"}>
          <path
            d="M-94 -3L0 -44 94 -3V6 Q94 10 90 12L7 53Q0 56 -7 53L-90 12Q-94 10 -94 6Z"
            fill={i === 1 ? "#937be5" : "url(#side)"}
            stroke="#5d41cb"
            strokeWidth="1.2"
          />
          <path
            d="M-90 -8L-7 -49Q0 -52 7 -49L90 -8Q99 -3 90 2L7 43Q0 46 -7 43L-90 2Q-99 -3 -90 -8Z"
            fill={i === 2 ? "url(#cap)" : i === 0 ? "url(#face)" : "#c6b8fb"}
            stroke="#6446d0"
            strokeWidth="1.3"
          />
          {i === 2 && (
            <g transform="matrix(1 .5 -1 .5 0 -46)">
              {[0, 1, 2, 3].map((r) =>
                [0, 1, 2].map((k) => (
                  <rect
                    key={r + "-" + k}
                    x={k * 29 + 1}
                    y={r * 22 + 1}
                    width={26}
                    height={19}
                    rx={3}
                    fill={
                      r === 0
                        ? "#8160ef"
                        : k === 1 && r === 2
                          ? "#45d2b2"
                          : "#c4b7fb"
                    }
                    stroke={r === 2 && k === 1 ? "#138a7a" : "#b3a1ff"}
                    strokeWidth=".6"
                  />
                )),
              )}
            </g>
          )}
        </g>
      ))}
      {[
        [85, 76, 1],
        [307, 102, 0],
        [101, 166, 0],
      ].map(([x, y, a], i) => (
        <g
          key={i}
          transform={
            "translate(" + x + " " + y + ") scale(" + (a ? 1 : 0.72) + ")"
          }
          stroke={i === 2 ? "#5839bf" : "#188779"}
          strokeLinejoin="round"
          strokeWidth="1.4"
        >
          <path
            d="M-16 -8L0 0V19L-16 11Z"
            fill={i === 2 ? "#7655ef" : "#20b296"}
          />
          <path
            d="M16 -8L0 0V19L16 11Z"
            fill={i === 2 ? "#9274fa" : "#46d7bb"}
          />
          <path
            d="M0 -16L16 -8L0 0L-16 -8Z"
            fill={i === 2 ? "#c0b0ff" : "#a7f4de"}
          />
        </g>
      ))}
    </svg>
  );
}
