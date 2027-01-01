import { Schema, model, Document } from 'mongoose';

export interface IRobot extends Document {
  robot_id: string;
  jugador_id: string;
  nombre_robot: string;
  chasis_pieza_id: string;
  armas_ids: string[];
  escudo_id: string | null;
  hp_actual: number;
  hp_max: number;
  createdAt: Date;
  updatedAt: Date;
}

const robotSchema = new Schema<IRobot>(
  {
    robot_id: { type: String, required: true, unique: true, trim: true },
    jugador_id: { type: String, required: true, index: true, trim: true },
    nombre_robot: { type: String, required: true, trim: true },
    chasis_pieza_id: { type: String, required: true, trim: true },
    armas_ids: { type: [String], default: [] },
    escudo_id: { type: String, default: null },
    hp_actual: { type: Number, required: true, min: 0, max: 100 },
    hp_max: { type: Number, required: true, default: 100 },
  },
  {
    timestamps: true,
    collection: 'robots',
  }
);

export const Robot = model<IRobot>('Robot', robotSchema);