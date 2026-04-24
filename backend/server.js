const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dropverse')
.then(async () => {
  console.log('MongoDB connected');
  
  // Seed initial tasks
  const Task = require('./models/Task');
  const existingTasks = await Task.countDocuments();
  
  if (existingTasks === 0) {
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
      }
    ];
    
    await Task.insertMany(sampleTasks);
    console.log('Sample tasks seeded successfully');
  }
})
.catch(err => console.log(err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/user', require('./routes/user'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));