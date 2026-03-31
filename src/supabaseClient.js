import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://diycvyvlfsrqbopowowp.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpeWN2eXZsZnNycWJvcG93b3dwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ4Njc0MzEsImV4cCI6MjA5MDQ0MzQzMX0.v17pwsnDHYLWyjx0uk2on8qojlI67S-kXiwJtgT9i3s";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);