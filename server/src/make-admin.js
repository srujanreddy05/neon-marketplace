import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from './models.js';

const email = (process.argv[2] || '').trim().toLowerCase();
if (!email) {
  console.error('Usage: node src/make-admin.js <registered-email>');
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);
const user = await User.findOneAndUpdate(
  { email },
  { $set: { role: 'admin' } },
  { returnDocument: 'after' }
);
if (!user) {
  console.error(`No user found with email: ${email}`);
} else {
  console.log(`Promoted ${user.email} to role: ${user.role}`);
}
await mongoose.disconnect();