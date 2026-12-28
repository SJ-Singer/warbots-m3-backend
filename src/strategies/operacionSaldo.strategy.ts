import { TipoOperacion } from '../models/MovimientoSaldo';

export interface OperacionSaldoStrategy {
  calcularNuevoSaldo(saldoActual: number, monto: number): number;
}
//Estrategia 1
class CreditoStrategy implements OperacionSaldoStrategy {
  calcularNuevoSaldo(saldoActual: number, monto: number): number {
    return saldoActual + monto;
  }
}
//Estrategia 2
class DebitoStrategy implements OperacionSaldoStrategy {
  calcularNuevoSaldo(saldoActual: number, monto: number): number {
    if (monto > saldoActual) {
      const error = new Error('Saldo insuficiente para realizar el débito');
      (error as any).statusCode = 409; // 409 Conflict exigido por la guía
      throw error;
    }
    return saldoActual - monto;
  }
}

//Este es el factory
export class OperacionSaldoFactory {
  private static strategies: Record<TipoOperacion, OperacionSaldoStrategy> = {
    CREDITO: new CreditoStrategy(),
    DEBITO: new DebitoStrategy(),
  };

  static getStrategy(operacion: TipoOperacion): OperacionSaldoStrategy {
    const strategy = this.strategies[operacion];
    if (!strategy) {
      const error = new Error(`Operación no válida: ${operacion}`);
      (error as any).statusCode = 400;
      throw error;
    }
    return strategy;
  }
}