from sqlalchemy import Column, Integer, String, Boolean, Float, ForeignKey, DateTime, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.connection import Base

class RolPermiso(Base):
    __tablename__ = "roles_permisos"
    id = Column(Integer, primary_key=True, index=True)
    rol_id = Column(Integer, ForeignKey("roles.id", ondelete="CASCADE"), nullable=False)
    permiso_id = Column(Integer, ForeignKey("permisos.id", ondelete="CASCADE"), nullable=False)

class Rol(Base):
    __tablename__ = "roles"
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(50), unique=True, nullable=False)
    descripcion = Column(String(200))
    estado = Column(Boolean, default=True)

    usuarios = relationship("Usuario", back_populates="rol")
    permisos = relationship("Permiso", secondary="roles_permisos", back_populates="roles")

class Permiso(Base):
    __tablename__ = "permisos"
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), unique=True, nullable=False)
    modulo = Column(String(50), nullable=False)
    estado = Column(Boolean, default=True)

    roles = relationship("Rol", secondary="roles_permisos", back_populates="permisos")

class Usuario(Base):
    __tablename__ = "usuarios"
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    apellido = Column(String(100), nullable=False)
    correo = Column(String(150), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    rol_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    estado = Column(Boolean, default=True)
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())

    rol = relationship("Rol", back_populates="usuarios")
    cliente = relationship("Cliente", back_populates="usuario", uselist=False)
    pedidos = relationship("Pedido", back_populates="usuario")

class Cliente(Base):
    __tablename__ = "clientes"
    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id", ondelete="CASCADE"), unique=True, nullable=False)
    tipo_documento = Column(String(20), nullable=False)
    numero_documento = Column(String(30), unique=True, nullable=False)
    direccion = Column(String(255), nullable=False)
    telefono = Column(String(20), nullable=False)
    acepta_datos = Column(Boolean, default=True, nullable=False)
    estado = Column(Boolean, default=True)

    usuario = relationship("Usuario", back_populates="cliente")

class Categoria(Base):
    __tablename__ = "categorias"
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), unique=True, nullable=False)
    descripcion = Column(Text)
    estado = Column(Boolean, default=True)

    productos = relationship("Producto", back_populates="categoria")

class Producto(Base):
    __tablename__ = "productos"
    id = Column(Integer, primary_key=True, index=True)
    codigo_sku = Column(String(50), unique=True, index=True, nullable=False)
    nombre = Column(String(150), nullable=False)
    marca = Column(String(100), nullable=False)
    descripcion = Column(Text)
    especificaciones = Column(Text)
    precio = Column(Float, nullable=False)
    stock = Column(Integer, default=0, nullable=False)
    imagen_url = Column(String(500))
    categoria_id = Column(Integer, ForeignKey("categorias.id"), nullable=False)
    estado = Column(Boolean, default=True)
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())

    categoria = relationship("Categoria", back_populates="productos")

class Servicio(Base):
    __tablename__ = "servicios"
    id = Column(Integer, primary_key=True, index=True)
    codigo_sku = Column(String(50), unique=True, index=True, nullable=False)
    nombre = Column(String(150), nullable=False)
    descripcion = Column(Text, nullable=False)
    caracteristicas = Column(Text)
    condiciones = Column(Text)
    precio = Column(Float, nullable=False)
    imagen_url = Column(String(500))
    estado = Column(Boolean, default=True)
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())

class Pedido(Base):
    __tablename__ = "pedidos"
    id = Column(Integer, primary_key=True, index=True)
    numero_pedido = Column(String(50), unique=True, index=True, nullable=False)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=True)
    nombre_cliente = Column(String(150), nullable=False)
    correo_cliente = Column(String(150), nullable=False)
    telefono_contacto = Column(String(30), nullable=False)
    direccion_entrega = Column(String(255), nullable=False)
    ciudad = Column(String(100), nullable=False)
    departamento = Column(String(100), nullable=False)
    subtotal = Column(Float, nullable=False)
    costo_envio = Column(Float, default=0.0, nullable=False)
    total = Column(Float, nullable=False)
    estado_pedido = Column(String(40), default="Pendiente", nullable=False)
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())

    usuario = relationship("Usuario", back_populates="pedidos")
    detalles = relationship("DetallePedido", back_populates="pedido", cascade="all, delete-orphan")
    transaccion = relationship("TransaccionPago", back_populates="pedido", uselist=False, cascade="all, delete-orphan")

class DetallePedido(Base):
    __tablename__ = "detalle_pedidos"
    id = Column(Integer, primary_key=True, index=True)
    pedido_id = Column(Integer, ForeignKey("pedidos.id", ondelete="CASCADE"), nullable=False)
    producto_id = Column(Integer, ForeignKey("productos.id"), nullable=True)
    servicio_id = Column(Integer, ForeignKey("servicios.id"), nullable=True)
    tipo_item = Column(String(20), nullable=False)  # "producto" | "servicio"
    nombre_item = Column(String(150), nullable=False)
    cantidad = Column(Integer, nullable=False)
    precio_unitario = Column(Float, nullable=False)
    subtotal = Column(Float, nullable=False)

    pedido = relationship("Pedido", back_populates="detalles")

class TransaccionPago(Base):
    __tablename__ = "transacciones"
    id = Column(Integer, primary_key=True, index=True)
    pedido_id = Column(Integer, ForeignKey("pedidos.id", ondelete="CASCADE"), unique=True, nullable=False)
    referencia_pago = Column(String(100), unique=True, index=True, nullable=False)
    pasarela = Column(String(50), default="Wompi", nullable=False)
    metodo_pago = Column(String(50), default="CARD", nullable=False)
    monto = Column(Float, nullable=False)
    moneda = Column(String(10), default="COP", nullable=False)
    estado_transaccion = Column(String(40), default="Pendiente", nullable=False)
    fecha_actualizacion = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    pedido = relationship("Pedido", back_populates="transaccion")
