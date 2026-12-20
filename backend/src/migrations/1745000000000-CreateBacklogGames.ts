import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Crea la tabla backlog_games (hoja de ruta / backlog de juegos) y su índice
 * por (user_id, carril, orden). Aditiva e idempotente: no toca datos existentes.
 */
export class CreateBacklogGames1745000000000 implements MigrationInterface {
  name = 'CreateBacklogGames1745000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "backlog_games" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" character varying(255) NOT NULL,
        "titulo" character varying(200) NOT NULL,
        "carril" character varying(20) NOT NULL,
        "plataforma" character varying(40) NOT NULL,
        "fase" character varying(60) NOT NULL,
        "turno" character varying(20) NOT NULL,
        "genero" character varying(80) NOT NULL,
        "horas_texto" character varying(30) NOT NULL,
        "horas_estimadas" numeric(6,2) NOT NULL DEFAULT 0,
        "es_coloso" boolean NOT NULL DEFAULT false,
        "rol_ritmo" character varying(200) NOT NULL DEFAULT '',
        "estado" character varying(20) NOT NULL DEFAULT 'PENDIENTE',
        "orden" integer NOT NULL DEFAULT 0,
        "nota_cierre" text,
        "fecha_cierre" TIMESTAMP WITH TIME ZONE,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "pk_backlog_games" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_backlog_game_user_carril_orden"
        ON "backlog_games" ("user_id", "carril", "orden")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_backlog_game_user_carril_orden"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "backlog_games"`);
  }
}
