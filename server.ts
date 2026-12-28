import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Ruta de prueba / salud para Render
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'warbots-m3-backend'
  });
});

app.get('/', (_req, res) => {
  res.status(200).json({
    message: 'API Módulo 3 (Garaje, Ensamblador y Billetera) activa'
  });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});