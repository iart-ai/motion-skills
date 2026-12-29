import React from "react";
import { useCurrentFrame } from "remotion";
import TL from "./timeline.json";
import { At, C, FONT, FPS, Row } from "./ui";

// [shown word, start second in the raw ElevenLabs take] - from the TTS word timestamps
type Line = [string, number][];
const LINES: Record<string, { end: number; lines: Line[] }> = {
  s2: { end: 8.8, lines: [
    [["Ini", 0], ["dia,", 0.36], ["LG", 0.88]],
    [["Black", 1.44], ["Glass", 1.84], ["Multi", 2.16], ["Door,", 2.6]],
    [["580", 3.08], ["liter.", 4.4]],
    [["Kaca", 5.28], ["hitam", 5.64], ["dia,", 6.04]],
    [["memang", 6.4], ["nampak", 6.93], ["mewah", 7.2]],
    [["dekat", 7.72], ["dapur", 8], ["korang.", 8.24]],
  ] },
  s3: { end: 5.84, lines: [
    [["Ruang", 0], ["dia", 0.4], ["luas.", 0.56]],
    [["Barang", 1.44], ["dapur", 1.76], ["satu", 2.24], ["family", 2.72]],
    [["boleh", 3.2], ["susun", 3.47], ["kemas,", 3.68]],
    [["nak", 4.4], ["ambil", 4.64], ["pun", 4.88], ["senang.", 5.16]],
  ] },
  s4: { end: 12.6, lines: [
    [["LinearCooling", 0], ["jaga", 1.04]],
    [["suhu", 1.44], ["lebih", 1.76], ["stabil,", 2]],
    [["sayur", 2.88], ["dan", 3.36], ["buah", 3.56]],
    [["segar", 3.76], ["lebih", 4.16], ["lama.", 4.56]],
    [["Hygiene", 5.36], ["Fresh", 5.76], ["kurangkan", 6.32]],
    [["bau", 7.04], ["dalam", 7.28], ["peti.", 7.56]],
    [["Ais", 8.24], ["pun", 8.68], ["dia", 8.84], ["buat", 8.96], ["sendiri!", 9.12]],
    [["Isi", 9.92], ["je", 10.32], ["tangki", 10.44], ["air,", 10.88]],
    [["tak", 11.16], ["payah", 11.36], ["sambung", 11.76], ["paip.", 12.08]],
  ] },
};

const Text: React.FC<{ line: Line; t0: number }> = ({ line, t0 }) => {
  const raw = t0 + (useCurrentFrame() / FPS) * TL.tempo;
  return (
    <Row y={1455}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff", background: "rgba(11,11,15,.82)", borderRadius: 18, padding: "16px 28px", display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, maxWidth: 860 }}>
        {line.map(([w, at], i) => (
          <span key={i} style={{ color: raw >= at && raw < (line[i + 1]?.[1] ?? 99) ? "#ffd84d" : "#fff" }}>{w}</span>
        ))}
      </div>
    </Row>
  );
};

export const Captions: React.FC<{ id: string; vo: number }> = ({ id, vo }) => {
  const c = LINES[id];
  if (!c) return null;
  const sec = (raw: number) => vo + raw / TL.tempo;
  return <>{c.lines.map((l, i) => (
    <At key={i} at={sec(l[0][1])} to={sec(c.lines[i + 1]?.[0][1] ?? c.end)}><Text line={l} t0={l[0][1]} /></At>
  ))}</>;
};
