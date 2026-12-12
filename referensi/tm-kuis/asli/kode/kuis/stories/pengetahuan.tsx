/**
 * Cerita contoh: "Kuis Kilat" 3 soal pengetahuan umum, 19,8 detik.
 * Jawaban dipilih yang pasti dan tidak bisa diperdebatkan:
 * 1. Planet terbesar di tata surya: Jupiter.
 * 2. Mamalia terbesar di dunia: paus biru (hiu paus adalah ikan, bukan mamalia).
 * 3. Kaki laba-laba: 8 (serangga 6 kaki; laba-laba bukan serangga).
 * Urutan jawaban benar sengaja berbeda tiap soal (B, C, D).
 */
import React from "react";
import { Question, QuizShow, quizTimeline } from "../kit";

export const QUESTIONS: Question[] = [
  {
    q: "Planet terbesar di tata surya kita?",
    options: ["Saturnus", "Jupiter", "Neptunus", "Bumi"],
    answer: 1,
    note: "Jupiter juara ukuran!",
    recap: "Planet terbesar",
    hostThink: "Hmm...",
    hostCheer: "Jupiter!",
  },
  {
    q: "Mamalia terbesar di dunia?",
    options: ["Gajah Afrika", "Hiu paus", "Paus biru", "Jerapah"],
    answer: 2,
    note: "Hiu paus itu ikan, bukan mamalia",
    recap: "Mamalia terbesar",
    hostThink: "Yang mana?",
    hostCheer: "Paus biru!",
  },
  {
    q: "Laba-laba punya berapa kaki?",
    options: ["6 kaki", "10 kaki", "4 kaki", "8 kaki"],
    answer: 3,
    note: "Serangga 6, laba-laba 8",
    recap: "Kaki laba-laba",
    hostThink: "Hitung dulu...",
    hostCheer: "Delapan!",
  },
];

export const PENGETAHUAN_FRAMES = quizTimeline(QUESTIONS.length).total;

export const Pengetahuan: React.FC = () => (
  <QuizShow
    questions={QUESTIONS}
    introLabel="TANTANGAN"
    introText="3 soal, 3 detik. Bisa jawab semua?"
    introBubble="Siap?!"
    endTitle="Berapa skor kamu?"
    endLine1="Tulis di"
    endLine2="komentar!"
  />
);
