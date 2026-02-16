require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URL)
.then(()=>console.log("MongoDB Connected"))
.catch(err=>console.log(err));

const UserSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  password: String,
  balance: { type: Number, default: 0 }
});

const User = mongoose.model("User", UserSchema);

app.get("/", (req,res)=>{
  res.send("Prime Panel Backend Running");
});

app.post("/signup", async (req,res)=>{
  const {username,password} = req.body;

  const existing = await User.findOne({username});
  if(existing) return res.json({msg:"User already exists"});

  const hashed = await bcrypt.hash(password,10);
  const user = new User({username,password:hashed});
  await user.save();

  res.json({msg:"Account Created"});
});

app.post("/login", async (req,res)=>{
  const {username,password} = req.body;

  const user = await User.findOne({username});
  if(!user) return res.json({msg:"User Not Found"});

  const valid = await bcrypt.compare(password,user.password);
  if(!valid) return res.json({msg:"Wrong Password"});

  const token = jwt.sign({id:user._id},process.env.JWT_SECRET);
  res.json({token,balance:user.balance});
});

app.listen(process.env.PORT || 10000);
