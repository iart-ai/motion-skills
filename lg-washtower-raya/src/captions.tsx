import React from "react";
import { useCurrentFrame } from "remotion";
import TL from "./timeline.json";
import { At, FONT, FPS, Row } from "./ui";

// [shown word, start second in the raw ElevenLabs take] - from the TTS word timestamps
type Line = [string, number][];
const LINES: Record<string, { end: number; lines: Line[] }> = {
  s1: { end: 5.68, lines: [
    [["Baju", 0.08], ["bertimbun,", 0.48]],
    [["hujan", 1.36], ["pulak?", 1.8]],
    [["Basuh,", 2.48], ["terus", 3.12], ["kering...", 3.56]],
    [["dalam", 4.16], ["SATU", 4.48], ["menara!", 4.88]],
  ] },
  s2: { end: 6.9, lines: [
    [["Promo", 0.2], ["Raya", 0.36]],
    [["Double", 0.72], ["Ohsem", 1.04]],
    [["LG", 1.36], ["Subscribe!", 1.68]],
    [["1", 2.64], ["hingga", 3.04], ["30", 3.36], ["Januari", 3.76], ["je.", 4.32]],
    [["Ada", 4.88], ["DUA", 5.12], ["saiz,", 5.36]],
    [["korang", 5.92], ["nak", 6.16], ["yang", 6.28], ["mana?", 6.48]],
  ] },
  s3: { end: 7.2, lines: [
    [["Yang", 0.08], ["besar", 0.32], ["ni,", 0.8]],
    [["basuh", 1.36], ["25", 1.84], ["kilo,", 2.56]],
    [["kering", 3.2], ["20", 3.6], ["kilo!", 4.0]],
    [["Selimut", 4.8], ["tebal?", 5.12]],
    [["Ada", 5.76], ["mod", 6.08], ["Duvet!", 6.36]],
  ] },
  s4: { end: 7.28, lines: [
    [["Panel", 0.16], ["dia", 0.96], ["kat", 1.28], ["tengah,", 1.44]],
    [["senang", 2.16], ["capai.", 2.68]],
    [["Tekan", 3.36], ["AI", 3.76], ["Wash,", 4.24]],
    [["dia", 4.96], ["pilih", 5.08], ["cara", 5.36], ["basuh", 5.68]],
    [["ikut", 6.08], ["jenis", 6.52], ["baju.", 6.68]],
  ] },
  s5: { end: 6.72, lines: [
    [["Sabun", 0.16], ["dengan", 0.6], ["softener,", 0.92]],
    [["isi", 1.68], ["je", 2.16], ["dalam", 2.28], ["laci", 2.52], ["ni.", 2.92]],
    [["Motor", 3.44], ["dengan", 3.893], ["heat", 4.08], ["pump", 4.32], ["pula,", 4.587]],
    [["waranti", 5.04], ["10", 5.52], ["tahun!", 6.0]],
  ] },
  s6: { end: 9.92, lines: [
    [["Harga", 0.08], ["dia?", 0.56]],
    [["Pelan", 1.04], ["7", 1.44], ["tahun,", 1.76]],
    [["RM30", 2.48], ["je", 3.28], ["sebulan,", 3.44]],
    [["untuk", 4.08], ["8", 4.4], ["bulan", 4.88], ["pertama!", 5.12]],
    [["Pelan", 6.08], ["5", 6.4], ["tahun", 6.64], ["pula,", 6.92]],
    [["RM32,", 7.44], ["6", 8.8], ["bulan", 8.96], ["pertama.", 9.28]],
  ] },
  s7: { end: 11.12, lines: [
    [["Rumah", 0.08], ["kecil?", 0.4]],
    [["Ambil", 1.12], ["yang", 1.44], ["ni!", 1.64]],
    [["Basuh", 2.16], ["14", 2.6], ["kilo,", 3.04]],
    [["kering", 3.52], ["10", 3.96], ["kilo.", 4.4]],
    [["RM20", 5.067], ["je", 5.68], ["sebulan,", 5.84]],
    [["8", 6.44], ["bulan", 6.8], ["pertama!", 7.04]],
    [["Pelan", 7.96], ["5", 8.24], ["tahun,", 8.4]],
    [["RM23,", 9.0], ["6", 10.0], ["bulan", 10.32], ["pertama.", 10.56]],
  ] },
  s8: { end: 6.48, lines: [
    [["Ukur", 0.08], ["dulu", 0.48], ["ruang", 0.8], ["korang.", 1.08]],
    [["Yang", 1.68], ["besar,", 1.92]],
    [["lebar", 2.64], ["70", 3.2], ["senti.", 3.68]],
    [["Yang", 4.4], ["kecil,", 4.56]],
    [["60", 5.12], ["senti", 5.52], ["je!", 5.92]],
  ] },
  s9: { end: 5.4, lines: [
    [["Tunggu", 0.07], ["apa", 0.32], ["lagi?", 0.6]],
    [["Jom", 1.28], ["datang", 1.6], ["jumpa", 1.84], ["saya,", 2.04]],
    [["kat", 2.56], ["LG", 2.8], ["Subscribe,", 3.4]],
    [["KIPMall", 3.92], ["Bangi!", 4.64]],
  ] },
};

const Text: React.FC<{ line: Line; t0: number }> = ({ line, t0 }) => {
  const raw = t0 + (useCurrentFrame() / FPS) * TL.tempo;
  return (
    <Row y={1514}>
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
