import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import User from './models/user.model.js';

dotenv.config();

const createDemoUser = async () => {
    try {
        // Check for MongoDB URI
        if (!process.env.MONGODB_URI) {
            console.error('❌ MONGODB_URI is not set in .env file');
            process.exit(1);
        }

        console.log('🔌 Connecting to MongoDB...');
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB successfully');

        // Check if demo user already exists
        const existingUser = await User.findOne({ email: 'test@gmail.com' });
        
        if (existingUser) {
            console.log('📝 Demo user already exists. Updating password...');
            // Update password for existing user
            const hashedPassword = await bcrypt.hash('1234', 10);
            existingUser.password = hashedPassword;
            existingUser.name = 'Demo User'; // Update name in case it changed
            await existingUser.save();
            console.log('✅ Demo user password updated successfully!');
            console.log(`   User ID: ${existingUser._id}`);
        } else {
            // Create new demo user
            console.log('👤 Creating new demo user...');
            const hashedPassword = await bcrypt.hash('1234', 10);
            
            const demoUser = new User({
                name: 'Demo User',
                email: 'test@gmail.com',
                password: hashedPassword
            });

            await demoUser.save();
            console.log('✅ Demo user created successfully!');
            console.log(`   User ID: ${demoUser._id}`);
        }

        // Verify the user exists and password works
        const verifyUser = await User.findOne({ email: 'test@gmail.com' });
        const passwordMatch = await bcrypt.compare('1234', verifyUser.password);
        
        if (passwordMatch) {
            console.log('✅ Password verification successful!');
        } else {
            console.error('❌ Password verification failed!');
        }

        console.log('\n📝 Demo Account Details:');
        console.log('   Email: test@gmail.com');
        console.log('   Password: 1234');
        console.log('   Name: Demo User');
        console.log('\n✨ You can now login with these credentials!\n');

        // Close connection
        await mongoose.disconnect();
        console.log('🔌 Disconnected from MongoDB');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating demo user:');
        console.error('   Error message:', error.message);
        if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
            console.error('   🔴 MongoDB connection failed. Check your MONGODB_URI in .env');
        }
        if (mongoose.connection.readyState === 1) {
            await mongoose.disconnect();
        }
        process.exit(1);
    }
};

createDemoUser();

