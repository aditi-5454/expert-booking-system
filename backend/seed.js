require('dotenv').config();
const mongoose = require('mongoose');
const Expert = require('./models/Expert');

const generateSlots = () => {
  const slots = [];
  const today = new Date();
  const times = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

  for (let d = 1; d <= 14; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() + d);
    if (date.getDay() === 0 || date.getDay() === 6) continue; // skip weekends

    const dateStr = date.toISOString().split('T')[0];
    times.forEach((time) => {
      slots.push({ date: dateStr, time, isBooked: false, bookingId: null });
    });
  }
  return slots;
};

const experts = [
  {
    name: 'Dr. Arjun Mehta',
    category: 'Technology',
    experience: 12,
    rating: 4.9,
    bio: 'Senior AI/ML architect with expertise in deep learning, NLP, and production ML systems. Previously at Google Brain and IIT Bombay faculty.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun',
    hourlyRate: 2500,
    skills: ['Machine Learning', 'Deep Learning', 'Python', 'TensorFlow', 'System Design'],
    availableSlots: generateSlots(),
  },
  {
    name: 'Priya Sharma',
    category: 'Finance',
    experience: 8,
    rating: 4.7,
    bio: 'CFA charterholder and investment strategist. Expert in equity research, portfolio management, and personal finance planning.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya',
    hourlyRate: 1800,
    skills: ['Investment Strategy', 'Equity Research', 'Portfolio Management', 'Tax Planning'],
    availableSlots: generateSlots(),
  },
  {
    name: 'Dr. Kavitha Nair',
    category: 'Healthcare',
    experience: 15,
    rating: 4.8,
    bio: 'Board-certified cardiologist with interest in preventive medicine. AIIMS Delhi alumna offering second opinions and wellness consultations.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Kavitha',
    hourlyRate: 3000,
    skills: ['Cardiology', 'Preventive Medicine', 'Wellness', 'Clinical Research'],
    availableSlots: generateSlots(),
  },
  {
    name: 'Rohit Verma',
    category: 'Marketing',
    experience: 9,
    rating: 4.6,
    bio: 'Growth marketing expert who has scaled startups from 0 to 1M users. Specializes in D2C brands, performance marketing, and brand strategy.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rohit',
    hourlyRate: 1500,
    skills: ['Growth Hacking', 'Performance Marketing', 'SEO/SEM', 'Brand Strategy', 'Analytics'],
    availableSlots: generateSlots(),
  },
  {
    name: 'Adv. Sneha Kulkarni',
    category: 'Legal',
    experience: 11,
    rating: 4.5,
    bio: 'Practicing advocate at Bombay High Court. Expert in corporate law, startup compliance, IP rights, and contract drafting.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha',
    hourlyRate: 2000,
    skills: ['Corporate Law', 'IP Rights', 'Contract Drafting', 'Startup Compliance', 'Litigation'],
    availableSlots: generateSlots(),
  },
  {
    name: 'Prof. Amit Joshi',
    category: 'Education',
    experience: 18,
    rating: 4.9,
    bio: 'IIT Madras professor turned EdTech founder. Mentors students for GATE, competitive exams, and research admissions.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Amit',
    hourlyRate: 1200,
    skills: ['GATE Preparation', 'Research Guidance', 'Data Structures', 'Algorithms', 'Academic Writing'],
    availableSlots: generateSlots(),
  },
  {
    name: 'Nisha Iyer',
    category: 'Design',
    experience: 7,
    rating: 4.7,
    bio: 'Senior UX designer at a leading fintech company. Expert in design systems, user research, and Figma-to-production workflows.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Nisha',
    hourlyRate: 1600,
    skills: ['UX Design', 'Design Systems', 'User Research', 'Figma', 'Prototyping'],
    availableSlots: generateSlots(),
  },
  {
    name: 'Vikram Singh',
    category: 'Business',
    experience: 14,
    rating: 4.6,
    bio: 'Serial entrepreneur and startup advisor. Raised $20M+ across ventures. Guides founders on product-market fit, fundraising, and scaling.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Vikram',
    hourlyRate: 3500,
    skills: ['Startup Strategy', 'Fundraising', 'Product Management', 'Team Building', 'Business Model'],
    availableSlots: generateSlots(),
  },
  {
    name: 'Dr. Meera Pillai',
    category: 'Technology',
    experience: 10,
    rating: 4.8,
    bio: 'Cybersecurity expert and ethical hacker. CEH & CISSP certified. Helps individuals and companies build secure systems.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Meera',
    hourlyRate: 2200,
    skills: ['Cybersecurity', 'Ethical Hacking', 'Cloud Security', 'Penetration Testing', 'SIEM'],
    availableSlots: generateSlots(),
  },
  {
    name: 'Rahul Bose',
    category: 'Finance',
    experience: 6,
    rating: 4.4,
    bio: 'SEBI-registered investment advisor. Specializes in mutual funds, SIP planning, tax-saving instruments for salaried professionals.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul',
    hourlyRate: 1000,
    skills: ['Mutual Funds', 'SIP Planning', 'Tax Saving', 'Retirement Planning', 'Insurance'],
    availableSlots: generateSlots(),
  },
  {
    name: 'Tanvi Agarwal',
    category: 'Marketing',
    experience: 5,
    rating: 4.5,
    bio: 'Social media and content strategy specialist. Helped 50+ brands build organic communities. Expert in Instagram, LinkedIn, and YouTube growth.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Tanvi',
    hourlyRate: 1100,
    skills: ['Social Media', 'Content Strategy', 'YouTube Growth', 'Community Building', 'Copywriting'],
    availableSlots: generateSlots(),
  },
  {
    name: 'Suresh Patel',
    category: 'Business',
    experience: 20,
    rating: 4.9,
    bio: 'Former McKinsey consultant turned independent advisor. Expertise in operational excellence, supply chain optimization, and strategic planning.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Suresh',
    hourlyRate: 4000,
    skills: ['Strategy Consulting', 'Operations', 'Supply Chain', 'Change Management', 'OKRs'],
    availableSlots: generateSlots(),
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Expert.deleteMany({});
    console.log('Cleared existing experts');

    const inserted = await Expert.insertMany(experts);
    console.log(`✅ Seeded ${inserted.length} experts successfully`);

    mongoose.disconnect();
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
