import sql from "mssql";

const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 1433,
    database: process.env.DB_NAME,
    options: {
        encrypt: true,
        trustServerCertificate: true
    }
};

let poolPromise;

export function conectarDB() {
    if (!poolPromise) {
        poolPromise = new sql.ConnectionPool(config)
            .connect()
            .then((pool) => {
                console.log("Conectado a SQL Server");
                return pool;
            })
            .catch((error) => {
                poolPromise = null; // permite reintentar
                console.error("Error de conexión:", error.message);
                throw error;
            });
    }
    return poolPromise;
}

export { sql };