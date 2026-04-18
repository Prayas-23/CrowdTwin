import {
  registerUser,
  loginUser,
  userCredits,
} from "../controllers/userController.js";

import express from "express";
import userAuth from "../middlewares/auth.js";

const userRouter = express.Router();

userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);
userRouter.get("/credits", userAuth, userCredits); //userAuth is inserted as middleware to check if user is logged in or not
export default userRouter;
