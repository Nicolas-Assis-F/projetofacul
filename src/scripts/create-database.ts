/**
 * Cria o banco definido em DB_NAME caso ainda não exista.
 * Facilita a primeira execução: basta ter o PostgreSQL rodando.
 * Quando DATABASE_URL é usada (provedores/CI), o banco já existe e nada é feito.
 */
import dotenv from "dotenv";
import { Client } from "pg";

dotenv.config();

async function main(): Promise<void> {
  if (process.env.DATABASE_URL) {
    console.log("DATABASE_URL definida: criação do banco ignorada.");
    return;
  }
  const database = process.env.DB_NAME || "baiao_db";
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(database)) throw new Error(`Nome de banco inválido: ${database}`);

  const client = new Client({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASS || "postgres",
    database: "postgres",
  });
  await client.connect();
  try {
    const { rowCount } = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [database]);
    if (rowCount) console.log(`Banco "${database}" já existe.`);
    else {
      await client.query(`CREATE DATABASE "${database}"`);
      console.log(`Banco "${database}" criado.`);
    }
  } finally {
    await client.end();
  }
}

main().catch((error: Error & { code?: string }) => {
  const hint = error.code === "ECONNREFUSED"
    ? "PostgreSQL não está acessível. Verifique se ele está rodando e os dados DB_HOST/DB_PORT no .env."
    : error.code === "28P01"
      ? "Usuário ou senha do PostgreSQL incorretos. Ajuste DB_USER/DB_PASS no arquivo .env."
      : error.message;
  console.error(`Não foi possível preparar o banco: ${hint}`);
  process.exit(1);
});
