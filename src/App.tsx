import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import efeitoCertoDisso from './assets/efeito-certo-disso.mp4';
import temaAbertura from './assets/tema-abertura.mp4';
import { BottomAnswerPanel } from './components/BottomAnswerPanel';
import { FinalVerdictPanel } from './components/FinalVerdictPanel';
import { JudgesEvaluationPanel } from './components/JudgesEvaluationPanel';
import { TopQuestionPanel } from './components/TopQuestionPanel';
import { useCandidateStream } from './hooks/useCandidateStream';
import { playEffectIfEnabled, syncLoopingAudio } from './services/audioPlayback';
import { useGameFlow } from './hooks/useGameFlow';
import { aggregateJudgments, judgeAnswerWithGemini, judgeAnswerWithGPT, retrieveChunks } from './services/mcpAdapters';
import type { ContextChunk, ScoreAggregate } from './types/game';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function App() {
  const game = useGameFlow();
  const stream = useCandidateStream();

  const {
    currentRound,
    roundIndex,
    totalRounds,
    questionInput,
    phase,
    setQuestionInput,
    setPhase,
    nextRound,
    repeatRound
  } = game;

  const {
    streamedText,
    status,
    errorMessage,
    fallbackWarning,
    finalResponse,
    modeUsed,
    startStream,
    cancelStream,
    resetStream
  } = stream;

  const [chunks, setChunks] = useState<ContextChunk[]>(currentRound.contextChunks);
  const [aggregate, setAggregate] = useState<ScoreAggregate | null>(null);
  const [gptResult, setGptResult] = useState(currentRound.judgeResults.GPT);
  const [geminiResult, setGeminiResult] = useState(currentRound.judgeResults.Gemini);
  const [judgingLoading, setJudgingLoading] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(30);
  const [globalNotice, setGlobalNotice] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);

  const skipAnimationRef = useRef(false);
  const themeAudioRef = useRef<HTMLAudioElement | null>(null);
  const certaintyEffectRef = useRef<HTMLAudioElement | null>(null);

  const roundLabel = useMemo(() => `Rodada ${roundIndex + 1}/${totalRounds}`, [roundIndex, totalRounds]);

  const playBeep = useCallback(
    (frequency = 620, duration = 120) => {
      if (muted) {
        return;
      }

      try {
        const AudioCtx = window.AudioContext;
        if (!AudioCtx) {
          return;
        }

        const context = new AudioCtx();
        const oscillator = context.createOscillator();
        const gainNode = context.createGain();
        oscillator.type = 'triangle';
        oscillator.frequency.value = frequency;
        gainNode.gain.value = 0.05;
        oscillator.connect(gainNode);
        gainNode.connect(context.destination);
        oscillator.start();
        setTimeout(() => {
          oscillator.stop();
          void context.close();
        }, duration);
      } catch {
        // Som opcional: falhas aqui não devem bloquear a demo.
      }
    },
    [muted]
  );

  const speakPresenter = useCallback(
    (text: string) => {
      if (muted || !ttsEnabled || !('speechSynthesis' in window)) {
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'pt-BR';
      utterance.rate = 0.95;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    },
    [muted, ttsEnabled]
  );

  const syncThemePlayback = useCallback(async () => {
    const themeAudio = themeAudioRef.current;
    if (!themeAudio) {
      return;
    }

    try {
      await syncLoopingAudio(themeAudio, !muted);
    } catch {
      // Alguns navegadores bloqueiam autoplay sem interação explícita.
    }
  }, [muted]);

  useEffect(() => {
    const themeAudio = new Audio(temaAbertura);
    themeAudio.loop = true;
    themeAudio.volume = 0.25;
    themeAudioRef.current = themeAudio;

    const certaintyAudio = new Audio(efeitoCertoDisso);
    certaintyAudio.preload = 'auto';
    certaintyAudio.volume = 0.9;
    certaintyEffectRef.current = certaintyAudio;

    return () => {
      themeAudio.pause();
      certaintyAudio.pause();
      themeAudioRef.current = null;
      certaintyEffectRef.current = null;
    };
  }, []);

  useEffect(() => {
    setChunks(currentRound.contextChunks);
    setAggregate(null);
    setGptResult(currentRound.judgeResults.GPT);
    setGeminiResult(currentRound.judgeResults.Gemini);
    setGlobalNotice(null);
    resetStream();
  }, [currentRound, resetStream]);

  useEffect(() => {
    void syncThemePlayback();
  }, [syncThemePlayback, phase]);

  useEffect(() => {
    if (phase === 'streaming' && status === 'complete') {
      setPhase('certainty');
      playBeep(860, 160);
      if (certaintyEffectRef.current) {
        void playEffectIfEnabled(certaintyEffectRef.current, !muted);
      }
      return;
    }

    if (phase === 'streaming' && status === 'error') {
      setPhase('error');
      return;
    }

    if (phase === 'streaming' && status === 'canceled') {
      setPhase('idle');
    }
  }, [phase, status, setPhase, playBeep, muted]);

  useEffect(() => {
    if (phase !== 'streaming') {
      setTimerSeconds(30);
      return;
    }

    setTimerSeconds(30);
    const interval = setInterval(() => {
      setTimerSeconds((previous) => (previous > 0 ? previous - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [phase, currentRound.id]);

  const handleAnswer = useCallback(async () => {
    if (!questionInput.trim()) {
      return;
    }

    setAggregate(null);
    setGlobalNotice(null);
    skipAnimationRef.current = false;
    setPhase('streaming');
    playBeep(720, 130);
    void syncThemePlayback();

    const retrieveResult = await retrieveChunks(questionInput, currentRound.id);
    setChunks(retrieveResult.chunks);
    if (retrieveResult.fallbackWarning) {
      setGlobalNotice(retrieveResult.fallbackWarning);
    }

    const result = await startStream({
      question: questionInput,
      roundId: currentRound.id,
      chunks: retrieveResult.chunks,
      mockRound: currentRound
    });

    if (result?.fallbackWarning) {
      setGlobalNotice(result.fallbackWarning);
    }
  }, [questionInput, setPhase, playBeep, currentRound, startStream, syncThemePlayback]);

  const waitWithSkip = useCallback(async (ms: number) => {
    const start = Date.now();
    while (Date.now() - start < ms) {
      if (skipAnimationRef.current) {
        return;
      }
      await delay(40);
    }
  }, []);

  const handleCertainty = useCallback(async () => {
    if (!finalResponse) {
      return;
    }

    skipAnimationRef.current = false;
    setPhase('judging');
    setJudgingLoading(true);
    speakPresenter('Aguarde... as juízas estão avaliando.');
    void syncThemePlayback();

    await waitWithSkip(900);

    const [gpt, gemini] = await Promise.all([
      judgeAnswerWithGPT(currentRound, finalResponse),
      judgeAnswerWithGemini(currentRound, finalResponse)
    ]);

    setGptResult(gpt);
    setGeminiResult(gemini);
    setJudgingLoading(false);

    const aggregated = await aggregateJudgments([gpt, gemini]);
    setAggregate(aggregated);
  }, [finalResponse, setPhase, speakPresenter, waitWithSkip, currentRound, syncThemePlayback]);

  const handleSkipAnimation = useCallback(() => {
    skipAnimationRef.current = true;
  }, []);

  const handleProceedToResult = useCallback(() => {
    setPhase('result');
    playBeep(970, 220);
    void syncThemePlayback();
  }, [setPhase, playBeep, syncThemePlayback]);

  const handleToggleMute = useCallback(() => {
    setMuted((previous) => !previous);
  }, []);

  const handleNextRound = useCallback(() => {
    nextRound();
  }, [nextRound]);

  const handleRepeatRound = useCallback(() => {
    repeatRound();
  }, [repeatRound]);

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-8 text-white">
      <div className="pointer-events-none absolute inset-0 bg-retro-stage" />
      <div className="pointer-events-none absolute -left-20 top-8 h-64 w-64 rounded-full bg-[#ff5b5b]/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-[#30b4ff]/30 blur-3xl" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-6">
        <TopQuestionPanel
          question={questionInput}
          onQuestionChange={setQuestionInput}
          onSubmit={handleAnswer}
          isStreaming={phase === 'streaming'}
          roundLabel={roundLabel}
          difficulty={currentRound.difficulty}
          chunks={chunks}
          timerSeconds={timerSeconds}
          muted={muted}
          onToggleMute={handleToggleMute}
          ttsEnabled={ttsEnabled}
          onToggleTts={() => setTtsEnabled((previous) => !previous)}
        />

        {globalNotice && (
          <p className="rounded-xl border border-[#ffd878]/70 bg-[#7b5412]/80 px-4 py-2 text-sm text-[#fff3ce]">
            {globalNotice}
          </p>
        )}

        <BottomAnswerPanel
          streamedText={streamedText}
          status={status}
          errorMessage={errorMessage}
          fallbackWarning={fallbackWarning}
          modeUsed={modeUsed}
          onCancelStream={cancelStream}
          candidateJson={finalResponse}
          showCertaintyPrompt={phase === 'certainty'}
          onConfirmCertainty={handleCertainty}
        />

        {phase === 'error' && (
          <div className="rounded-2xl border border-[#ff9da3]/75 bg-[#7d1016]/85 p-4 text-[#ffe7ea]">
            <p className="font-bold">Falha ao gerar resposta da candidata.</p>
            <p className="text-sm">Revise a pergunta e tente novamente com o botão Responder.</p>
          </div>
        )}

        <AnimatePresence>
          {phase === 'result' && aggregate && (
            <FinalVerdictPanel
              aggregate={aggregate}
              onNextRound={handleNextRound}
              onRepeatRound={handleRepeatRound}
            />
          )}
        </AnimatePresence>
      </div>

      <JudgesEvaluationPanel
        open={phase === 'judging'}
        loading={judgingLoading}
        gptResult={gptResult}
        geminiResult={geminiResult}
        onSkipAnimation={handleSkipAnimation}
        onProceed={handleProceedToResult}
      />
    </div>
  );
}
