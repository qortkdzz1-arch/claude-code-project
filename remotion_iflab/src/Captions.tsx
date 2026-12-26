import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { C, BODY, Stroked } from "./brand";

export type Word = { text: string; startMs: number; endMs: number };

// Word-by-word captions: chunks of up to 3 words, spoken word turns yellow.
export const Captions: React.FC<{ words: Word[]; y?: number }> = ({ words, y = 990 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  // 2-3 words per chunk, but never more than ~11 characters so a chunk stays on one line
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    const len = cur.reduce((n, x) => n + x.text.length + 1, 0) + w.text.length;
    if (cur.length && (cur.length >= 3 || len > 11)) {
      chunks.push(cur);
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length) chunks.push(cur);
  const current = chunks.findLast((c) => c[0].startMs <= ms + 50) ?? chunks[0];
  const chunkStart = (current[0].startMs / 1000) * fps;
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 60,
        right: 140,
        textAlign: "center",
        fontFamily: BODY,
        fontWeight: 900,
        fontSize: 84,
        lineHeight: 1.15,
        scale: interpolate(frame, [chunkStart, chunkStart + 6], [0.92, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
      }}
    >
      {current.map((w) => (
        <Stroked key={w.startMs} color={w.startMs <= ms ? C.yellow : C.white} stroke={9} style={{ margin: "0 12px" }}>
          {w.text}
        </Stroked>
      ))}
    </div>
  );
};
