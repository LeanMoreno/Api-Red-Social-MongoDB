const mongoose = require("mongoose");

const conectarDB = async () => {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/red_antisocial";

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log("Conexion establecida con MongoDB");
};

module.exports = conectarDB;
