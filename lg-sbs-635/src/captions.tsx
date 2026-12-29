import React from "react";
import { useCurrentFrame } from "remotion";
import TL from "./timeline.json";
import { At, FONT, FPS, Row } from "./ui";

// [shown word, start second in the raw ElevenLabs take] - from the TTS word timestamps
type Line = [string, number][];
const LINES: Record<string, { end: number; lines: Line[] }> = {
  s2: { end: 8.25, lines: [
    [["Ini", 0.08], ["dia,", 0.36]],
    [["LG", 0.8], ["Side", 1.36], ["by", 1.6], ["Side,", 1.84]],
    [["635", 2.36], ["liter!", 3.68]],
    [["Warna", 4.56], ["matte", 5.04], ["black,", 5.28]],
    [["memang", 5.92], ["nampak", 6.44], ["premium", 6.72]],
    [["dekat", 7.24], ["dapur", 7.44], ["korang.", 7.72]],
  ] },
  s3: { end: 15.76, lines: [
    [["Nak", 0.08], ["capai", 0.24], ["minuman?", 0.56]],
    [["Buka", 1.28], ["je", 1.84], ["Door-in-Door.", 2.08]],
    [["Nak", 2.95], ["ais", 3.12], ["ketul,", 3.36], ["air,", 3.92]],
    [["atau", 4.48], ["ais", 4.72], ["hancur?", 4.96]],
    [["Tekan", 5.6], ["je!", 6.16]],
    [["Ais", 6.72], ["dia", 7.04], ["buat", 7.2], ["sendiri.", 7.36]],
    [["Isi", 8.32], ["je", 8.72], ["tangki", 8.85], ["air,", 9.12]],
    [["tak", 9.44], ["perlu", 9.68], ["sambung", 9.97], ["paip.", 10.24]],
    [["LinearCooling", 11], ["pula", 11.36]],
    [["jaga", 11.76], ["suhu", 12.13], ["stabil,", 12.4]],
    [["sayur", 13.2], ["dan", 13.52], ["buah", 13.68]],
    [["kekal", 14.04], ["segar", 14.4], ["lebih", 14.88], ["lama.", 15.28]],
  ] },
  s4: { end: 12.4, lines: [
    [["Saiz", 0.16], ["dia?", 0.52]],
    [["Lebar", 1.12], ["91.3,", 1.6]],
    [["tinggi", 3.52], ["179,", 4.08]],
    [["dalam", 5.68], ["73.5", 6.08], ["sentimeter.", 7.68]],
    [["Ruang", 8.72], ["luas,", 9.04]],
    [["senang", 9.68], ["nak", 10.24], ["simpan", 10.4]],
    [["stok", 10.68], ["dapur", 11], ["satu", 11.36], ["family!", 11.68]],
  ] },
  s5: { end: 10.08, lines: [
    [["Yang", 0.08], ["paling", 0.32], ["best,", 0.72]],
    [["RM16", 1.36], ["je", 2.4], ["sebulan...", 2.56]],
    [["untuk", 3.28], ["6", 3.6], ["bulan", 3.88], ["pertama!", 4.12]],
    [["Siap", 5.12], ["dengan", 5.48], ["servis", 5.76], ["penjagaan,", 6.08]],
    [["dan", 6.88], ["pembaikan", 7.12], ["percuma", 7.76]],
    [["sepanjang", 8.4], ["tempoh", 9.12], ["langganan.", 9.44]],
  ] },
  s6: { end: 7.4, lines: [
    [["Nak", 0.08], ["tengok", 0.2], ["sendiri?", 0.48]],
    [["Layari", 1.28], ["website", 1.76], ["kami", 2]],
    [["melalui", 2.32], ["link", 2.8], ["di", 3.04], ["bio.", 3.28]],
    [["Atau", 3.76], ["terus", 4.24], ["walk-in", 4.6], ["ke", 4.96]],
    [["LG", 5.28], ["Subscribe", 5.76]],
    [["Kipmall", 6.08], ["Bangi!", 6.56]],
  ] },
};

const Text: React.FC<{ line: Line; t0: number }> = ({ line, t0 }) => {
  const raw = t0 + (useCurrentFrame() / FPS) * TL.tempo;
  return (
    <Row y={1470}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, lineHeight: 1.1, color: "#fff", background: "rgba(11,11,15,.84)", borderRadius: 18, padding: "16px 28px", display: "flex", columnGap: 16, whiteSpace: "nowrap" }}>
        {line.map(([w, at], i) => (
          <span key={i} style={{ color: raw >= at && raw < (line[i + 1]?.[1] ?? 99) ? "#ffd84d" : "#fff" }}>{w}</span>
        ))}
      </div>
    </Row>
  );
};

export const Captions: React.FC<{ id: string; vo: number }> = ({ id, vo }) => {
  const c = LINES[id];
  if (!c) return null;                                // s1: the headlines are the spoken words
  const sec = (raw: number) => vo + raw / TL.tempo;
  return <>{c.lines.map((l, i) => (
    <At key={i} at={sec(l[0][1])} to={sec(c.lines[i + 1]?.[0][1] ?? c.end)}><Text line={l} t0={l[0][1]} /></At>
  ))}</>;
};
