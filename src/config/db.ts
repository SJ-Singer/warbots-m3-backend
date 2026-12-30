import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.warn('⚠️ MONGODB_URI no está definida todavía. El servidor correrá sin conexión a BD.');
    return;
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`✅ Conectado a MongoDB Atlas (${conn.connection.name})`);
  } catch (error) {
    console.error('❌ Error al conectar con MongoDB:', error);
    process.exit(1);
  }
};