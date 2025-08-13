import prisma from "../generated/prisma"
import bcrypt from "bcrypt.js"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET;

export const register = async (req, res) =>{
    try{
        const {name, email, password, photoUrl} = req.body;

        const existingUser = await prisma.user.findUnique({where: {email}});
        if(existingUser) return res.status(400).json({
            message: "Email Already Registered"
        });

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {name, email, password: hashedPassword, photoUrl}
        });
        res.status(201).json({
            message: "User Registered Succesfully"
        });
    } catch{
        res.status(500).json({
            message: "Error Registering User", error : error.message
        });
    }
};

export const login = async (req, res) =>{
    try{
        const {email, password} = req.body;

        const user = await prisma.user.findUnique({where: {email}});
        if(!user) return res.status(404).json({
            message: "User Not Found"
        });

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(!isPasswordValid) return res.status(401).json({
            message: "Incorrect Password"
        });

        const token = jwt.sign({id: user.id, role: user.role}, JWT_SECRET, {expiresIn: '5h'});

        res.json({
            message: "Login Succesfully", token, user
        });
    } catch(error){
        res.status(500).json({
            message: "Error logging in", error: error.message
        });
    }
};

export const getProfile = async(req, res) =>{
    try{
        const user = await prisma.user.findUnique({
            where: {id : req.user.id},
            include: {books: true}
        });
        res.json(user);
    } catch(error){
        res.status(500).json({
            message: "Error Fetching Profile", error: error.message
        });
    }
};