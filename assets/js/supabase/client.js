import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://pflmpkmuepfryoqolcwe.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_JLIPHJEgYgvGuMP0mP-S8A_CyPiri8Z";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
