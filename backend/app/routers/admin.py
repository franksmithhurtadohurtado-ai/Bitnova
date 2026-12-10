from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List
from app.database.connection import get_db
from app.models import models
from app.schemas import schemas
from app.core.security import hash_password

router = APIRouter(prefix="/api", tags=["Administración y Catálogo"])

class RolCreate(BaseModel):
    nombre: str
    descripcion: str = ""

class AsignarPermisosRequest(BaseModel):
    permisos_ids: List[int]

# --- PRODUCTOS ---
@router.get("/productos")
def listar_productos(db: Session = Depends(get_db)):
    productos = db.query(models.Producto).all()
    return [
        {
            "id": p.id,
            "codigo_sku": p.codigo_sku,
            "nombre": p.nombre,
            "marca": p.marca,
            "descripcion": p.descripcion,
            "especificaciones": p.especificaciones,
            "precio": p.precio,
            "stock": p.stock,
            "imagen_url": p.imagen_url,
            "categoria_id": p.categoria_id,
            "categoria_nombre": p.categoria.nombre if p.categoria else "Sin categoría",
            "estado": p.estado
        } for p in productos
    ]

@router.post("/productos", status_code=status.HTTP_201_CREATED)
def crear_producto(prod: schemas.ProductoCreate, db: Session = Depends(get_db)):
    if db.query(models.Producto).filter(models.Producto.codigo_sku == prod.codigo_sku).first():
        raise HTTPException(status_code=400, detail="El código SKU ya existe.")
    nuevo = models.Producto(**prod.model_dump())
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return {"mensaje": "Producto creado", "id": nuevo.id}

@router.put("/productos/{producto_id}")
def actualizar_producto(producto_id: int, datos: schemas.ProductoUpdate, db: Session = Depends(get_db)):
    producto = db.query(models.Producto).filter(models.Producto.id == producto_id).first()
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    for key, value in datos.model_dump(exclude_unset=True).items():
        setattr(producto, key, value)
    db.commit()
    return {"mensaje": "Producto actualizado correctamente"}

@router.delete("/productos/{producto_id}")
def eliminar_producto(producto_id: int, db: Session = Depends(get_db)):
    producto = db.query(models.Producto).filter(models.Producto.id == producto_id).first()
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    db.delete(producto)
    db.commit()
    return {"mensaje": "Producto eliminado"}

# --- USUARIOS ---
@router.get("/usuarios")
def listar_usuarios(db: Session = Depends(get_db)):
    usuarios = db.query(models.Usuario).all()
    return [
        {
            "id": u.id,
            "nombre": u.nombre,
            "apellido": u.apellido,
            "correo": u.correo,
            "rol": u.rol.nombre,
            "rol_id": u.rol_id,
            "estado": u.estado
        } for u in usuarios
    ]

@router.put("/usuarios/{usuario_id}")
def actualizar_usuario(usuario_id: int, datos: schemas.UsuarioUpdate, db: Session = Depends(get_db)):
    usuario = db.query(models.Usuario).filter(models.Usuario.id == usuario_id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    campos = datos.model_dump(exclude_unset=True)

    if "correo" in campos and campos["correo"] != usuario.correo:
        existe = db.query(models.Usuario).filter(models.Usuario.correo == campos["correo"]).first()
        if existe:
            raise HTTPException(status_code=400, detail="Ese correo electrónico ya está en uso.")

    nueva_password = campos.pop("password", None)
    if nueva_password and nueva_password.strip():
        usuario.password_hash = hash_password(nueva_password.strip())

    for key, value in campos.items():
        setattr(usuario, key, value)

    db.commit()
    return {"mensaje": "Usuario actualizado correctamente"}

@router.delete("/usuarios/{usuario_id}")
def eliminar_usuario(usuario_id: int, db: Session = Depends(get_db)):
    usuario = db.query(models.Usuario).filter(models.Usuario.id == usuario_id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    # Eliminar perfil de cliente asociado si existe para evitar error de llave foránea
    cliente = db.query(models.Cliente).filter(models.Cliente.usuario_id == usuario_id).first()
    if cliente:
        db.delete(cliente)

    db.delete(usuario)
    db.commit()
    return {"mensaje": "Usuario eliminado"}


# --- ROLES Y PERMISOS ---
@router.get("/roles")
def listar_roles(db: Session = Depends(get_db)):
    roles = db.query(models.Rol).all()
    return [
        {
            "id": r.id,
            "nombre": r.nombre,
            "descripcion": r.descripcion,
            "estado": r.estado,
            "permisos_ids": [p.id for p in r.permisos]
        } for r in roles
    ]

@router.post("/roles", status_code=status.HTTP_201_CREATED)
def crear_rol(rol: RolCreate, db: Session = Depends(get_db)):
    if db.query(models.Rol).filter(models.Rol.nombre == rol.nombre).first():
        raise HTTPException(status_code=400, detail="Ese rol ya existe.")
    nuevo = models.Rol(nombre=rol.nombre, descripcion=rol.descripcion, estado=True)
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return {"mensaje": "Rol creado", "id": nuevo.id}

@router.get("/permisos")
def listar_permisos(db: Session = Depends(get_db)):
    return db.query(models.Permiso).all()

@router.put("/roles/{rol_id}/permisos")
def asignar_permisos_a_rol(rol_id: int, datos: AsignarPermisosRequest, db: Session = Depends(get_db)):
    rol = db.query(models.Rol).filter(models.Rol.id == rol_id).first()
    if not rol:
        raise HTTPException(status_code=404, detail="Rol no encontrado")
    permisos = db.query(models.Permiso).filter(models.Permiso.id.in_(datos.permisos_ids)).all()
    rol.permisos = permisos
    db.commit()
    return {"mensaje": f"Permisos actualizados para el rol {rol.nombre}"}

@router.get("/categorias")
def listar_categorias(db: Session = Depends(get_db)):
    return db.query(models.Categoria).all()
