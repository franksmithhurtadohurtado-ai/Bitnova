from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.connection import engine, Base, SessionLocal
from app.models import models
from app.core.security import hash_password
from app.routers import auth, admin, ecommerce

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Bitnova API - Productos y Servicios Tecnológicos", version="2.0.0")

# Con allow_credentials=True no conviene usar "*": define los orígenes del frontend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(ecommerce.router)


@app.on_event("startup")
def seed_data():
    db = SessionLocal()
    try:
        # ---------- Roles ----------
        if not db.query(models.Rol).first():
            roles = [
                models.Rol(nombre="Administrador", descripcion="Control total del sistema Bitnova"),
                models.Rol(nombre="Empleado", descripcion="Gestión de inventario y pedidos"),
                models.Rol(nombre="Cliente", descripcion="Comprador registrado"),
            ]
            db.add_all(roles)
            db.commit()

        # ---------- Usuario administrador ----------
        if not db.query(models.Usuario).filter(models.Usuario.correo == "admin@bitnova.com").first():
            rol_admin = db.query(models.Rol).filter(models.Rol.nombre == "Administrador").first()
            admin_user = models.Usuario(
                nombre="Admin",
                apellido="Bitnova",
                correo="admin@bitnova.com",
                password_hash=hash_password("Admin1234*"),
                rol_id=rol_admin.id,
                estado=True,
            )
            db.add(admin_user)
            db.commit()

        # ---------- Permisos ----------
        if not db.query(models.Permiso).first():
            permisos_iniciales = [
                models.Permiso(nombre="Ver Dashboard y Estadísticas", modulo="Dashboard"),
                models.Permiso(nombre="Crear y Editar Productos", modulo="Productos"),
                models.Permiso(nombre="Eliminar Productos", modulo="Productos"),
                models.Permiso(nombre="Gestionar Servicios", modulo="Servicios"),
                models.Permiso(nombre="Gestionar Pedidos", modulo="Pedidos"),
                models.Permiso(nombre="Gestionar Usuarios", modulo="Usuarios"),
                models.Permiso(nombre="Configurar Roles y Permisos", modulo="Seguridad"),
            ]
            db.add_all(permisos_iniciales)
            db.commit()

            rol_admin = db.query(models.Rol).filter(models.Rol.nombre == "Administrador").first()
            if rol_admin:
                rol_admin.permisos = db.query(models.Permiso).all()
                db.commit()

        # ---------- Categorías ----------
        if not db.query(models.Categoria).first():
            categorias = [
                models.Categoria(nombre="Laptops & PC", descripcion="Equipos portátiles y de escritorio"),
                models.Categoria(nombre="Periféricos Gaming", descripcion="Teclados, mouse y headsets"),
                models.Categoria(nombre="Componentes", descripcion="Tarjetas gráficas, procesadores y RAM"),
                models.Categoria(nombre="Monitores", descripcion="Pantallas de alta tasa de refresco"),
            ]
            db.add_all(categorias)
            db.commit()

        # ---------- Productos ----------
        if not db.query(models.Producto).first():
            cats = {c.nombre: c.id for c in db.query(models.Categoria).all()}
            img_base = "https://images.unsplash.com"  # dominio correcto para imágenes

            productos_iniciales = [
                models.Producto(
                    codigo_sku="BN-LAP-001",
                    nombre="ASUS ROG Strix G16",
                    marca="ASUS",
                    descripcion="Laptop gamer de alto rendimiento con refrigeración líquida.",
                    especificaciones="Intel Core i9-13980HX | RTX 4070 8GB | 32GB DDR5 | 1TB NVMe",
                    precio=7490000,
                    stock=8,
                    imagen_url=f"{img_base}/photo-1603302576837-37561b2e2302?w=800",
                    categoria_id=cats.get("Laptops & PC", 1),
                    estado=True,
                ),
                models.Producto(
                    codigo_sku="BN-PER-002",
                    nombre="Teclado Mecánico Logitech G Pro X",
                    marca="Logitech",
                    descripcion="Teclado compacto TKL con switches intercambiables y LIGHTSYNC RGB.",
                    especificaciones="Switches GX Blue Clicky | Cable desmontable | Formato 80%",
                    precio=580000,
                    stock=15,
                    imagen_url=f"{img_base}/photo-1595225476474-87563907a212?w=800",
                    categoria_id=cats.get("Periféricos Gaming", 2),
                    estado=True,
                ),
                models.Producto(
                    codigo_sku="BN-GPU-003",
                    nombre="NVIDIA GeForce RTX 4070 Ti Super",
                    marca="NVIDIA / MSI",
                    descripcion="Gráfica diseñada para jugar en 1440p y 4K con Ray Tracing y DLSS 3.5.",
                    especificaciones="16GB GDDR6X | Boost 2640 MHz | Triple Ventilador TORX 5.0",
                    precio=4150000,
                    stock=4,
                    imagen_url=f"{img_base}/photo-1591488320449-011701bb6704?w=800",
                    categoria_id=cats.get("Componentes", 3),
                    estado=True,
                ),
                models.Producto(
                    codigo_sku="BN-MON-004",
                    nombre='Monitor Curvo Samsung Odyssey G7 27"',
                    marca="Samsung",
                    descripcion="Panel QLED curvo 1000R ultrarrápido para eSports competitivos.",
                    especificaciones="2560x1440 QHD | 240Hz | 1ms GtG | G-Sync & FreeSync",
                    precio=2390000,
                    stock=6,
                    imagen_url=f"{img_base}/photo-1527443224154-c4a3942d3acf?w=800",
                    categoria_id=cats.get("Monitores", 4),
                    estado=True,
                ),
                models.Producto(
                    codigo_sku="BN-PER-005",
                    nombre="Mouse Logitech G Pro X Superlight 2",
                    marca="Logitech",
                    descripcion="Mouse inalámbrico ultraligero de grado profesional (60 gramos).",
                    especificaciones="Sensor HERO 2 32,000 DPI | 95h batería | Polling 4000Hz",
                    precio=690000,
                    stock=20,
                    imagen_url=f"{img_base}/photo-1527814050087-3793815479db?w=800",
                    categoria_id=cats.get("Periféricos Gaming", 2),
                    estado=True,
                ),
                models.Producto(
                    codigo_sku="BN-PER-006",
                    nombre="Headset HyperX Cloud Alpha Wireless",
                    marca="HyperX",
                    descripcion="Auriculares gaming inalámbricos con hasta 300 horas de batería.",
                    especificaciones="DTS Headphone:X Spatial Audio | Drivers Dual Chamber 50mm",
                    precio=750000,
                    stock=11,
                    imagen_url=f"{img_base}/photo-1618366712010-f4ae9c647dcb?w=800",
                    categoria_id=cats.get("Periféricos Gaming", 2),
                    estado=True,
                ),
            ]
            db.add_all(productos_iniciales)
            db.commit()

        # ---------- Servicios ----------
        if not db.query(models.Servicio).first():
            servicios_iniciales = [
                models.Servicio(
                    codigo_sku="SRV-ENS-001",
                    nombre="Ensamble Profesional de PC Gamer / Workstation",
                    descripcion="Armado técnico completo de tu computador con gestión profesional de cableado, configuración de BIOS y pruebas de estrés.",
                    caracteristicas="Instalación de componentes | Gestión de cables oculta | Actualización BIOS | Benchmark térmico 2h",
                    condiciones="El cliente suministra o adquiere los componentes en Bitnova. Tiempo de entrega: 24 a 48 horas hábiles.",
                    precio=180000,
                    estado=True,
                ),
                models.Servicio(
                    codigo_sku="SRV-MNT-002",
                    nombre="Mantenimiento Preventivo y Cambio de Pasta Térmica",
                    descripcion="Limpieza profunda para laptops y torres gaming, reduciendo temperaturas hasta 15°C.",
                    caracteristicas="Limpieza interna completa | Pasta térmica Arctic MX-6 | Limpieza de ventiladores y radiadores",
                    condiciones="Aplica para equipos de escritorio y portátiles. Garantía de 90 días sobre el servicio realizado.",
                    precio=95000,
                    estado=True,
                ),
                models.Servicio(
                    codigo_sku="SRV-RED-003",
                    nombre="Instalación y Configuración de Redes y Servidores",
                    descripcion="Diseño e implementación de cableado estructurado, routers empresariales y servidores locales.",
                    caracteristicas="Configuración VLAN/WiFi 6 | Optimización de latencia | Seguridad perimetral básica",
                    condiciones="Disponible en Bello y Área Metropolitana. Sujeto a visita técnica previa.",
                    precio=320000,
                    estado=True,
                ),
                models.Servicio(
                    codigo_sku="SRV-OPT-004",
                    nombre="Diagnóstico de Hardware y Optimización de Sistema",
                    descripcion="Detección de fallos en componentes, instalación limpia de sistema operativo y optimización.",
                    caracteristicas="Testeo de RAM, GPU y SSD | Instalación drivers oficiales | Optimización de arranque",
                    condiciones="Si el cliente realiza la reparación con Bitnova, el diagnóstico se abona al total.",
                    precio=65000,
                    estado=True,
                ),
            ]
            db.add_all(servicios_iniciales)
            db.commit()
    finally:
        db.close()


@app.get("/")
def root():
    return {"mensaje": "API de Bitnova lista", "swagger": "/docs"}