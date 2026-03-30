const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require ('bcrypt');
const jwt = require('jsonwebtoken');
const {body, validationResult} = require('express-validator');

router.post('/signup', 
    body('name').notEmpty(),
body('email').isEmail(),
body('password').isLength({min:6}),
body('role').isIn(['jobseeker', 'employer']),
async(req, res)=> {
    const errors = validationResult(req);
    if(!errors.isEmpty()) 
        return res.status(400).json({errors: errors.array()
        });

const { name, email, password, role } = req.body;
    try {
      let user = await User.findOne({ email });
      if (user) return res.status(400).json({ msg: 'User already exists' });

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      user = new User({ name, email, password: hashedPassword, role });
      await user.save();

      const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
      res.json({ msg:"user registerd successfully",
        token:token });
    } catch (err) {
      res.status(500).send('Server error');
    }
  });

router.post('/login', 
  body('email').isEmail(),
  body('password').exists(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    try {
      const user = await User.findOne({ email });
      if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

      const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
      res.json({ token });
    } catch (err) {
      res.status(500).send('Server error');
    }
  });

module.exports = router;

