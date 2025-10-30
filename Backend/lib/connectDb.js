import mongoose from "mongoose";

const connectDb = async () => {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
        console.warn('[startup] MONGODB_URI not set; API will run without DB connection.');
        return;
    }
    try {
        await mongoose.connect(mongoUri);
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error("MongoDB connection error:", error);
        // Do not crash the server; continue running without DB
    }
}
export default connectDb;
// This function connects to the MongoDB database using Mongoose.