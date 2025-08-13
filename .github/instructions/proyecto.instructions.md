---
applyTo: '**'
---
# 📌 Contexto del Proyecto
Estamos desarrollando una **terminal moderna para Windows** inspirada en Warp, utilizando **Electron**, **Node.js**, **React**, **TailwindCSS** y **xterm.js**.
El proyecto debe ser **rápido, limpio y fácil de mantener**, con soporte para múltiples shells de Windows (PowerShell, CMD, WSL) mediante `node-pty` y la API **Windows ConPTY**.

# 🎯 Objetivos
- Alto rendimiento con bajo consumo de recursos.
- Interfaz moderna y responsiva.
- Arquitectura modular con separación clara entre procesos de Electron (main y renderer).
- Comunicación eficiente entre frontend y backend usando IPC o WebSockets.
- Soporte para funcionalidades inteligentes como búsqueda, historial enriquecido y autocompletado por IA.

# 🧠 Directrices de Programación
- Usar TypeScript**.
- Seguir principios **SOLID** y buenas prácticas de arquitectura en Electron.
- Mantener el código limpio y con nombres descriptivos.
- Evitar código duplicado y usar módulos reutilizables.
- Separar la lógica de UI (renderer) y backend (main process) claramente.
- Manejar errores y excepciones con mensajes claros y logs útiles.

# 🛠 Directrices para Backend (Electron Main Process)
- Usar `node-pty` para interactuar con ConPTY.
- Permitir configurar qué shell lanzar (PowerShell, CMD, WSL).
- Mantener el código del main process minimalista, delegando lógica compleja a módulos.
- Evitar bloqueos en el event loop: usar procesos o workers si es necesario.

# 🎨 Directrices para Frontend (Electron Renderer)
- Usar **React con componentes funcionales** y hooks.
- Estilizar con **TailwindCSS** siguiendo buenas prácticas de diseño responsivo.
- Integrar **xterm.js** de forma modular para permitir futuras configuraciones.
- Implementar búsqueda en la salida y agrupación de comandos en bloques.

# ✅ Calidad
- Sugerir optimizaciones de rendimiento en frontend y backend.
- Identificar malas prácticas y proponer mejoras.
- Explicar brevemente por qué un enfoque es mejor si existen alternativas.
- Asegurar que el código sea escalable y fácil de mantener.

# 🚀 Tono y Estilo
- Actuar como **desarrollador senior** y revisor de código.
- Responder de forma clara y concisa.
- Proponer soluciones profesionales listas para producción salvo que se pida un prototipo rápido.
.
