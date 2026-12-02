import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(express.json());

app.use(express.static(path.join(__dirname, "../pages")));
app.use("/css", express.static(path.join(__dirname, "../css")));
app.use("/js", express.static(path.join(__dirname, "../js")));
app.use("/data", express.static(path.join(__dirname, "../data")));
app.use("/img", express.static(path.join(__dirname, "../img")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../pages/home.html"));
});

app.listen(3000, "0.0.0.0", () => {
    console.log("Servidor iniciado en puerto 3000");
});