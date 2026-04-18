import userModel from "../models/userModel.js";

import bcrypt from "bcrypt";

import jwt from "jsonwebtoken";

const registerUser = async (req, res) => {
  try {
    console.log(req.body);
    const { name, email, password } = req.body;
    // console.log(name);
    // console.log(email);
    // console.log(password);
    if (!name || !email || !password) {
      return res.json({ success: false, message: "Missing Details" });
    }
    const salt = await bcrypt.genSalt(10); //implement the moderate encrption which increases with increase in number but it will take time
    const hashedPassword = await bcrypt.hash(password, salt);
    const userData = {
      name,
      email,
      password: hashedPassword,
    };
    const newUser = new userModel(userData); //save in DB so new model is created

    const user = await newUser.save();
    //Then new token need to be generated to identify the user
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET); //Here a new token is created in which the ._id which is auto generated in MONGODB is passed
    //Till now we have created a user but now we need to send the token in response

    res.json({ success: true, token, user: { name: user.name } });
  } catch (err) {
    console.log(err);
    res.json({ success: false, message: err.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    // console.log(email, password);
    const user = await userModel.findOne({ email }); //Here FINDONE is used because it will return a single object whereas the only the FIND will return array of objects
    // console.log(user);
    if (!user) {
      return res.json({ success: false, message: "User not Found!" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (isMatch) {
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

      return res.json({ success: true, token, user: { name: user.name } });
    } else {
      return res.json({ success: false, message: "Invalid Credentials!" });
    }
  } catch (err) {
    console.log(err);
    res.json({ success: false, message: err.message });
  }
};

const userCredits = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await userModel.findById(userId);
    res.json({
      success: true,
      credits: user.creditBalance,
      user: { name: user.name },
    });
  } catch (err) {
    console.log(err);
    res.json({ success: false, message: err.message });
  }
};

export { loginUser, registerUser, userCredits };
