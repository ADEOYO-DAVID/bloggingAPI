const User = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    try {
      const { first_name, last_name, email, password } = req.body;
  
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already exists' });
      }
  
      const hashed = await bcrypt.hash(password, 10);
  
    
      const newUser = await User.create({
        first_name,
        last_name,
        email,
        password: hashed
      });
      
      const user = newUser.toObject();
      delete user.password;

  
      res.status(201).json({
        message: 'User registered successfully',
        user
      });
  
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  };
  

exports.login = async (req, res) => {
  

  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  if (!user) return res.status(400).json({ message: 'Invalid credentials' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ message: 'Invalid credentials' });

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
  

  res.json({ token });
};
