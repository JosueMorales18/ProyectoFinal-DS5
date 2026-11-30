import express from "express";
import path from "path";
import { fileURLToPath } from "url";
// import { conectarDB, sql } from "./db.js";   // lo activarás más adelante

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(express.json());

//  todas las carpetas pages (inicio.html y sus subcarpetas)
app.use(express.static(path.join(__dirname, "../pages")));
app.use("/css", express.static(path.join(__dirname, "../css")));
// app.use("/js", express.static(path.join(__dirname, "../js")));
app.use("/data", express.static(path.join(__dirname, "../data")));
// La raíz muestra inicio.html
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../pages/inicio.html"));
});

app.listen(3000, "0.0.0.0", () => {
    console.log("Servidor iniciado en puerto 3000");
});