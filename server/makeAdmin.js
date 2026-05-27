const mongoose = require('mongoose');
const User = require('./src/models/User');
require('dotenv').config();

const makeAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to Atlas');
    const user = await User.findOneAndUpdate(
      { email: 'karanmandal8409384169@gmail.com' },
      { role: 'admin' },
      { new: true }
    );
    console.log('Updated user:', user.email, 'Role:', user.role);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

makeAdmin();
