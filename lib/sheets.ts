import { google } from 'googleapis';
import type { RawAdRow } from '@/types/ads';

const SHEET_ID = process.env.GOOGLE_SHEET_ID;
// Nome da aba + intervalo. Ajuste "Página1" se a aba tiver outro nome.
const SHEET_RANGE = process.env.GOOGLE_SHEET_RANGE || 'Página1!A2:K100000';

/**
 * Autentica como a Service Account configurada nas variáveis de ambiente
 * e retorna um cliente autorizado da Sheets API v4.
 *
 * Pré-requisito (configurado uma única vez, fora do código):
 * 1. Criar uma Service Account no Google Cloud Console.
 * 2. Gerar uma chave JSON para ela.
 * 3. Compartilhar a planilha "Estrutura Dômma Ads" com o e-mail da
 *    Service Account (ex: dashboard-reader@projeto.iam.gserviceaccount.com),
 *    com permissão de "Leitor".
 * 4. Colar o e-mail e a chave privada nas env vars da Vercel.
 */
function getAuthClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

  if (!email || !rawKey) {
    throw new Error(
      'GOOGLE_SERVICE_ACCOUNT_EMAIL e GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY não configurados.'
    );
  }

  // Na Vercel, quebras de linha da chave privada chegam como "\n" literal.
  const privateKey = rawKey.replace(/\\n/g, '\n');

  return new google.auth.JWT({
    email,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });
}

/** Converte string numérica em formato BR ("1.234,56" ou "1,05") em number. */
function parseBrNumber(value: string | undefined): number | null {
  if (value === undefined || value === null || value.trim() === '') return null;
  const normalized = value.trim().replace(/\./g, '').replace(',', '.');
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

/** Converte data da planilha (YYYY-MM-DD ou serial do Sheets) em string YYYY-MM-DD. */
function parseDay(value: string | undefined): string {
  if (!value) return '';
  const trimmed = value.trim();
  // Já está em ISO (YYYY-MM-DD)
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  // Formato BR DD/MM/YYYY
  const brMatch = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (brMatch) {
    const [, dd, mm, yyyy] = brMatch;
    return `${yyyy}-${mm}-${dd}`;
  }
  return trimmed;
}

/**
 * Busca todas as linhas da planilha e retorna como objetos tipados,
 * já limpos e prontos para upsert no Supabase.
 *
 * Linhas sem Ad Name ou sem Day são descartadas (lixo/linhas vazias).
 */
export async function fetchSheetRows(): Promise<RawAdRow[]> {
  if (!SHEET_ID) {
    throw new Error('GOOGLE_SHEET_ID não configurado.');
  }

  const auth = getAuthClient();
  const sheets = google.sheets({ version: 'v4', auth });

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: SHEET_RANGE,
    valueRenderOption: 'FORMATTED_VALUE',
  });

  const rows = res.data.values || [];

  const parsed: RawAdRow[] = rows
    .map((row) => {
      const [
        adName,
        day,
        conversationsStarted,
        costPerConversation,
        costPerQuestionFollow,
        cpc,
        ctr, // coluna G na planilha de origem vem como data serial (bug do export); ignorada no cálculo de CTR real
        frequency,
        impressions,
        cpm,
        campaignName,
      ] = row as string[];

      return {
        adName: (adName || '').trim(),
        day: parseDay(day),
        conversationsStarted: parseBrNumber(conversationsStarted),
        costPerConversation: parseBrNumber(costPerConversation),
        costPerQuestionFollow: parseBrNumber(costPerQuestionFollow),
        cpc: parseBrNumber(cpc),
        ctr: parseBrNumber(ctr),
        frequency: parseBrNumber(frequency),
        impressions: parseBrNumber(impressions) ?? 0,
        cpm: parseBrNumber(cpm),
        campaignName: (campaignName || '').trim(),
      };
    })
    .filter((r) => r.adName !== '' && r.day !== '');

  return parsed;
}
