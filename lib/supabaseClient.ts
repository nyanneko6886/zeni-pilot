import { createClient } from '@supabase/supabase-js';

// Vercel上で設定される環境変数を読み込むための正しい方法です。
// Viteプロジェクトでは、ブラウザで利用可能な環境変数の頭に `VITE_` を付ける必要があります。
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("SupabaseのURLとAnonキーが環境変数に設定されていません。Vercelのプロジェクト設定を確認してください。");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
