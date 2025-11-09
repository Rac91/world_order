import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  "https://zmwhbamzuuyubcmncvoi.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inptd2hiYW16dXV5dWJjbW5jdm9pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI2NDE3NDIsImV4cCI6MjA3ODIxNzc0Mn0.IN1Cs_1pYSzPkjXy-tOpnTrcjtnJv5UDC939DlcStYQ"
);
