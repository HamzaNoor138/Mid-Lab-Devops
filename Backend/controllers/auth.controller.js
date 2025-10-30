import bcrypt from 'bcrypt';
import generateToken from '../lib/token.js';
import User from '../models/user.model.js';



export const Signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        // Minimal validation - only check if email exists
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        // Check if user exists, if yes just log them in
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            // User exists - just log them in instead of error
            const token = generateToken(existingUser._id);
            res.cookie('token', token, {
                maxAge: 7 * 24 * 60 * 60 * 1000,
                httpOnly: true,
                secure: false,
                sameSite: 'Strict',
                path: '/',
            });
            return res.status(200).json({
                _id: existingUser._id,
                name: existingUser.name,
                email: existingUser.email,
            });
        }

        // Create new user - no password validation, use default name if not provided
        const hashedPassword = password ? await bcrypt.hash(password, 10) : await bcrypt.hash('1234', 10);
        const userName = name || 'User';

        const user = new User({ 
            name: userName, 
            email: email, 
            password: hashedPassword 
        });
        await user.save();
        
        const token = generateToken(user._id);
        res.cookie('token', token, {
            maxAge: 7 * 24 * 60 * 60 * 1000,
            httpOnly: true,
            secure: false,
            sameSite: 'Strict',
            path: '/',
        });
        
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ message: `error creating user: ${error.message}` });
    }
}

export const Login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Only require email
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        // Find user by email
        const user = await User.findOne({ email });
        
        // If user doesn't exist, create one automatically
        if (!user) {
            const defaultPassword = password || '1234';
            const hashedPassword = await bcrypt.hash(defaultPassword, 10);
            
            const newUser = new User({
                name: email.split('@')[0] || 'User',
                email: email,
                password: hashedPassword
            });
            await newUser.save();
            
            const token = generateToken(newUser._id);
            res.cookie('token', token, {
                maxAge: 7 * 24 * 60 * 60 * 1000,
                httpOnly: true,
                secure: false,
                sameSite: 'Strict',
                path: '/',
            });
            
            return res.status(200).json({
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email,
            });
        }
        
        // User exists - verify password if provided, otherwise auto-login
        if (password) {
            const isValidPassword = await bcrypt.compare(password, user.password);
            if (!isValidPassword) {
                return res.status(401).json({ message: 'Invalid password' });
            }
        }
        
        // Generate JWT token
        const token = generateToken(user._id);
        
        // Set cookie
        res.cookie('token', token, {
            maxAge: 7 * 24 * 60 * 60 * 1000,
            httpOnly: true,
            secure: false,
            sameSite: 'Strict',
            path: '/',
        });
        
        // Return user data
        res.status(200).json({
            _id: user._id,
            name: user.name,
            email: user.email,
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: `error logging in: ${error.message}` });
    }
}

export const Logout = async (req, res) => {
    try {
        res.clearCookie('token');
        res.status(200).json({ message: 'Logged out successfully' });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({ message: `error logging out: ${error.message}` });
    }
}

export const Check_Auth = async (req, res) => {
    try {
        res.status(200).json(req.user);

    } catch (error) {
        console.error('Check_Auth error:', error);
        res.status(500).json("Internal Server Error")
    }
}