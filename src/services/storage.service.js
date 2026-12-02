const Prediction = require("../models/prediction.model");

// Guarda en MongoDB la predicción junto con sus metadatos
async function savePrediction(data) {
  const prediction = await Prediction.create(data);
  return prediction;
}

module.exports = {
  savePrediction
};
