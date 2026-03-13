import mongoose, { mongo } from "mongoose";
import bcrypt, { compare } from "bcryptjs";
import validator from "validator";

// Creating the User Schema for validation
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please provide your name!"],
  },
  email: {
    type: String,
    required: [true, "Please provide your email!"],
    unique: true,
    lowercase: true,
    //validating the email
    validate: [validator.isEmail, "Please provide a valid email!"],
  },
  password: {
    type: String,
    required: [true, "Please provide a secure password"],
    minlength: 8,
    select: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Hash the password with the mongoose middleware
userSchema.pre("save", async function () {
  //check if the password was modified and if it wasnt skip the step hence next()
  if (!this.isModified("password")) {
    return;
  }

  //if the password was modified then hash the password with a computational power of 12
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.correctPassword = async function (
  //the (candidatePassword) is the password passed into the form
  candidatePassword,
  // the (userPassword) is the actual password of the specific user
  userPassword,
) {
  //compare the candiate password and the user password with the bycrypt
  // compare function imported as a named import up there
  return await compare(candidatePassword, userPassword);
};

//creating the user model
export default mongoose.model("User", userSchema);
