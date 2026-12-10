# Bitnova — Plataforma E-Commerce de Productos y Servicios Tecnológicos

Plataforma web integral desarrollada con **React, Vite y Tailwind CSS** en la interfaz visual, **Python, FastAPI y SQLAlchemy** en el servidor, y **PostgreSQL en Neon** como base de datos en la nube.

---

## Funcionalidades Principales
* **Catálogo de Productos y Servicios Tecnológicos:** Búsqueda en tiempo real, filtros por categoría, vista detallada de cada artículo y contratación de servicios técnicos especializados.
* **Carrito de Compras Persistente:** Gestión de cantidades validada contra el inventario disponible y cálculo automático de subtotal, envío y total.
* **Proceso de Compra y Pasarela de Pagos (Wompi):** Generación de órdenes con firma de integridad y simulación de los estados de transacción (Aprobada, Rechazada, Pendiente y Cancelada).
* **Asistente Virtual Integrado (NovaBot) y WhatsApp:** Menú desplegable de atención con consultas en vivo sobre catálogo, tarifas, horarios, ubicación en Bello y rastreo de pedidos por código.
* **Panel Administrativo y Control por Roles:** Panel con métricas en tiempo real, gestión completa de productos, servicios, historial de pedidos y pagos, usuarios y configuración de roles y permisos.

---

## Estructura del Proyecto
```text
Bitnova/
├── backend/                  # Servidor en FastAPI, modelos, esquemas y rutas
│   ├── app/
│   │   ├── core/             # Seguridad y encriptación de contraseñas
│   │   ├── database/         # Conexión a PostgreSQL en Neon
│   │   ├── models/           # Modelos relacionales de la base de datos
│   │   ├── routers/          # Rutas de autenticación, administración y tienda
│   │   ├── schemas/          # Validaciones de entrada y salida de datos
│   │   └── main.py           # Punto de entrada y carga de datos iniciales
│   ├── .env.example          # Plantilla de variables de entorno
│   └── requirements.txt      # Dependencias de Python
├── frontend/                 # Aplicación visual en React + Tailwind CSS
│   ├── src/
│   │   ├── components/       # Barra de navegación, carrito, menú flotante y pie
│   │   ├── hooks/            # Hooks personalizados (API, carrito, productos)
│   │   ├── pages/            # Inicio, productos, servicios, pago, pedidos y admin
│   │   └── App.jsx           # Configuración de rutas y protección por roles
│   └── .env.example          # Plantilla de dirección de la API
├── docs/                     # Script SQL y Modelo Entidad-Relación (MER)
└── README.md                 # Documentación del proyecto
```

---

## Instalación y Ejecución Local

### 1. Servidor (Backend)
```bash
cd backend
python -m venv venv
venv\Scripts\activate
python -m pip install -r requirements.txt
# Crear el archivo .env a partir de .env.example con la cadena de conexión de Neon
python -m uvicorn app.main:app --reload
```

### 2. Interfaz Visual (Frontend)
```bash
cd frontend
npm install
npm run dev
```

---

## Enlaces en Producción (Render)
* **Servidor API y Documentación:** `https://onrender.com`
* **Aplicación Web:** `https://onrender.com` *(reemplaza por tu enlace visual si es distinto)*

---

## Credenciales de Prueba
* **Rol Administrador:** `admin@bitnova.com` / `Admin1234*`
