import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.model';
import Lead from '../models/Lead.model';
import Activity from '../models/Activity.model';

dotenv.config();

const forceSeed = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error('MONGO_URI is not defined in environment variables');
    }

    console.log(`Connecting to database at: ${mongoUri}...`);
    await mongoose.connect(mongoUri);
    console.log('✅ Connected successfully to database');

    console.log('🧹 Clearing all users, leads, and activity logs from database...');
    await Promise.all([
      User.deleteMany({}),
      Lead.deleteMany({}),
      Activity.deleteMany({})
    ]);
    console.log('✅ Database cleared.');

    console.log('🌱 Restoring default admin and sales users...');
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
    });

    const salesUser = await User.create({
      name: 'Sales Agent',
      email: 'sales@example.com',
      password: 'password123',
      role: 'sales',
    });

    console.log('✅ Users created successfully:');
    console.log('   - Admin: admin@example.com (password123)');
    console.log('   - Sales: sales@example.com (password123)');

    console.log('🌱 Restoring 12 mock leads...');
    const mockLeads = [
      {
        name: 'Rahul Sharma',
        email: 'rahul.sharma@example.com',
        status: 'New',
        source: 'Website',
        notes: 'Interested in enterprise cloud migration pricing.',
        createdBy: adminUser._id,
        assignedTo: adminUser._id,
      },
      {
        name: 'Priya Patel',
        email: 'priya.patel@example.com',
        status: 'Contacted',
        source: 'Instagram',
        notes: 'Inquired through DM about dashboard templates.',
        createdBy: salesUser._id,
        assignedTo: salesUser._id,
      },
      {
        name: 'Amit Verma',
        email: 'amit.verma@example.com',
        status: 'Qualified',
        source: 'Referral',
        notes: 'Referred by key client. Budget is confirmed and approved.',
        createdBy: adminUser._id,
        assignedTo: adminUser._id,
      },
      {
        name: 'Sneha Reddy',
        email: 'sneha.reddy@example.com',
        status: 'Lost',
        source: 'Website',
        notes: 'Competitor offered a lower custom license pricing tier.',
        createdBy: salesUser._id,
        assignedTo: salesUser._id,
      },
      {
        name: 'Rohan Gupta',
        email: 'rohan.gupta@example.com',
        status: 'New',
        source: 'Website',
        notes: 'Downloaded whitepaper. Needs initial onboarding call scheduling.',
        createdBy: salesUser._id,
        assignedTo: salesUser._id,
      },
      {
        name: 'Ananya Sen',
        email: 'ananya.sen@example.com',
        status: 'Qualified',
        source: 'Instagram',
        notes: 'High intent lead. Ready for a detailed custom solution demo.',
        createdBy: adminUser._id,
        assignedTo: adminUser._id,
      },
      {
        name: 'Vikram Singh',
        email: 'vikram.singh@example.com',
        status: 'Contacted',
        source: 'Referral',
        notes: 'Left voicemail. Will follow up tomorrow morning.',
        createdBy: salesUser._id,
        assignedTo: salesUser._id,
      },
      {
        name: 'Kavita Nair',
        email: 'kavita.nair@example.com',
        status: 'New',
        source: 'Website',
        notes: 'Requested product comparison sheet via newsletter link.',
        createdBy: adminUser._id,
        assignedTo: adminUser._id,
      },
      {
        name: 'Deepak Joshi',
        email: 'deepak.joshi@example.com',
        status: 'Qualified',
        source: 'Website',
        notes: 'Pre-qualified lead. Tech stack aligns with our enterprise offering.',
        createdBy: salesUser._id,
        assignedTo: salesUser._id,
      },
      {
        name: 'Meera Rao',
        email: 'meera.rao@example.com',
        status: 'Lost',
        source: 'Instagram',
        notes: 'Not a good fit for current product line features.',
        createdBy: adminUser._id,
        assignedTo: adminUser._id,
      },
      {
        name: 'Suresh Kumar',
        email: 'suresh.kumar@example.com',
        status: 'Contacted',
        source: 'Referral',
        notes: 'Sent sales deck. Waiting for their engineering feedback.',
        createdBy: salesUser._id,
        assignedTo: salesUser._id,
      },
      {
        name: 'Nisha Gupta',
        email: 'nisha.gupta@example.com',
        status: 'New',
        source: 'Website',
        notes: 'Inbound trial request. Email verification completed.',
        createdBy: adminUser._id,
        assignedTo: adminUser._id,
      }
    ];

    await Lead.create(mockLeads);
    console.log(`✅ ${mockLeads.length} mock leads restored successfully!`);
    
    await mongoose.disconnect();
    console.log('👋 Seeder finished. Database connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeder failed:', error);
    process.exit(1);
  }
};

forceSeed();
