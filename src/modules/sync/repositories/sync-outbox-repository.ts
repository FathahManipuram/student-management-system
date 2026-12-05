import { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise"

export type SyncOperation = "CREATE" | "UPDATE" | "DELETE"
export type SyncStatus= "PENDING" | "COMPLETED" | "FAILED"

export interface CreateOutboxEvent {
	entityType: string
	entityId: number
	operation: SyncOperation
	payload: Record<string, unknown> | null
}

export interface OutboxEvent extends RowDataPacket {
  id: number;
  entity_type: string;
  entity_id: number;
  operation: SyncOperation;
  payload: Record<string, unknown> | null;
  status: SyncStatus;
  attempts: number;
  last_error: string | null;
  created_at: Date;
  processed_at: Date | null;
}

export class SyncOutboxRepository{
	constructor(private readonly db: Pool){}


	async createEvent(
		data: CreateOutboxEvent
	): Promise<number>{
		const [result] = await this.db.execute<ResultSetHeader>(
      `INSERT INTO sync_outbox
       (entity_type, entity_id, operation, payload)
       VALUES (?, ?, ?, ?)`,
      [
        data.entityType,
        data.entityId,
        data.operation,
        data.payload === null ? null : JSON.stringify(data.payload),
      ],
    );

	 return result.insertId;
	}


	async findPendingEvents(limit=10): Promise<OutboxEvent[]>{
		const [rows] = await this.db.execute<OutboxEvent[]>(
      `SELECT *
       FROM sync_outbox
       WHERE status = 'PENDING'
       ORDER BY created_at ASC, id ASC
       LIMIT ?`,
      [limit],
    );

    return rows;
	}


	async markCompleted(id: number): Promise<void>{
		await this.db.execute(
      `UPDATE sync_outbox
       SET status = 'COMPLETED',
           processed_at = CURRENT_TIMESTAMP,
           last_error = NULL
       WHERE id = ?`,
      [id],
    );
	}

	async markFailed(
		id:number,
		error: string
	): Promise<void>{
		await this.db.execute(
      `UPDATE sync_outbox
       SET attempts = attempts + 1,
           last_error = ?,
           status = 'PENDING'
       WHERE id = ?`,
      [error, id],
    );
	}

	async markPermanentlyFailed(
		id: number,
		error: string
	): Promise<void>{
		await this.db.execute(
      `UPDATE sync_outbox
     SET attempts = attempts + 1,
         last_error = ?,
         status = 'FAILED'
     WHERE id = ?`,
      [error, id],
    );
	}
}