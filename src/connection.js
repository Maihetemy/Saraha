import mongoose from "mongoose";





const connectDB = async ()=>{
    await mongoose.connect(process.env.URI).then(()=>{
        console.log("DB connected successfully");  
    })
    .catch((err)=>{
        console.log("connection failed => ", err);
        
    })
}
export default connectDB;