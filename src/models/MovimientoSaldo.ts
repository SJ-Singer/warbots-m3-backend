import { Schema, model, Document } from 'mongoose';

export type TipoOperacion = 'DEBITO' | 'CREDITO';

export interface IMovimientoSaldo extends Document {
  jugador_id: string;
  operacion: TipoOperacion;
  monto: number;
  saldo_anterior: number;
  nuevo_saldo: number;
  concepto: string;
  referencia_operacion?: string;
  createdAt: Date;
}

const movimientoSaldoSchema = new Schema<IMovimientoSaldo>(
  {
    jugador_id: {
      type: String,
      required: true,
      index: true,
    },
    operacion: {
      type: String,
      enum: ['DEBITO', 'CREDITO'],
      required: true,
    },
    monto: {
      type: Number,
      required: true,
      min: 1,
    },
    saldo_anterior: {
      type: Number,
      required: true,
    },
    nuevo_saldo: {
      type: Number,
      required: true,
    },
    concepto: {
      type: String,
      required: true,
      trim: true,
    },
    referencia_operacion: {
      type: String,
      trim: true,
      sparse: true,
      unique: true, // Evita procesar dos veces la misma operación (idempotencia)
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'movimientos_saldo',
  }
);

export const MovimientoSaldo = model<IMovimientoSaldo>('MovimientoSaldo', movimientoSaldoSchema);