import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://vyfvxawcepppvgihogeh.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5ZnZ4YXdjZXBwcHZnaWhvZ2VoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE5NDA5NTYsImV4cCI6MjA5NzUxNjk1Nn0.qs07a8N0o2P0ZyEl976-vzAwIz4plkLA8Q26iZFp-wg'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
