import {
  Pool,
  ResultSetHeader,
  RowDataPacket,
  PoolConnection,
} from "mysql2/promise";
import { IStudentRepository } from "../interfaces/IStudentRepository.js";
import {
  CreateStudentDTO,
  Student,
  UpdateStudentDTO,
} from "../interfaces/student.interface.js";
import { AppError } from "../../../shared/AppError.js";
import { SyncOperation } from "../../sync/repositories/sync-outbox-repository.js";

interface StudentRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  age: number;
  course: string;
  created_at: Date;
  updated_at: Date;
}

export class StudentRepository implements IStudentRepository {
  constructor(private readonly db: Pool) {}

  async findById(id: number): Promise<Student | null> {
    const [rows] = await this.db.execute<StudentRow[]>(
      `SELECT * FROM students WHERE id=?`,
      [id],
    );

    return rows[0] ?? null;
  }

  async findAll(): Promise<Student[]> {
    const [rows] = await this.db.query<StudentRow[]>(
      `SELECT * FROM students ORDER BY id DESC`,
    );

    return rows;
  }

  private async createOutboxEvent(
    connection: PoolConnection,
    entityId: number,
    operation: SyncOperation,
    payload: Student | null,
  ): Promise<void> {
    await connection.execute(
      `INSERT INTO sync_outbox
       (entity_type, entity_id, operation, payload)
       VALUES (?, ?, ?, ?)`,
      [
        "student",
        entityId,
        operation,
        payload === null ? null : JSON.stringify(payload),
      ],
    );
  }

  async create(data: CreateStudentDTO): Promise<Student> {
    const connection = await this.db.getConnection();

    try {
      await connection.beginTransaction();

      const [result] = await connection.execute<ResultSetHeader>(
        `INSERT INTO students(name, email, age, course)
			VALUES(?, ?, ?, ?)`,
        [data.name, data.email, data.age, data.course],
      );

      const [rows] = await connection.execute<StudentRow[]>(
        "SELECT * FROM students WHERE id = ?",
        [result.insertId],
      );

      const student = rows[0];

      if (!student) {
        throw new AppError("Student creation failed");
      }

      await this.createOutboxEvent(connection, student.id, "CREATE", student);

      await connection.commit();

      return student;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  }

  async update(id: number, data: UpdateStudentDTO): Promise<Student | null> {
    const connection = await this.db.getConnection();

    try {
      connection.beginTransaction();

      const [rows] = await connection.execute<StudentRow[]>(
        "SELECT * FROM students WHERE id = ? FOR UPDATE",
        [id],
      );

      const existingStudent = rows[0];

      if (!existingStudent) {
        await connection.rollback();
        return null;
      }


      const updatedData = {
        name: data.name ?? existingStudent.name,
        email: data.email ?? existingStudent.email,
        age: data.age ?? existingStudent.age,
        course: data.course ?? existingStudent.course,
      };



     await connection.execute<ResultSetHeader>(
       `UPDATE students
			SET name=? , email= ?, age= ?, course=?
			WHERE id=?`,
       [
         updatedData.name,
         updatedData.email,
         updatedData.age,
         updatedData.course,
         id,
       ],
     );

      const [updatedRows] = await connection.execute<StudentRow[]>(
        "SELECT * FROM students WHERE id = ?",
        [id],
      );

      const student = updatedRows[0];

      if (!student) {
        throw new AppError("Student update failed");
      }

      await this.createOutboxEvent(connection, id, "UPDATE", student);

      await connection.commit();

      return student;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  }

  async delete(id: number): Promise<boolean> {
    const connection = await this.db.getConnection();

    try {
      await connection.beginTransaction();
      const [result] = await connection.execute<ResultSetHeader>(
        "DELETE FROM students WHERE id = ?",
        [id],
      );

      if (result.affectedRows === 0) {
        await connection.rollback();
        return false;
      }

      await this.createOutboxEvent(connection, id, "DELETE", null);

      await connection.commit();

      return true;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  }
}
