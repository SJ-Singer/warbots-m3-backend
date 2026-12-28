import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import jugadorRoutes from './routes/jugador.routes';
import { requestLogger, errorHandler } from './middlewares/aop.middleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Rutas de salud (funcionan incluso sin MONGO_URI)
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'warbots-m3-backend',
  });
});

app.get('/', (_req, res) => {
  res.status(200).json({
    message: 'API Módulo 3 (Garaje, Ensamblador y Billetera) activa',
  });
});

// Rutas de Persona 1 (Billetera y Jugadores)
app.use('/api/v1/jugadores', jugadorRoutes);

// Manejador global de errores (siempre al final)
// PILAS PILAS PILAS: Este middleware debe ir al final de todas las rutas, para capturar cualquier error no manejado en los controladores.
app.use(errorHandler);

const startServer = async (): Promise<void> => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
  });
};

startServer();