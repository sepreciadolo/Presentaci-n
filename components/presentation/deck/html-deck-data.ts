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
        "author": "Sebastian Preciado López-Neurología Clínica",
        "image": "cover_ai_medicine.png",
        "notes": ""
    },
    {
        "id": "s01b",
        "type": "demo",
        "theme": "theme-open",
        "section": "Apertura",
        "title": "Scrollytelling: vía visual y flujo de IA",
        "subtitle": "Controla el avance con scroll o slider para explicar procesos complejos en vivo.",
        "blocks": [
            {
                "label": "Retina a corteza",
                "text": "La señal se traza paso a paso hasta el lóbulo occipital."
            },
            {
                "label": "Input a output",
                "text": "El mismo patrón explica cómo fluye información en un modelo."
            },
            {
                "label": "Ritmo humano",
                "text": "El expositor controla velocidad y foco según la audiencia."
            }
        ],
        "notes": ""
    },
    {
        "id": "s02",
        "type": "split",
        "theme": "theme-open",
        "section": "Apertura",
        "title": "La discusión clínica ya cambió",
        "subtitle": "Usar IA con método > usar IA sin criterio.",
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
                "title": "Decisión práctica",
                "text": "Definir tarea y formato antes de abrir la herramienta."
            }
        ]
    },
    {
        "id": "s04b",
        "type": "cards",
        "theme": "theme-base",
        "section": "Fundamentos",
        "title": "Glosario y términos clave",
        "subtitle": "Conceptos base para usar LLMs con criterio clínico.",
        "cards6": [
            {
                "icon": "🧩",
                "color": "#2563eb",
                "title": "Aplicación vs modelo",
                "text": "La app es la puerta; el modelo es el motor."
            },
            {
                "icon": "🔤",
                "color": "#0f9f74",
                "title": "Tokens y predicción",
                "text": "Predice el siguiente token según patrones de lenguaje."
            },
            {
                "icon": "⚙️",
                "color": "#f59e0b",
                "title": "Parámetros",
                "text": "Más parámetros, más capacidad para patrones complejos."
            },
            {
                "icon": "🧠",
                "color": "#7c3aed",
                "title": "Ventana de contexto",
                "text": "Memoria de trabajo de la conversación actual."
            },
            {
                "icon": "🧮",
                "color": "#db2777",
                "title": "Razonamiento",
                "text": "Más lento, pero mejor en lógica y tareas multietapa."
            },
            {
                "icon": "🎛️",
                "color": "#0891b2",
                "title": "Multimodal",
                "text": "Puede procesar texto, código, imagen y voz."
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
                "text": "En temas clínicos, corroborar en guía o paper original."
            }
        ]
    },
    {
        "id": "s08b",
        "type": "demo",
        "theme": "theme-base",
        "section": "Fundamentos",
        "title": "Perceptrón y capas de una red neuronal (3D)",
        "subtitle": "Interacción real: rota con el mouse y avanza capas con la flecha derecha.",
        "blocks": [
            {
                "label": "Entrada",
                "text": "Variables clínicas iniciales (síntomas, tiempo, contexto)."
            },
            {
                "label": "Capas ocultas",
                "text": "Combinan patrones y pesos para extraer señales útiles."
            },
            {
                "label": "Salida",
                "text": "Probabilidad o clase final que luego debe validarse."
            }
        ],
        "notes": ""
    },
    {
        "id": "s08c",
        "type": "demo",
        "theme": "theme-arch",
        "section": "Fundamentos",
        "title": "Flujo Transformer: drag and drop en vivo",
        "subtitle": "Arrastra bloques para ordenar el pipeline y visualizar conexiones correctas.",
        "blocks": [
            {
                "label": "Objetivo",
                "text": "Explicar arquitectura sin diagramas rígidos tipo PowerPoint."
            },
            {
                "label": "Interacción",
                "text": "La audiencia puede participar en el orden del flujo."
            },
            {
                "label": "Feedback",
                "text": "El sistema marca conexiones correctas e incorrectas en tiempo real."
            }
        ],
        "notes": ""
    },
    {
        "id": "s08d",
        "type": "demo",
        "theme": "theme-arch",
        "section": "Fundamentos",
        "title": "Grafo de red: activación visible por pesos",
        "subtitle": "Ajusta señal y umbral para ver cómo cambia la ruta activa entre capas.",
        "blocks": [
            {
                "label": "Nodos vivos",
                "text": "Cada nodo refleja su nivel de activación en tiempo real."
            },
            {
                "label": "Conexiones activas",
                "text": "Los enlaces iluminados representan el flujo dominante."
            },
            {
                "label": "Lectura clínica",
                "text": "Útil para explicar incertidumbre y dependencia del contexto."
            }
        ],
        "notes": ""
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
        "id": "s18",
        "type": "usecase",
        "theme": "theme-tools",
        "section": "Claude y código",
        "title": "Claude y herramientas de código",
        "subtitle": "Redacción larga + automatización pequeña de alto valor.",
        "good": [
            "Muy sólido en redacción extensa.",
            "Fuerte para herramientas locales."
        ],
        "bad": [
            "Pierde foco si el brief es ambiguo."
        ],
        "cases": [
            "Handout docente con estilo homogéneo.",
            "Mini app de diferencial neurológico en HTML.",
            "Script para banco de preguntas desde apuntes."
        ],
        "promptSimple": "Redacta un handout de 1 página sobre status epiléptico: definición, algoritmo inicial y errores frecuentes.",
        "promptPro": "Construye una mini app local (HTML/CSS/JS) para diferencial de debilidad aguda con inputs clínicos, checklist priorizada, advertencias y bloque “no sustituye evaluación clínica”.",
        "whenNot": "No usar si no están definidos input, output, restricciones y criterio de calidad.",
        "notes": ""
    },
    {
        "id": "s20",
        "type": "cards",
        "theme": "theme-med",
        "section": "Aplicación médica",
        "title": "Dónde sí aporta valor (casos concretos)",
        "subtitle": "Productividad cognitiva con control humano.",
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
                "text": "IA como apoyo académico o preanálisis, no como árbitro final."
            }
        ]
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
        "subtitle": "¿Qué parte de este flujo vas a implementar primero?",
        "notes": ""
    }
];
