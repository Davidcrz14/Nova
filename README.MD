# 📌 Proyecto: Terminal Moderna para Windows con Electron

## Objetivo
Crear una **terminal moderna para Windows** inspirada en Warp, utilizando **Electron**, **Node.js** y **xterm.js**, con una interfaz atractiva y funcionalidades inteligentes.

## Características principales
- **Motor de terminal** basado en `node-pty` para interactuar con la API **Windows ConPTY**.
- **Frontend moderno** con React + TailwindCSS.
- **Renderizado de terminal** con xterm.js.
- **Agrupación visual de comandos** (bloques) para facilitar lectura y copia.
- **Historial enriquecido** con fecha, hora, directorio y salida.
- **Búsqueda en la salida** de la terminal.
- **Integración opcional con IA** (API de OpenAI o modelos locales) para autocompletado y explicación de comandos.

## Tecnologías
- **Electron**: Contenedor de la aplicación.
- **Node.js**: Lógica principal y conexión con ConPTY vía `node-pty`.
- **React + TailwindCSS**: UI moderna y responsiva.
- **xterm.js**: Renderizado del texto de la terminal.
- **SQLite**: Almacenamiento del historial de comandos.
- **WebSockets / IPC**: Comunicación en tiempo real entre frontend y backend.

## Arquitectura simplificada
