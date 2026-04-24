const mongoose = require('mongoose');
const Task = require('./models/Task');
require('dotenv').config();

const seedTasks = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dropverse');
    console.log('Connected to MongoDB');

    const existingTasks = await Task.countDocuments();
    if (existingTasks > 0) {
      console.log('Tasks already exist, skipping seed');
      return;
    }

    const sampleTasks = [
      {
        title: "Follow @DropVerse on X",
        description: "Follow our official X (Twitter) account @DropVerse to stay updated with the latest news and announcements.",
        type: "follow",
        reward: 0.02,
        isActive: true
      },
      {
        title: "Like our announcement tweet",
        description: "Find and like our latest announcement tweet about the platform launch.",
        type: "like",
        reward: 0.03,
        isActive: true
      },
      {
        title: "Retweet our promo tweet",
        description: "Retweet our promotional tweet to help spread the word about DropVerse.",
        type: "retweet",
        reward: 0.04,
        isActive: true
      },
      {
        title: "Post about DropVerse",
        description: "Create an original tweet mentioning @DropVerse and sharing your experience or thoughts about the platform.",
        type: "post",
        reward: 0.05,
        isActive: true
      },
      {
        title: "Follow @Coinbase on X",
        description: "Follow Coinbase's official X account to stay updated with crypto news and Base ecosystem developments.",
        type: "follow",
        reward: 0.025,
        isActive: true
      },
      {
        title: "Like Base Network announcement",
        description: "Find and like the official Base Network announcement tweet.",
        type: "like",
        reward: 0.035,
        isActive: true
      },
      {
        title: "Follow @base on X",
        description: "Follow the official Base network X account for updates on Layer 2 developments.",
        type: "follow",
        reward: 0.02,
        isActive: true
      },
      {
        title: "Retweet Base ecosystem tweet",
        description: "Retweet an official tweet about the Base ecosystem growth and opportunities.",
        type: "retweet",
        reward: 0.045,
        isActive: true
      }
    ];

    await Task.insertMany(sampleTasks);
    console.log(`${sampleTasks.length} sample tasks seeded successfully`);

  } catch (error) {
    console.error('Error seeding tasks:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
};

seedTasks();