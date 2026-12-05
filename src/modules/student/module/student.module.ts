import mysqlPool from "../../../config.ts/mysql.js";
import { SyncOutboxRepository } from "../../sync/repositories/sync-outbox-repository.js";
import { SyncOutBoxScheduler } from "../../sync/scheduler/sync-outbox.scheduler.js";
import { SyncOutboxWorker } from "../../sync/worker/sync-outbox.worker.js";
import { StudentController } from "../controllers/student.controller.js";
import { StudentRepository } from "../repository/student.repository.js";
import { StudentService } from "../services/student.service.js";

const studentRepository= new StudentRepository(mysqlPool)

const studentService= new StudentService(studentRepository)

export const studentController= new StudentController(studentService)


const outboxRepository= new SyncOutboxRepository(mysqlPool)
export const syncOutboxWorker= new SyncOutboxWorker(outboxRepository)
export const syncOutboxScheduler= new SyncOutBoxScheduler(syncOutboxWorker)

