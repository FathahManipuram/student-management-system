import mongoose from "mongoose";
import { StudentSyncModel } from "../../student/model/student.model.js";
import { OutboxEvent, SyncOutboxRepository } from "../repositories/sync-outbox-repository.js";


type StudentPayload={
	name: string,
	email: string,
	age: number,
	course: string
}





export class SyncOutboxWorker{
	private readonly maxAttempt=5

	constructor(
		private readonly outboxRepository: SyncOutboxRepository
	){}


	private parsePayload(payload: OutboxEvent["payload"]): StudentPayload{
		const parsed= typeof payload ==="string" ? JSON.parse(payload) : payload

		if(!parsed ||
			typeof parsed !=="object" ||
			 typeof parsed.name !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.age !== "number" ||
      typeof parsed.course !== "string"
		){
			throw new Error("Invalid student event payload");
		}

		return {
      name: parsed.name,
      email: parsed.email,
      age: parsed.age,
      course: parsed.course,
    };
	}



	async processEvent(event: OutboxEvent): Promise<void>{
		try{
			if(event.entity_type!=="student"){
				 throw new Error(`Unsupported entity: ${event.entity_type}`);
			}

			if(event.operation==="DELETE"){
				await StudentSyncModel.deleteOne({
					sqlStudentId: event.entity_id
				})
			}else{
				if(!event.payload){
					throw new Error("Student event payload is missing");
				}

				const student= this.parsePayload(event.payload)

				await StudentSyncModel.findOneAndUpdate(
					{sqlStudentId: event.entity_id},
					{
						$set:{
							...student,
							syncedAt: new Date()
						}
					},
					{upsert: true, new: true}
				)
			}

			await this.outboxRepository.markCompleted(event.id)
		}catch(error){
		const message = error instanceof Error ? error.message : String(error);

		if(event.attempts + 1 >= this.maxAttempt){
			await this.outboxRepository.markPermanentlyFailed(event.id, message)
		}else{
			await this.outboxRepository.markFailed(event.id, message);
		}

		}
	}


	async processPendingEvents(): Promise<void>{

		if(mongoose.connection.readyState!==1) return 
		
		const events= await this.outboxRepository.findPendingEvents(10)

		for(const event of events){
			await this.processEvent(event)
		}
	}
}