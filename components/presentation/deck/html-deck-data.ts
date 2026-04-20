import type { DeckSlide } from "./types";

export const htmlDeckSlides: DeckSlide[] = [
    {
        "id": "s01",
        "type": "hero",
        "theme": "theme-open",
        "section": "Apertura",
        "title": "Flujo de trabajo e inteligencia artificial",
        "subtitle": "¿Cómo  utilizar la IA para construir herramientas de estudio? ",
        "chips": [],
        "author": "Sebastian Preciado López-Neurología Clínica",
        "image": "cover_ai_medicine.png",
        "notes": ""
    },
    {
        "id": "s02",
        "type": "split",
        "theme": "theme-open",
        "section": "Introducción",
        "title": "La discusión  cambió",
        "subtitle": "La pregunta práctica hoy: cómo usarla con criterio.",
        "bullets": [
            "La IA ya está en tareas académicas y de estudio.",
            "La IA está en la clínica",
            "Puede acelerar síntesis, organización y producción.",
            "También puede producir errores convincentes.",
            "La diferencia está en el método de uso."
        ],
        "panelTitle": "Tesis clínica",
        "panelText": "La IA no reemplaza juicio clínico ni método científico; bien usada, los amplifica.",
        "notes": "",
        "support": [
            {
                "title": "Riesgo habitual",
                "text": "Usar IA sin objetivo explícito produce texto elegante pero poco útil."
            },
            {
                "title": "Decisión práctica",
                "text": "Definir tarea, formato y criterio de calidad antes de abrir la herramienta."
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
        "id": "s04b",
        "type": "cards",
        "theme": "theme-base",
        "section": "Apertura",
        "title": "Glosario",
        "subtitle": "Pero qué es un Token por Dios?",
        "notes": "",
        "cards": [
            {
                "icon": "🚪",
                "color": "#2563eb",
                "title": "Aplicación vs modelo",
                "text": "La **app** es la puerta; el **modelo** es el motor que hace el trabajo."
            },
            {
                "icon": "🔡",
                "color": "#0f9f74",
                "title": "Token",
                "text": "Unidad mínima que el modelo procesa. **Ejemplo**: una palabra puede dividirse en varios tokens."
            },
            {
                "icon": "🎯",
                "color": "#14b8a6",
                "title": "Predicción",
                "text": "El modelo estima qué token sigue con mayor **probabilidad condicional**."
            },
            {
                "icon": "⚙️",
                "color": "#f59e0b",
                "title": "Parámetros",
                "text": "Pesos internos que capturan patrones; más parámetros, más capacidad para relaciones complejas."
            },
            {
                "icon": "🧠",
                "color": "#7c3aed",
                "title": "Ventana de contexto",
                "text": "Memoria de trabajo temporal. Ventana grande conserva mejor el **contexto clínico**."
            },
            {
                "icon": "🧮",
                "color": "#db2777",
                "title": "Modelos de razonamiento",
                "text": "Dedican más cómputo a pasos intermedios; más lentos, pero mejores en tareas complejas."
            },
            {
                "icon": "🎛️",
                "color": "#0891b2",
                "title": "Multimodal",
                "text": "Procesa **texto, imagen, audio y código** dentro del mismo flujo."
            },
            {
                "icon": "🧭",
                "color": "#1d4ed8",
                "title": "Prompt",
                "text": "Instrucción inicial que orienta la tarea: **objetivo**, **contexto** y **formato** determinan la calidad de salida."
            }
        ]
    },
    {
        "id": "s08b",
        "type": "pipeline",
        "theme": "theme-base",
        "section": "Fundamentos",
        "title": "De reglas explícitas a modelos generativos",
        "subtitle": "De perceptrón a IA generativa: enfoques que conviven según el problema.",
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
                "title": "Implicación",
                "text": "El modelo organiza lenguaje; no valida evidencia por sí mismo."
            },
            {
                "title": "Control mínimo",
                "text": "En temas clínicos, corroborar en guía o paper original antes de usar."
            }
        ]
    },
    {
        "id": "s08p",
        "type": "demo",
        "theme": "theme-base",
        "section": "LLM",
        "title": "Simulación: cómo predice la siguiente palabra",
        "subtitle": "Mismo caso, tres redacciones distintas: cambian pesos internos y probabilidad del token de salida.",
        "blocks": [
            {
                "label": "Iteración 1",
                "text": "Prompt amplio y ambiguo: mayor variabilidad de respuesta."
            },
            {
                "label": "Iteración 2",
                "text": "Prompt con objetivo y audiencia: sube consistencia."
            },
            {
                "label": "Iteración 3",
                "text": "Prompt con rol, contexto y formato: aumenta control del output."
            }
        ],
        "notes": ""
    },
    {
        "id": "s04m",
        "type": "split",
        "theme": "theme-tools",
        "section": "Fundamentos",
        "title": "Clasificar por función, no por marca",
        "subtitle": "Qué herramienta usar depende de la tarea.",
        "bullets": [
            "LLMs generalistas: estructura e iteración.",
            "Buscadores IA: exploración bibliográfica inicial.",
            "Corpus propio: comparación y estudio documental.",
            "Código: mini apps y automatizaciones."
        ],
        "panelTitle": "Regla",
        "panelText": "La pregunta útil es: ¿qué herramienta sirve mejor para esta tarea concreta?",
        "notes": "",
        "support": [
            {
                "title": "Error común",
                "text": "Usar una sola herramienta para todo y culpar al modelo."
            },
            {
                "title": "Criterio útil",
                "text": "Separar tareas: explorar, sintetizar, verificar y construir output."
            }
        ]
    },
    {
        "id": "s04c",
        "type": "split",
        "theme": "theme-base",
        "section": "Fundamentos",
        "title": "App o Modelo?",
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
            "Un generalista sirve para arrancar rápido: idear, resumir, estructurar e iterar.",
            "Funciona bien cuando la tarea cambia y todavía estás explorando el problema.",
            "Puede quedarse superficial si no le das contexto, límites y formato explícito.",
            "No debe cerrar decisiones clínicas sin verificación en fuente primaria."
        ],
        "mapItems": [
            {
                "title": "Versatilidad inicial",
                "text": "Sirven para arrancar rápido cuando la tarea aún está abierta y necesitas iterar enfoque."
            },
            {
                "title": "Costo de coordinación",
                "text": "Sin contexto clínico y criterios explícitos tienden a respuestas correctas en forma, flojas en fondo."
            },
            {
                "title": "Integración de flujo",
                "text": "Su ventaja real aparece al conectarlos con correo, documentos, código y materiales docentes."
            },
            {
                "title": "Límite clínico",
                "text": "Útiles para pre-estructurar análisis; no para cerrar decisiones de alto impacto sin verificación."
            }
        ],
        "panelTitle": "Lectura estratégica",
        "panelText": "La mejor elección es el que mejor se integra a mi flujo real.",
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
            "Un especialista gana cuando el tipo de tarea está bien definido desde el inicio.",
            "Aporta profundidad en nichos concretos (código extenso, señal en tiempo real, documentos largos).",
            "Fuera de su nicho, puede no superar a un generalista bien contextualizado.",
            "La elección correcta depende de tarea, riesgo y necesidad de trazabilidad."
        ],
        "mapItems": [
            {
                "title": "Ganancia por nicho",
                "text": "Rinden más cuando el problema está bien delimitado y la tarea se repite con patrón estable."
            },
            {
                "title": "Profundidad técnica",
                "text": "Pueden ofrecer más detalle en dominios concretos como código extenso o análisis de señal."
            },
            {
                "title": "Penalidad fuera de foco",
                "text": "Si cambias de dominio, un generalista bien guiado puede superar al especialista."
            },
            {
                "title": "Criterio de elección",
                "text": "Elegir por tipo de tarea, nivel de riesgo y trazabilidad requerida, no por marca."
            }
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
        "mapItems": [
            {
                "title": "Control del dato",
                "text": "Permiten mantener información sensible dentro de infraestructura propia y políticas institucionales."
            },
            {
                "title": "Economía de escala",
                "text": "Tras la implementación, reducen dependencia de licencias por usuario y costos variables."
            },
            {
                "title": "Trade-off operativo",
                "text": "Más soberanía implica asumir actualización, monitoreo, seguridad y soporte técnico continuo."
            },
            {
                "title": "Escenario ideal",
                "text": "Brillan cuando priorizas privacidad estricta, operación offline o personalización clínica local."
            }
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
        "id": "s04d2",
        "type": "demo",
        "theme": "theme-base",
        "section": "Fundamentos",
        "title": "Comparador interactivo de modelos",
        "subtitle": "Elegir modelo por tarea y prioridad es mejor que elegir por moda.",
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
                "src": "anthropic.png",
                "label": "Anthropic"
            },
            {
                "src": "xai.png",
                "label": "xAI"
            },
            {
                "src": "perplexity.png",
                "label": "Perplexity"
            },
            {
                "src": "deepseek.png",
                "label": "DeepSeek"
            },
            {
                "src": "ollama.png",
                "label": "Ollama"
            },
            {
                "src": "kimi.png",
                "label": "Kimi"
            }
        ],
        "blocks": [
            {
                "label": "Input",
                "text": "Selecciona tarea, prioridad y contexto clínico/docente."
            },
            {
                "label": "Proceso",
                "text": "El comparador pondera desempeño por dimensiones clave."
            },
            {
                "label": "Output",
                "text": "Top 3 recomendado + justificación contextual en vivo."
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
            "“No inventes” solo sesga levemente hacia cautela.",
            "No elimina la generación probabilística.",
            "Una respuesta fluida puede sostenerse sobre base débil.",
            "Sin verificación externa, el error plausible pasa desapercibido.",
            "Si el costo del error es alto, exige doble verificación independiente."
        ],
        "panelTitle": "Riesgo operativo",
        "panelText": "La apariencia de seguridad no equivale a evidencia confiable.",
        "notes": "",
        "support": [
            {
                "title": "Senal de alarma",
                "text": "Respuesta muy segura sin limites ni incertidumbre explicita."
            },
            {
                "title": "Que pedir",
                "text": "Supuestos, nivel de certeza y puntos que requieren verificación externa."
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
        "notes": "",
        "cards6": [
            {
                "icon": "🎯",
                "color": "#3b82f6",
                "title": "Objetivo explícito",
                "text": "Define qué problema clínico-docente quieres resolver y con qué alcance."
            },
            {
                "icon": "📚",
                "color": "#10b981",
                "title": "Fuentes delimitadas",
                "text": "Entrega material base (guías, papers, apuntes) y evita respuesta desde vacío."
            },
            {
                "icon": "⚖️",
                "color": "#f59e0b",
                "title": "Pedir incertidumbre",
                "text": "Solicita supuestos, límites y nivel de certeza en cada recomendación."
            },
            {
                "icon": "🧪",
                "color": "#8b5cf6",
                "title": "Prueba de estrés",
                "text": "Pide contraejemplos, escenarios límite y errores frecuentes del output."
            },
            {
                "icon": "🧾",
                "color": "#0ea5e9",
                "title": "Formato verificable",
                "text": "Forzar tabla/checklist facilita auditoría y reduce ambigüedad."
            },
            {
                "icon": "✅",
                "color": "#16a34a",
                "title": "Verificación final",
                "text": "Cruce humano con fuente primaria antes de uso clínico o académico."
            }
        ]
    },
    {
        "id": "s13",
        "type": "table",
        "theme": "theme-tools",
        "section": "Apertura",
        "title": "Flujo de trabajo e inteligencia artificial",
        "subtitle": "¿Cómo  utilizar la IA para construir herramientas de estudio? ",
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
                "Limitado por el contexto de búsqueda",
                "Como fuente final"
            ],
            [
                "NotebookLM",
                "Corpus propio",
                "No infalible",
                "Como verdad única"
            ]
        ],
        "panelTitle": "Tesis clínica",
        "panelText": "La IA no reemplaza juicio clínico ni método científico; bien usada, los amplifica.",
        "notes": ""
    },
    {
        "id": "s25",
        "type": "quote",
        "theme": "theme-prompt",
        "section": "Prompting",
        "title": "Prompting = diseño de tarea",
        "subtitle": "Convertir una necesidad difusa en un encargo ejecutable y verificable.",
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
        "panelText": "El formato apropiado mejora la calidad de la respuesta de forma inmediata.  ",
        "notes": "",
        "support": [
            {
                "title": "Plantilla minima",
                "text": "Objetivo + audiencia + formato + alcance temporal."
            },
            {
                "title": "Ejemplo clínico",
                "text": "Prompt básico: \"Explícame ACV\". Mejorado: \"Para R1, resume ACV isquémico en 8 bullets, incluye 3 errores frecuentes y 4 banderas rojas\"."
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
        "panelText": "El esquema rol + contexto + entregable + criterios + restricciones permite control sobre la respuesta y da reproductibilidad de la misma.",
        "notes": "",
        "support": [
            {
                "title": "Ejemplo básico",
                "text": "“Explícame ACV hemorrágico.”"
            },
            {
                "title": "Ejemplo estructurado",
                "text": "“Actúa como neurólogo docente. Contexto: clase para R1. Tarea: resume ACV hemorrágico en tabla (fisiopatología, clínica, TAC inicial, manejo urgente, errores frecuentes). Formato: 8 filas máximo + 5 banderas rojas + 3 límites de certeza + qué verificar en guía AHA/ESO.”"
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
        "id": "s28",
        "type": "table",
        "theme": "theme-prompt",
        "section": "Nivel 3",
        "title": "Prompting arquitectónico: qué mejora realmente",
        "subtitle": "Permite control operativo",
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
        "id": "s32",
        "type": "table",
        "theme": "theme-arch",
        "section": "Apertura",
        "title": "Flujo de trabajo e inteligencia artificial",
        "subtitle": "¿Cómo  utilizar la IA para construir herramientas de estudio? ",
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
        "panelTitle": "Tesis clínica",
        "panelText": "La IA no reemplaza juicio clínico ni método científico; bien usada, los amplifica.",
        "notes": ""
    },
    {
        "id": "s30x",
        "type": "demo",
        "theme": "theme-arch",
        "section": "Ingeniería de contexto",
        "title": "Súper prompt clínico (plantilla maestra)",
        "subtitle": "Markdown para lectura humana + XML para control operativo y validación.",
        "notes": "Plantilla reusable de alto control"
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
        "id": "s14",
        "type": "usecase",
        "theme": "theme-tools",
        "section": "ChatGPT",
        "title": "ChatGPT: cuándo lo usaría",
        "subtitle": "Estructura, iteración y refinamiento de contenido clínico-docente.",
        "logos": [
            {
                "src": "chatgpt.png",
                "label": "ChatGPT"
            },
            {
                "src": "openai.png",
                "label": "OpenAI"
            }
        ],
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
        "logos": [
            {
                "src": "gemini.png",
                "label": "Gemini"
            },
            {
                "src": "google.png",
                "label": "Google"
            }
        ],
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
        "logos": [
            {
                "src": "perplexity.png",
                "label": "Perplexity"
            }
        ],
        "good": [
            "Rastreo rápido de literatura y tendencias.",
            "Ubica papers semilla y autores clave."
        ],
        "bad": [
            "Su límite principal es el contexto que se le da a la búsqueda."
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
        "logos": [
            {
                "src": "notebooklm.png",
                "label": "NotebookLM"
            },
            {
                "src": "google.png",
                "label": "Google"
            }
        ],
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
        "logos": [
            {
                "src": "claude.png",
                "label": "Claude"
            },
            {
                "src": "anthropic.png",
                "label": "Anthropic"
            }
        ],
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
            "No para prescripción automática.",
            "No para cerrar diferenciales sin revisar guías/fuente primaria.",
            "No para resolver casos inestables con datos incompletos."
        ],
        "panelTitle": "Principio",
        "panelText": "Excelente asistente académica para estructurar y acelerar; mala sustituta del razonamiento clínico y la responsabilidad médica.",
        "notes": "",
        "support": [
            {
                "title": "Contexto de riesgo alto",
                "text": "Déficit neurológico agudo, riesgo vital, terapias tiempo-dependientes o datos parciales."
            },
            {
                "title": "Uso responsable",
                "text": "IA como preanálisis: sugiere hipótesis, checklist y banderas; decisión final siempre humana."
            }
        ]
    },
    {
        "id": "s20",
        "type": "cards",
        "theme": "theme-med",
        "section": "Aplicación médica",
        "title": "Dónde sí aporta valor (casos concretos)",
        "subtitle": "Productividad cognitiva con control humano, trazabilidad y límites explícitos.",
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
        "id": "s06",
        "type": "pipeline",
        "theme": "theme-base",
        "section": "Ciclo de vida",
        "title": "Generación de algoritmos con IA\n",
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
                "s": "Benchmarks offline y robustez"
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
                "text": "Benchmark alto + mala integración y poca supervisión = abandono."
            },
            {
                "title": "Ejemplo positivo",
                "text": "Modelo suficiente + buen flujo + verificación humana = adopción."
            },
            {
                "title": "Lección clave",
                "text": "El valor clínico depende del sistema completo: modelo, interfaz, proceso y control."
            }
        ],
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
        "mapItems": [
            {
                "title": "Orquestación real",
                "text": "El salto no es solo responder mejor, sino coordinar pasos, herramientas y estados en un flujo completo."
            },
            {
                "title": "Observabilidad",
                "text": "Sin trazas de qué hizo, por qué lo hizo y con qué evidencia, el agente no es auditable clínicamente."
            },
            {
                "title": "Delegación selectiva",
                "text": "Conviene delegar ejecución mecánica; no delegar juicio diagnóstico ni decisiones irreversibles."
            },
            {
                "title": "Criterio de adopción",
                "text": "Úsalo cuando reduzca fricción operativa con riesgo acotado y puntos claros de intervención humana."
            }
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
        "id": "s33",
        "type": "cards",
        "theme": "theme-arch",
        "section": "Tecnologías de interfaz",
        "title": "Creación de APPS locales personalizadas",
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
                "label": "Prompt básico",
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
        "subtitle": "Uso responsable en medicina: **seguridad**, **privacidad** y **verificación**",
        "cards6": [
            {
                "icon": "⚠️",
                "color": "#cd3b3b",
                "title": "Confabulación probabilística",
                "text": "Puede inventar contenido **plausible** con tono convincente."
            },
            {
                "icon": "🎭",
                "color": "#e11d48",
                "title": "Falsa confianza",
                "text": "Fluidez no equivale a **veracidad**."
            },
            {
                "icon": "🧠",
                "color": "#f97316",
                "title": "Dependencia cognitiva",
                "text": "Delegar demasiado atrofia **criterio clínico**."
            },
            {
                "icon": "🔒",
                "color": "#dc2626",
                "title": "Privacidad",
                "text": "Nunca cargar **datos identificables** de pacientes."
            },
            {
                "icon": "✅",
                "color": "#0f9f74",
                "title": "Control mínimo",
                "text": "Exige **verificar**, documentar y trazar fuentes."
            },
            {
                "icon": "📌",
                "color": "#16a34a",
                "title": "Principio",
                "text": "Ningún prompt sustituye la **responsabilidad médica**."
            }
        ],
        "notes": ""
    },
    {
        "id": "s42",
        "type": "quote",
        "theme": "theme-risk",
        "section": "Frase crítica",
        "title": "La IA puede amplificar nuestras capacidades",
        "subtitle": "o atrofiarlas si delegas demasiado.",
        "caption": "Ningún prompt sustituye la verificación.",
        "notes": ""
    },
    {
        "id": "s43",
        "type": "final",
        "theme": "theme-close",
        "section": "Cierre",
        "title": "La IA no sustituye el pensamiento crítico",
        "subtitle": "Facilita procesos y permite una adquisición de   infomración curada",
        "chips": [
            "Diseñar tareas",
            "Contextualizar",
            "Verificar"
        ],
        "image": "final_ai_medicine.png",
        "small": "La herramienta no reemplaza el criterio; lo amplifica o lo deforma según cómo la uses.",
        "notes": "",
        "finalCards": [
            {
                "title": "Aplicación inmediata",
                "text": "Mañana mismo: elegir 1 tarea repetitiva y rediseñarla con contexto + verificación."
            },
            {
                "title": "Indicador de calidad",
                "text": "Si ahorra tiempo sin bajar rigor, el flujo está bien diseñado."
            }
        ]
    },
    {
        "id": "s44",
        "type": "question",
        "theme": "theme-close",
        "section": "Preguntas",
        "title": "Preguntas",
        "subtitle": "¡Hagamos un ejemplo en específico!",
        "notes": ""
    }
];

