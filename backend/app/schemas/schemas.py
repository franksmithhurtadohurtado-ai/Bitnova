import re
from pydantic import BaseModel, EmailStr, field_validator, model_validator
from typing import Optional, List

class ClienteRegistroCreate(BaseModel):
    nombre: str
    apellido: str
    tipo_documento: str
    numero_documento: str
    direccion: str
    telefono: str
    correo: EmailStr
    password: str
    confirm_password: str
    acepta_datos: bool

    @field_validator("acepta_datos")
    @classmethod
    def validar_tratamiento_datos(cls, v):
        if not v:
            raise ValueError("Debe aceptar la política de tratamiento de datos personales.")
        return v

    @model_validator(mode="after")
    def validar_seguridad_password(self):
        pwd = self.password
        if pwd != self.confirm_password:
            raise ValueError("Las contraseñas no coinciden.")
        if len(pwd) < 10:
            raise ValueError("La contraseña debe tener al menos 10 caracteres.")
        if not re.search(r"[A-Z]", pwd):
            raise ValueError("La contraseña debe contener al menos una letra mayúscula.")
        if not re.search(r"[a-z]", pwd):
            raise ValueError("La contraseña debe contener al menos una letra minúscula.")
        if not re.search(r"\d", pwd):
            raise ValueError("La contraseña debe contener al menos un número.")
        if not re.search(r"[!@#$%^&*(),.?\":{}|<>_\-+=\[\]\\;/`~]", pwd):
            raise ValueError("La contraseña debe contener al menos un carácter especial.")
        if self.nombre.lower().strip() in pwd.lower() or self.apellido.lower().strip() in pwd.lower():
            raise ValueError("La contraseña no puede contener tu nombre ni tu apellido.")
        return self

class LoginRequest(BaseModel):
    correo: EmailStr
    password: str

class RecoverPasswordRequest(BaseModel):
    correo: EmailStr

class UsuarioUpdate(BaseModel):
    nombre: Optional[str] = None
    apellido: Optional[str] = None
    correo: Optional[EmailStr] = None
    rol_id: Optional[int] = None
    estado: Optional[bool] = None
    password: Optional[str] = None

    @field_validator("password")
    @classmethod
    def validar_nueva_password(cls, v):
        if v is not None and v.strip() != "":
            if len(v) < 8:
                raise ValueError("La nueva contraseña debe tener al menos 8 caracteres.")
        return v

class ProductoBase(BaseModel):
    codigo_sku: str
    nombre: str
    marca: str
    descripcion: Optional[str] = ""
    especificaciones: Optional[str] = ""
    precio: float
    stock: int
    imagen_url: Optional[str] = ""
    categoria_id: int
    estado: bool = True

class ProductoCreate(ProductoBase):
    pass

class ProductoUpdate(BaseModel):
    nombre: Optional[str] = None
    marca: Optional[str] = None
    descripcion: Optional[str] = None
    especificaciones: Optional[str] = None
    precio: Optional[float] = None
    stock: Optional[int] = None
    imagen_url: Optional[str] = None
    categoria_id: Optional[int] = None
    estado: Optional[bool] = None

class ServicioCreate(BaseModel):
    codigo_sku: str
    nombre: str
    descripcion: str
    caracteristicas: Optional[str] = ""
    condiciones: Optional[str] = ""
    precio: float
    imagen_url: Optional[str] = ""
    estado: bool = True

class ServicioUpdate(BaseModel):
    nombre: Optional[str] = None
    descripcion: Optional[str] = None
    caracteristicas: Optional[str] = None
    condiciones: Optional[str] = None
    precio: Optional[float] = None
    imagen_url: Optional[str] = None
    estado: Optional[bool] = None

class ItemCheckoutCreate(BaseModel):
    id: int
    tipo_item: str  # "producto" | "servicio"
    cantidad: int

class PedidoCreate(BaseModel):
    usuario_id: Optional[int] = None
    nombre_cliente: str
    correo_cliente: EmailStr
    telefono_contacto: str
    direccion_entrega: str
    ciudad: str
    departamento: str
    costo_envio: float = 15000.0
    items: List[ItemCheckoutCreate]

class PedidoEstadoUpdate(BaseModel):
    estado_pedido: str

class IniciarPagoRequest(BaseModel):
    pedido_id: int
    metodo_pago: str = "CARD"

class SimularRespuestaPagoRequest(BaseModel):
    referencia_pago: str
    estado_transaccion: str  # "Aprobada" | "Rechazada" | "Pendiente" | "Cancelada"

class ChatbotMensajeRequest(BaseModel):
    mensaje: str
    usuario_id: Optional[int] = None
