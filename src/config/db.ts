import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.warn('⚠️ MONGO_URI no está definida todavía. El servidor correrá sin conexión a BD.');
    return;
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('✅ Conectado a MongoDB Atlas (jugadores_garaje_db)');
  } catch (error) {
    console.error('❌ Error al conectar con MongoDB:', error);
  }
};