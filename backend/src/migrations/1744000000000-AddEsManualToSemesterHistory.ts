import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Agrega semester_history.es_manual para distinguir los semestres cargados
 * manualmente (historial previo a AcademicSync) de los cerrados desde materias
 * activas. Es aditiva e idempotente: no toca datos existentes (los registros
 * previos quedan con es_manual = false, es decir, cierres normales).
 */
export class AddEsManualToSemesterHistory1744000000000
  implements MigrationInterface
{
  name = 'AddEsManualToSemesterHistory1744000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "semester_history"
        ADD COLUMN IF NOT EXISTS "es_manual" boolean NOT NULL DEFAULT false
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "semester_history" DROP COLUMN IF EXISTS "es_manual"`,
    );
  }
}
