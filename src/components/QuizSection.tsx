import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import { QUIZ_QUESTIONS } from '../data/heartData';

interface QuizSectionProps {
  onInspectHotspot: (hotspotId: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizSection({ onInspectHotspot }: QuizSectionProps) {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<number, boolean>>({});
  const [quizFinished, setQuizFinished] = useState<boolean>(false);

  const currentQuestion = QUIZ_QUESTIONS[currentIdx];
  const selectedOption = selectedAnswers[currentQuestion.id];
  const isChecked = Boolean(checkedQuestions[currentQuestion.id]);

  const correctCount = QUIZ_QUESTIONS.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;
  const finalScore = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);

  const handleSelectOption = (optionIndex: number) => {
    if (isChecked) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const handleCheckAnswer = () => {
    if (selectedOption === undefined) return;
    setCheckedQuestions((prev) => ({
      ...prev,
      [currentQuestion.id]: true,
    }));
  };

  const handleNext = () => {
    if (currentIdx < QUIZ_QUESTIONS.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const handleResetQuiz = () => {
    setCurrentIdx(0);
    setSelectedAnswers({});
    setCheckedQuestions({});
    setQuizFinished(false);
  };

  const getMasteryFeedback = (score: number) => {
    if (score === 100) {
      return 'Sangat Baik: Seluruh konsep ruang jantung, pembuluh darah utama, dan sistem peredaran darah telah Anda kuasai.';
    }
    if (score >= 80) {
      return 'Baik: Pemahaman Anda tentang anatomi jantung dan sirkulasi darah sudah kuat. Tinjau kembali satu soal yang masih keliru.';
    }
    if (score >= 60) {
      return 'Cukup: Anda memahami dasar sistem peredaran darah, tetapi perlu mengulang perbedaan fungsi pembuluh dan ruang jantung.';
    }
    return 'Perlu Latihan Lagi: Pelajari kembali hotspot 3D jantung dan diagram peredaran darah kecil serta besar di atas.';
  };

  return (
    <section id="kuis" className="bg-slate-50 py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              03. Evaluasi Pemahaman Siswa
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Kuis Interaktif Sistem Peredaran Darah
            </h2>
          </div>

          {!quizFinished && (
            <p className="font-mono-tabular text-sm font-semibold text-slate-700">
              Soal {currentIdx + 1} dari {QUIZ_QUESTIONS.length}
            </p>
          )}
        </div>

        {/* Quiz Body */}
        {!quizFinished ? (
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            {/* Progress Bar */}
            <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-rose-600 transition-transform duration-200 origin-left"
                style={{
                  transform: `scaleX(${(currentIdx + (isChecked ? 1 : 0.4)) / QUIZ_QUESTIONS.length})`,
                }}
              />
            </div>

            <h3 className="text-lg font-semibold leading-snug text-slate-900 sm:text-xl">
              {currentQuestion.question}
            </h3>

            <div className="mt-6 space-y-3" role="radiogroup" aria-label="Pilihan jawaban">
              {currentQuestion.options.map((optionText, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrectOption = idx === currentQuestion.correctIndex;

                let optionClasses =
                  'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50';
                if (isChecked) {
                  if (isCorrectOption) {
                    optionClasses = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                  } else if (isSelected && !isCorrectOption) {
                    optionClasses = 'border-rose-600 bg-rose-50 text-rose-950';
                  } else {
                    optionClasses = 'border-slate-200 bg-slate-50 text-slate-500';
                  }
                } else if (isSelected) {
                  optionClasses = 'border-slate-900 bg-slate-900 text-white';
                }

                return (
                  <button
                    key={optionText}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isChecked}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors duration-150 ${optionClasses} ${
                      isChecked ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`font-mono-tabular mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold ${
                          isSelected && !isChecked
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="leading-relaxed">{optionText}</span>
                    </div>

                    {isChecked && isCorrectOption && (
                      <CheckCircle2
                        className="h-5 w-5 shrink-0 text-emerald-600"
                        aria-label="Jawaban benar"
                      />
                    )}
                    {isChecked && isSelected && !isCorrectOption && (
                      <XCircle
                        className="h-5 w-5 shrink-0 text-rose-600"
                        aria-label="Jawaban salah"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Pembahasan after checking */}
            {isChecked && (
              <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {selectedOption === currentQuestion.correctIndex
                      ? 'Benar — Jawaban Tepat'
                      : 'Kurang Tepat — Pembahasan'}
                  </p>
                  <button
                    type="button"
                    onClick={() => onInspectHotspot(currentQuestion.relatedHotspotId)}
                    className="text-xs font-semibold text-rose-700 underline underline-offset-4 hover:text-rose-800 cursor-pointer"
                  >
                    Lihat di Model 3D
                  </button>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {currentQuestion.explanation}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
              <span className="text-xs text-slate-500">
                Pilih satu jawaban lalu klik Periksa Jawaban.
              </span>

              {!isChecked ? (
                <button
                  type="button"
                  disabled={selectedOption === undefined}
                  onClick={handleCheckAnswer}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 cursor-pointer"
                >
                  Periksa Jawaban
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 cursor-pointer"
                >
                  {currentIdx < QUIZ_QUESTIONS.length - 1 ? 'Soal Berikutnya' : 'Lihat Skor Akhir'}
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Quiz Result Summary */
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Hasil Kuis Anda</p>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="font-mono-tabular text-4xl font-bold text-slate-900">
                    {finalScore}
                  </span>
                  <span className="font-mono-tabular text-sm text-slate-500">
                    / 100 ({correctCount} dari {QUIZ_QUESTIONS.length} soal benar)
                  </span>
                </div>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                  {getMasteryFeedback(finalScore)}
                </p>
              </div>

              <button
                type="button"
                onClick={handleResetQuiz}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Ulangi Kuis</span>
              </button>
            </div>

            {/* Review of all 5 questions */}
            <div className="mt-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Ringkasan Pembahasan 5 Soal</h3>
              {QUIZ_QUESTIONS.map((q, index) => {
                const userAnswer = selectedAnswers[q.id];
                const isCorrect = userAnswer === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-900">
                        <span className="font-mono-tabular mr-1.5">{index + 1}.</span>
                        {q.question}
                      </p>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold ${
                          isCorrect ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>Benar</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            <span>Salah</span>
                          </>
                        )}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-700">
                      <span className="font-semibold">Jawaban Benar: </span>
                      {OPTION_LETTERS[q.correctIndex]}. {q.options[q.correctIndex]}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{q.explanation}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
