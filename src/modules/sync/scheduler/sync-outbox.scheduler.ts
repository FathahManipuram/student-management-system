import { SyncOutboxWorker } from "../worker/sync-outbox.worker.js"

export class SyncOutBoxScheduler{
	private interval: ReturnType<typeof setInterval> | null = null
	private isProcessing= false

	constructor(
		private readonly worker: SyncOutboxWorker,
		private readonly intervalMs= 5000
	){}


	start(): void{
		if(this.interval) return 

		void this.runWorker()

		this.interval= setInterval(()=>{
			void this.runWorker()
		}, this.intervalMs)

		console.log("Sync outbox scheduler started");
	}


	private async runWorker(): Promise<void>{
		if(this.isProcessing) return

		this.isProcessing = true

		try{
			await this.worker.processPendingEvents()
		}catch(err){
			 console.error("Outbox worker failed:", err);
		}finally{
			this.isProcessing= false
		}
	}

	stop():void{
		if(!this.interval) return

		clearInterval(this.interval)
		this.interval= null

		 console.log("Sync outbox scheduler stopped");
	}
}