import { createClient, SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;

/**
 * Cliente Supabase para uso em rotas server-side (API routes, server actions,
 * cron jobs). Usa a service role key, que tem permissão de escrita e nunca
 * deve ser exposta ao navegador.
 */
export function getSupabaseServerClient(): SupabaseClient {
  if (cachedClient) return cachedClient;

  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      'SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY precisam estar definidos nas variáveis de ambiente.'
    );
  }

  cachedClient = createClient(url, serviceKey, {
    auth: { persistSession: false },
  });

  return cachedClient;
}

/**
 * Cliente Supabase para uso no navegador (somente leitura, via anon key).
 * Usado pelo dashboard para ler diretamente da tabela ad_metrics se
 * necessário, sem passar pela API route.
 */
export function getSupabaseBrowserClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY precisam estar definidos.'
    );
  }

  return createClient(url, anonKey, {
    auth: { persistSession: false },
  });
}
