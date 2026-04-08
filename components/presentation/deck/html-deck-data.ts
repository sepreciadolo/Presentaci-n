import type { DeckSlide } from "./types";

export const htmlDeckSlides: DeckSlide[] = [
    {
        "id": "s01",
        "type": "hero",
        "theme": "theme-open",
        "section": "Apertura",
        "title": "IA en neurología y formación médica",
        "subtitle": "De la teoría al prompt útil",
        "chips": [
            "Contexto",
            "Criterio",
            "Verificación"
        ],
        "author": "Sebastian Preciado L?pez-Neurolog?a Cl?nica",
        "image": "cover_ai_medicine.png",
        "notes": ""
    },
    {
        "id": "s02",
        "type": "split",
        "theme": "theme-open",
        "section": "Introducción",
        "title": "La discusión ya cambió",
        "subtitle": "La pregunta practica hoy: como usarla con criterio.",
        "bullets": [
            "La IA ya está en tareas académicas y de estudio.",
            "Puede acelerar síntesis, organización y producción.",
            "También puede producir errores convincentes.",
            "La diferencia está en el método de uso."
        ],
        "panelTitle": "Tesis",
        "panelText": "La IA no reemplaza juicio clínico ni método científico; bien usada, los amplifica.",
        "notes": "",
        "support": [
            {
                "title": "Riesgo habitual",
                "text": "Usar IA sin objetivo explicito produce texto elegante pero poco util."
            },
            {
                "title": "Decision practica",
                "text": "Definir tarea y formato antes de abrir la herramienta."
            }
        ]
    },
    {
        "id": "s03",
        "type": "triad",
        "theme": "theme-open",
        "section": "Contexto",
        "title": "¿Por qué importa hoy en medicina?",
        "subtitle": "Información creciente, tiempo limitado, complejidad alta.",
        "items": [
            {
                "n": "1",
                "c": "#3b82f6",
                "t": "Escala de información",
                "d": "Historias, imágenes y laboratorio superan la revisión lineal."
            },
            {
                "n": "2",
                "c": "#10b981",
                "t": "Tareas repetitivas",
                "d": "Hay tareas cognitivas susceptibles de automatización parcial."
            },
            {
                "n": "3",
                "c": "#f59e0b",
                "t": "Variabilidad humana",
                "d": "La IA puede aportar consistencia con verificación."
            }
        ],
        "insight": "La IA no reemplaza la experiencia médica; puede ampliar la capacidad de procesar información útil.",
        "notes": ""
    },
    {
        "id": "s04",
        "type": "quote",
        "theme": "theme-open",
        "section": "Frase guía",
        "title": "Usar IA mejor > usar IA mas",
        "subtitle": "Metodo, contexto y verificacion cambian el resultado.",
        "caption": "Una herramienta sin método puede deformar más de lo que acelera.",
        "notes": ""
    },
    {
        "id": "s04b",
        "type": "cards",
        "theme": "theme-base",
        "section": "Fundamentos",
        "title": "Glosario y términos clave",
        "subtitle": "Conceptos base para entender cómo funciona un LLM en la práctica.",
        "cards6": [
            {
                "icon": "🧩",
                "color": "#2563eb",
                "title": "Aplicación vs modelo",
                "text": "ChatGPT/Copilot/Claude web son interfaz; el modelo es el motor que realiza el procesamiento."
            },
            {
                "icon": "🔤",
                "color": "#0f9f74",
                "title": "Tokens y predicción",
                "text": "No memorizan hechos como base única: predicen el siguiente token según patrones de lenguaje."
            },
            {
                "icon": "⚙️",
                "color": "#f59e0b",
                "title": "Parámetros",
                "text": "Definen capacidad del modelo; más parámetros suelen capturar patrones más complejos."
            },
            {
                "icon": "🧠",
                "color": "#7c3aed",
                "title": "Ventana de contexto",
                "text": "Es la memoria de corto plazo durante la conversación: más ventana, menos olvido reciente."
            },
            {
                "icon": "🧮",
                "color": "#db2777",
                "title": "Modelos de razonamiento",
                "text": "“Piensan” antes de responder; son más lentos, pero mejores en lógica y tareas multietapa."
            },
            {
                "icon": "🎛️",
                "color": "#0891b2",
                "title": "Multimodal",
                "text": "Procesan múltiples formatos: texto, código, imagen, voz y otros insumos."
            }
        ],
        "notes": ""
    },
    {
        "id": "s08",
        "type": "split",
        "theme": "theme-base",
        "section": "LLM",
        "title": "Qué es un modelo de lenguaje",
        "subtitle": "Predice secuencias; no razona como clínico humano.",
        "bullets": [
            "No tiene juicio clínico propio.",
            "Modela lenguaje plausible con probabilidad.",
            "Puede ser útil sin “comprender” como humano.",
            "Siempre requiere validación cuando la consecuencia importa."
        ],
        "panelTitle": "Traducción práctica",
        "panelText": "Fluidez lingüística no equivale a precisión clínica.",
        "notes": "",
        "support": [
            {
                "title": "Implicacion",
                "text": "El modelo ordena lenguaje; no valida evidencia por si mismo."
            },
            {
                "title": "Control minimo",
                "text": "En temas clinicos, corroborar en guia o paper original."
            }
        ]
    },
    {
        "id": "s04c",
        "type": "split",
        "theme": "theme-base",
        "section": "Fundamentos",
        "title": "Los fundamentos de la IA",
        "subtitle": "La app es la puerta; el modelo es el motor que realmente razona y genera.",
        "logos": [
            {
                "src": "chatgpt.png",
                "label": "ChatGPT"
            },
            {
                "src": "copilot.png",
                "label": "Copilot"
            },
            {
                "src": "gemini.png",
                "label": "Gemini"
            },
            {
                "src": "claude.png",
                "label": "Claude"
            }
        ],
        "bullets": [
            "Las aplicaciones visibles son la interfaz de entrada.",
            "El modelo (ej. GPT) es el cerebro que hace el trabajo pesado.",
            "Predice la siguiente unidad de texto (token) según patrones aprendidos.",
            "Parámetros y ventana de contexto explican gran parte de su rendimiento."
        ],
        "panelTitle": "Idea clave",
        "panelText": "Confundir app con modelo genera expectativas erróneas sobre precisión, memoria y límites.",
        "support": [
            {
                "title": "Token",
                "text": "Unidad mínima de texto que el modelo procesa para predecir secuencias."
            },
            {
                "title": "Ventana de contexto",
                "text": "Memoria operativa de la conversación en curso."
            }
        ],
        "notes": ""
    },
    {
        "id": "s04d",
        "type": "split",
        "theme": "theme-base",
        "section": "Fundamentos",
        "title": "Los gigantes generalistas",
        "subtitle": "OpenAI y Google compiten en modelo, producto y ecosistema.",
        "logos": [
            {
                "src": "openai.png",
                "label": "OpenAI"
            },
            {
                "src": "google.png",
                "label": "Google"
            },
            {
                "src": "gmail.png",
                "label": "Gmail"
            },
            {
                "src": "docs.png",
                "label": "Docs"
            },
            {
                "src": "sheets.png",
                "label": "Sheets"
            },
            {
                "src": "maps.png",
                "label": "Maps"
            }
        ],
        "bullets": [
            "OpenAI: GPT 5.2 como modelo todoterreno multimodal.",
            "Ventaja de OpenAI: comunidad masiva y ecosistema de plugins/automatizaciones.",
            "Google: Gemini 3.1 Pro con rendimiento alto en múltiples pruebas.",
            "Ventaja competitiva de Google: integración profunda con Workspace y contexto extenso."
        ],
        "panelTitle": "Lectura estratégica",
        "panelText": "La mejor elección no siempre es el benchmark: es el modelo que mejor se integra a tu flujo real.",
        "support": [
            {
                "title": "OpenAI",
                "text": "Escala de uso y herramientas maduras para creación y código."
            },
            {
                "title": "Google",
                "text": "Sinergia fuerte con Gmail, Docs, Sheets y Maps."
            }
        ],
        "notes": ""
    },
    {
        "id": "s04e",
        "type": "split",
        "theme": "theme-tools",
        "section": "Fundamentos",
        "title": "Los especialistas",
        "subtitle": "Modelos con ventajas concretas según tarea y contexto.",
        "logos": [
            {
                "src": "anthropic.png",
                "label": "Anthropic"
            },
            {
                "src": "claude.png",
                "label": "Claude"
            },
            {
                "src": "xai.png",
                "label": "xAI"
            },
            {
                "src": "grok.png",
                "label": "Grok"
            },
            {
                "src": "x.png",
                "label": "X"
            }
        ],
        "bullets": [
            "Claude Opus 4.6 y Sonnet 4.5 destacan en código y análisis documental largo.",
            "Claude suele señalar fallas con menor complacencia.",
            "Grok 4 integra señales en tiempo real desde X para noticias y tendencias.",
            "Grok mantiene un tono más conversacional y directo para exploración rápida."
        ],
        "panelTitle": "Cuándo elegir",
        "panelText": "Especialista no significa mejor en todo: significa mejor para un tipo de trabajo concreto.",
        "support": [
            {
                "title": "Claude",
                "text": "Sobresale en escritura extensa y revisión crítica."
            },
            {
                "title": "Grok",
                "text": "Brilla en análisis de señal social en tiempo real."
            }
        ],
        "notes": ""
    },
    {
        "id": "s04f",
        "type": "split",
        "theme": "theme-tools",
        "section": "Fundamentos",
        "title": "Modelos locales y de código abierto",
        "subtitle": "Del modelo alquilado al modelo que controlas en tu propia infraestructura.",
        "logos": [
            {
                "src": "meta.png",
                "label": "Meta"
            },
            {
                "src": "llama.png",
                "label": "Llama"
            },
            {
                "src": "alibaba.png",
                "label": "Alibaba"
            },
            {
                "src": "qwen.png",
                "label": "Qwen"
            },
            {
                "src": "deepseek.png",
                "label": "DeepSeek"
            },
            {
                "src": "moonshot.png",
                "label": "Moonshot"
            },
            {
                "src": "kimi.png",
                "label": "Kimi"
            },
            {
                "src": "mistral.png",
                "label": "Mistral"
            }
        ],
        "bullets": [
            "Ejemplos destacados: DeepSeek R1, Llama 4, Qwen 3.5 y Mistral.",
            "Permiten pasar de pagar suscripción a controlar el despliegue.",
            "Pueden correr en hardware propio con mayor privacidad de datos.",
            "Habilitan trabajo offline según recursos disponibles."
        ],
        "panelTitle": "Beneficio central",
        "panelText": "Privacidad, control y costos predecibles, a cambio de mayor responsabilidad técnica.",
        "support": [
            {
                "title": "Privacidad",
                "text": "Datos sensibles permanecen en entorno local."
            },
            {
                "title": "Operación",
                "text": "Requiere infraestructura, monitoreo y mantenimiento."
            }
        ],
        "notes": ""
    },
    {
        "id": "s04g",
        "type": "split",
        "theme": "theme-tools",
        "section": "Fundamentos",
        "title": "El agregador: Perplexity",
        "subtitle": "Buscar, citar y comparar modelos desde una sola interfaz.",
        "logos": [
            {
                "src": "perplexity.png",
                "label": "Perplexity"
            },
            {
                "src": "gpt.png",
                "label": "GPT"
            },
            {
                "src": "claude.png",
                "label": "Claude"
            },
            {
                "src": "gemini.png",
                "label": "Gemini"
            },
            {
                "src": "grok.png",
                "label": "Grok"
            },
            {
                "src": "kimi.png",
                "label": "Kimi"
            }
        ],
        "bullets": [
            "Con Sonar, busca en web en vivo y responde con citas claras.",
            "Disminuye respuestas “inventadas” al exponer fuentes rastreables.",
            "Funciona como paquete todo en uno para probar modelos rivales.",
            "Muy útil para investigación y comparación rápida de hipótesis."
        ],
        "panelTitle": "Valor práctico",
        "panelText": "Una suscripción, múltiples modelos y trazabilidad de fuentes en el mismo flujo.",
        "support": [
            {
                "title": "Investigación",
                "text": "Ideal para mapa inicial de evidencia y lectura guiada."
            },
            {
                "title": "Limitación",
                "text": "No reemplaza lectura crítica de papers originales."
            }
        ],
        "notes": ""
    },
    {
        "id": "s04h",
        "type": "table",
        "theme": "theme-base",
        "section": "Fundamentos",
        "title": "Generación multimedia",
        "subtitle": "Imagen, video y audio con herramientas especializadas por canal.",
        "logos": [
            {
                "src": "midjourney.png",
                "label": "Midjourney"
            },
            {
                "src": "dall-e-3.png",
                "label": "DALL-E 3"
            },
            {
                "src": "flux.png",
                "label": "Flux"
            },
            {
                "src": "stable-diffusion.png",
                "label": "Stable Diffusion 3.5"
            },
            {
                "src": "sora-2.png",
                "label": "Sora 2"
            },
            {
                "src": "runway-gen-4-5.png",
                "label": "Runway Gen 4.5"
            },
            {
                "src": "kling-2-6.png",
                "label": "Kling 2.6"
            },
            {
                "src": "suno.png",
                "label": "Suno"
            },
            {
                "src": "udio.png",
                "label": "Udio"
            },
            {
                "src": "universal-music-group.png",
                "label": "UMG"
            }
        ],
        "headers": [
            "Canal",
            "Modelos",
            "Ventaja principal"
        ],
        "rows": [
            [
                "Imagen",
                "Midjourney · DALL-E 3 · Flux · SD 3.5",
                "Estética, texto en imagen y control fino."
            ],
            [
                "Video",
                "Sora 2 · Runway Gen 4.5 · Kling 2.6",
                "Físicas realistas, cámara y velocidad."
            ],
            [
                "Audio/Música",
                "Suno · Udio (+ UMG)",
                "Producción rápida y pistas profesionales."
            ]
        ],
        "panelTitle": "Cómo usarlo mejor",
        "panelText": "No hay una herramienta total: conviene elegir por tipo de salida y criterio de calidad.",
        "notes": ""
    },
    {
        "id": "s04i",
        "type": "split",
        "theme": "theme-arch",
        "section": "Fundamentos",
        "title": "El futuro: agentes de IA",
        "subtitle": "La evolución va de responder texto a ejecutar tareas de múltiples pasos.",
        "logos": [
            {
                "src": "openai.png",
                "label": "Operator"
            },
            {
                "src": "google.png",
                "label": "Project Mariner"
            },
            {
                "src": "anthropic.png",
                "label": "Computer Use"
            }
        ],
        "bullets": [
            "Los agentes pueden navegar pantallas y ejecutar secuencias operativas.",
            "Pueden integrarse a tareas de código, documentación y búsqueda.",
            "Aportan velocidad en tareas repetitivas y administrativas.",
            "Aun así, requieren supervisión humana activa."
        ],
        "panelTitle": "Precaución",
        "panelText": "Funcionan como pasantes: útiles, rápidos y falibles. El control final sigue siendo humano.",
        "support": [
            {
                "title": "De hablar a actuar",
                "text": "La unidad de valor pasa de respuesta textual a ejecución verificable."
            },
            {
                "title": "Regla clínica",
                "text": "Nunca delegar decisiones críticas sin revisión humana."
            }
        ],
        "notes": ""
    },
    {
        "id": "s05",
        "type": "pipeline",
        "theme": "theme-base",
        "section": "Fundamentos",
        "title": "De reglas explícitas a modelos generativos",
        "subtitle": "Los enfoques conviven según el problema.",
        "steps": [
            {
                "icon": "📐",
                "t": "Sistemas de reglas",
                "s": "Criterios definidos por humanos"
            },
            {
                "icon": "📊",
                "t": "Machine Learning",
                "s": "Aprende relaciones en datos"
            },
            {
                "icon": "🧠",
                "t": "Deep Learning",
                "s": "Representaciones complejas"
            },
            {
                "icon": "✨",
                "t": "IA Generativa",
                "s": "Texto, imagen, código"
            }
        ],
        "bottom": [
            {
                "title": "Línea de complejidad",
                "text": "A mayor complejidad, menor explicabilidad nativa."
            },
            {
                "title": "Coexistencia",
                "text": "La elección depende de necesidad clínica y contexto."
            }
        ],
        "notes": ""
    },
    {
        "id": "s07",
        "type": "cards",
        "theme": "theme-base",
        "section": "Tipos de aprendizaje",
        "title": "La tarea define la forma de aprender",
        "subtitle": "Elegir paradigma según estructura del problema",
        "cards": [
            {
                "icon": "🧾",
                "color": "#3b82f6",
                "title": "Supervisado",
                "text": "Aprende con etiquetas explícitas."
            },
            {
                "icon": "🧩",
                "color": "#10b981",
                "title": "No supervisado",
                "text": "Busca estructura sin etiqueta directa."
            },
            {
                "icon": "🕶️",
                "color": "#f59e0b",
                "title": "Auto-supervisado",
                "text": "Aprende ocultando partes del dato."
            },
            {
                "icon": "✨",
                "color": "#8b5cf6",
                "title": "Generativo",
                "text": "Crea salidas nuevas desde patrones."
            }
        ],
        "notes": ""
    },
    {
        "id": "s06",
        "type": "pipeline",
        "theme": "theme-base",
        "section": "Ciclo de vida",
        "title": "De la base de datos a la inferencia clínica",
        "subtitle": "Entrenar, validar e implementar son fases distintas.",
        "steps": [
            {
                "icon": "🗃️",
                "t": "Datos crudos",
                "s": "Limpieza y etiquetado"
            },
            {
                "icon": "🧪",
                "t": "Cohorte curada",
                "s": "Split y control"
            },
            {
                "icon": "⚙️",
                "t": "Entrenamiento",
                "s": "Ajuste de parámetros"
            },
            {
                "icon": "✅",
                "t": "Validación",
                "s": "Generalización"
            },
            {
                "icon": "🏥",
                "t": "Inferencia clínica",
                "s": "Casos reales"
            }
        ],
        "bottom": [
            {
                "title": "70% Entrenamiento",
                "text": "Ajuste del modelo"
            },
            {
                "title": "15% Validación",
                "text": "Ajuste de estrategia"
            },
            {
                "title": "15% Prueba",
                "text": "Evaluación final independiente"
            }
        ],
        "notes": ""
    },
    {
        "id": "s09",
        "type": "split",
        "theme": "theme-base",
        "section": "Riesgo epistemológico",
        "title": "Alucinación y falsa seguridad",
        "subtitle": "“No inventes” no elimina el error.",
        "bullets": [
            "Solo sesga ligeramente hacia cautela.",
            "No elimina generación probabilística.",
            "Puede mantener tono seguro con base débil.",
            "La verificación no es opcional."
        ],
        "panelTitle": "Punto fino",
        "panelText": "La probabilidad de error nunca cae a cero.",
        "notes": "",
        "support": [
            {
                "title": "Senal de alarma",
                "text": "Respuesta muy segura sin limites ni incertidumbre explicita."
            },
            {
                "title": "Que pedir",
                "text": "Supuestos, nivel de certeza y puntos que requieren verificacion externa."
            }
        ]
    },
    {
        "id": "s10",
        "type": "split",
        "theme": "theme-base",
        "section": "Probabilidad de error",
        "title": "La probabilidad de error nunca es cero",
        "subtitle": "Incluso con buen prompt y buen modelo.",
        "bullets": [
            "La salida del modelo es probabilística, no determinista.",
            "Decir “no inventes” solo sesga; no garantiza verdad.",
            "Una respuesta fluida puede ocultar incertidumbre alta.",
            "Si el costo del error es alto, exige doble verificación."
        ],
        "panelTitle": "Conclusión operativa",
        "panelText": "La IA puede apoyar razonamiento; no puede reemplazar control epistemológico.",
        "notes": "",
        "support": [
            {
                "title": "Idea central",
                "text": "Riesgo cero no existe; se gestiona con controles de calidad."
            },
            {
                "title": "Uso seguro",
                "text": "Cuando importa mucho la precision, doble verificacion independiente."
            }
        ]
    },
    {
        "id": "s11",
        "type": "cards",
        "theme": "theme-base",
        "section": "Mitigación",
        "title": "Cómo reducir riesgo de alucinación",
        "subtitle": "No se elimina; se reduce con diseño.",
        "cards": [
            {
                "icon": "🎯",
                "color": "#3b82f6",
                "title": "Reducir ambigüedad",
                "text": "Definir objetivo, audiencia y alcance."
            },
            {
                "icon": "📚",
                "color": "#10b981",
                "title": "Restringir fuentes",
                "text": "Contexto delimitado > respuesta desde la nada."
            },
            {
                "icon": "⚖️",
                "color": "#f59e0b",
                "title": "Pedir incertidumbre",
                "text": "Solicitar límites y supuestos."
            },
            {
                "icon": "✅",
                "color": "#6366f1",
                "title": "Verificar siempre",
                "text": "Ningún prompt sustituye la verificación."
            }
        ],
        "notes": ""
    },
    {
        "id": "s12",
        "type": "split",
        "theme": "theme-tools",
        "section": "Mapa de herramientas",
        "title": "Clasificar por función, no por marca",
        "subtitle": "Qué herramienta usar depende de la tarea.",
        "bullets": [
            "LLMs generalistas: estructura e iteración.",
            "Buscadores IA: exploración bibliográfica inicial.",
            "Corpus propio: comparación y estudio documental.",
            "Código: mini apps y automatizaciones."
        ],
        "panelTitle": "Regla",
        "panelText": "La pregunta util es: que herramienta sirve mejor para esta tarea concreta?",
        "notes": "",
        "support": [
            {
                "title": "Error comun",
                "text": "Usar una sola herramienta para todo y culpar al modelo."
            },
            {
                "title": "Criterio util",
                "text": "Separar tareas: explorar, sintetizar, verificar y construir output."
            }
        ]
    },
    {
        "id": "s13",
        "type": "table",
        "theme": "theme-tools",
        "section": "Comparativa funcional",
        "title": "Matriz funcional (heurística personal)",
        "subtitle": "Orientativa, no benchmarking objetivo.",
        "headers": [
            "Herramienta",
            "Fuerte en",
            "Débil en",
            "Cuándo no usaría"
        ],
        "rows": [
            [
                "ChatGPT",
                "Estructura + iteración",
                "Puede generalizar de más",
                "Sin trazabilidad primaria"
            ],
            [
                "Gemini",
                "Multimodal y archivos",
                "A veces superficial",
                "Sin revisión metodológica profunda"
            ],
            [
                "Perplexity",
                "Exploración rápida",
                "Sobreconfianza en síntesis",
                "Como fuente final"
            ],
            [
                "NotebookLM",
                "Corpus propio",
                "No infalible",
                "Como verdad única"
            ]
        ],
        "panelTitle": "Nota importante",
        "panelText": "Heurística de uso personal. Claude/código se detalla en su propia diapositiva.",
        "notes": ""
    },
    {
        "id": "s14",
        "type": "usecase",
        "theme": "theme-tools",
        "section": "ChatGPT",
        "title": "ChatGPT: cuándo lo usaría",
        "subtitle": "Estructura, iteración y refinamiento de contenido clínico-docente.",
        "good": [
            "Obedece bien formatos complejos.",
            "Excelente para iterar borradores con criterio."
        ],
        "bad": [
            "Puede completar vacíos con seguridad injustificada."
        ],
        "cases": [
            "Diseñar clase de ACV en 10 slides con objetivos claros.",
            "Convertir guía extensa en tabla de decisión de guardia.",
            "Transformar paper técnico en handout para R1.",
            "Generar preguntas tipo examen con nivel progresivo."
        ],
        "promptSimple": "Resume esta guía de ACV isquémico para residentes en 10 bullets accionables y 3 errores frecuentes.",
        "promptPro": "Rol: editor docente en neurología. Audiencia: R1-R3. Tarea: convertir esta guía en tabla con columnas (criterio, acción, contraindicaciones, nivel de evidencia, riesgos). Añade sección “incertidumbres” y “qué verificar en fuente primaria”.",
        "whenNot": "No para decidir conducta crítica en paciente inestable o para citar evidencia sin revisar fuente.",
        "notes": ""
    },
    {
        "id": "s15",
        "type": "usecase",
        "theme": "theme-tools",
        "section": "Gemini",
        "title": "Gemini: cuándo lo usaría",
        "subtitle": "Multimodalidad útil para trabajo con archivos y prototipos.",
        "good": [
            "Integra texto + PDF + imagen en un mismo flujo.",
            "Útil para prototipado rápido de interfaz."
        ],
        "bad": [
            "En temas complejos puede quedarse superficial."
        ],
        "cases": [
            "Comparar dos consensos en PDF y detectar cambios prácticos.",
            "Extraer esquema de una figura compleja para clase.",
            "Prototipo HTML de checklist de guardia.",
            "Configurar Gem para tarea repetitiva de estudio."
        ],
        "promptSimple": "Compara estos dos PDFs de guía y devuelve solo diferencias con impacto en la práctica de urgencias.",
        "promptPro": "Con estos archivos, crea prototipo HTML de “debilidad aguda en guardia” con campos, árbol de decisión, alertas rojas y bloque explícito de limitaciones (no diagnóstico automático).",
        "whenNot": "No como única fuente para revisión metodológica o decisiones de alto riesgo.",
        "notes": ""
    },
    {
        "id": "s16",
        "type": "usecase",
        "theme": "theme-tools",
        "section": "Perplexity",
        "title": "Perplexity: cuándo lo usaría",
        "subtitle": "Exploración bibliográfica inicial, no cierre de evidencia.",
        "good": [
            "Rastreo rápido de literatura y tendencias.",
            "Ubica papers semilla y autores clave."
        ],
        "bad": [
            "Síntesis con exceso de confianza si no se audita."
        ],
        "cases": [
            "Arranque de scoping review en 20 minutos.",
            "Mapa de controversias actuales en IA clínica.",
            "Identificar journals y grupos líderes por tema.",
            "Construir lista inicial de términos de búsqueda."
        ],
        "promptSimple": "Explora IA en epilepsia refractaria (últimos 5 años) y devuelve 12 papers semilla con pregunta principal.",
        "promptPro": "Actúa como asistente para scoping review. Entrega: Población-Intervención-Contexto, vacíos de evidencia, sesgos frecuentes y estrategia de búsqueda inicial reproducible. Marca en cada punto el nivel de certeza.",
        "whenNot": "No para conclusiones finales ni para citar evidencia sin leer estudios originales.",
        "notes": ""
    },
    {
        "id": "s17",
        "type": "usecase",
        "theme": "theme-tools",
        "section": "NotebookLM",
        "title": "NotebookLM: cuándo lo usaría",
        "subtitle": "Máximo valor cuando trabajas sobre corpus propio curado.",
        "good": [
            "Excelente para comparar documentos largos.",
            "Muy útil para estudio sobre apuntes personales."
        ],
        "bad": [
            "Puede extrapolar si el corpus está incompleto."
        ],
        "cases": [
            "Comparar dos guías de ACV y extraer diferencias accionables.",
            "Generar preguntas por nivel sobre tus apuntes.",
            "Convertir 4 papers en tabla de decisión de estudio.",
            "Detectar contradicciones internas entre documentos."
        ],
        "promptSimple": "Con este corpus, enumera solo diferencias entre guías en ventana terapéutica e indicaciones.",
        "promptPro": "Genera 24 preguntas tipo examen (8 básicas, 8 intermedias, 8 avanzadas) con respuesta razonada y cita textual del documento fuente en cada ítem.",
        "whenNot": "No como fuente única de verdad ni cuando el corpus no está validado.",
        "notes": ""
    },
    {
        "id": "s18",
        "type": "usecase",
        "theme": "theme-tools",
        "section": "Claude y código",
        "title": "Claude y herramientas de código",
        "subtitle": "Redacción extensa + automatización pequeña de alto valor.",
        "good": [
            "Muy sólido en redacción larga y clara.",
            "Fuerte para construir herramientas locales."
        ],
        "bad": [
            "Pierde foco si el brief no delimita entregable."
        ],
        "cases": [
            "Crear handout docente con estilo homogéneo.",
            "Mini app de diferencial neurológico en HTML.",
            "Script para convertir apuntes en banco de preguntas.",
            "Plantilla de revisión metodológica semiautomática."
        ],
        "promptSimple": "Redacta un handout de 1 página sobre status epiléptico: definición, algoritmo inicial y errores frecuentes.",
        "promptPro": "Construye una mini app local (HTML/CSS/JS) para diferencial de debilidad aguda. Entradas: tiempo de inicio, focalidad, banderas rojas. Salida: checklist priorizada + advertencias + bloque “no sustituye evaluación clínica”.",
        "whenNot": "No si no están definidos input, output, restricciones y criterios de calidad.",
        "notes": ""
    },
    {
        "id": "s19",
        "type": "split",
        "theme": "theme-tools",
        "section": "Agentes",
        "title": "Agentes: qué sí son",
        "subtitle": "Diseno de trabajo por pasos y entregables claros.",
        "bullets": [
            "Dividir tareas complejas en subtareas claras.",
            "Pueden vivir como plantilla, GPT/Gem o flujo API.",
            "Roles útiles: arquitecto de prompts, revisor metodológico, generador de preguntas.",
            "Resultado: más trazabilidad y menos ruido."
        ],
        "panelTitle": "Definición útil",
        "panelText": "Agentificar = organizar secuencia de trabajo con objetivos y salidas claras.",
        "notes": "",
        "support": [
            {
                "title": "Entrada",
                "text": "Pregunta delimitada, fuentes y criterio de calidad."
            },
            {
                "title": "Salida",
                "text": "Producto util: tabla, checklist, preguntas o guion docente."
            }
        ]
    },
    {
        "id": "s20",
        "type": "cards",
        "theme": "theme-med",
        "section": "Aplicación médica",
        "title": "Dónde sí aporta valor (casos concretos)",
        "subtitle": "Productividad cognitiva con control humano",
        "cards6": [
            {
                "icon": "🧠",
                "color": "#0f9f74",
                "title": "Síntesis guiada",
                "text": "Tema complejo -> mapa de estudio en minutos."
            },
            {
                "icon": "📚",
                "color": "#16a34a",
                "title": "Comparar guías",
                "text": "Dos consensos -> diferencias accionables."
            },
            {
                "icon": "❓",
                "color": "#0ea5e9",
                "title": "Entrenamiento",
                "text": "Preguntas por nivel para residentes."
            },
            {
                "icon": "🗂️",
                "color": "#3b82f6",
                "title": "Estructurar clase",
                "text": "De texto disperso a guion docente."
            },
            {
                "icon": "🧪",
                "color": "#f59e0b",
                "title": "Crítica metodológica",
                "text": "Checklist de sesgos y sobreinterpretación."
            },
            {
                "icon": "🧭",
                "color": "#14b8a6",
                "title": "Neurología",
                "text": "Útil para síndromes, localización y diferencial."
            }
        ],
        "notes": ""
    },
    {
        "id": "s21",
        "type": "pipeline",
        "theme": "theme-med",
        "section": "Modelos de imagen",
        "title": "Cómo procesan imágenes (versión útil)",
        "subtitle": "Resumen breve para esta charla, sin desviar foco.",
        "steps": [
            {
                "icon": "🖼️",
                "t": "Imagen",
                "s": "Dato bruto"
            },
            {
                "icon": "🔎",
                "t": "Filtros",
                "s": "Bordes/textura"
            },
            {
                "icon": "🧩",
                "t": "Rasgos",
                "s": "Patrones"
            },
            {
                "icon": "🧠",
                "t": "Predicción",
                "s": "Probabilidad"
            },
            {
                "icon": "⚠️",
                "t": "Validación",
                "s": "Contexto clínico"
            }
        ],
        "bottom": [
            {
                "title": "Clave",
                "text": "Predicción no equivale a diagnóstico."
            },
            {
                "title": "Uso docente",
                "text": "Ayuda a explicar límites de multimodalidad."
            }
        ],
        "notes": ""
    },
    {
        "id": "s22",
        "type": "cards",
        "theme": "theme-med",
        "section": "Métricas",
        "title": "Las métricas detrás del algoritmo",
        "subtitle": "Métrica buena no garantiza utilidad clínica por sí sola.",
        "cards6": [
            {
                "icon": "🎯",
                "color": "#3b82f6",
                "title": "Sensibilidad",
                "text": "¿Qué proporción de enfermos detecta?"
            },
            {
                "icon": "🛡️",
                "color": "#10b981",
                "title": "Especificidad",
                "text": "¿Qué proporción de sanos clasifica bien?"
            },
            {
                "icon": "📈",
                "color": "#f59e0b",
                "title": "Valores predictivos",
                "text": "Dependen de contexto y prevalencia."
            },
            {
                "icon": "🌍",
                "color": "#8b5cf6",
                "title": "Validez externa",
                "text": "¿Funciona también en mi hospital?"
            },
            {
                "icon": "⚖️",
                "color": "#ec4899",
                "title": "Calibración",
                "text": "Probabilidad predicha vs realidad."
            },
            {
                "icon": "🧭",
                "color": "#2563eb",
                "title": "Utilidad clínica",
                "text": "¿Mejora decisiones y flujo real?"
            }
        ],
        "notes": ""
    },
    {
        "id": "s23",
        "type": "pipeline",
        "theme": "theme-med",
        "section": "Implementación",
        "title": "Rendimiento estadístico vs utilidad clínica",
        "subtitle": "La integración define el impacto real.",
        "steps": [
            {
                "icon": "🧠",
                "t": "Modelo",
                "s": "AUC, sensibilidad"
            },
            {
                "icon": "🖥️",
                "t": "Interfaz",
                "s": "¿Se entiende?"
            },
            {
                "icon": "🔄",
                "t": "Flujo",
                "s": "¿Interrumpe o ayuda?"
            },
            {
                "icon": "🩺",
                "t": "Intervención",
                "s": "¿Cambia conducta?"
            },
            {
                "icon": "✅",
                "t": "Impacto real",
                "s": "Tiempo, seguridad, resultados"
            }
        ],
        "bottom": [
            {
                "title": "Ejemplo negativo",
                "text": "AUC alto + mala integración = abandono."
            },
            {
                "title": "Ejemplo positivo",
                "text": "AUC moderado + buena integración = adopción."
            },
            {
                "title": "Lección clave",
                "text": "Utilidad clínica depende más de integración que de métrica pura."
            }
        ],
        "notes": ""
    },
    {
        "id": "s24",
        "type": "split",
        "theme": "theme-med",
        "section": "Límites",
        "title": "Para qué NO debería usarse",
        "subtitle": "Líneas rojas de seguridad.",
        "bullets": [
            "No para decisión clínica crítica sin validación.",
            "No para diagnóstico autónomo.",
            "No para reemplazar evaluación integral del paciente.",
            "No para prescripción automática."
        ],
        "panelTitle": "Principio",
        "panelText": "Excelente asistente académica; mala sustituta del razonamiento clínico.",
        "notes": "",
        "support": [
            {
                "title": "Contexto de riesgo alto",
                "text": "Paciente inestable, decisiones irreversibles, datos incompletos."
            },
            {
                "title": "Uso responsable",
                "text": "IA como apoyo academico o preanalisis, no como arbitro final."
            }
        ]
    },
    {
        "id": "s25",
        "type": "quote",
        "theme": "theme-prompt",
        "section": "Prompting",
        "title": "Prompting = diseno de tarea",
        "subtitle": "Convierte una necesidad difusa en un encargo ejecutable y verificable.",
        "caption": "No se trata de prompts más largos; se trata de tareas mejor diseñadas.",
        "notes": ""
    },
    {
        "id": "s26",
        "type": "split",
        "theme": "theme-prompt",
        "section": "Nivel 1",
        "title": "Prompting básico",
        "subtitle": "Salir de la vaguedad.",
        "bullets": [
            "Objetivo claro.",
            "Audiencia definida.",
            "Formato explícito.",
            "Límite de extensión."
        ],
        "panelTitle": "Regla mínima",
        "panelText": "Objetivo + contexto + audiencia + formato mejora la calidad de forma inmediata.",
        "notes": "",
        "support": [
            {
                "title": "Plantilla minima",
                "text": "Objetivo + audiencia + formato + alcance temporal."
            },
            {
                "title": "Resultado esperado",
                "text": "Menos ambiguedad y menos retrabajo desde el primer intento."
            }
        ]
    },
    {
        "id": "s27",
        "type": "split",
        "theme": "theme-prompt",
        "section": "Nivel 2",
        "title": "Prompting estructurado",
        "subtitle": "De pregunta a brief.",
        "bullets": [
            "Rol del modelo.",
            "Tarea verificable.",
            "Criterios de calidad.",
            "Qué evitar en la salida."
        ],
        "panelTitle": "Clave",
        "panelText": "A partir de aquí, el prompt empieza a parecer brief de trabajo.",
        "notes": "",
        "support": [
            {
                "title": "Que agrega",
                "text": "Rol, criterios de calidad y restricciones explicitas."
            },
            {
                "title": "Que evita",
                "text": "Respuestas genericas que suenan bien pero no sirven en contexto."
            }
        ]
    },
    {
        "id": "s28",
        "type": "table",
        "theme": "theme-prompt",
        "section": "Nivel 3",
        "title": "Prompting arquitectónico: qué mejora realmente",
        "subtitle": "No promete magia; promete control operativo.",
        "headers": [
            "Aspecto",
            "Prompt básico",
            "Prompt arquitectónico"
        ],
        "rows": [
            [
                "Consistencia",
                "Variable",
                "Más estable entre corridas"
            ],
            [
                "Retrabajo",
                "Alto",
                "Menor por estructura"
            ],
            [
                "Trazabilidad",
                "Difusa",
                "Explícita (criterios y formato)"
            ],
            [
                "Reutilización",
                "Baja",
                "Alta en plantillas/agentes"
            ]
        ],
        "panelTitle": "Aclaración",
        "panelText": "La ganancia real es controlabilidad del output, no “verdad automática”.",
        "notes": ""
    },
    {
        "id": "s29",
        "type": "split",
        "theme": "theme-prompt",
        "section": "Arquitecto de prompts",
        "title": "Qué hace un arquitecto de prompts",
        "subtitle": "Meta-trabajo sobre la tarea.",
        "bullets": [
            "Toma necesidad vaga y la vuelve instrucción clara.",
            "Ordena objetivo, contexto, salida y restricciones.",
            "Reduce ambigüedad y variabilidad.",
            "Sirve como plantilla reusable."
        ],
        "panelTitle": "Resultado",
        "panelText": "Mayor consistencia del output sin depender del azar.",
        "notes": "",
        "support": [
            {
                "title": "Uso real",
                "text": "Estandarizar prompts para sesiones, clubs y material docente."
            },
            {
                "title": "Beneficio",
                "text": "Salida mas estable entre usuarios y entre corridas."
            }
        ]
    },
    {
        "id": "s30",
        "type": "split",
        "theme": "theme-arch",
        "section": "Ingeniería de contexto",
        "title": "Prompting vs ingeniería de contexto",
        "subtitle": "No son lo mismo.",
        "bullets": [
            "Prompt: instrucción puntual.",
            "Context engineering: diseño del entorno completo.",
            "Define qué entra, qué se prioriza y cómo se valida.",
            "Clave en medicina: respuesta situada y verificable."
        ],
        "panelTitle": "Frase",
        "panelText": "Muchas veces no falla el modelo; falla el contexto que le dimos.",
        "notes": "",
        "support": [
            {
                "title": "Diseno de contexto",
                "text": "Elegir corpus, priorizar fuentes y definir limites de salida."
            },
            {
                "title": "Impacto",
                "text": "Mas relevancia clinica y menos texto decorativo."
            }
        ]
    },
    {
        "id": "s30b",
        "type": "pipeline",
        "theme": "theme-arch",
        "section": "Ingeniería de contexto",
        "title": "Capas del contexto clínico útil",
        "subtitle": "Diseñar el entorno reduce errores y retrabajo.",
        "steps": [
            {
                "icon": "🎯",
                "t": "Objetivo",
                "s": "Qué resolver"
            },
            {
                "icon": "👥",
                "t": "Audiencia",
                "s": "Para quién"
            },
            {
                "icon": "📚",
                "t": "Corpus",
                "s": "Fuentes válidas"
            },
            {
                "icon": "🧱",
                "t": "Restricciones",
                "s": "Qué evitar"
            },
            {
                "icon": "🧾",
                "t": "Formato",
                "s": "Tabla/checklist"
            },
            {
                "icon": "✅",
                "t": "Verificación",
                "s": "Control humano"
            }
        ],
        "bottom": [
            {
                "title": "Resultado",
                "text": "Salida más útil, situada y trazable."
            },
            {
                "title": "Riesgo si falta",
                "text": "Sin contexto: respuesta genérica y frágil."
            }
        ],
        "notes": ""
    },
    {
        "id": "s31",
        "type": "pipeline",
        "theme": "theme-arch",
        "section": "Agentes",
        "title": "Agentificación útil (sin humo)",
        "subtitle": "Secuencia por roles y entregables.",
        "steps": [
            {
                "icon": "🎯",
                "t": "Objetivo",
                "s": "Problema definido"
            },
            {
                "icon": "🔎",
                "t": "Agente 1",
                "s": "Explora evidencia"
            },
            {
                "icon": "🧪",
                "t": "Agente 2",
                "s": "Revisa método/sesgo"
            },
            {
                "icon": "🧩",
                "t": "Agente 3",
                "s": "Sintetiza output"
            },
            {
                "icon": "✅",
                "t": "Humano",
                "s": "Verifica"
            },
            {
                "icon": "📦",
                "t": "Entrega",
                "s": "Tabla/preguntas"
            }
        ],
        "bottom": [
            {
                "title": "Ejemplo de salida",
                "text": "Evidencia priorizada + límites + producto usable."
            },
            {
                "title": "Mensaje clave",
                "text": "Funciona cuando el diseno de trabajo es claro y verificable."
            }
        ],
        "notes": ""
    },
    {
        "id": "s32",
        "type": "table",
        "theme": "theme-arch",
        "section": "Formatos de prompt",
        "title": "Markdown, XML y JSON",
        "subtitle": "Elegir según destino del trabajo",
        "headers": [
            "Formato",
            "Fortaleza",
            "Cuándo usarlo"
        ],
        "rows": [
            [
                "Markdown",
                "Legible por humanos",
                "Prompts diarios, guiones, clases."
            ],
            [
                "XML",
                "Modularidad explícita",
                "Prompts largos con bloques y reglas."
            ],
            [
                "JSON",
                "Estructura parseable",
                "Agentes, APIs y automatizaciones."
            ]
        ],
        "panelTitle": "Conclusión",
        "panelText": "No hay formato mágico; hay formato adecuado al objetivo.",
        "notes": ""
    },
    {
        "id": "s33",
        "type": "cards",
        "theme": "theme-arch",
        "section": "Tecnologías de interfaz",
        "title": "HTML, CSS, JavaScript y React",
        "subtitle": "De texto a herramienta interactiva",
        "cards": [
            {
                "icon": "📄",
                "color": "#2563eb",
                "title": "HTML",
                "text": "Estructura: campos, tablas, bloques."
            },
            {
                "icon": "🎨",
                "color": "#10b981",
                "title": "CSS",
                "text": "Jerarquía visual y legibilidad."
            },
            {
                "icon": "⚡",
                "color": "#f59e0b",
                "title": "JavaScript",
                "text": "Lógica e interacción."
            },
            {
                "icon": "⚛️",
                "color": "#8b5cf6",
                "title": "React",
                "text": "Componentes reutilizables para demos y apps."
            }
        ],
        "notes": ""
    },
    {
        "id": "s34",
        "type": "demo",
        "theme": "theme-close",
        "section": "Demo 1",
        "title": "Evolución del control epistemológico",
        "subtitle": "La mejora viene de disenar mejor la tarea.",
        "blocks": [
            {
                "label": "Prompt ingenuo",
                "text": "“Explícame ACV.”"
            },
            {
                "label": "Prompt estructurado",
                "text": "“Explícame ACV para residentes, en 8 puntos, con errores frecuentes.”"
            },
            {
                "label": "Prompt con control de incertidumbre",
                "text": "“Incluye límites de certeza, supuestos y qué debe verificarse.”"
            }
        ],
        "notes": ""
    },
    {
        "id": "s35",
        "type": "split",
        "theme": "theme-close",
        "section": "Demo 1 · punto fino",
        "title": "“No inventes” no resuelve alucinación",
        "subtitle": "Solo reduce parcialmente el riesgo.",
        "bullets": [
            "El error nunca cae a cero en generación probabilística.",
            "Reducir ambigüedad y restringir fuentes.",
            "Pedir incertidumbre explícita.",
            "Verificar siempre antes de uso clínico/académico."
        ],
        "panelTitle": "Recordatorio",
        "panelText": "Ningún prompt sustituye la verificación.",
        "notes": "",
        "support": [
            {
                "title": "Mensaje operativo",
                "text": "\"No inventes\" ayuda poco si la tarea sigue ambigua."
            },
            {
                "title": "Medidas efectivas",
                "text": "Contexto, fuentes delimitadas, incertidumbre y verificacion final."
            }
        ]
    },
    {
        "id": "s36",
        "type": "demo",
        "theme": "theme-close",
        "section": "Demo 2",
        "title": "De texto a herramienta",
        "subtitle": "Mini app de diferencial de debilidad aguda.",
        "blocks": [
            {
                "label": "Input",
                "text": "Síntomas + temporalidad + red flags."
            },
            {
                "label": "Proceso",
                "text": "Reglas clínicas + estructura visual."
            },
            {
                "label": "Output",
                "text": "Checklist interactivo con advertencias."
            }
        ],
        "notes": ""
    },
    {
        "id": "s37",
        "type": "demo",
        "theme": "theme-close",
        "section": "Demo 3",
        "title": "Mini agente / arquitecto de prompts",
        "subtitle": "Formas reales de ejecución.",
        "blocks": [
            {
                "label": "Plantilla",
                "text": "Prompt reusable local."
            },
            {
                "label": "Frontend sin modelo",
                "text": "Interfaz que organiza la tarea."
            },
            {
                "label": "GPT/Gem",
                "text": "Versión empaquetada en plataforma."
            },
            {
                "label": "Con API",
                "text": "Pipeline conectado a modelo real."
            }
        ],
        "notes": ""
    },
    {
        "id": "s38",
        "type": "split",
        "theme": "theme-close",
        "section": "Workflow",
        "title": "Flujo real (1/2)",
        "subtitle": "Definir + elegir + contextualizar",
        "bullets": [
            "Definir output final antes de empezar.",
            "Elegir herramienta por función.",
            "Cargar contexto mínimo necesario.",
            "Pedir formato útil desde el inicio."
        ],
        "panelTitle": "Diferencia operativa",
        "panelText": "“Quiero información” y “quiero tabla diferencial usable” producen resultados distintos.",
        "notes": "",
        "support": [
            {
                "title": "Checklist inicial",
                "text": "Que producto final necesito exactamente?"
            },
            {
                "title": "Regla de oro",
                "text": "Si no sabes el output, la IA tampoco lo inferira bien."
            }
        ]
    },
    {
        "id": "s39",
        "type": "split",
        "theme": "theme-close",
        "section": "Workflow",
        "title": "Flujo real (2/2)",
        "subtitle": "Iterar + verificar + convertir",
        "bullets": [
            "No quedarse con la primera salida.",
            "Refinar por precisión y aplicabilidad.",
            "Verificar lógica, referencias y límites.",
            "Convertir en herramienta cognitiva útil."
        ],
        "panelTitle": "Responsabilidad",
        "panelText": "\"Quiero informacion\" y \"quiero tabla diferencial usable\" producen resultados distintos.",
        "notes": "",
        "support": [
            {
                "title": "Iterar con metodo",
                "text": "Refinar estructura, precision y aplicabilidad en cada vuelta."
            },
            {
                "title": "Cierre de calidad",
                "text": "Entregar solo cuando la salida sea utilizable y verificable."
            }
        ]
    },
    {
        "id": "s40",
        "type": "pipeline",
        "theme": "theme-close",
        "section": "Workflow",
        "title": "Cadena completa de calidad",
        "subtitle": "Proceso antes que modelo.",
        "steps": [
            {
                "icon": "1",
                "t": "Definir tarea",
                "s": "Output concreto"
            },
            {
                "icon": "2",
                "t": "Elegir herramienta",
                "s": "Según función"
            },
            {
                "icon": "3",
                "t": "Cargar contexto",
                "s": "Fuentes y límites"
            },
            {
                "icon": "4",
                "t": "Iterar",
                "s": "Refinar"
            },
            {
                "icon": "5",
                "t": "Verificar",
                "s": "Cruce externo"
            },
            {
                "icon": "6",
                "t": "Entregar",
                "s": "Producto útil"
            }
        ],
        "bottom": [
            {
                "title": "Si no cumple objetivo",
                "text": "Volver a iterar con más contexto o mejor formato."
            },
            {
                "title": "Si cumple",
                "text": "Usar output final con trazabilidad de verificación."
            }
        ],
        "notes": ""
    },
    {
        "id": "s41",
        "type": "cards",
        "theme": "theme-risk",
        "section": "Riesgos y ética",
        "title": "Riesgos, límites y ética",
        "subtitle": "Uso responsable en medicina",
        "cards6": [
            {
                "icon": "⚠️",
                "color": "#cd3b3b",
                "title": "Confabulación probabilística",
                "text": "Puede inventar con tono convincente."
            },
            {
                "icon": "🎭",
                "color": "#e11d48",
                "title": "Falsa confianza",
                "text": "Fluidez no equivale a veracidad."
            },
            {
                "icon": "🧠",
                "color": "#f97316",
                "title": "Dependencia cognitiva",
                "text": "Delegar demasiado atrofia criterio."
            },
            {
                "icon": "🔒",
                "color": "#dc2626",
                "title": "Privacidad",
                "text": "Nunca cargar datos identificables."
            },
            {
                "icon": "✅",
                "color": "#0f9f74",
                "title": "Control mínimo",
                "text": "Verificar, documentar y trazar fuentes."
            },
            {
                "icon": "📌",
                "color": "#16a34a",
                "title": "Principio",
                "text": "Ningún prompt sustituye la verificación."
            }
        ],
        "notes": ""
    },
    {
        "id": "s42",
        "type": "quote",
        "theme": "theme-risk",
        "section": "Frase crítica",
        "title": "La IA puede amplificar tu pensamiento",
        "subtitle": "o atrofiarlo si delegas demasiado.",
        "caption": "Ningún prompt sustituye la verificación.",
        "notes": ""
    },
    {
        "id": "s43",
        "type": "final",
        "theme": "theme-close",
        "section": "Cierre",
        "title": "La IA no sustituye al neurólogo",
        "subtitle": "pero sí cambia cómo un neurólogo puede estudiar, construir y trabajar.",
        "chips": [
            "Diseñar tareas",
            "Contextualizar",
            "Verificar"
        ],
        "image": "final_ai_medicine.png",
        "small": "La herramienta no reemplaza el criterio; lo amplifica o lo deforma segun como la uses.",
        "notes": "",
        "finalCards": [
            {
                "title": "Aplicacion inmediata",
                "text": "Manana mismo: elegir 1 tarea repetitiva y redisenarla con contexto + verificacion."
            },
            {
                "title": "Indicador de calidad",
                "text": "Si ahorra tiempo sin bajar rigor, el flujo esta bien disenado."
            }
        ]
    },
    {
        "id": "s44",
        "type": "question",
        "theme": "theme-close",
        "section": "Preguntas",
        "title": "Preguntas",
        "subtitle": "¿Qué parte de este flujo vas a implementar primero?",
        "notes": ""
    }
];
