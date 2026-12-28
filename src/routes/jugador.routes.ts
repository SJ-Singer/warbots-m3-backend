import { Router } from 'express';
import {
  registrarJugador,
  obtenerPerfil,
  actualizarSaldo,
  rescateBancarrota,
} from '../controllers/jugador.controller';
import { requireDB } from '../middlewares/aop.middleware';

const router = Router();

// Todas las rutas de jugadores requieren conexión activa a MongoDB
router.use(requireDB);

// API 21: Registro de jugador
router.post('/registro', registrarJugador);

// API 22: Obtener perfil de jugador
router.get('/:id/perfil', obtenerPerfil);

// API 23: Actualizar saldo (CREDITO / DEBITO)
router.put('/:id/saldo', actualizarSaldo);

// API 30: Rescate por bancarrota
router.post('/:id/bancarrota/reset', rescateBancarrota);

export default router;