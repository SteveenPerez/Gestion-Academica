# Sistema de Gestión Académica (Capa de Cliente)

Aplicación web frontend construida con HTML, CSS y JavaScript modular que consume una API REST simulada con `json-server`.

## Requisitos previos
- Node.js instalado

## Cómo ejecutar el proyecto
1. Clonar el repositorio e ingresar a la carpeta:
   ```bash
   git clone <URL_DE_TU_REPOSITORIO>
   cd gestion_academica
   ```
2. Instalar dependencias:
   ```bash
   npm install
   ```
3. Iniciar el servidor de pruebas en el puerto 3000:
   ```bash
   npx json-server --watch db.json --port 3000
   ```
4. Abrir `index.html` en el navegador (recomendado usar **Live Server** en VS Code).

## Evidencia de funcionamiento
![Evidencia de cliente y logs de json-server](img/evidencia.png)