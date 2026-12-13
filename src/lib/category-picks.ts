import type { ArticleProduct } from "@/lib/content";

export const CATEGORY_TOP_PICKS: Record<string, ArticleProduct[]> = {
  microfonos: [
    {
      name: "Shure MV7+",
      badge: "Mejor Híbrido USB-C / XLR",
      idealFor: "Estudios caseros sin tratamiento acústico que buscan sonido broadcast",
      summary:
        "Cápsula dinámica cardioide con DSP integrado, salida simultánea USB-C/XLR y excelente rechazo de eco ambiental.",
      specs: { Cápsula: "Dinámica", Conexión: "USB-C + XLR", Patrón: "Cardioide", Respuesta: "50 Hz–16 kHz" },
      queryES: "Shure MV7+ microfono podcast USB XLR",
      queryUS: "Shure MV7+ dynamic podcast microphone USB-C XLR",
    },
    {
      name: "Rode PodMic USB",
      badge: "Mejor Calidad-Precio",
      idealFor: "Creadores que empiezan en USB-C y escalarán a consola XLR",
      summary:
        "Construcción metálica broadcast, preamplificador Revolution interno y filtro antipop externo incluido.",
      specs: { Cápsula: "Dinámica", Conexión: "USB-C + XLR", Patrón: "Cardioide", DSP: "Aphex nativo" },
      queryES: "Rode PodMic USB microfono podcast",
      queryUS: "Rode PodMic USB dynamic broadcast microphone",
    },
    {
      name: "Samson Q2U",
      badge: "Mejor Inicio Económico",
      idealFor: "Principiantes en habitaciones con eco y presupuesto ajustado",
      summary:
        "Pack completo USB y XLR con cápsula dinámica cardioide que aísla mucho mejor que un condensador barato.",
      specs: { Cápsula: "Dinámica", Conexión: "USB + XLR", Monitoreo: "3.5 mm directo", Pack: "Cables + soporte" },
      queryES: "Samson Q2U pack microfono dinamico USB XLR",
      queryUS: "Samson Q2U handheld dynamic USB XLR microphone",
    },
  ],
  "interfaces-y-consolas": [
    {
      name: "Focusrite Scarlett 2i2 (4ª Gen)",
      badge: "Estándar 2 XLR",
      idealFor: "Podcasts de 1 o 2 locutores con dinámicos exigentes como SM7B",
      summary:
        "69 dB de ganancia limpia, ruido EIN -127 dBu, Auto Gain automático y Clip Safe para evitar saturaciones.",
      specs: { Entradas: "2× XLR/TRS", Ganancia: "69 dB", EIN: "-127 dBu", Extras: "Auto Gain" },
      queryES: "Focusrite Scarlett 2i2 4a generacion interfaz audio",
      queryUS: "Focusrite Scarlett 2i2 4th Gen USB audio interface",
    },
    {
      name: "Rodecaster Duo",
      badge: "Consola Pro Compacta",
      idealFor: "Estudios de 1–2 voces con invitados remotos y streaming en vivo",
      summary:
        "Preamps Revolution de 76 dB (-131.5 dBV EIN), DSP Aphex en tiempo real, grabación multipista en microSD y doble USB-C.",
      specs: { Entradas: "2× XLR + RX", Ganancia: "76 dB", EIN: "-131.5 dBV", Backup: "microSD multipista" },
      queryES: "Rodecaster Duo consola produccion podcast",
      queryUS: "Rode Rodecaster Duo audio production studio",
    },
    {
      name: "Zoom PodTrak P4",
      badge: "Mejor Portátil 4 Voces",
      idealFor: "Mesas de hasta 4 micrófonos XLR con presupuesto contenido",
      summary:
        "4 entradas XLR con +70 dB de ganancia, 4 salidas independientes de auriculares, mix-minus y grabación directa en SD.",
      specs: { Entradas: "4× XLR", Ganancia: "70 dB", Auriculares: "4× salidas", Uso: "Pilas / USB-C" },
      queryES: "Zoom PodTrak P4 grabadora consola podcast",
      queryUS: "Zoom PodTrak P4 portable multitrack podcast recorder",
    },
  ],
  resenas: [
    {
      name: "Shure SM7dB",
      badge: "Referencia Broadcast",
      idealFor: "Estudios que buscan el timbre clásico del SM7B sin preamp externo",
      summary:
        "Integra el preamplificador activo de hasta +28 dB dentro del legendario chasis SM7B con rechazo electromagnético superior.",
      specs: { Cápsula: "Dinámica", Preamp: "+18/+28 dB", Conexión: "XLR (+48V)", Patrón: "Cardioide" },
      queryES: "Shure SM7dB microfono dinamico preamplificador",
      queryUS: "Shure SM7dB active dynamic vocal microphone",
    },
    {
      name: "MOTU M2",
      badge: "Mejor Conversión 2×2",
      idealFor: "Podcasters técnicos que vigilan niveles visuales en tiempo real",
      summary:
        "Conversores ESS Sabre32 Ultra, piso de ruido EIN -129 dBu y vúmetros LCD a color en el panel frontal.",
      specs: { Entradas: "2× XLR/TRS", Ganancia: "60 dB", EIN: "-129 dBu", Medidores: "LCD color" },
      queryES: "MOTU M2 interfaz audio USB-C",
      queryUS: "MOTU M2 2x2 USB-C audio interface",
    },
    {
      name: "Audio-Technica AT2040",
      badge: "Aislamiento Hipercardioide",
      idealFor: "Mesas con varios locutores y escritorios junto a PCs ruidosos",
      summary:
        "Patrón hipercardioide cerrado que atenúa ruidos laterales y voces cercanas con pantalla antiviento multietapa.",
      specs: { Cápsula: "Dinámica", Patrón: "Hipercardioide", Conexión: "XLR", Respuesta: "80 Hz–16 kHz" },
      queryES: "Audio-Technica AT2040 microfono podcast XLR",
      queryUS: "Audio-Technica AT2040 hypercardioid dynamic microphone",
    },
  ],
  accesorios: [
    {
      name: "Elgato Wave Mic Arm LP",
      badge: "Mejor Brazo Perfil Bajo",
      idealFor: "Video podcasts y escritorios donde el brazo no debe tapar la cámara",
      summary:
        "Perfil ultrabajo metálico con canal oculto para cable XLR/USB y capacidad para micrófonos pesados de hasta 2 kg.",
      specs: { Carga: "Hasta 2 kg", Diseño: "Perfil bajo", Cableado: "Oculto magnético", Giro: "360°" },
      queryES: "Elgato Wave Mic Arm LP brazo perfil bajo",
      queryUS: "Elgato Wave Mic Arm LP low profile microphone arm",
    },
    {
      name: "Triton Audio FetHead",
      badge: "Preamp In-Line Limpio",
      idealFor: "Interfaces con <55 dB usando micrófonos dinámicos de baja salida",
      summary:
        "Añade +27 dB de ganancia clase A ultralimpa directamente en el conector XLR alimentado por Phantom +48V.",
      specs: { Ganancia: "+27 dB", Alimentación: "Phantom +48V", Conexión: "XLR directo", Diseño: "Compacto" },
      queryES: "Triton Audio FetHead preamplificador microfono",
      queryUS: "Triton Audio FetHead inline microphone preamp",
    },
    {
      name: "Rode PSA1+",
      badge: "Estándar Broadcast",
      idealFor: "Estudios con micrófonos pesados como SM7B, RE20 o PodMic",
      summary:
        "Resortes internos amortiguados con neopreno para reposicionar el micrófono en directo sin ruidos mecánicos.",
      specs: { Carga: "94 g – 1.2 kg", Alcance: "940 mm", Aislamiento: "Silencioso", Roscas: "3/8 y 5/8" },
      queryES: "Rode PSA1+ brazo articulado microfono estudio",
      queryUS: "Rode PSA1+ professional studio boom arm",
    },
  ],
  "auriculares-y-monitoreo": [
    {
      name: "Sony MDR-7506",
      badge: "Clásico de Radio y TV",
      idealFor: "Monitoreo vocal preciso para detectar sibilancias y ruido de fondo",
      summary:
        "Auriculares cerrados circumaurales de 63 Ohmios con aislamiento fiable y respuesta clara en frecuencias de voz.",
      specs: { Diseño: "Cerrado", Impedancia: "63 Ω", Driver: "40 mm", Cable: "Espiral 3 m" },
      queryES: "Sony MDR-7506 auriculares estudio cerrados",
      queryUS: "Sony MDR-7506 professional studio headphones",
    },
    {
      name: "Beyerdynamic DT 770 Pro (80 Ω)",
      badge: "Máxima Comodidad",
      idealFor: "Sesiones largas de grabación y edición de más de dos horas",
      summary:
        "Almohadillas de terciopelo suaves, aislamiento pasivo de -18 dBA sin fuga al micrófono y construcción alemana.",
      specs: { Diseño: "Cerrado", Impedancia: "80 Ω", Aislamiento: "~18 dBA", Almohadillas: "Velour" },
      queryES: "Beyerdynamic DT 770 Pro 80 Ohm auriculares",
      queryUS: "Beyerdynamic DT 770 Pro 80 Ohm studio headphones",
    },
    {
      name: "Audio-Technica ATH-M40x",
      badge: "Respuesta Más Plana",
      idealFor: "Edición, ecualización y mezcla precisa de episodios en DAW",
      summary:
        "Respuesta equilibrada sin graves exagerados, cables desmontables y diseño plegable muy resistente.",
      specs: { Diseño: "Cerrado", Impedancia: "35 Ω", Driver: "40 mm", Cables: "Desmontables" },
      queryES: "Audio-Technica ATH-M40x auriculares monitoreo",
      queryUS: "Audio-Technica ATH-M40x studio monitor headphones",
    },
  ],
  "acustica-y-estudio": [
    {
      name: "Paneles Acústicos de Alta Densidad (50 mm)",
      badge: "Control Real de RT60",
      idealFor: "Reducir eco vocal (250 Hz – 4 kHz) en paredes lisas de despachos",
      summary:
        "Paneles de fibra mineral/poliéster de alta densidad (NRC ≥ 0.85) mucho más eficaces que la espuma fina de 2 cm.",
      specs: { Espesor: "50 mm", Absorción: "NRC ≥ 0.85", Banda: "Medios vocales", Montaje: "Pared / techo" },
      queryES: "paneles acusticos alta densidad 50mm estudio grabacion",
      queryUS: "high density acoustic panels 2 inch vocal recording studio",
    },
    {
      name: "Trampas de Graves para Esquinas",
      badge: "Elimina Retumbe Grave",
      idealFor: "Cuartos pequeños y cuadrados donde la voz suena encajonada",
      summary:
        "Controlan la acumulación de ondas estacionarias en esquinas (100–250 Hz) limpiando el cuerpo de la locución.",
      specs: { Ubicación: "Esquinas", Frecuencia: "100–250 Hz", Efecto: "Voz definida", Pack: "2–4 unidades" },
      queryES: "trampas de graves esquinas estudio acustica",
      queryUS: "corner bass traps acoustic studio treatment",
    },
    {
      name: "Manta Acústica Pesada de Estudio",
      badge: "Solución Removible",
      idealFor: "Pisos de alquiler donde no puedes taladrar ni pegar paneles",
      summary:
        "Cuelga detrás o al frente del locutor para absorber reflexiones tempranas con un montaje desmontable en minutos.",
      specs: { Peso: "Alta densidad", Instalación: "Ojales / barra", Uso: "Temporal / móvil", Efecto: "Eco inmediato" },
      queryES: "manta acustica insonorizacion estudio grabacion",
      queryUS: "heavy duty acoustic sound blanket vocal booth",
    },
  ],
  "video-podcast-streaming": [
    {
      name: "Sony ZV-E10 II",
      badge: "Mejor Cámara 4K Podcast",
      idealFor: "Video podcasts de 1 a 2 horas en 4K 10-bit sin cortes por límite",
      summary:
        "Sensor APS-C, enfoque automático al ojo líder de su clase, salida HDMI limpia y streaming USB-C UVC directo.",
      specs: { Vídeo: "4K 60p 10-bit", Sensor: "APS-C", Salida: "HDMI + USB-C", Límite: "Sin corte 30m" },
      queryES: "Sony ZV-E10 II camara video podcast 4K",
      queryUS: "Sony ZV-E10 II mirrorless vlog podcast camera",
    },
    {
      name: "Elgato Cam Link 4K",
      badge: "Capturadora Plug & Play",
      idealFor: "Conectar tu cámara HDMI a OBS, Riverside o StreamYard en baja latencia",
      summary:
        "Convierte cualquier cámara DSLR o mirrorless con HDMI limpio en webcam 4K30 o 1080p60 sin compresión agresiva.",
      specs: { Resolución: "4K30 / 1080p60", Entrada: "HDMI", Interfaz: "USB 3.0", Latencia: "Ultrabaja" },
      queryES: "Elgato Cam Link 4K capturadora HDMI",
      queryUS: "Elgato Cam Link 4K HDMI capture card",
    },
    {
      name: "Amaran 100d S + Softbox",
      badge: "Iluminación Cine CRI 96+",
      idealFor: "Lograr tonos de piel naturales y fondo limpio en video podcast",
      summary:
        "Foco LED COB silencioso de 100W a 5600K con montura Bowens compatible con softboxes parabólicos suaves.",
      specs: { Potencia: "100W COB", Color: "5600K CRI 96+", Montura: "Bowens", Ruido: "Ventilador silencioso" },
      queryES: "Amaran 100d S luz LED COB video estudio",
      queryUS: "Amaran 100d S daylight LED video studio light",
    },
  ],
  configuracion: [
    {
      name: "Focusrite Scarlett Solo (4ª Gen)",
      badge: "Ideal 1 Voz en DAW/OBS",
      idealFor: "Creadores individuales que graban en Audacity, Reaper u OBS",
      summary:
        "Preamplificador de 69 dB, modo Air vocal, loopback nativo y drivers estables para Windows y macOS.",
      specs: { Entradas: "1× XLR + Inst", Ganancia: "69 dB", Loopback: "Integrado", Resolución: "24-bit/192 kHz" },
      queryES: "Focusrite Scarlett Solo 4a generacion interfaz",
      queryUS: "Focusrite Scarlett Solo 4th Gen audio interface",
    },
    {
      name: "Elgato Stream Deck MK.2",
      badge: "Control de Escenas y Mute",
      idealFor: "Disparar escenas de OBS, silenciar micrófono y lanzar efectos al vuelo",
      summary:
        "15 teclas LCD programables integradas con OBS Studio, Riverside, Rodecaster y atajos de DAW.",
      specs: { Teclas: "15 LCD", Conexión: "USB-C", Integración: "OBS / DAW", Uso: "Directo y edición" },
      queryES: "Elgato Stream Deck MK.2 controlador streaming",
      queryUS: "Elgato Stream Deck MK.2 studio controller",
    },
    {
      name: "Rodecaster Pro II",
      badge: "Cadena Vocal DSP Integrada",
      idealFor: "Procesar EQ, compresión, puerta y de-esser sin cargar plugins en el PC",
      summary:
        "4 preamplificadores de 76 dB con procesamiento Aphex por hardware y exportación lista para podcast y streaming.",
      specs: { Entradas: "4× Combo XLR", Ganancia: "76 dB", DSP: "Aphex hardware", Grabación: "microSD + USB" },
      queryES: "Rodecaster Pro II consola podcast",
      queryUS: "Rode Rodecaster Pro II audio production studio",
    },
  ],
  trucos: [
    {
      name: "Filtro Antipop Metálico de Doble Malla",
      badge: "Frena Plosivas P y B",
      idealFor: "Controlar golpes de aire sin apagar las frecuencias agudas de la voz",
      summary:
        "La malla metálica dispersa el chorro de aire hacia abajo conservando la nitidez de consonantes mucho mejor que la espuma gruesa.",
      specs: { Material: "Malla metálica", Fijación: "Cuello flexible", Transparencia: "Alta en agudos", Limpieza: "Lavable" },
      queryES: "filtro antipop metalico microfono estudio podcast",
      queryUS: "metal mesh pop filter studio podcast microphone",
    },
    {
      name: "Shock Mount Universal de Suspensión",
      badge: "Cero Golpes de Mesa",
      idealFor: "Eliminar vibraciones del teclado, pisadas y roces en el escritorio",
      summary:
        "Aísla mecánicamente la cápsula de frecuencias subgraves por debajo de 80 Hz antes de llegar al preamplificador.",
      specs: { Función: "Aislamiento mecánico", Roscas: "3/8 y 5/8", Compatibilidad: "Dinámicos/Condensador", Ruido: "Reduce golpes" },
      queryES: "soporte antivibracion shock mount microfono podcast",
      queryUS: "universal microphone shock mount studio podcast",
    },
    {
      name: "DJI Mic 2 (2 TX + 1 RX)",
      badge: "Entrevistas en Calle 32-Bit",
      idealFor: "Grabar en exteriores o movimiento con backup interno en 32-bit float",
      summary:
        "Grabación interna a 32-bit flotantes imposible de saturar, cancelación inteligente de ruido y enlace estable a 250 m.",
      specs: { Grabación: "32-bit float", Canales: "2 transmisores", Alcance: "Hasta 250 m", Batería: "18 h con estuche" },
      queryES: "DJI Mic 2 microfono inalambrico 2 transmisores",
      queryUS: "DJI Mic 2 wireless lavalier microphone system",
    },
  ],
  guia: [
    {
      name: "Rode PodMic USB",
      badge: "Inicio Inteligente 1 Voz",
      idealFor: "Lanzar tu primer podcast con sonido profesional desde el día uno",
      summary:
        "Conéctalo directo por USB-C a tu portátil hoy y pásalo a una interfaz XLR mañana sin cambiar de micrófono.",
      specs: { Cápsula: "Dinámica", Conexión: "USB-C + XLR", Patrón: "Cardioide", Cuerpo: "Acero broadcast" },
      queryES: "Rode PodMic USB microfono podcast",
      queryUS: "Rode PodMic USB dynamic broadcast microphone",
    },
    {
      name: "Zoom PodTrak P4 + 2 Dinámicos",
      badge: "Kit Entrevistas 2–4 Voces",
      idealFor: "Podcasts conversacionales presenciales con respaldo seguro en SD",
      summary:
        "La ruta más económica y fiable para grabar hasta 4 locutores con pistas independientes y auriculares individuales.",
      specs: { Voces: "Hasta 4 XLR", Respaldo: "Tarjeta SD", Remoto: "Mix-minus USB", Portátil: "Pilas AA / USB" },
      queryES: "Zoom PodTrak P4 grabadora podcast",
      queryUS: "Zoom PodTrak P4 portable podcast recorder",
    },
    {
      name: "Shure MV7+ + Brazo Elgato LP",
      badge: "Setup Creador Pro",
      idealFor: "Estudios domésticos listos para audio y video podcast en YouTube/Spotify",
      summary:
        "Combina rechazo acústico superior con encuadre limpio en cámara para episodios semanales consistentes.",
      specs: { Cápsula: "Dinámica", Salidas: "USB-C + XLR", Cámara: "Perfil limpio", Nivel: "Profesional" },
      queryES: "Shure MV7+ microfono podcast",
      queryUS: "Shure MV7+ podcast microphone",
    },
  ],
};
