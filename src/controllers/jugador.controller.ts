import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { Jugador } from '../models/Jugador';
import { MovimientoSaldo, TipoOperacion } from '../models/MovimientoSaldo';
import { OperacionSaldoFactory } from '../strategies/operacionSaldo.strategy';

// Helper genérico para respuestas consistentes
export const sendResponse = <T>(res: Response, statusCode: number, data: T): void => {
  res.status(statusCode).json(data);
};

// API 21: POST /api/v1/jugadores/registro
export const registrarJugador = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { alias, email } = req.body;

    if (!alias || !email) {
      res.status(400).json({ error: 'Los campos alias y email son obligatorios' });
      return;
    }

    const existente = await Jugador.findOne({ email: email.toLowerCase().trim() });
    if (existente) {
      res.status(409).json({ error: 'Ya existe un jugador registrado con ese email' });
      return;
    }

    const jugador_id = `JUG-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const garaje_id = `GAR-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const saldo_inicial = 1000;

    const nuevoJugador = new Jugador({
      jugador_id,
      alias,
      email,
      saldo: saldo_inicial,
      nivel: 1,
      garaje_id,
      rescate_utilizado: false,
    });

    await nuevoJugador.save();

    sendResponse(res, 201, {
      jugador_id: nuevoJugador.jugador_id,
      saldo_inicial: nuevoJugador.saldo,
      garaje_id: nuevoJugador.garaje_id,
    });
  } catch (error) {
    next(error); // Delegado al middleware global (AOP)
  }
};

// API 22: GET /api/v1/jugadores/:id/perfil
export const obtenerPerfil = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const jugador = await Jugador.findOne({ jugador_id: id });

    if (!jugador) {
      res.status(404).json({ error: `No se encontró el jugador con ID ${id}` });
      return;
    }

    sendResponse(res, 200, {
      jugador_id: jugador.jugador_id,
      alias: jugador.alias,
      saldo: jugador.saldo,
      nivel: jugador.nivel,
    });
  } catch (error) {
    next(error);
  }
};

// API 23: PUT /api/v1/jugadores/:id/saldo
export const actualizarSaldo = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { monto, operacion, concepto, referencia_operacion } = req.body as {
      monto: number;
      operacion: TipoOperacion;
      concepto: string;
      referencia_operacion?: string;
    };

    if (typeof monto !== 'number' || monto <= 0 || !operacion || !concepto) {
      res.status(400).json({ error: 'monto (>0), operacion (DEBITO|CREDITO) y concepto son obligatorios' });
      return;
    }

    // Idempotencia opcional: si ya se procesó esa referencia, devolver el movimiento existente
    if (referencia_operacion) {
      const movPrevio = await MovimientoSaldo.findOne({ referencia_operacion });
      if (movPrevio) {
        sendResponse(res, 200, {
          jugador_id: movPrevio.jugador_id,
          saldo_anterior: movPrevio.saldo_anterior,
          nuevo_saldo: movPrevio.nuevo_saldo,
          operacion: movPrevio.operacion,
          monto: movPrevio.monto,
          concepto: movPrevio.concepto,
          duplicado: true,
        });
        return;
      }
    }

    const jugador = await Jugador.findOne({ jugador_id: id });
    if (!jugador) {
      res.status(404).json({ error: `No se encontró el jugador con ID ${id}` });
      return;
    }

    const saldo_anterior = jugador.saldo;
    const strategy = OperacionSaldoFactory.getStrategy(operacion);
    const nuevo_saldo = strategy.calcularNuevoSaldo(saldo_anterior, monto);

    jugador.saldo = nuevo_saldo;
    await jugador.save();

    const movimiento = new MovimientoSaldo({
      jugador_id: jugador.jugador_id,
      operacion,
      monto,
      saldo_anterior,
      nuevo_saldo,
      concepto,
      ...(referencia_operacion ? { referencia_operacion } : {}),
    });
    await movimiento.save();

    sendResponse(res, 200, {
      jugador_id: jugador.jugador_id,
      saldo_anterior,
      nuevo_saldo,
      operacion,
      monto,
      concepto,
    });
  } catch (error) {
    next(error);
  }
};

// API 30: POST /api/v1/jugadores/:id/bancarrota/reset
export const rescateBancarrota = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const jugador = await Jugador.findOne({ jugador_id: id });

    if (!jugador) {
      res.status(404).json({ error: `No se encontró el jugador con ID ${id}` });
      return;
    }

    if (jugador.rescate_utilizado) {
      res.status(409).json({ error: 'El jugador ya utilizó su rescate por bancarrota' });
      return;
    }

    if (jugador.saldo > 0) {
      res.status(409).json({ error: 'El rescate solo aplica cuando el saldo es 0' });
      return;
    }

    // TODO (integración con Persona 2 - Garaje):
    //PILAS PILAS PILAS CON ESTO: Antes de otorgar el rescate, validar que el jugador no tenga robots operativos (hp_actual >= 25) en su garaje. Esto requiere consultar la base de datos de robots del garaje correspondiente al jugador. Si tiene robots operativos, devolver un error 409 indicando que no puede recibir el rescate mientras tenga robots activos.
    // Validar que el jugador no tenga robots operativos (hp_actual >= 25)

    const saldo_anterior = jugador.saldo;
    const montoRescate = 500;
    const nuevo_saldo = saldo_anterior + montoRescate;

    jugador.saldo = nuevo_saldo;
    jugador.rescate_utilizado = true;
    await jugador.save();

    await MovimientoSaldo.create({
      jugador_id: jugador.jugador_id,
      operacion: 'CREDITO',
      monto: montoRescate,
      saldo_anterior,
      nuevo_saldo,
      concepto: 'Rescate por bancarrota',
    });

    sendResponse(res, 200, {
      rescate_otorgado: true,
      nuevo_saldo,
    });
  } catch (error) {
    next(error);
  }
};