from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models import models
from app.schemas import schemas
from app.core.security import hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["Autenticación"])

@router.post("/register", status_code=status.HTTP_201_CREATED)
def registrar_cliente(datos: schemas.ClienteRegistroCreate, db: Session = Depends(get_db)):
    if db.query(models.Usuario).filter(models.Usuario.correo == datos.correo).first():
        raise HTTPException(status_code=400, detail="El correo electrónico ya está registrado.")
    
    if db.query(models.Cliente).filter(models.Cliente.numero_documento == datos.numero_documento).first():
        raise HTTPException(status_code=400, detail="El número de documento ya existe.")

    rol_cliente = db.query(models.Rol).filter(models.Rol.nombre == "Cliente").first()
    if not rol_cliente:
        raise HTTPException(status_code=500, detail="Rol Cliente no configurado en la base de datos.")

    nuevo_usuario = models.Usuario(
        nombre=datos.nombre,
        apellido=datos.apellido,
        correo=datos.correo,
        password_hash=hash_password(datos.password),
        rol_id=rol_cliente.id,
        estado=True
    )
    db.add(nuevo_usuario)
    db.commit()
    db.refresh(nuevo_usuario)

    nuevo_cliente = models.Cliente(
        usuario_id=nuevo_usuario.id,
        tipo_documento=datos.tipo_documento,
        numero_documento=datos.numero_documento,
        direccion=datos.direccion,
        telefono=datos.telefono,
        acepta_datos=datos.acepta_datos
    )
    db.add(nuevo_cliente)
    db.commit()

    return {"mensaje": "Cliente registrado exitosamente en Bitnova", "usuario_id": nuevo_usuario.id}

@router.post("/login")
def login(credenciales: schemas.LoginRequest, db: Session = Depends(get_db)):
    usuario = db.query(models.Usuario).filter(models.Usuario.correo == credenciales.correo).first()
    
    if not usuario or not verify_password(credenciales.password, usuario.password_hash):
        raise HTTPException(status_code=401, detail="Correo o contraseña incorrectos.")
    
    if not usuario.estado:
        raise HTTPException(status_code=403, detail="Tu cuenta se encuentra inactiva. Contacta al administrador.")

    return {
        "mensaje": "Inicio de sesión exitoso",
        "usuario": {
            "id": usuario.id,
            "nombre": usuario.nombre,
            "apellido": usuario.apellido,
            "correo": usuario.correo,
            "rol": usuario.rol.nombre,
            "rol_id": usuario.rol_id
        }
    }

@router.post("/recover-password")
def recuperar_password(solicitud: schemas.RecoverPasswordRequest, db: Session = Depends(get_db)):
    usuario = db.query(models.Usuario).filter(models.Usuario.correo == solicitud.correo).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="No existe una cuenta asociada a este correo electrónico.")
    
    return {"mensaje": f"Se han enviado las instrucciones de recuperación a {solicitud.correo}."}
