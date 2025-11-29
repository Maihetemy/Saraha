import mongoose from "mongoose";





const connectDB = async ()=>{
    await mongoose.connect('mongodb://localhost:27017/SarahaApp').then(()=>{
        console.log("DB connected successfully");  
    })
    .catch((err)=>{
        console.log("connection failed => ", err);
        
    })
}
export default connectDB;