# Sistema Automotriz — Pruebas Automatizadas con Selenium

Suite de pruebas automatizadas End-to-End (E2E) desarrollada con **JavaScript (Node.js)**, **Selenium WebDriver**, **Mocha** y **Mochawesome** sobre la aplicación web **Sistema Automotriz - Gestión de Clientes**.

## Requisitos Previos

- [Node.js](https://nodejs.org/) (v18 o superior; probado en v24.21.0)
- [Google Chrome](https://www.google.com/chrome/) instalado

## Instalación

```bash
npm install
```

## Ejecución de Pruebas

```bash
npm test
```

Al finalizar la ejecución:
- El **reporte HTML** se genera en `reports/reporte-pruebas.html`.
- Las **capturas de pantalla automáticas** de cada escenario se guardan en `reports/screenshots/`.

## Estructura del Proyecto

```text
├── index.html                        # Aplicación web base (Login + CRUD Clientes)
├── app.js                            # Lógica de negocio y validaciones
├── styles.css                        # Estilos de la aplicación
├── package.json                      # Dependencias y script de ejecución
├── reports/
│   ├── reporte-pruebas.html          # Reporte HTML generado por Mochawesome
│   └── screenshots/                  # Capturas automáticas por escenario
└── tests/
    ├── helpers/
    │   └── testSetup.js              # Servidor HTTP local, WebDriver Chrome y utilidades
    ├── 01_login.spec.js              # HU-01: Inicio de Sesión
    ├── 02_buscar_cliente.spec.js     # HU-02: Buscar y Consultar Cliente (Read)
    ├── 03_crear_cliente.spec.js      # HU-03: Registrar Nuevo Cliente (Create)
    ├── 04_editar_cliente.spec.js     # HU-04: Editar Cliente Existente (Update)
    └── 05_desactivar_cliente.spec.js # HU-05: Desactivar y Reactivar Cliente (Delete)
```

## Cobertura de Pruebas

Cada historia de usuario incluye los 3 tipos de prueba requeridos:
- **Camino feliz** (flujo exitoso)
- **Prueba negativa** (validación de errores / bloqueos)
- **Prueba de límites** (longitudes máximas y cancelación en límite de flujo)
