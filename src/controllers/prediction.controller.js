const predictionService = require("../services/prediction.service");
const storageService = require("../services/storage.service");

// Comprobar que el servicio está levantado
function health(req, res) {
  res.status(200).json({
    status: "ok",
    service: "prediction-service"
  });
}

// Comprobar que el modelo está cargado y se pueden hacer predicciones
function ready(req, res) {
  const modelVersion = predictionService.getModelVersion();

  if (predictionService.isReady()) {
    return res.status(200).json({
      ready: true,
      modelVersion
    });
  }

  res.status(503).json({
    ready: false,
    modelVersion,
    message: "Model is not ready"
  });
}

// Consultar características
function getFeatures(req, res) {
  res.status(200).json({
    features: predictionService.getFeatures()
  });
}

// Procesar petición de predicción
async function predict(req, res) {
  try {
    const { features, meta = {} } = req.body || {};

    // Si se indica featureCount, debe ser 7
    if (meta.featureCount !== undefined && meta.featureCount !== 7) {
      return res.status(400).json({
        error: "featureCount debe ser 7"
      });
    }

    // 1-4. Validar, normalizar y ejecutar el modelo
    const { prediction, latencyMs } =
      await predictionService.predict(features);

    // 5. Guardar el resultado en MongoDB
    const stored = await storageService.savePrediction({
      features,
      prediction,
      latencyMs,
      modelVersion: predictionService.getModelVersion(),
      dataId: meta.dataId,
      source: meta.source,
      correlationId: meta.correlationId
    });

    // 6. Devolver la predicción y sus metadatos (201 Created)
    res.status(201).json({
      predictionId: stored._id,
      prediction: stored.prediction,
      timestamp: stored.createdAt,
      latencyMs: stored.latencyMs
    });

  } catch (error) {
    console.error(error);

    if (error.status === 400 || error.status === 503) {
      return res.status(error.status).json({
        error: error.message
      });
    }

    res.status(500).json({
      error: "Error al ejecutar la predicción"
    });
  }
}

module.exports = {
  health,
  ready,
  getFeatures,
  predict
};
