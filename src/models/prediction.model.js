const mongoose = require("mongoose");

// Esquema de una predicción almacenada en MongoDB
const predictionSchema = new mongoose.Schema({

  // Vector de características recibido (sin normalizar)
  features: {
    type: [Number],
    required: true,
    validate: {
      validator: values =>
        values.length === 7 &&
        values.every(Number.isFinite),
      message: "Expected seven finite numeric features"
    }
  },

  // Consumo predicho por el modelo
  prediction: {
    type: Number,
    required: true
  },

  // Tiempo que tardó la inferencia (ms)
  latencyMs: {
    type: Number
  },

  // Versión del modelo que generó la predicción
  modelVersion: {
    type: String,
    required: true
  },

  // Metadatos de la petición (trazabilidad)
  dataId: {
    type: String          // id del documento en prepared_samples
  },

  source: {
    type: String          // normalmente "orchestrator"
  },

  correlationId: {
    type: String          // id para seguir la petición entre servicios
  }

}, {
  timestamps: true,       // createdAt y updatedAt automáticos
  collection: "predictions"
});

module.exports = mongoose.model("Prediction", predictionSchema);
