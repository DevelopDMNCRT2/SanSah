const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { sendEmail } = require('../utils/email');

const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'y0uR_SuP3r_s3cR3t_jWt_K3y_2026_SanSah';

// Correo genérico que usa el POS cuando no hay correo real del comprador
const POS_DUMMY_EMAIL = 'pos@sansah.com';
const MOSTRADOR_NOMBRES = ['mostrador', 'cliente mostrador', 'público general', 'publico general'];

// Genera un código único de 5 caracteres alfanuméricos para nuevos clientes
async function generarCodigo() {
  let codigo, existe = true;
  while (existe) {
    codigo = String(Math.floor(10000 + Math.random() * 90000));
    existe = await prisma.cliente.findUnique({ where: { codigo } });
  }
  return codigo;
}

// Genera número de orden, ej: ORD-1001
async function generarOrden() {
  const ultimo = await prisma.pedido.findFirst({ orderBy: { id: 'desc' }, select: { id: true } });
  const siguiente = (ultimo?.id ?? 0) + 1;
  return `ORD-${String(1000 + siguiente).padStart(4, '0')}`;
}

// Estados que disparan correo al cliente
const EMAIL_TRIGGERS = new Set(['En proceso', 'Completado', 'Cancelado', 'Fallido']);

// GET /api/pedidos
router.get('/', async (req, res) => {
  try {
    const pedidos = await prisma.pedido.findMany({
      include: { items: true },
      orderBy: { created_at: 'desc' }
    });
    res.json(pedidos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener pedidos' });
  }
});

// GET /api/pedidos/:id
router.get('/:id', async (req, res) => {
  try {
    const pedido = await prisma.pedido.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { items: true }
    });
    if (!pedido) return res.status(404).json({ error: 'Pedido no encontrado' });
    res.json(pedido);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener pedido' });
  }
});

// POST /api/pedidos  — Crear pedido (viene del proceso de compra del cliente o POS)
router.post('/', async (req, res) => {
  try {
    const { 
      nombre, correo, telefono, ciudad, domicilio, notas, 
      envio, total, items, metodo_pago, canal_venta, estado,
      pagos, recibido, cambio
    } = req.body;

    // Desglose del cobro (pago dividido): solo montos positivos
    const pagosLimpios = Array.isArray(pagos)
      ? pagos
          .map(p => ({ metodo: String(p.metodo || '').trim(), monto: Math.round((parseFloat(p.monto) || 0) * 100) / 100 }))
          .filter(p => p.metodo && p.monto > 0)
      : [];

    let usuario_id = req.body.usuario_id || req.body.usuarioId || null;
    if (!usuario_id && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        if (decoded && decoded.id) {
          usuario_id = decoded.id;
        }
      } catch (e) {
        // Ignorar error si el token es inválido o no aplica
      }
    }

    const nombreReal = (nombre || '').trim() || 'Cliente Mostrador';
    let cliente = null;

    // El POS envía un correo genérico; no debe usarse para identificar al cliente,
    // si no todas las ventas quedan ligadas al cliente "Mostrador" (issue #24).
    const correoReal = correo && correo.trim().toLowerCase() !== POS_DUMMY_EMAIL ? correo.trim() : null;
    const esMostrador = MOSTRADOR_NOMBRES.includes(nombreReal.toLowerCase());

    const clienteIdBody = parseInt(req.body.cliente_id);
    if (clienteIdBody) {
      cliente = await prisma.cliente.findUnique({ where: { id: clienteIdBody } });
    }

    if (cliente) {
      if (telefono && !cliente.telefono) {
        cliente = await prisma.cliente.update({ where: { id: cliente.id }, data: { telefono } });
      }
    } else if (esMostrador && !correoReal) {
      cliente = await prisma.cliente.findUnique({ where: { correo: POS_DUMMY_EMAIL } })
        || await prisma.cliente.findFirst({ where: { nombre: { equals: nombreReal, mode: 'insensitive' } } });
      if (!cliente) {
        const codigo = await generarCodigo();
        cliente = await prisma.cliente.create({ data: { codigo, nombre: 'Mostrador', correo: POS_DUMMY_EMAIL } });
      }
    } else if (correoReal) {
      const correo = correoReal;
      cliente = await prisma.cliente.findUnique({ where: { correo } });
      if (!cliente) {
        const codigo = await generarCodigo();
        cliente = await prisma.cliente.create({ data: { codigo, nombre: nombreReal, correo, telefono } });
      }
    } else {
      cliente = await prisma.cliente.findFirst({
        where: { nombre: { equals: nombreReal, mode: 'insensitive' } },
        orderBy: { id: 'asc' }
      });
      if (!cliente) {
        const codigo = await generarCodigo();
        cliente = await prisma.cliente.create({ data: { codigo, nombre: nombreReal, correo: null, telefono } });
      } else if (telefono && !cliente.telefono) {
        cliente = await prisma.cliente.update({ where: { id: cliente.id }, data: { telefono } });
      }
    }

    const emailReal = correo || cliente.correo || 'pos@sansah.com';

    const orden = await generarOrden();

    const pedido = await prisma.$transaction(async (tx) => {
      // 1. Validar existencias antes de proceder con la venta
      for (const item of (items || [])) {
        const prod = await tx.product.findFirst({
          where: { nombre: item.nombre },
          include: { variaciones: true }
        });

        if (prod && !prod.es_servicio) {
          const qty = parseInt(item.cantidad) || 1;
          if (prod.es_variable) {
            const variation = prod.variaciones.find(v => v.valor === item.variante);
            const varStock = variation ? (variation.stock || 0) : 0;
            if (varStock < qty) {
              const err = new Error(`Stock insuficiente para "${prod.nombre}${item.variante ? ` (${item.variante})` : ''}". Existencias disponibles: ${varStock}`);
              err.statusCode = 400;
              throw err;
            }
          } else {
            const currentStock = prod.stock || 0;
            if (currentStock < qty) {
              const err = new Error(`Stock insuficiente para "${prod.nombre}". Existencias disponibles: ${currentStock}`);
              err.statusCode = 400;
              throw err;
            }
          }
        }
      }

      // 1b. Los números de serie elegidos deben seguir disponibles
      for (const item of (items || [])) {
        if (!item.serie) continue;
        const prod = await tx.product.findFirst({ where: { nombre: item.nombre } });
        const serie = prod && await tx.numeroSerie.findFirst({
          where: { product_id: prod.id, serie: String(item.serie).trim(), estado: 'disponible' }
        });
        if (!serie) {
          const err = new Error(`El número de serie "${item.serie}" de "${item.nombre}" ya no está disponible`);
          err.statusCode = 400;
          throw err;
        }
      }

      const pObj = await tx.pedido.create({
        data: {
          orden,
          cliente_id: cliente.id,
          usuario_id: usuario_id ? parseInt(usuario_id) : null,
          nombre: nombreReal,
          correo: emailReal,
          telefono: telefono || null,
          ciudad: ciudad || null,
          domicilio: domicilio || null,
          notas: notas || null,
          estado: estado || 'Nuevo',
          envio: parseFloat(envio) || 0,
          total: parseFloat(total),
          metodo_pago: metodo_pago || 'Tarjeta de Crédito',
          canal_venta: canal_venta || 'POS',
          pagos: pagosLimpios.length ? pagosLimpios : undefined,
          recibido: recibido != null && recibido !== '' ? parseFloat(recibido) : null,
          cambio: cambio != null && cambio !== '' ? parseFloat(cambio) : null,
          items: {
            create: (items || []).map(item => ({
              nombre: item.nombre,
              variante: item.variante || null,
              cantidad: parseInt(item.cantidad) || 1,
              precio: parseFloat(item.precio),
              imagen: item.imagen || null,
              sku: item.sku ? String(item.sku).trim() : null,
              serie: item.serie ? String(item.serie).trim() : null,
            }))
          }
        },
        include: { items: true }
      });

      // 2. Descontar stock para cada producto vendido evitando negativos
      for (const item of pObj.items) {
        const prod = await tx.product.findFirst({
          where: { nombre: item.nombre },
          include: { variaciones: true }
        });

        if (prod && item.serie) {
          // Marcar la serie como vendida para que ya no se ofrezca
          await tx.numeroSerie.updateMany({
            where: { product_id: prod.id, serie: item.serie, estado: 'disponible' },
            data: { estado: 'vendido', orden, vendido_at: new Date() },
          });
        }

        if (prod && !prod.es_servicio) {
          const qty = parseInt(item.cantidad) || 1;
          
          if (prod.es_variable) {
            if (item.variante) {
              const variation = prod.variaciones.find(v => v.valor === item.variante);
              if (variation) {
                const currentVarStock = variation.stock || 0;
                // Descontar stock de la variación sin permitir negativos
                await tx.productVariation.update({
                  where: { id: variation.id },
                  data: {
                    stock: Math.max(0, currentVarStock - qty)
                  }
                });

                // Registrar movimiento de salida
                await tx.inventarioMovimiento.create({
                  data: {
                    product_id: prod.id,
                    tipo: 'salida',
                    cantidad: qty,
                    referencia: orden,
                    motivo: `Venta #${orden} (Variación: ${variation.valor})`,
                  }
                });
              }
            }
          } else {
            // Producto simple: descontar stock sin permitir negativos
            const currentStock = prod.stock || 0;
            await tx.product.update({
              where: { id: prod.id },
              data: {
                stock: Math.max(0, currentStock - qty)
              }
            });

            // Registrar movimiento de salida
            await tx.inventarioMovimiento.create({
              data: {
                product_id: prod.id,
                tipo: 'salida',
                cantidad: qty,
                referencia: orden,
                motivo: `Venta #${orden}`,
              }
            });
          }
        }
      }

      return pObj;
    });

    res.status(201).json(pedido);
  } catch (err) {
    console.error(err);
    const status = err.statusCode || 500;
    res.status(status).json({ error: err.message || 'Error al crear pedido', details: err.message });
  }
});

// PUT /api/pedidos/:id  — Actualizar datos generales
router.put('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { nombre, correo, telefono, ciudad, domicilio, notas, estado, envio, total } = req.body;
    const pedido = await prisma.pedido.update({
      where: { id },
      data: { nombre, correo, telefono, ciudad, domicilio, notas, estado, envio: parseFloat(envio), total: parseFloat(total) },
      include: { items: true }
    });
    res.json(pedido);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar pedido' });
  }
});

// PUT /api/pedidos/:id/estado  — Cambiar solo el estado (usado por PedidoDetalle.vue)
router.put('/:id/estado', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { estado } = req.body;

    const pedido = await prisma.pedido.update({
      where: { id },
      data: { estado }
    });

    let emailEnviado = false;

    if (estado === 'En proceso' && pedido.correo && !pedido.correo.endsWith('@sansah.local')) {
      const htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
          <div style="background-color: #101828; padding: 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px;">SanSah Bikes</h1>
          </div>
          <div style="padding: 30px 20px; color: #374151;">
            <h2 style="color: #111827; font-size: 20px; margin-top: 0;">¡Tu pedido está en proceso!</h2>
            <p>Hola <strong>${pedido.nombre}</strong>,</p>
            <p>Te informamos que tu pedido <strong>#${pedido.orden}</strong> ha cambiado de estado y ahora está <strong>En proceso</strong>.</p>
            <p>Estamos trabajando para tenerlo listo lo antes posible. Te notificaremos nuevamente cuando haya más actualizaciones.</p>
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #6b7280; font-size: 14px;">
              <p style="margin: 0;">Gracias por elegir SanSah Bikes</p>
            </div>
          </div>
        </div>
      `;
      
      emailEnviado = await sendEmail(
        pedido.correo,
        `Tu pedido #${pedido.orden} está En proceso - SanSah Bikes`,
        htmlContent
      );
    }

    res.json({ ...pedido, emailEnviado });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar estado' });
  }
});

// POST /api/pedidos/:id/devolucion  — Procesar devolución de una venta
router.post('/:id/devolucion', async (req, res) => {
  const id = parseInt(req.params.id);

  try {

    // 3. Obtener pedido
    const pedido = await prisma.pedido.findUnique({
      where: { id },
      include: { items: true }
    });

    if (!pedido) {
      return res.status(404).json({ error: 'Venta no encontrada' });
    }

    if (pedido.estado === 'Cancelado' || pedido.estado === 'Devuelto') {
      return res.status(400).json({ error: 'Esta venta ya fue devuelta o cancelada' });
    }

    // 4. Cambiar estado a Devuelto y regresar mercancía al stock en una transacción
    await prisma.$transaction(async (tx) => {
      await tx.pedido.update({
        where: { id },
        data: { estado: 'Devuelto' }
      });

      for (const item of pedido.items) {
        // Encontrar producto por nombre para regresar stock
        const prod = await tx.product.findFirst({
          where: { nombre: item.nombre },
          include: { variaciones: true }
        });

        if (prod && item.serie) {
          // La bicicleta regresa: su número de serie vuelve a estar disponible
          await tx.numeroSerie.updateMany({
            where: { product_id: prod.id, serie: item.serie, estado: 'vendido' },
            data: { estado: 'disponible', orden: null, vendido_at: null },
          });
        }

        if (prod) {
          if (prod.es_variable) {
            // Si es variable, buscar la variación que coincida
            if (item.variante) {
              const variation = prod.variaciones.find(v => v.valor === item.variante);
              if (variation) {
                await tx.productVariation.update({
                  where: { id: variation.id },
                  data: {
                    stock: {
                      increment: item.cantidad
                    }
                  }
                });

                await tx.inventarioMovimiento.create({
                  data: {
                    product_id: prod.id,
                    tipo: 'entrada',
                    cantidad: item.cantidad,
                    referencia: pedido.orden,
                    motivo: `Devolución de Venta #${pedido.orden} (Variación: ${variation.valor})`,
                  }
                });
              }
            }
          } else {
            // Si es simple, creamos un movimiento de entrada y actualizamos stock del producto
            await tx.inventarioMovimiento.create({
              data: {
                product_id: prod.id,
                tipo: 'entrada',
                cantidad: item.cantidad,
                referencia: pedido.orden,
                motivo: `Devolución de Venta #${pedido.orden}`,
              }
            });

            const currentStock = prod.stock || 0;
            await tx.product.update({
              where: { id: prod.id },
              data: {
                stock: currentStock + item.cantidad
              }
            });
          }
        }
      }
    });

    res.json({ success: true, message: 'Devolución procesada exitosamente' });

  } catch (error) {
    console.error('Error al procesar devolución:', error);
    res.status(500).json({ error: 'Error del servidor al procesar la devolución' });
  }
});

// DELETE /api/pedidos/:id
router.delete('/:id', async (req, res) => {
  try {
    await prisma.pedido.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar pedido' });
  }
});

module.exports = router;
