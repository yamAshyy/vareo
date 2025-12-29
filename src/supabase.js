import { createClient } from '@supabase/supabase-js'

// ⚠️ SUBSTITUA PELAS SUAS CHAVES DO SUPABASE (Settings > API)
const supabaseUrl = 'https://vcekrpzhtkjqjxhgrgcn.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZjZWtycHpodGtqcWp4aGdyZ2NuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0NDQ3MzIsImV4cCI6MjA4MjAyMDczMn0.ps4r-kbSk20wLyspoclnVH1uOYISw3FqcM-_n5kiUT0'

export const supabase = createClient(supabaseUrl, supabaseKey)