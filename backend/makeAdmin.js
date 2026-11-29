require('dotenv').config();

const mongoose = require('mongoose');
const User = require('./models/User');

async function makeAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URL);

    const email = 'testadmin@example.com';

    const user = await User.findOne({
      email: email.toLowerCase()
    });

    if (!user) {
      console.log('User not found. Register this account first.');
      return;
    }

    user.role = 'admin';
    await user.save();

    console.log(`${user.email} is now an admin.`);
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

makeAdmin();