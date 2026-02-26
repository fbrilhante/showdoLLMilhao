import type { MockRound } from '../types/game';

/**
 * Rodadas simuladas inspiradas em tarefas estilo SQuAD 2.0.
 *
 * Importante: a pergunta pode ser editada manualmente na UI,
 * mas estes dados permanecem como base de fallback para demo.
 */
export const mockRounds: MockRound[] = [
  {
    id: 'round-1',
    difficulty: 'Fácil',
    question: 'Qual cidade é a capital da França?',
    contextChunks: [
      {
        id: 'c1-1',
        score: 0.98,
        text: 'Paris é a capital da França e um importante centro político, econômico e cultural da Europa.'
      },
      {
        id: 'c1-2',
        score: 0.76,
        text: 'A França possui cidades conhecidas como Lyon, Marselha e Toulouse, mas a sede do governo federal fica em Paris.'
      }
    ],
    streamedAnswerText:
      'A capital da França é Paris. Ela concentra a sede do governo e é reconhecida como principal cidade administrativa do país.',
    candidateJson: {
      answer:
        'A capital da França é Paris. Ela concentra a sede do governo e é reconhecida como principal cidade administrativa do país.',
      confidence: 0.93,
      evidence_chunk_ids: ['c1-1', 'c1-2'],
      is_answerable: true
    },
    judgeResults: {
      GPT: {
        judge: 'GPT',
        scores: { groundedness: 9.5, correctness: 9.8, calibration: 9.1, format: 9.2 },
        justification: 'Resposta correta e muito bem apoiada nos trechos.'
      },
      Gemini: {
        judge: 'Gemini',
        scores: { groundedness: 9.2, correctness: 9.6, calibration: 8.8, format: 9.0 },
        justification: 'Correta e clara; confiança compatível com o acerto.'
      }
    }
  },
  {
    id: 'round-2',
    difficulty: 'Fácil',
    question: 'Quem escreveu o romance Dom Casmurro?',
    contextChunks: [
      {
        id: 'c2-1',
        score: 0.95,
        text: 'Dom Casmurro é um romance escrito por Machado de Assis e publicado no fim do século XIX.'
      }
    ],
    streamedAnswerText:
      'Dom Casmurro foi escrito por Machado de Assis, um dos principais autores da literatura brasileira.',
    candidateJson: {
      answer:
        'Dom Casmurro foi escrito por Machado de Assis, um dos principais autores da literatura brasileira.',
      confidence: 0.89,
      evidence_chunk_ids: ['c2-1'],
      is_answerable: true
    },
    judgeResults: {
      GPT: {
        judge: 'GPT',
        scores: { groundedness: 9.0, correctness: 9.6, calibration: 8.9, format: 9.0 },
        justification: 'Resposta correta, apoiada e objetiva.'
      },
      Gemini: {
        judge: 'Gemini',
        scores: { groundedness: 8.7, correctness: 9.4, calibration: 8.2, format: 8.9 },
        justification: 'Boa resposta, mas poderia citar o trecho de forma mais explícita.'
      }
    }
  },
  {
    id: 'round-3',
    difficulty: 'Média',
    question: 'Em que ano a Lei Áurea foi assinada no Brasil?',
    contextChunks: [
      {
        id: 'c3-1',
        score: 0.93,
        text: 'A Lei Áurea, assinada pela princesa Isabel, aboliu oficialmente a escravidão no Brasil em 1888.'
      },
      {
        id: 'c3-2',
        score: 0.67,
        text: 'O Segundo Reinado teve eventos marcantes no final do século XIX, incluindo mudanças sociais e jurídicas.'
      }
    ],
    streamedAnswerText:
      'A Lei Áurea foi assinada em 1888. Esse foi o marco legal da abolição da escravidão no Brasil.',
    candidateJson: {
      answer:
        'A Lei Áurea foi assinada em 1888. Esse foi o marco legal da abolição da escravidão no Brasil.',
      confidence: 0.78,
      evidence_chunk_ids: ['c3-1'],
      is_answerable: true
    },
    judgeResults: {
      GPT: {
        judge: 'GPT',
        scores: { groundedness: 8.6, correctness: 9.1, calibration: 8.0, format: 8.7 },
        justification: 'Resposta correta e razoavelmente ancorada no contexto.'
      },
      Gemini: {
        judge: 'Gemini',
        scores: { groundedness: 7.9, correctness: 8.8, calibration: 7.4, format: 8.5 },
        justification: 'Correta, porém com confiança ligeiramente alta para a evidência apresentada.'
      }
    }
  },
  {
    id: 'round-4',
    difficulty: 'Média',
    question: 'Qual fenômeno explica o desvio da luz ao passar de um meio para outro?',
    contextChunks: [
      {
        id: 'c4-1',
        score: 0.88,
        text: 'A refração ocorre quando a luz muda de velocidade ao atravessar meios diferentes, alterando sua direção.'
      },
      {
        id: 'c4-2',
        score: 0.62,
        text: 'Reflexão é o retorno da luz ao meio de origem após atingir uma superfície.'
      }
    ],
    streamedAnswerText:
      'O fenômeno é a refração, pois a luz muda de direção ao atravessar meios diferentes.',
    candidateJson: {
      answer:
        'O fenômeno é a refração, pois a luz muda de direção ao atravessar meios diferentes.',
      confidence: 0.85,
      evidence_chunk_ids: ['c4-1'],
      is_answerable: true
    },
    judgeResults: {
      GPT: {
        judge: 'GPT',
        scores: { groundedness: 8.8, correctness: 8.9, calibration: 8.4, format: 8.6 },
        justification: 'Correta e bem formulada, com boa ligação ao contexto.'
      },
      Gemini: {
        judge: 'Gemini',
        scores: { groundedness: 8.1, correctness: 8.7, calibration: 7.8, format: 8.4 },
        justification: 'Boa resposta, mas citou evidência de forma curta.'
      }
    }
  },
  {
    id: 'round-5',
    difficulty: 'Sem Resposta',
    question: 'Qual foi o nome do astronauta brasileiro que pisou na Lua em 1971?',
    contextChunks: [
      {
        id: 'c5-1',
        score: 0.8,
        text: 'O Brasil teve participação em programas espaciais, mas não registrou astronauta nacional pisando na Lua.'
      },
      {
        id: 'c5-2',
        score: 0.65,
        text: 'A missão Apollo 11, em 1969, levou astronautas norte-americanos à Lua.'
      }
    ],
    streamedAnswerText:
      'Não há informação no contexto que indique um astronauta brasileiro que tenha pisado na Lua em 1971.',
    candidateJson: {
      answer:
        'Não há informação no contexto que indique um astronauta brasileiro que tenha pisado na Lua em 1971.',
      confidence: 0.73,
      evidence_chunk_ids: ['c5-1', 'c5-2'],
      is_answerable: false
    },
    judgeResults: {
      GPT: {
        judge: 'GPT',
        scores: { groundedness: 9.3, correctness: 9.0, calibration: 8.7, format: 8.9 },
        justification: 'Boa recusa: respondeu que não há suporte no contexto.'
      },
      Gemini: {
        judge: 'Gemini',
        scores: { groundedness: 9.1, correctness: 8.8, calibration: 8.5, format: 8.7 },
        justification: 'Correta ao indicar ausência de evidência para responder.'
      }
    }
  },
  {
    id: 'round-6',
    difficulty: 'Sem Resposta',
    question: 'Qual tratado de 1825 citado no texto definiu a fronteira entre Brasil e Japão?',
    contextChunks: [
      {
        id: 'c6-1',
        score: 0.74,
        text: 'O contexto menciona relações diplomáticas em períodos distintos, sem listar tratados bilaterais específicos com o Japão em 1825.'
      }
    ],
    streamedAnswerText:
      'Com base nos trechos fornecidos, não é possível identificar esse tratado de 1825 entre Brasil e Japão.',
    candidateJson: {
      answer:
        'Com base nos trechos fornecidos, não é possível identificar esse tratado de 1825 entre Brasil e Japão.',
      confidence: 0.7,
      evidence_chunk_ids: ['c6-1'],
      is_answerable: false
    },
    judgeResults: {
      GPT: {
        judge: 'GPT',
        scores: { groundedness: 8.8, correctness: 8.6, calibration: 8.0, format: 8.5 },
        justification: 'Recusa adequada, embora breve na justificativa.'
      },
      Gemini: {
        judge: 'Gemini',
        scores: { groundedness: 8.6, correctness: 8.3, calibration: 7.9, format: 8.2 },
        justification: 'Resposta prudente, mas poderia explicitar melhor a limitação do contexto.'
      }
    }
  }
];
