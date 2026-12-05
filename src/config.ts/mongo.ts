import mongoose from 'mongoose'
import { configDotenv } from "dotenv"
configDotenv()



let isConnecting= false
let reconnectInterval: ReturnType<typeof setInterval>| null = null


export const connectMongoDB= async():Promise<void>=>{

	if(mongoose.connection.readyState===1 || isConnecting) return

	isConnecting= true

try{
	const mongoUri= process.env.MONGO_URI
if(!mongoUri){
	throw new Error("MONGO_URI is not configured")
}

await mongoose.connect(mongoUri, {
	serverSelectionTimeoutMS: 5000
})
console.log("MongoDB connected successfully")

}catch(error){
console.error("MongoDB connection failed. Will retry: ", error);

}finally{
	isConnecting= false
}
}


export const startMongoReconnect= (): void=>{
	if(reconnectInterval) return

	void connectMongoDB()

	reconnectInterval= setInterval(()=>{
		if(mongoose.connection.readyState !==1){
			void connectMongoDB()
		}
	}, 5000)

}