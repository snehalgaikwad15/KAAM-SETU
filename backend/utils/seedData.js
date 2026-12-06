require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const WorkerProfile = require('../models/WorkerProfile');
const CustomerProfile = require('../models/CustomerProfile');
const Portfolio = require('../models/Portfolio');
const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');
const JobRequest = require('../models/JobRequest');
const Review = require('../models/Review');
const SavedWorker = require('../models/SavedWorker');
const Verification = require('../models/Verification');
const { getCityInfo } = require('./locationHelper');
const { ensureSampleAssets } = require('./sampleAssets');

const WORKERS_SEED = [
  {
    fullName: 'Rajesh Kulkarni',
    email: 'rajesh.electrician@kaamsetu.in',
    mobile: '9822011223',
    workerId: 'KS-PNQ-1001',
    profilePhoto: '/uploads/samples/worker-1.svg',
    profession: 'Electrician',
    skills: ['House Wiring', 'MCB Distribution Board', 'Inverter Setup', 'Earthing', 'LED Lighting'],
    experienceYears: 8,
    city: 'Pune',
    pinCode: '411038',
    fullAddress: 'Kothrud Stand Road, Near Karve Statue, Pune',
    languagesKnown: ['Marathi', 'Hindi', 'English'],
    expectedDailyWage: 950,
    availabilityStatus: 'Available',
    verificationStatus: 'Verified',
    isFeatured: true,
    profileViews: 342,
    bio: 'ITI certified residential & commercial electrician with 8+ years of experience in safe 3-phase wiring, smart home switchboards, inverter backups, and fault diagnosis across Pune.',
    portfolio: [
      {
        title: '3-BHK Smart MCB Panel & Concealed Wiring',
        description: 'Complete concealed copper wiring, modular switches, and RCCB surge protection for a newly renovated flat in Kothrud.',
        category: 'Electrician',
        images: ['/uploads/samples/port-electrical.svg'],
        completionDate: new Date('2026-09-12'),
        location: 'Kothrud, Pune'
      },
      {
        title: 'Solar Hybrid Inverter & Backup Installation',
        description: 'Installed 3kVA dual-battery inverter system with dedicated emergency load circuit.',
        category: 'Electrician',
        images: ['/uploads/samples/port-electrical.svg'],
        completionDate: new Date('2026-07-24'),
        location: 'Baner, Pune'
      }
    ]
  },
  {
    fullName: 'Suresh Pawar',
    email: 'suresh.plumber@kaamsetu.in',
    mobile: '9823044556',
    workerId: 'KS-PNQ-1002',
    profilePhoto: '/uploads/samples/worker-2.svg',
    profession: 'Plumber',
    skills: ['CPVC Pipe Fitting', 'Leakage Detection', 'Bathroom Sanitaryware', 'Water Tank Motor', 'Drainage Repair'],
    experienceYears: 6,
    city: 'Pune',
    pinCode: '411004',
    fullAddress: 'Deccan Gymkhana, Lane 4, Pune',
    languagesKnown: ['Marathi', 'Hindi'],
    expectedDailyWage: 850,
    availabilityStatus: 'Available',
    verificationStatus: 'Verified',
    isFeatured: true,
    profileViews: 268,
    bio: 'Specializes in concealed bathroom plumbing, concealed diverter fittings, pressure pumps, and zero-breakage leakage fixes.',
    portfolio: [
      {
        title: 'Luxury Master Bathroom Diverter & Sanitary Fitout',
        description: 'Installed Jaquar concealed diverters, wall-hung commode, and overhead rain shower pipeline.',
        category: 'Plumber',
        images: ['/uploads/samples/port-plumbing.svg'],
        completionDate: new Date('2026-10-05'),
        location: 'Shivajinagar, Pune'
      }
    ]
  },
  {
    fullName: 'Mahesh Deshmukh',
    email: 'mahesh.carpenter@kaamsetu.in',
    mobile: '9850122334',
    workerId: 'KS-BOM-1003',
    profilePhoto: '/uploads/samples/worker-3.svg',
    profession: 'Carpenter',
    skills: ['Modular Kitchen', 'Sliding Wardrobe', 'Door Frame Fitting', 'Plywood Cabinetry', 'Lock Repair'],
    experienceYears: 11,
    city: 'Mumbai',
    pinCode: '400053',
    fullAddress: 'Andheri West, Azad Nagar, Mumbai',
    languagesKnown: ['Marathi', 'Hindi', 'English'],
    expectedDailyWage: 1200,
    availabilityStatus: 'Available',
    verificationStatus: 'Verified',
    isFeatured: true,
    profileViews: 410,
    bio: 'Master carpenter delivering marine-plywood modular kitchens, space-saving wardrobes, and acoustic office partitions on schedule.',
    portfolio: [
      {
        title: 'L-Shaped Waterproof Modular Kitchen',
        description: 'Built BWR marine ply modular kitchen with tandem drawers, tall pantry unit, and quartz countertop alignment.',
        category: 'Carpenter',
        images: ['/uploads/samples/port-carpentry.svg'],
        completionDate: new Date('2026-08-19'),
        location: 'Andheri West, Mumbai'
      }
    ]
  },
  {
    fullName: 'Vikram Jadhav',
    email: 'vikram.painter@kaamsetu.in',
    mobile: '9765099881',
    workerId: 'KS-ISK-1004',
    profilePhoto: '/uploads/samples/worker-4.svg',
    profession: 'Painter',
    skills: ['Interior Emulsion', 'Exterior Waterproofing', 'Wall Putty', 'Texture Finish', 'Wood Polish'],
    experienceYears: 7,
    city: 'Nashik',
    pinCode: '422005',
    fullAddress: 'College Road, Near Kulkarni Garden, Nashik',
    languagesKnown: ['Marathi', 'Hindi'],
    expectedDailyWage: 800,
    availabilityStatus: 'Available',
    verificationStatus: 'Verification Pending',
    isFeatured: false,
    profileViews: 155,
    bio: 'Neat and dust-free residential painting specialist trained in Asian Paints Royale textures and terrace damp-proofing.',
    portfolio: [
      {
        title: 'Bungalow Exterior Weatherproof Repainting',
        description: 'Crack filling, two-coat primer, and Apex Ultima weatherproof finish for a 2-storey bungalow.',
        category: 'Painter',
        images: ['/uploads/samples/port-painting.svg'],
        completionDate: new Date('2026-09-28'),
        location: 'Gangapur Road, Nashik'
      }
    ]
  },
  {
    fullName: 'Anil Shinde',
    email: 'anil.mason@kaamsetu.in',
    mobile: '9822567890',
    workerId: 'KS-NAG-1005',
    profilePhoto: '/uploads/samples/worker-5.svg',
    profession: 'Mason',
    skills: ['Brickwork', 'Plastering', 'Vitrified Tiling', 'Granite Kitchen Platform', 'Waterproofing'],
    experienceYears: 12,
    city: 'Nagpur',
    pinCode: '440010',
    fullAddress: 'Dharampeth Extension, Nagpur',
    languagesKnown: ['Marathi', 'Hindi'],
    expectedDailyWage: 950,
    availabilityStatus: 'Available',
    verificationStatus: 'Verified',
    isFeatured: true,
    profileViews: 294,
    bio: 'Experienced masonry and laser-level tile flooring craftsman trusted by homeowners and civil contractors across Nagpur.',
    portfolio: [
      {
        title: '1400 sq.ft Vitrified Flooring & Skirting',
        description: 'Epoxy grout vitrified tile installation and granite kitchen counter fabrication.',
        category: 'Mason',
        images: ['/uploads/samples/port-masonry.svg'],
        completionDate: new Date('2026-10-14'),
        location: 'Civil Lines, Nagpur'
      }
    ]
  },
  {
    fullName: 'Nitin Kamble',
    email: 'nitin.welder@kaamsetu.in',
    mobile: '9890112244',
    workerId: 'KS-PNQ-1006',
    profilePhoto: '/uploads/samples/worker-6.svg',
    profession: 'Welder',
    skills: ['Arc Welding', 'MIG Welding', 'Safety Gate Fabrication', 'Window Grills', 'SS Staircase Railing'],
    experienceYears: 9,
    city: 'Pune',
    pinCode: '411014',
    fullAddress: 'Viman Nagar, Lane 2, Pune',
    languagesKnown: ['Marathi', 'Hindi'],
    expectedDailyWage: 1000,
    availabilityStatus: 'Available',
    verificationStatus: 'Verified',
    isFeatured: false,
    profileViews: 198,
    bio: 'Custom mild-steel and stainless-steel fabricator for main gates, balcony safety grills, pergola sheds, and rolling shutters.',
    portfolio: [
      {
        title: 'CNC Laser-Cut Main Gate & SS Railing',
        description: 'Fabricated and installed heavy-duty MS sliding gate with rust-proof primer and matte black finish.',
        category: 'Welder',
        images: ['/uploads/samples/port-welding.svg'],
        completionDate: new Date('2026-11-01'),
        location: 'Kharadi, Pune'
      }
    ]
  },
  {
    fullName: 'Prakash Gaikwad',
    email: 'prakash.furniture@kaamsetu.in',
    mobile: '9821334455',
    workerId: 'KS-BOM-1007',
    profilePhoto: '/uploads/samples/worker-7.svg',
    profession: 'Furniture Craftsman',
    skills: ['Teakwood Sofa', 'Custom Dining Table', 'Wood Carving', 'Melamine Polish', 'Furniture Restoration'],
    experienceYears: 14,
    city: 'Mumbai',
    pinCode: '400070',
    fullAddress: 'Kurla West, LBS Marg, Mumbai',
    languagesKnown: ['Marathi', 'Hindi', 'English'],
    expectedDailyWage: 1300,
    availabilityStatus: 'Busy',
    verificationStatus: 'Verified',
    isFeatured: false,
    profileViews: 230,
    bio: 'Second-generation furniture artisan crafting solid Sheesham and Burma teak beds, dining sets, and heritage furniture restoration.',
    portfolio: [
      {
        title: '6-Seater Burma Teak Dining Set',
        description: 'Hand-joined solid teak dining table with cane-back chairs and natural PU matte finish.',
        category: 'Furniture Craftsman',
        images: ['/uploads/samples/port-furniture.svg'],
        completionDate: new Date('2026-08-03'),
        location: 'Bandra, Mumbai'
      }
    ]
  },
  {
    fullName: 'Dinesh More',
    email: 'dinesh.construction@kaamsetu.in',
    mobile: '9764887766',
    workerId: 'KS-ISK-1008',
    profilePhoto: '/uploads/samples/worker-8.svg',
    profession: 'Construction Worker',
    skills: ['RCC Concrete Work', 'Scaffolding', 'Site Renovation', 'Compound Wall', 'Curing & Finishing'],
    experienceYears: 5,
    city: 'Nashik',
    pinCode: '422001',
    fullAddress: 'Panchavati, Near Ramkund, Nashik',
    languagesKnown: ['Marathi', 'Hindi'],
    expectedDailyWage: 700,
    availabilityStatus: 'Available',
    verificationStatus: 'Not Verified',
    isFeatured: false,
    profileViews: 112,
    bio: 'Reliable construction specialist experienced in residential extensions, boundary walls, scaffolding setup, and renovation helpers.',
    portfolio: [
      {
        title: 'Terrace Parapet Wall & Shed Foundation',
        description: 'Built reinforced brick parapet wall and anchor footings for rooftop solar/shed.',
        category: 'Construction Worker',
        images: ['/uploads/samples/port-construction.svg'],
        completionDate: new Date('2026-09-10'),
        location: 'Indira Nagar, Nashik'
      }
    ]
  },
  {
    fullName: 'Amol Kale',
    email: 'amol.electrician@kaamsetu.in',
    mobile: '9881002211',
    workerId: 'KS-PNQ-1009',
    profilePhoto: '/uploads/samples/worker-9.svg',
    profession: 'Electrician',
    skills: ['House Wiring', 'AC Power Point', 'Ceiling Fan', 'Switchboard Repair', 'Short Circuit Fix'],
    experienceYears: 4,
    city: 'Pune',
    pinCode: '411057',
    fullAddress: 'Wakad, Near Bhumkar Chowk, Pune',
    languagesKnown: ['Marathi', 'Hindi'],
    expectedDailyWage: 750,
    availabilityStatus: 'Available',
    verificationStatus: 'Verification Pending',
    isFeatured: false,
    profileViews: 134,
    bio: 'Prompt electrician serving Wakad, Hinjewadi, and Baner for AC power lines, geyser wiring, chandelier mounting, and urgent repairs.',
    portfolio: [
      {
        title: '2-BHK Complete Appliance Wiring & AC Lines',
        description: 'Installed dedicated 20A MCB lines for 2 split ACs, geyser, and kitchen chimney.',
        category: 'Electrician',
        images: ['/uploads/samples/port-electrical.svg'],
        completionDate: new Date('2026-10-20'),
        location: 'Wakad, Pune'
      }
    ]
  },
  {
    fullName: 'Santosh Bhosale',
    email: 'santosh.plumber@kaamsetu.in',
    mobile: '9820776655',
    workerId: 'KS-BOM-1010',
    profilePhoto: '/uploads/samples/worker-10.svg',
    profession: 'Plumber',
    skills: ['Tap & Mixer Repair', 'Overhead Tank Cleaning', 'UPVC Drainage', 'Geyser Installation'],
    experienceYears: 5,
    city: 'Mumbai',
    pinCode: '400080',
    fullAddress: 'Mulund West, Near Station, Mumbai',
    languagesKnown: ['Marathi', 'Hindi'],
    expectedDailyWage: 850,
    availabilityStatus: 'Available',
    verificationStatus: 'Verified',
    isFeatured: false,
    profileViews: 176,
    bio: 'Dependable residential plumber for society pipeline maintenance, geyser plumbing, and leakage prevention.',
    portfolio: [
      {
        title: 'Society Terrace Tank Manifold Upgrade',
        description: 'Replaced corroded GI valves with heavy-duty brass ball valves and UPVC header.',
        category: 'Plumber',
        images: ['/uploads/samples/port-plumbing.svg'],
        completionDate: new Date('2026-10-02'),
        location: 'Mulund, Mumbai'
      }
    ]
  },
  {
    fullName: 'Ramesh Suryawanshi',
    email: 'ramesh.painter@kaamsetu.in',
    mobile: '9422113344',
    workerId: 'KS-NAG-1011',
    profilePhoto: '/uploads/samples/worker-11.svg',
    profession: 'Painter',
    skills: ['Wall Putty', 'Royal Emulsion', 'Stencil Art', 'Grill Enamel Paint', 'Damp Proofing'],
    experienceYears: 9,
    city: 'Nagpur',
    pinCode: '440022',
    fullAddress: 'Pratap Nagar, Nagpur',
    languagesKnown: ['Marathi', 'Hindi'],
    expectedDailyWage: 820,
    availabilityStatus: 'Available',
    verificationStatus: 'Verified',
    isFeatured: false,
    profileViews: 164,
    bio: 'Interior and exterior painting contractor with clean floor masking, fast turnaround, and rich colour consultation.',
    portfolio: [
      {
        title: '3-BHK Festive Interior Makeover',
        description: 'Full wall putty leveling, accent geometric stencil wall, and washable matte finish.',
        category: 'Painter',
        images: ['/uploads/samples/port-painting.svg'],
        completionDate: new Date('2026-10-28'),
        location: 'Ramdaspeth, Nagpur'
      }
    ]
  },
  {
    fullName: 'Ganesh Mahajan',
    email: 'ganesh.carpenter@kaamsetu.in',
    mobile: '9822990011',
    workerId: 'KS-PNQ-1012',
    profilePhoto: '/uploads/samples/worker-12.svg',
    profession: 'Carpenter',
    skills: ['Office Workstations', 'Wooden Partition', 'TV Unit', 'Hydraulic Bed', 'Hinge Repair'],
    experienceYears: 6,
    city: 'Pune',
    pinCode: '411028',
    fullAddress: 'Hadapsar, Magarpatta Road, Pune',
    languagesKnown: ['Marathi', 'Hindi'],
    expectedDailyWage: 950,
    availabilityStatus: 'Available',
    verificationStatus: 'Not Verified',
    isFeatured: false,
    profileViews: 141,
    bio: 'Specialist in modern laminate TV units, hydraulic storage beds, and compact study desks for Pune apartments.',
    portfolio: [
      {
        title: 'Floating TV Console & Study Desk',
        description: 'Custom fluted-laminate living room TV unit with hidden wiring channels.',
        category: 'Carpenter',
        images: ['/uploads/samples/port-carpentry.svg'],
        completionDate: new Date('2026-11-10'),
        location: 'Hadapsar, Pune'
      }
    ]
  }
];

const CUSTOMERS_SEED = [
  {
    fullName: 'Ananya Kulkarni',
    email: 'customer1@kaamsetu.in',
    mobile: '9823110099',
    city: 'Pune',
    address: 'Flat 402, Green Park Residency, Kothrud, Pune',
    pinCode: '411038',
    customerType: 'Homeowner'
  },
  {
    fullName: 'Rohit Sharma',
    email: 'customer2@kaamsetu.in',
    mobile: '9820445588',
    city: 'Mumbai',
    address: '704, Sea Breeze Tower, Andheri West, Mumbai',
    pinCode: '400053',
    customerType: 'Contractor'
  },
  {
    fullName: 'Priya Deshpande',
    email: 'customer3@kaamsetu.in',
    mobile: '9423556677',
    city: 'Nagpur',
    address: 'Plot 18, Shankar Nagar, Nagpur',
    pinCode: '440010',
    customerType: 'Business'
  }
];

async function seedDatabase({ force = false } = {}) {
  ensureSampleAssets();

  const existingUsers = await User.countDocuments();
  if (existingUsers > 0 && !force) {
    console.log('Database already populated. Skipping auto-seed.');
    return;
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      WorkerProfile.deleteMany({}),
      CustomerProfile.deleteMany({}),
      Portfolio.deleteMany({}),
      Job.deleteMany({}),
      JobApplication.deleteMany({}),
      JobRequest.deleteMany({}),
      Review.deleteMany({}),
      SavedWorker.deleteMany({}),
      Verification.deleteMany({})
    ]);
  }

  console.log('Seeding KAAM-SETU demo data...');

  // 1. Admin User
  const adminUser = await User.create({
    fullName: 'KAAM-SETU Admin',
    email: 'admin@kaamsetu.in',
    mobile: '9000000001',
    password: 'Admin@123',
    role: 'admin',
    languagePreference: 'en'
  });

  // 2. Seed Workers & Portfolios
  const workerDocs = [];
  for (const w of WORKERS_SEED) {
    const user = await User.create({
      fullName: w.fullName,
      email: w.email,
      mobile: w.mobile,
      password: 'Worker@123',
      role: 'worker',
      languagePreference: 'en'
    });

    const cityInfo = getCityInfo(w.city);
    const workerProfile = await WorkerProfile.create({
      user: user._id,
      workerId: w.workerId,
      fullName: w.fullName,
      mobile: w.mobile,
      email: w.email,
      profilePhoto: w.profilePhoto,
      profession: w.profession,
      skills: w.skills,
      experienceYears: w.experienceYears,
      state: 'Maharashtra',
      city: w.city,
      pinCode: w.pinCode,
      fullAddress: w.fullAddress,
      coordinates: {
        lat: cityInfo.lat + (Math.random() - 0.5) * 0.03,
        lng: cityInfo.lng + (Math.random() - 0.5) * 0.03
      },
      languagesKnown: w.languagesKnown,
      expectedDailyWage: w.expectedDailyWage,
      availabilityStatus: w.availabilityStatus,
      bio: w.bio,
      verificationStatus: w.verificationStatus,
      isFeatured: w.isFeatured,
      profileViews: w.profileViews
    });

    for (const p of w.portfolio) {
      await Portfolio.create({
        worker: user._id,
        workerProfile: workerProfile._id,
        ...p
      });
    }

    // Verification records
    if (w.verificationStatus === 'Verified') {
      await Verification.create({
        worker: user._id,
        workerProfile: workerProfile._id,
        documentType: 'Aadhaar Card (Masked)',
        documentNumberMasked: 'XXXX-XXXX-4829',
        documentImage: '/uploads/samples/sample-id-doc.svg',
        status: 'Verified',
        adminNotes: 'Identity document matched with registered name & mobile.',
        reviewedBy: adminUser._id,
        reviewedAt: new Date()
      });
    } else if (w.verificationStatus === 'Verification Pending') {
      await Verification.create({
        worker: user._id,
        workerProfile: workerProfile._id,
        documentType: 'Skill India / ITI Certificate',
        documentNumberMasked: 'ITI-MH-2024-771',
        documentImage: '/uploads/samples/sample-id-doc.svg',
        status: 'Verification Pending'
      });
    }

    workerDocs.push({ user, profile: workerProfile });
  }

  // 3. Seed Customers
  const customerDocs = [];
  for (const c of CUSTOMERS_SEED) {
    const user = await User.create({
      fullName: c.fullName,
      email: c.email,
      mobile: c.mobile,
      password: 'Customer@123',
      role: 'customer',
      languagePreference: 'en'
    });
    const profile = await CustomerProfile.create({
      user: user._id,
      ...c
    });
    customerDocs.push({ user, profile });
  }

  // 4. Seed Job Requests (Completed, Accepted, Pending, Rejected)
  const req1 = await JobRequest.create({
    customer: customerDocs[0].user._id,
    customerProfile: customerDocs[0].profile._id,
    worker: workerDocs[0].user._id,
    workerProfile: workerDocs[0].profile._id,
    jobTitle: '2-BHK MCB Panel Upgrade & Inverter Connection',
    requiredProfession: 'Electrician',
    description: 'Need rewiring of main distribution box with RCCB protection and connecting 2kVA home inverter.',
    requiredSkills: ['House Wiring', 'MCB Distribution Board', 'Inverter Setup'],
    workLocation: 'Green Park Residency, Kothrud, Pune',
    city: 'Pune',
    pinCode: '411038',
    expectedBudget: 1000,
    jobDate: new Date('2026-11-05'),
    contactInfo: '9823110099',
    status: 'Completed',
    workerNote: 'Completed neatly with 40A RCCB testing.',
    matchScore: 97,
    hasReview: true
  });

  const req2 = await JobRequest.create({
    customer: customerDocs[0].user._id,
    customerProfile: customerDocs[0].profile._id,
    worker: workerDocs[1].user._id,
    workerProfile: workerDocs[1].profile._id,
    jobTitle: 'Master Bathroom Leakage & Diverter Replacement',
    requiredProfession: 'Plumber',
    description: 'Fix slow seepage behind shower mixer and install new brass diverter cartridge.',
    requiredSkills: ['Leakage Detection', 'Bathroom Sanitaryware'],
    workLocation: 'Kothrud, Pune',
    city: 'Pune',
    pinCode: '411038',
    expectedBudget: 900,
    jobDate: new Date('2026-11-14'),
    contactInfo: '9823110099',
    status: 'Completed',
    workerNote: 'Tested pressure for 24 hours, zero leaks.',
    matchScore: 94,
    hasReview: true
  });

  const req3 = await JobRequest.create({
    customer: customerDocs[1].user._id,
    customerProfile: customerDocs[1].profile._id,
    worker: workerDocs[2].user._id,
    workerProfile: workerDocs[2].profile._id,
    jobTitle: 'Modular Wardrobe Sliding Door Alignment',
    requiredProfession: 'Carpenter',
    description: 'Install soft-close channels and align 3-door sliding wardrobe in master bedroom.',
    requiredSkills: ['Sliding Wardrobe', 'Plywood Cabinetry'],
    workLocation: 'Andheri West, Mumbai',
    city: 'Mumbai',
    pinCode: '400053',
    expectedBudget: 1250,
    jobDate: new Date('2026-12-10'),
    contactInfo: '9820445588',
    status: 'Accepted',
    workerNote: 'Will arrive at 9:30 AM with Hettich tracks.',
    matchScore: 96
  });

  const req4 = await JobRequest.create({
    customer: customerDocs[0].user._id,
    customerProfile: customerDocs[0].profile._id,
    worker: workerDocs[5].user._id,
    workerProfile: workerDocs[5].profile._id,
    jobTitle: 'Balcony Invisible Grill & MS Safety Gate',
    requiredProfession: 'Welder',
    description: 'Measure and fabricate heavy MS safety door for apartment entrance.',
    requiredSkills: ['Safety Gate Fabrication', 'Arc Welding'],
    workLocation: 'Kothrud, Pune',
    city: 'Pune',
    pinCode: '411038',
    expectedBudget: 1100,
    jobDate: new Date('2026-12-15'),
    contactInfo: '9823110099',
    status: 'Pending',
    matchScore: 92
  });

  const req5 = await JobRequest.create({
    customer: customerDocs[2].user._id,
    customerProfile: customerDocs[2].profile._id,
    worker: workerDocs[4].user._id,
    workerProfile: workerDocs[4].profile._id,
    jobTitle: 'Boutique Showroom Vitrified Floor Tiling',
    requiredProfession: 'Mason',
    description: 'Lay 600x1200mm vitrified tiles with 2mm spacers and epoxy grouting.',
    requiredSkills: ['Vitrified Tiling', 'Flooring'],
    workLocation: 'Shankar Nagar, Nagpur',
    city: 'Nagpur',
    pinCode: '440010',
    expectedBudget: 1000,
    jobDate: new Date('2026-11-18'),
    contactInfo: '9423556677',
    status: 'Completed',
    workerNote: 'Floor leveling completed with laser guide.',
    matchScore: 95,
    hasReview: true
  });

  await JobRequest.create({
    customer: customerDocs[1].user._id,
    customerProfile: customerDocs[1].profile._id,
    worker: workerDocs[6].user._id,
    workerProfile: workerDocs[6].profile._id,
    jobTitle: 'Urgent Teak Dining Table Polish',
    requiredProfession: 'Furniture Craftsman',
    description: 'Need 1-day PU polish refresh before family event.',
    requiredSkills: ['Melamine Polish', 'Furniture Restoration'],
    workLocation: 'Andheri West, Mumbai',
    city: 'Mumbai',
    pinCode: '400053',
    expectedBudget: 1200,
    jobDate: new Date('2026-12-08'),
    contactInfo: '9820445588',
    status: 'Rejected',
    workerNote: 'Currently booked on another teakwood site until Friday.',
    matchScore: 84
  });

  // 5. Seed Reviews for Completed Jobs
  await Review.create([
    {
      worker: workerDocs[0].user._id,
      workerProfile: workerDocs[0].profile._id,
      customer: customerDocs[0].user._id,
      jobRequest: req1._id,
      rating: 5,
      comment: 'Rajesh ji arrived on time, explained the MCB load distribution clearly, and finished the wiring cleanly without breaking plaster.',
      isVerifiedJobReview: true
    },
    {
      worker: workerDocs[1].user._id,
      workerProfile: workerDocs[1].profile._id,
      customer: customerDocs[0].user._id,
      jobRequest: req2._id,
      rating: 5,
      comment: 'Very honest pricing and solved a 3-month-old bathroom leakage in half a day.',
      isVerifiedJobReview: true
    },
    {
      worker: workerDocs[4].user._id,
      workerProfile: workerDocs[4].profile._id,
      customer: customerDocs[2].user._id,
      jobRequest: req5._id,
      rating: 5,
      comment: 'Excellent tile alignment and clean finishing for our showroom in Nagpur. Highly recommended.',
      isVerifiedJobReview: true
    }
  ]);

  // Update worker rating stats & completedJobsCount
  await WorkerProfile.findByIdAndUpdate(workerDocs[0].profile._id, {
    averageRating: 4.9,
    totalReviews: 1,
    completedJobsCount: 18
  });
  await WorkerProfile.findByIdAndUpdate(workerDocs[1].profile._id, {
    averageRating: 4.8,
    totalReviews: 1,
    completedJobsCount: 14
  });
  await WorkerProfile.findByIdAndUpdate(workerDocs[2].profile._id, {
    averageRating: 4.9,
    totalReviews: 0,
    completedJobsCount: 24
  });
  await WorkerProfile.findByIdAndUpdate(workerDocs[4].profile._id, {
    averageRating: 5.0,
    totalReviews: 1,
    completedJobsCount: 31
  });
  await WorkerProfile.findByIdAndUpdate(workerDocs[5].profile._id, {
    averageRating: 4.7,
    totalReviews: 0,
    completedJobsCount: 12
  });
  await WorkerProfile.findByIdAndUpdate(workerDocs[6].profile._id, {
    averageRating: 4.8,
    totalReviews: 0,
    completedJobsCount: 22
  });
  await WorkerProfile.findByIdAndUpdate(workerDocs[9].profile._id, {
    averageRating: 4.6,
    totalReviews: 0,
    completedJobsCount: 9
  });
  await WorkerProfile.findByIdAndUpdate(workerDocs[10].profile._id, {
    averageRating: 4.7,
    totalReviews: 0,
    completedJobsCount: 15
  });

  // 6. Seed Saved Workers & Contacted Workers for Customer 1
  await SavedWorker.create([
    { customer: customerDocs[0].user._id, workerProfile: workerDocs[0].profile._id, notes: 'Trusted electrician in Kothrud' },
    { customer: customerDocs[0].user._id, workerProfile: workerDocs[2].profile._id, notes: 'For kitchen upgrade next month' }
  ]);

  customerDocs[0].profile.contactedWorkers.push(
    { workerProfile: workerDocs[0].profile._id, channel: 'Job Request', note: 'MCB Panel Upgrade' },
    { workerProfile: workerDocs[1].profile._id, channel: 'Call', note: 'Asked for plumbing inspection' }
  );
  await customerDocs[0].profile.save();

  // 7. Seed Open Jobs & Applications
  const openJob1 = await Job.create({
    postedByCustomer: customerDocs[0].user._id,
    customerProfile: customerDocs[0].profile._id,
    title: 'Society Staircase LED & Sensor Lighting Installation',
    requiredProfession: 'Electrician',
    description: 'Need an electrician to install 16 motion-sensor LED lights across 4 floors of our Kothrud housing society.',
    requiredSkills: ['LED Lighting', 'House Wiring', 'Earthing'],
    city: 'Pune',
    pinCode: '411038',
    workLocation: 'Green Park Society, Kothrud, Pune',
    expectedBudget: 950,
    jobDate: new Date('2026-12-18'),
    contactInfo: '9823110099',
    status: 'Open'
  });

  await Job.create([
    {
      postedByCustomer: customerDocs[1].user._id,
      customerProfile: customerDocs[1].profile._id,
      title: 'Office Cabin Acoustic Partition & Door Work',
      requiredProfession: 'Carpenter',
      description: 'Looking for experienced carpenter for commercial office woodwork in Andheri.',
      requiredSkills: ['Door Frame Fitting', 'Plywood Cabinetry'],
      city: 'Mumbai',
      pinCode: '400053',
      workLocation: 'Veera Desai Road, Andheri West, Mumbai',
      expectedBudget: 1200,
      jobDate: new Date('2026-12-20'),
      contactInfo: '9820445588',
      status: 'Open'
    },
    {
      postedByCustomer: customerDocs[2].user._id,
      customerProfile: customerDocs[2].profile._id,
      title: 'Storefront Exterior Weatherproof Painting',
      requiredProfession: 'Painter',
      description: 'Need exterior primer and weatherproof coat for retail store facade.',
      requiredSkills: ['Exterior Waterproofing', 'Wall Putty'],
      city: 'Nagpur',
      pinCode: '440010',
      workLocation: 'Shankar Nagar Square, Nagpur',
      expectedBudget: 850,
      jobDate: new Date('2026-12-22'),
      contactInfo: '9423556677',
      status: 'Open'
    }
  ]);

  await JobApplication.create({
    job: openJob1._id,
    worker: workerDocs[8].user._id,
    workerProfile: workerDocs[8].profile._id,
    coverNote: 'I have installed motion sensor lights in 3 societies in Wakad and Kothrud. Available this week.',
    proposedDailyWage: 800,
    status: 'Applied'
  });

  console.log('KAAM-SETU demo data seeded successfully!');
}

if (require.main === module) {
  const connectDB = require('../config/db');
  connectDB()
    .then(() => seedDatabase({ force: true }))
    .then(() => {
      console.log('Seed script completed.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
