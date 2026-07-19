import { createClient } from "@supabase/supabase-js";

const spbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const spbKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export const supabase = createClient(spbUrl, spbKey);
