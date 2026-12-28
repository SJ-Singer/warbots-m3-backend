import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';

// AOP 1: Logger de peticiones (tiempo de respuesta y código HTTP)
export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
  });
  next();
};

// AOP 2: Verificar que MongoDB esté conectado antes de ejecutar operaciones de BD
export const requireDB = (_req: Request, res: Response, next: NextFunction): void => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      error: 'Base de datos no disponible todavía. Configura MONGO_URI para habilitar esta operación.',
    });
    return;
  }
  next();
};

// AOP 3: Manejador global de errores
export const errorHandler = (
  err: Error & { statusCode?: number; code?: number },
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Error de clave duplicada en MongoDB (ej: email o referencia_operacion repetida)
  if (err.code === 11000) {
    res.status(409).json({
      error: 'Conflicto: ya existe un registro con ese identificador único',
    });
    return;
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || 'Error interno del servidor',
  });
};