import os
import re
import hashlib
import hmac
import unicodedata
import uuid
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models import models
from app.schemas import schemas

router = APIRouter(prefix="/api", tags=["E-Commerce, Pagos y Chatbot"])

ESTADOS_PEDIDO = {"Pendiente", "Procesando", "Enviado", "Entregado", "Cancelado"}  # ajusta a los tuyos
ESTADOS_TX = {"Pendiente", "Aprobada", "Rechazada", "Cancelada"}


# ============================================================
# UTILIDADES
# ============================================================
def restaurar_stock(pedido: models.Pedido, db: Session) -> None:
    """Devuelve al inventario los productos de un pedido cancelado."""
    for det in pedido.detalles:
        if det.tipo_item == "producto" and det.producto_id:
            prod = db.query(models.Producto).filter(models.Producto.id == det.producto_id).first()
            if prod:
                prod.stock += det.cantidad


def normalizar(texto: str) -> str:
    """Minúsculas y sin tildes: 'Ubicación' -> 'ubicacion'."""
    texto = unicodedata.normalize("NFD", texto.lower())
    return "".join(c for c in texto if unicodedata.category(c) != "Mn").strip()


def contiene(texto: str, palabras: list[str]) -> bool:
    """Coincide al inicio de palabra (evita que 'hola' active con 'chola')."""
    return any(re.search(rf"\b{re.escape(p)}", texto) for p in palabras)


# ============================================================
# 1. SERVICIOS TECNOLÓGICOS
# ============================================================
@router.get("/servicios")
def listar_servicios(solo_activos: bool = False, db: Session = Depends(get_db)):
    q = db.query(models.Servicio)
    if solo_activos:
        q = q.filter(models.Servicio.estado.is_(True))
    return q.all()


@router.get("/servicios/{servicio_id}")
def detalle_servicio(servicio_id: int, db: Session = Depends(get_db)):
    servicio = db.query(models.Servicio).filter(models.Servicio.id == servicio_id).first()
    if not servicio:
        raise HTTPException(status_code=404, detail="Servicio no encontrado")
    return servicio


@router.post("/servicios", status_code=status.HTTP_201_CREATED)
def crear_servicio(datos: schemas.ServicioCreate, db: Session = Depends(get_db)):
    if db.query(models.Servicio).filter(models.Servicio.codigo_sku == datos.codigo_sku).first():
        raise HTTPException(status_code=400, detail="El código SKU del servicio ya existe.")
    nuevo = models.Servicio(**datos.model_dump())
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return {"mensaje": "Servicio creado exitosamente", "id": nuevo.id}


@router.put("/servicios/{servicio_id}")
def actualizar_servicio(servicio_id: int, datos: schemas.ServicioUpdate, db: Session = Depends(get_db)):
    servicio = db.query(models.Servicio).filter(models.Servicio.id == servicio_id).first()
    if not servicio:
        raise HTTPException(status_code=404, detail="Servicio no encontrado")

    cambios = datos.model_dump(exclude_unset=True)

    # El SKU nuevo no puede pertenecer a otro servicio
    nuevo_sku = cambios.get("codigo_sku")
    if nuevo_sku and nuevo_sku != servicio.codigo_sku:
        duplicado = (
            db.query(models.Servicio)
            .filter(models.Servicio.codigo_sku == nuevo_sku, models.Servicio.id != servicio_id)
            .first()
        )
        if duplicado:
            raise HTTPException(status_code=400, detail="El código SKU del servicio ya existe.")

    for k, v in cambios.items():
        setattr(servicio, k, v)
    db.commit()
    return {"mensaje": "Servicio actualizado correctamente"}


@router.delete("/servicios/{servicio_id}")
def eliminar_servicio(servicio_id: int, db: Session = Depends(get_db)):
    servicio = db.query(models.Servicio).filter(models.Servicio.id == servicio_id).first()
    if not servicio:
        raise HTTPException(status_code=404, detail="Servicio no encontrado")

    # Si ya fue vendido, borrarlo rompería la llave foránea de DetallePedido:
    # se desactiva en lugar de eliminarlo.
    usado = db.query(models.DetallePedido).filter(models.DetallePedido.servicio_id == servicio_id).first()
    if usado:
        servicio.estado = False
        db.commit()
        return {"mensaje": "El servicio tiene pedidos asociados; fue desactivado en lugar de eliminado"}

    db.delete(servicio)
    db.commit()
    return {"mensaje": "Servicio eliminado"}


@router.get("/productos/{producto_id}")
def detalle_producto(producto_id: int, db: Session = Depends(get_db)):
    p = db.query(models.Producto).filter(models.Producto.id == producto_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return {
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
        "categoria_nombre": p.categoria.nombre if p.categoria else "General",
        "estado": p.estado,
    }


# ============================================================
# 2. PEDIDOS Y COMPRAS
# ============================================================
def serializar_pedido(p: models.Pedido):
    return {
        "id": p.id,
        "numero_pedido": p.numero_pedido,
        "usuario_id": p.usuario_id,
        "nombre_cliente": p.nombre_cliente,
        "correo_cliente": p.correo_cliente,
        "telefono_contacto": p.telefono_contacto,
        "direccion_entrega": p.direccion_entrega,
        "ciudad": p.ciudad,
        "departamento": p.departamento,
        "subtotal": p.subtotal,
        "costo_envio": p.costo_envio,
        "total": p.total,
        "estado_pedido": p.estado_pedido,
        "fecha_creacion": p.fecha_creacion.isoformat() if p.fecha_creacion else None,
        "detalles": [
            {
                "id": d.id,
                "tipo_item": d.tipo_item,
                "nombre_item": d.nombre_item,
                "cantidad": d.cantidad,
                "precio_unitario": d.precio_unitario,
                "subtotal": d.subtotal,
            }
            for d in p.detalles
        ],
        "transaccion": {
            "referencia_pago": p.transaccion.referencia_pago,
            "pasarela": p.transaccion.pasarela,
            "metodo_pago": p.transaccion.metodo_pago,
            "monto": p.transaccion.monto,
            "estado_transaccion": p.transaccion.estado_transaccion,
        }
        if p.transaccion
        else None,
    }


@router.post("/pedidos", status_code=status.HTTP_201_CREATED)
def crear_pedido(datos: schemas.PedidoCreate, db: Session = Depends(get_db)):
    if not datos.items:
        raise HTTPException(status_code=400, detail="El carrito no puede estar vacío.")
    if datos.costo_envio is not None and datos.costo_envio < 0:
        raise HTTPException(status_code=400, detail="El costo de envío no puede ser negativo.")

    subtotal_general = 0.0
    detalles_creados = []
    tiene_productos_fisicos = False

    for item in datos.items:
        if item.cantidad <= 0:
            raise HTTPException(status_code=400, detail="La cantidad debe ser mayor a cero.")

        if item.tipo_item == "producto":
            # with_for_update bloquea la fila y evita vender el mismo stock dos veces
            # si dos clientes compran al mismo tiempo.
            prod = (
                db.query(models.Producto)
                .filter(models.Producto.id == item.id)
                .with_for_update()
                .first()
            )
            if not prod or not prod.estado:
                raise HTTPException(status_code=404, detail=f"Producto ID {item.id} no disponible.")
            if prod.stock < item.cantidad:
                raise HTTPException(
                    status_code=400,
                    detail=f"Stock insuficiente para {prod.nombre} (disponible: {prod.stock}).",
                )

            prod.stock -= item.cantidad
            tiene_productos_fisicos = True
            sub = prod.precio * item.cantidad
            subtotal_general += sub
            detalles_creados.append(
                models.DetallePedido(
                    producto_id=prod.id,
                    tipo_item="producto",
                    nombre_item=prod.nombre,
                    cantidad=item.cantidad,
                    precio_unitario=prod.precio,
                    subtotal=sub,
                )
            )
        elif item.tipo_item == "servicio":
            serv = db.query(models.Servicio).filter(models.Servicio.id == item.id).first()
            if not serv or not serv.estado:
                raise HTTPException(status_code=404, detail=f"Servicio ID {item.id} no disponible.")
            sub = serv.precio * item.cantidad
            subtotal_general += sub
            detalles_creados.append(
                models.DetallePedido(
                    servicio_id=serv.id,
                    tipo_item="servicio",
                    nombre_item=serv.nombre,
                    cantidad=item.cantidad,
                    precio_unitario=serv.precio,
                    subtotal=sub,
                )
            )
        else:
            raise HTTPException(status_code=400, detail="Tipo de ítem inválido.")

    envio = (datos.costo_envio or 0.0) if tiene_productos_fisicos else 0.0
    total_final = subtotal_general + envio
    numero_pedido = f"BN-{datetime.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:5].upper()}"

    nuevo_pedido = models.Pedido(
        numero_pedido=numero_pedido,
        usuario_id=datos.usuario_id,
        nombre_cliente=datos.nombre_cliente,
        correo_cliente=datos.correo_cliente,
        telefono_contacto=datos.telefono_contacto,
        direccion_entrega=datos.direccion_entrega,
        ciudad=datos.ciudad,
        departamento=datos.departamento,
        subtotal=subtotal_general,
        costo_envio=envio,
        total=total_final,
        estado_pedido="Pendiente",
        detalles=detalles_creados,
    )
    db.add(nuevo_pedido)
    db.commit()
    db.refresh(nuevo_pedido)
    return {"mensaje": "Pedido generado exitosamente", "pedido": serializar_pedido(nuevo_pedido)}


@router.get("/pedidos")
def listar_pedidos(db: Session = Depends(get_db)):
    pedidos = db.query(models.Pedido).order_by(models.Pedido.id.desc()).all()
    return [serializar_pedido(p) for p in pedidos]


@router.get("/pedidos/mis-pedidos/{usuario_id}")
def mis_pedidos(usuario_id: int, db: Session = Depends(get_db)):
    pedidos = (
        db.query(models.Pedido)
        .filter(models.Pedido.usuario_id == usuario_id)
        .order_by(models.Pedido.id.desc())
        .all()
    )
    return [serializar_pedido(p) for p in pedidos]


@router.get("/pedidos/{pedido_id}")
def detalle_pedido(pedido_id: int, db: Session = Depends(get_db)):
    p = db.query(models.Pedido).filter(models.Pedido.id == pedido_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    return serializar_pedido(p)


@router.patch("/pedidos/{pedido_id}/estado")
def actualizar_estado_pedido(pedido_id: int, datos: schemas.PedidoEstadoUpdate, db: Session = Depends(get_db)):
    if datos.estado_pedido not in ESTADOS_PEDIDO:
        raise HTTPException(status_code=400, detail="Estado de pedido no válido.")

    p = db.query(models.Pedido).filter(models.Pedido.id == pedido_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")

    # Al cancelar manualmente, el stock vuelve al inventario (una sola vez).
    if datos.estado_pedido == "Cancelado" and p.estado_pedido != "Cancelado":
        restaurar_stock(p, db)

    p.estado_pedido = datos.estado_pedido
    db.commit()
    return {"mensaje": f"Estado del pedido actualizado a {datos.estado_pedido}"}


# ============================================================
# 3. PASARELA DE PAGOS ELECTRÓNICA (WOMPI SANDBOX)
# ============================================================
@router.post("/pagos/iniciar")
def iniciar_pago(datos: schemas.IniciarPagoRequest, db: Session = Depends(get_db)):
    pedido = db.query(models.Pedido).filter(models.Pedido.id == datos.pedido_id).first()
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")

    if pedido.estado_pedido == "Cancelado":
        raise HTTPException(status_code=400, detail="No se puede pagar un pedido cancelado.")
    if pedido.transaccion and pedido.transaccion.estado_transaccion == "Aprobada":
        raise HTTPException(status_code=400, detail="Este pedido ya fue pagado.")

    # En producción NO dejes valores por defecto: define estas variables en el entorno.
    public_key = os.getenv("WOMPI_PUBLIC_KEY", "pub_test_BitnovaSandboxKey2026")
    integrity_secret = os.getenv("WOMPI_INTEGRITY_SECRET", "test_integrity_BitnovaSecret2026")

    referencia = f"WOMPI-{pedido.numero_pedido}-{uuid.uuid4().hex[:4].upper()}"
    monto_centavos = int(round(pedido.total * 100))
    moneda = "COP"

    cadena_firma = f"{referencia}{monto_centavos}{moneda}{integrity_secret}"
    firma_integridad = hashlib.sha256(cadena_firma.encode("utf-8")).hexdigest()

    if pedido.transaccion:
        pedido.transaccion.referencia_pago = referencia
        pedido.transaccion.metodo_pago = datos.metodo_pago
        pedido.transaccion.monto = pedido.total
        pedido.transaccion.estado_transaccion = "Pendiente"
    else:
        nueva_tx = models.TransaccionPago(
            pedido_id=pedido.id,
            referencia_pago=referencia,
            pasarela="Wompi",
            metodo_pago=datos.metodo_pago,
            monto=pedido.total,
            moneda=moneda,
            estado_transaccion="Pendiente",
        )
        db.add(nueva_tx)

    db.commit()

    return {
        "pasarela": "Wompi Sandbox",
        "public_key": public_key,
        "referencia_pago": referencia,
        "monto": pedido.total,
        "monto_centavos": monto_centavos,
        "moneda": moneda,
        "firma_integridad": firma_integridad,
        "estado_transaccion": "Pendiente",
    }


@router.get("/pagos/{referencia}")
def consultar_pago(referencia: str, db: Session = Depends(get_db)):
    tx = db.query(models.TransaccionPago).filter(models.TransaccionPago.referencia_pago == referencia).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transacción no encontrada")
    return {
        "referencia_pago": tx.referencia_pago,
        "pasarela": tx.pasarela,
        "metodo_pago": tx.metodo_pago,
        "monto": tx.monto,
        "moneda": tx.moneda,
        "estado_transaccion": tx.estado_transaccion,
        "numero_pedido": tx.pedido.numero_pedido if tx.pedido else None,
        "estado_pedido": tx.pedido.estado_pedido if tx.pedido else None,
    }


@router.post("/pagos/webhook")
def webhook_pasarela_pago(
    datos: schemas.SimularRespuestaPagoRequest,
    db: Session = Depends(get_db),
    x_webhook_secret: Optional[str] = Header(default=None),
):
    # Si defines WEBHOOK_SECRET en el entorno, el endpoint exige ese header.
    # Sin esto, cualquiera podría marcar un pedido como pagado.
    secreto = os.getenv("WEBHOOK_SECRET")
    if secreto and not hmac.compare_digest(x_webhook_secret or "", secreto):
        raise HTTPException(status_code=401, detail="Webhook no autorizado.")

    if datos.estado_transaccion not in ESTADOS_TX:
        raise HTTPException(status_code=400, detail="Estado de transacción no válido.")

    tx = db.query(models.TransaccionPago).filter(models.TransaccionPago.referencia_pago == datos.referencia_pago).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Referencia de pago no encontrada.")

    respuesta = lambda: {  # noqa: E731
        "mensaje": f"Transacción en estado {tx.estado_transaccion}",
        "referencia_pago": tx.referencia_pago,
        "estado_transaccion": tx.estado_transaccion,
        "estado_pedido": tx.pedido.estado_pedido if tx.pedido else None,
    }

    # Idempotencia: el mismo evento repetido no vuelve a ejecutar efectos (p. ej. devolver stock dos veces).
    if tx.estado_transaccion == datos.estado_transaccion:
        return respuesta()
    # Una transacción ya resuelta no cambia de estado.
    if tx.estado_transaccion != "Pendiente":
        raise HTTPException(status_code=409, detail=f"La transacción ya está {tx.estado_transaccion}.")

    tx.estado_transaccion = datos.estado_transaccion

    if tx.pedido:
        if datos.estado_transaccion == "Aprobada":
            tx.pedido.estado_pedido = "Procesando"
        elif datos.estado_transaccion in {"Rechazada", "Cancelada"}:
            if tx.pedido.estado_pedido != "Cancelado":
                restaurar_stock(tx.pedido, db)
            tx.pedido.estado_pedido = "Cancelado"

    db.commit()
    return respuesta()


# ============================================================
# 4. ASISTENTE VIRTUAL (CHATBOT)
# ============================================================
@router.get("/chatbot/faq")
def obtener_faq_chatbot():
    return [
        "¿Qué productos tienen disponibles?",
        "¿Qué servicios técnicos ofrecen?",
        "¿Cuáles son los horarios y ubicación?",
        "¿Qué métodos de pago aceptan?",
        "¿Cómo hago una compra?",
    ]


@router.post("/chatbot/mensaje")
def procesar_mensaje_chatbot(datos: schemas.ChatbotMensajeRequest, db: Session = Depends(get_db)):
    texto = normalizar(datos.mensaje)

    # Consulta de estado de pedido por número (ej. BN-20261207-A1B2C)
    match = re.search(r"BN-\d{8}-[A-Z0-9]{5}", datos.mensaje.upper())
    if match:
        codigo = match.group(0)
        pedido = db.query(models.Pedido).filter(models.Pedido.numero_pedido == codigo).first()
        if pedido:
            estado_tx = pedido.transaccion.estado_transaccion if pedido.transaccion else "Sin pago iniciado"
            return {
                "respuesta": (
                    f"📦 Estado del pedido **{pedido.numero_pedido}**:\n"
                    f"• Estado comercial: **{pedido.estado_pedido}**\n"
                    f"• Estado de pago: **{estado_tx}**\n"
                    f"• Total: **${pedido.total:,.0f} COP**"
                )
            }
        return {"respuesta": f"No encontré ningún pedido con el número **{codigo}**. Verifica el código e intenta de nuevo."}

    if contiene(texto, ["hola", "buenas", "buenos dias", "saludos"]):
        return {
            "respuesta": "¡Hola! Soy **NovaBot**, el asistente virtual de **Bitnova**. Puedo ayudarte con información de productos, servicios técnicos, horarios, métodos de pago o el estado de tu pedido."
        }

    if contiene(texto, ["producto", "catalogo", "hardware", "laptop", "gpu", "teclado", "precio"]):
        prods = db.query(models.Producto).filter(models.Producto.estado.is_(True)).limit(5).all()
        if not prods:
            return {"respuesta": "Actualmente estamos actualizando nuestro catálogo de productos."}
        lista = "\n".join([f"• **{p.nombre}** ({p.marca}) — ${p.precio:,.0f} COP (Stock: {p.stock})" for p in prods])
        return {
            "respuesta": f"Estos son algunos de nuestros productos destacados en inventario:\n\n{lista}\n\nPuedes ver todos los detalles en la sección **Productos**."
        }

    if contiene(texto, ["servicio", "mantenimiento", "ensamble", "reparacion", "soporte"]):
        servs = db.query(models.Servicio).filter(models.Servicio.estado.is_(True)).all()
        if not servs:
            return {"respuesta": "Ofrecemos ensamble de PC a medida, mantenimiento preventivo y soporte técnico."}
        lista = "\n".join([f"• **{s.nombre}** — ${s.precio:,.0f} COP" for s in servs])
        return {
            "respuesta": f"Contamos con los siguientes **Servicios Tecnológicos**:\n\n{lista}\n\nVisita la pestaña **Servicios** para contratar el que necesites."
        }

    if contiene(texto, ["horario", "ubicacion", "donde", "direccion", "bello", "contacto", "telefono"]):
        return {
            "respuesta": (
                "📍 **Ubicación:** Bello, Antioquia — Colombia.\n"
                "🕒 **Horario:** Lunes a Sábado de 8:00 a.m. a 6:00 p.m.\n"
                "📞 **Teléfono / WhatsApp:** +57 (604) 444-5566 | 📧 soporte@bitnova.com"
            )
        }

    if contiene(texto, ["pago", "pagar", "wompi", "tarjeta", "nequi", "pse", "comprar", "como compro"]):
        return {
            "respuesta": (
                "💳 **Métodos de pago y proceso de compra:**\n"
                "1. Agrega productos o servicios a tu **Carrito**.\n"
                "2. Haz clic en **Finalizar compra** para ir al Checkout.\n"
                "3. Paga de forma segura a través de **Wompi** (Tarjetas débito/crédito, PSE o Nequi).\n"
                "4. Podrás consultar tu pedido en la sección **Mis Pedidos**."
            )
        }

    if contiene(texto, ["pedido", "envio", "rastrear", "seguimiento"]):
        return {
            "respuesta": "Para consultar el estado de tu compra, escríbeme tu **número de pedido** (ejemplo: `BN-20261207-A1B2C`) o revisa tu historial en **Mis Pedidos**."
        }

    if contiene(texto, ["empresa", "quienes son", "bitnova", "garantia"]):
        return {
            "respuesta": "Somos **Bitnova**, especialistas en hardware de alto rendimiento, periféricos gaming y servicios técnicos certificados en Colombia, con garantía directa de 12 a 36 meses."
        }

    return {
        "respuesta": "No comprendí del todo tu consulta 🤔. Puedo ayudarte con: **productos disponibles**, **servicios técnicos**, **horarios y ubicación**, **métodos de pago** o el **estado de tu pedido** (escribiendo el código `BN-...`)."
    }