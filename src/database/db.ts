import pkg from 'pg';
const { Pool } = pkg;

// Configuração da conexão nativa com o seu PostgreSQL local
export const db = new Pool({
  host: 'localhost',       
  port: 5432,              
  user: 'postgres',     
  password: '1234', 
  database: 'escola_db'    
});

// Teste de conexão rápido
db.query('SELECT NOW()')
  .then(() => {
    console.log('⚡ Conexão nativa com o PostgreSQL está ativa e operando!');
  })
  .catch((err: unknown) => {
    console.error('❌ Erro crítico: Não foi possível conectar ao PostgreSQL.');
    if (err instanceof Error) {
      console.error(`Motivo: ${err.message}`);
    }
  });