export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/podcasters-chat";

export const CHAT_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVod2p2dWhiaW1xYWt2enFidnZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg1MTk0MDEsImV4cCI6MjA4NDA5NTQwMX0.bU9VYNS6MGE-Dx4OrD45t6jb4AAtv3da_DLPFXNLnb4";

export const CHAT_DEFAULT_WELCOME =
  "¡Hola! Soy el Ingeniero de Audio IA de Podcasters.live. Pregúntame qué micrófono dinámico o condensador elegir para tu sala, si necesitas Cloudlifter, qué interfaz XLR te conviene o cómo normalizar a -16 LUFS.";

export const CHAT_STARTER_OPTIONS = [
  "¿Dinámico o condensador para habitación con eco?",
  "Mejor interfaz XLR para 2 micrófonos de podcast",
  "¿Necesito Cloudlifter para el Shure SM7B?",
  "Cadena vocal ideal en Audacity / OBS (-16 LUFS)",
];
