import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import User from '../models/User.model';
import Lead from '../models/Lead.model';

let mongoMemoryServer: MongoMemoryServer | null = null;

const seedDatabase = async () => {
  try {
    const totalUsers = await User.countDocuments();
    
    // Check if the administrator user exists
    let adminUser = await User.findOne({ email: 'admin@example.com' });
    if (!adminUser) {
      console.log('🌱 Admin user "admin@example.com" was missing or deleted. Restoring admin user...');
      adminUser = await User.create({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'password123',
        role: 'admin',
      });
      console.log('   - Admin restored: admin@example.com (password123)');
    }

    // Check if the sales user exists
    let salesUser = await User.findOne({ email: 'sales@example.com' });
    if (!salesUser) {
      console.log('🌱 Sales user "sales@example.com" was missing or deleted. Restoring sales user...');
      salesUser = await User.create({
        name: 'Sales Agent',
        email: 'sales@example.com',
        password: 'password123',
        role: 'sales',
      });
      console.log('   - Sales restored: sales@example.com (password123)');
    }

    // If the database was fully empty (0 users existed before restoring), also seed the mock leads
    if (totalUsers === 0) {
      console.log('🌱 Seeding initial mock leads...');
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
      console.log(`✅ ${mockLeads.length} mock leads seeded successfully!`);
    } else {
      console.log('ℹ️ Existing leads database detected. Skipping lead seeding to preserve your logs.');
    }
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  }
};

export const connectDB = async (): Promise<void> => {
  try {
    let mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error('MONGO_URI is not defined in environment variables');
    }

    console.log(`Connecting to database at: ${mongoUri}...`);

    try {
      // Try connecting directly to your configured MongoDB server first.
      // We set a 3-second timeout so it doesn't hang if the local server isn't running.
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 3000
      });
      console.log('✅ Connected successfully to your local MongoDB server!');
      
      // Seed default accounts and leads if the database is currently empty
      await seedDatabase();
    } catch (connectionError) {
      // Fallback to MongoMemoryServer only if the local server connection failed
      if (mongoUri.includes('localhost') || mongoUri.includes('127.0.0.1')) {
        console.log('ℹ️ Local MongoDB server was not reachable. Starting MongoMemoryServer as fallback...');
        try {
          mongoMemoryServer = await MongoMemoryServer.create();
          mongoUri = mongoMemoryServer.getUri();
          console.log(`✅ In-memory MongoDB server started at: ${mongoUri}`);
          await mongoose.connect(mongoUri);
          console.log('✅ MongoDB connected successfully');
          await seedDatabase();
        } catch (memError) {
          console.error('❌ Failed to start MongoMemoryServer:', memError);
          throw connectionError;
        }
      } else {
        throw connectionError;
      }
    }
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

export const closeDB = async (): Promise<void> => {
  await mongoose.disconnect();
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();
  }
};

