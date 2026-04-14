import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://ameqskedpqnkwmlnufxy.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFtZXFza2VkcHFua3dtbG51Znh5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYxMjY3NDksImV4cCI6MjA5MTcwMjc0OX0.zDNIW-iMz1VysOx1B9CgMB6CJ0Yrv-ttsTJ3u01cX7Y';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
