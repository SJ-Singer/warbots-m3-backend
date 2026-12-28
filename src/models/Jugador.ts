import { Schema, model, Document } from 'mongoose';

export interface IJugador extends Document {
  jugador_id: string;
  alias: string;
  email: string;
  saldo: number;
  nivel: number;
  garaje_id: string;
  rescate_utilizado: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const jugadorSchema = new Schema<IJugador>(
  {
    jugador_id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    alias: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    saldo: {
      type: Number,
      required: true,
      default: 1000,
      min: 0,
    },
    nivel: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
    },
    garaje_id: {
      type: String,
      required: true,
      unique: true,
    },
    rescate_utilizado: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'jugadores',
  }
);

export const Jugador = model<IJugador>('Jugador', jugadorSchema);