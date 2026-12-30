import React from "react";
import { useCurrentFrame } from "remotion";
import TL from "./timeline.json";
import { At, FONT, FPS, Row } from "./ui";

// [shown word, start second in the raw ElevenLabs take] - from the TTS word timestamps
type Line = [string, number][];
const LINES: Record<string, { end: number; lines: Line[] }> = {
  s1: { end: 10.85, lines: [
    [["Selalu", 0.0], ["buka", 0.52], ["peti", 0.8], ["ais...", 1.04]],
    [["lepas", 1.92], ["tu", 2.24], ["termenung?", 2.72]],
    [["Tengok", 3.68], ["yang", 4.0], ["ni!", 4.2]],
    [["LG", 4.8], ["InstaView,", 5.36]],
    [["508", 6.24], ["liter.", 6.95]],
    [["Kompresor", 8.0], ["dia,", 8.6]],
    [["waranti", 8.96], ["10", 9.52], ["tahun!", 10.08]],
  ] },
  s2: { end: 8.9, lines: [
    [["Nak", 0.0], ["ais", 0.24], ["ketul,", 0.44]],
    [["air", 1.12], ["sejuk,", 1.36]],
    [["atau", 2.04], ["ais", 2.4], ["hancur?", 2.64]],
    [["Pilih", 3.28], ["je!", 3.68]],
    [["Ada", 4.4], ["UVnano,", 4.64]],
    [["jaga", 5.56], ["muncung", 6.04], ["dia.", 6.44]],
    [["Paip?", 6.96]],
    [["Tak", 7.56], ["payah", 7.76], ["sambung!", 7.96]],
  ] },
  s3: { end: 4.95, lines: [
    [["Malas", 0.0], ["nak", 0.4], ["buka", 0.533], ["pintu?", 0.72]],
    [["Ketuk", 1.52], ["dua", 1.88], ["kali...", 2.0]],
    [["haa,", 2.68], ["terus", 3.2]],
    [["nampak", 3.68], ["isi", 4.04], ["dalam!", 4.2]],
  ] },
  s4: { end: 7.4, lines: [
    [["Sekarang,", 0.0], ["buka", 0.8]],
    [["semua", 1.2], ["pintu...", 1.68]],
    [["fuh,", 2.64], ["luasnya!", 3.36]],
    [["Atas", 4.72], ["ruang", 5.08], ["sejuk,", 5.28]],
    [["bawah", 6.04], ["ruang", 6.48], ["beku.", 6.72]],
  ] },
  s5: { end: 7.85, lines: [
    [["Bawah", 0.0], ["ni", 0.44], ["ada", 0.64], ["6", 1.0], ["laci.", 1.28]],
    [["Ayam,", 2.08], ["ikan,", 3.0], ["daging,", 3.48]],
    [["semua", 4.32], ["senang", 4.72], ["nak", 5.0], ["asing.", 5.24]],
    [["Ais", 5.8], ["pula?", 6.04]],
    [["Dia", 6.72], ["buat", 6.88], ["sendiri!", 7.08]],
  ] },
  s6: { end: 11.0, lines: [
    [["Pintu", 0.0], ["dia,", 0.4]],
    [["muat", 0.96], ["banyak", 1.36], ["botol.", 1.84]],
    [["Hygiene", 2.64], ["Fresh+,", 3.04]],
    [["kurangkan", 4.0], ["bau.", 4.64]],
    [["Rak", 5.28], ["ni", 5.52], ["boleh", 5.68], ["lipat,", 5.84]],
    [["botol", 6.6], ["tinggi", 6.88], ["pun", 7.36], ["muat!", 7.52]],
    [["Sayur", 8.24], ["dan", 8.64], ["buah,", 8.92]],
    [["ada", 9.4], ["2", 9.68], ["laci", 10.0], ["besar.", 10.32]],
  ] },
  size: { end: 4.9, lines: [
    [["Nak", 0], ["tahu", 0.24], ["muat", 0.56], ["ke", 0.8], ["tak?", 0.92]],
    [["Ini", 1.52], ["saiz", 1.92], ["dia!", 2.32]],
    [["Ukur", 2.96], ["dulu", 3.36]],
    [["ruang", 3.64], ["dapur", 3.92], ["korang.", 4.2]],
  ] },
  s7: { end: 6.7, lines: [
    [["Tunggu", 0.0], ["apa", 0.32], ["lagi?", 0.48]],
    [["WhatsApp", 1.2], ["kami", 1.64], ["sekarang!", 1.88]],
    [["Atau", 2.56], ["walk-in", 2.96], ["terus,", 3.44]],
    [["ke", 3.96], ["LG", 4.16], ["Subscribe,", 4.48]],
    [["KIPMall", 5.2], ["Bangi!", 6.0]],
  ] },
};

const Text: React.FC<{ line: Line; t0: number }> = ({ line, t0 }) => {
  const raw = t0 + (useCurrentFrame() / FPS) * TL.tempo;
  return (
    <Row y={1500}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, lineHeight: 1.1, color: "#fff", background: "#0b0b0f", borderRadius: 18, padding: "16px 28px", display: "flex", columnGap: 16, whiteSpace: "nowrap" }}>
        {line.map(([w, at], i) => (
          <span key={i} style={{ color: raw >= at && raw < (line[i + 1]?.[1] ?? 99) ? "#ffd84d" : "#fff" }}>{w}</span>
        ))}
      </div>
    </Row>
  );
};

export const Captions: React.FC<{ id: string; vo: number }> = ({ id, vo }) => {
  const c = LINES[id];
  const sec = (raw: number) => vo + raw / TL.tempo;
  return <>{c.lines.map((l, i) => (
    <At key={i} at={sec(l[0][1])} to={sec(c.lines[i + 1]?.[0][1] ?? c.end)}><Text line={l} t0={l[0][1]} /></At>
  ))}</>;
};
