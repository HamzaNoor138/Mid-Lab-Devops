import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let supabaseAdminClient = null;
if (!supabaseUrl || !supabaseKey) {
    console.warn('[startup] Supabase env not set; disabling Supabase features.');
} else {
    supabaseAdminClient = createClient(supabaseUrl, supabaseKey);
}

export default supabaseAdminClient;