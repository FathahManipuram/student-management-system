import app from "./app.js";
import { configDotenv } from "dotenv";
import { connectMySQL } from "./config.ts/mysql.js";
import { startMongoReconnect } from "./config.ts/mongo.js";
import { syncOutboxScheduler } from "./modules/student/module/student.module.js";
configDotenv()

const port = Number(process.env.PORT ?? 5000)


const startServer= async()=>{
	try{
		await connectMySQL()

		startMongoReconnect()

	app.listen(port, ()=>{
	console.log(`server is running on port ${port}`)
})

syncOutboxScheduler.start();
	}catch(error){
		console.error("Application startup failed: ", error)
		process.exit(1)
	}
}

startServer()