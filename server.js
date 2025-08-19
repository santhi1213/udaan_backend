// const express = require('express');
// const mongoose = require('mongoose');
// const multer = require('multer');
// const path = require('path');
// const cors = require('cors');
// const fs = require('fs');

// const app = express();
// const PORT = process.env.PORT || 3000;

// // Middleware
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // Fixed CORS configuration
// app.use(cors({
//   origin: function (origin, callback) {
//     // Allow requests with no origin (like mobile apps or curl requests)
//     if (!origin) return callback(null, true);
    
//     const allowedOrigins = [
//       'http://localhost:5173',
//       'http://localhost:3000', 
//       'http://localhost:3001',
//       'https://udaan-backend-5wti.onrender.com',
//       'https://your-actual-frontend-url.vercel.app',
//       'https://udaan.x-fuzion.com'
//     ];
    
//     // Check if the origin is in the allowed list
//     if (allowedOrigins.indexOf(origin) !== -1) {
//       callback(null, true);
//     } else {
//       // For development, allow all origins (remove this in production)
//       if (process.env.NODE_ENV === 'development') {
//         callback(null, true);
//       } else {
//         callback(new Error('Not allowed by CORS'));
//       }
//     }
//   },
//   credentials: true,
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//   allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
// }));

// // MongoDB connection
// const MONGODB_URI = 'mongodb+srv://chimtubob:0KihiwD7FfoV72Ab@cluster0.wwcnhfj.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

// mongoose.connect(MONGODB_URI, {
//     useNewUrlParser: true,
//     useUnifiedTopology: true,
// })
//     .then(() => console.log('Connected to MongoDB successfully'))
//     .catch(err => {
//         console.error('MongoDB connection error:', err);
//         process.exit(1); // Exit if DB connection fails
//     });

// // Create uploads directory if it doesn't exist
// const uploadsDir = './uploads';
// if (!fs.existsSync(uploadsDir)) {
//     fs.mkdirSync(uploadsDir);
// }

// // Configure multer for file uploads (resume)
// const storage = multer.diskStorage({
//     destination: function (req, file, cb) {
//         cb(null, 'uploads/');
//     },
//     filename: function (req, file, cb) {
//         const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
//         cb(null, 'resume-' + uniqueSuffix + path.extname(file.originalname));
//     }
// });

// const fileFilter = (req, file, cb) => {
//     // Accept only PDF, DOC, and DOCX files
//     if (file.mimetype === 'application/pdf' ||
//         file.mimetype === 'application/msword' ||
//         file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
//         cb(null, true);
//     } else {
//         cb(new Error('Only PDF, DOC, and DOCX files are allowed'), false);
//     }
// };

// const upload = multer({
//     storage: storage,
//     limits: {
//         fileSize: 5 * 1024 * 1024 // 5MB limit
//     },
//     fileFilter: fileFilter
// });

// // Define schema
// const registrationSchema = new mongoose.Schema({
//     fullname: {
//         type: String,
//         required: true,
//         trim: true
//     },
//     email: {
//         type: String,
//         required: true,
//         trim: true,
//         lowercase: true
//     },
//     mobileNumber: {
//         type: String,
//         required: true,
//         trim: true
//     },
//     resume: {
//         type: String,
//         default: null
//     },
//     courseInterestedIn: {
//         type: String,
//         required: true,
//         trim: true
//     },
//     timeSlotPreference: {
//         type: String,
//         required: true,
//         trim: true
//     },
//     howDidYouHearAboutUs: {
//         type: String,
//         required: true,
//         trim: true
//     },
//     createdAt: {
//         type: Date,
//         default: Date.now
//     }
// });

// // Create model
// const Registration = mongoose.model('Registration', registrationSchema);

// // Add this before your routes
// app.use((req, res, next) => {
//     console.log(`${new Date().toISOString()} - ${req.method} ${req.url} - Origin: ${req.headers.origin}`);
//     next();
// });

// // Single POST endpoint for registration
// app.post('/api/register', upload.single('resume'), async (req, res) => {
//     try {
//         const { fullname, email, mobileNumber, courseInterestedIn, timeSlotPreference, howDidYouHearAboutUs } = req.body;

//         // Basic validation
//         if (!fullname || !email || !mobileNumber || !courseInterestedIn || !timeSlotPreference || !howDidYouHearAboutUs) {
//             return res.status(400).json({
//                 success: false,
//                 error: 'All fields except resume are required'
//             });
//         }

//         // Check if email already exists
//         const existingRegistration = await Registration.findOne({ email });
//         if (existingRegistration) {
//             return res.status(400).json({
//                 success: false,
//                 error: 'Email already registered'
//             });
//         }

//         const registrationData = {
//             fullname,
//             email,
//             mobileNumber,
//             courseInterestedIn,
//             timeSlotPreference,
//             howDidYouHearAboutUs
//         };

//         // Add resume path if file was uploaded
//         if (req.file) {
//             registrationData.resume = req.file.filename;
//         }

//         const newRegistration = new Registration(registrationData);
//         const savedRegistration = await newRegistration.save();

//         res.status(201).json({
//             success: true,
//             message: 'Registration submitted successfully',
//             data: {
//                 id: savedRegistration._id,
//                 fullname: savedRegistration.fullname,
//                 email: savedRegistration.email,
//                 resumeUploaded: !!savedRegistration.resume
//             }
//         });

//     } catch (error) {
//         console.error('Registration error:', error);

//         if (error.code === 11000) {
//             res.status(400).json({
//                 success: false,
//                 error: 'Email already registered'
//             });
//         } else if (error.name === 'ValidationError') {
//             res.status(400).json({
//                 success: false,
//                 error: error.message
//             });
//         } else if (error.message === 'Only PDF, DOC, and DOCX files are allowed') {
//             res.status(400).json({
//                 success: false,
//                 error: 'Only PDF, DOC, and DOCX files are allowed for resume'
//             });
//         } else {
//             res.status(500).json({
//                 success: false,
//                 error: 'Internal server error'
//             });
//         }
//     }
// });

// // Simple health check endpoint
// app.get('/', (req, res) => {
//     res.json({
//         success: true,
//         message: 'Registration API is running',
//         endpoint: 'POST /api/register'
//     });
// });

// // Error handling middleware
// app.use((error, req, res, next) => {
//     console.error('Error details:', error);

//     if (error instanceof multer.MulterError) {
//         if (error.code === 'LIMIT_FILE_SIZE') {
//             return res.status(400).json({
//                 success: false,
//                 error: 'File too large. Maximum size is 5MB'
//             });
//         }
//     }

//     // Always return JSON, never HTML
//     res.status(500).json({
//         success: false,
//         error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
//     });
// });

// app.listen(PORT, () => {
//     console.log(`Server is running on port ${PORT}`);
//     console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
// });

const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Fixed CORS configuration
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:3000', 
      'http://localhost:3001',
      'https://udaan-backend-5wti.onrender.com',
      'https://your-actual-frontend-url.vercel.app',
      'https://udaan.x-fuzion.com'
    ];
    
    // Check if the origin is in the allowed list
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      // For development, allow all origins (remove this in production)
      if (process.env.NODE_ENV === 'development') {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// MongoDB connection
const MONGODB_URI = 'mongodb+srv://chimtubob:0KihiwD7FfoV72Ab@cluster0.wwcnhfj.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(() => console.log('Connected to MongoDB successfully'))
    .catch(err => {
        console.error('MongoDB connection error:', err);
        process.exit(1); // Exit if DB connection fails
    });

// Create uploads directory if it doesn't exist
const uploadsDir = './uploads';
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// IMPORTANT: Serve static files for uploaded resumes
// This makes files accessible via URL
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Configure multer for file uploads (resume)
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'resume-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    // Accept only PDF, DOC, and DOCX files
    if (file.mimetype === 'application/pdf' ||
        file.mimetype === 'application/msword' ||
        file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        cb(null, true);
    } else {
        cb(new Error('Only PDF, DOC, and DOCX files are allowed'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: fileFilter
});

// Updated schema to include full file URL
const registrationSchema = new mongoose.Schema({
    fullname: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    mobileNumber: {
        type: String,
        required: true,
        trim: true
    },
    resume: {
        filename: {
            type: String,
            default: null
        },
        originalname: {
            type: String,
            default: null
        },
        url: {
            type: String,
            default: null
        },
        size: {
            type: Number,
            default: null
        },
        mimetype: {
            type: String,
            default: null
        }
    },
    courseInterestedIn: {
        type: String,
        required: true,
        trim: true
    },
    timeSlotPreference: {
        type: String,
        required: true,
        trim: true
    },
    howDidYouHearAboutUs: {
        type: String,
        required: true,
        trim: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Create model
const Registration = mongoose.model('Registration', registrationSchema);

// Add this before your routes
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url} - Origin: ${req.headers.origin}`);
    next();
});

// Helper function to get base URL
const getBaseUrl = (req) => {
    return `${req.protocol}://${req.get('host')}`;
};

// Updated POST endpoint for registration
app.post('/api/register', upload.single('resume'), async (req, res) => {
    try {
        const { fullname, email, mobileNumber, courseInterestedIn, timeSlotPreference, howDidYouHearAboutUs } = req.body;

        // Basic validation
        if (!fullname || !email || !mobileNumber || !courseInterestedIn || !timeSlotPreference || !howDidYouHearAboutUs) {
            return res.status(400).json({
                success: false,
                error: 'All fields except resume are required'
            });
        }

        // Check if email already exists
        const existingRegistration = await Registration.findOne({ email });
        if (existingRegistration) {
            return res.status(400).json({
                success: false,
                error: 'Email already registered'
            });
        }

        const registrationData = {
            fullname,
            email,
            mobileNumber,
            courseInterestedIn,
            timeSlotPreference,
            howDidYouHearAboutUs
        };

        // Add complete resume info if file was uploaded
        if (req.file) {
            const baseUrl = getBaseUrl(req);
            
            // Verify file was actually saved
            const filePath = path.join(__dirname, 'uploads', req.file.filename);
            if (!fs.existsSync(filePath)) {
                throw new Error('File upload failed - file not found');
            }

            registrationData.resume = {
                filename: req.file.filename,
                originalname: req.file.originalname,
                url: `${baseUrl}/uploads/${req.file.filename}`,
                size: req.file.size,
                mimetype: req.file.mimetype
            };

            console.log('File uploaded successfully:', {
                filename: req.file.filename,
                path: filePath,
                size: req.file.size,
                exists: fs.existsSync(filePath)
            });
        }

        const newRegistration = new Registration(registrationData);
        const savedRegistration = await newRegistration.save();

        console.log('Registration saved to MongoDB:', savedRegistration._id);

        res.status(201).json({
            success: true,
            message: 'Registration submitted successfully',
            data: {
                id: savedRegistration._id,
                fullname: savedRegistration.fullname,
                email: savedRegistration.email,
                resumeUploaded: !!savedRegistration.resume.filename,
                resumeUrl: savedRegistration.resume.url || null,
                resumeFilename: savedRegistration.resume.filename || null
            }
        });

    } catch (error) {
        console.error('Registration error:', error);

        // Clean up uploaded file if registration fails
        if (req.file) {
            const filePath = path.join(__dirname, 'uploads', req.file.filename);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                console.log('Cleaned up file after error:', req.file.filename);
            }
        }

        if (error.code === 11000) {
            res.status(400).json({
                success: false,
                error: 'Email already registered'
            });
        } else if (error.name === 'ValidationError') {
            res.status(400).json({
                success: false,
                error: error.message
            });
        } else if (error.message === 'Only PDF, DOC, and DOCX files are allowed') {
            res.status(400).json({
                success: false,
                error: 'Only PDF, DOC, and DOCX files are allowed for resume'
            });
        } else {
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    }
});

// NEW: Get registration by ID (with resume access)
app.get('/api/registration/:id', async (req, res) => {
    try {
        const registration = await Registration.findById(req.params.id);
        
        if (!registration) {
            return res.status(404).json({
                success: false,
                error: 'Registration not found'
            });
        }

        // Check if resume file still exists
        let resumeAccessible = false;
        if (registration.resume.filename) {
            const filePath = path.join(__dirname, 'uploads', registration.resume.filename);
            resumeAccessible = fs.existsSync(filePath);
        }

        res.json({
            success: true,
            data: {
                ...registration.toObject(),
                resumeAccessible: resumeAccessible
            }
        });

    } catch (error) {
        console.error('Get registration error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// NEW: Get all registrations (admin endpoint)
app.get('/api/registrations', async (req, res) => {
    try {
        const registrations = await Registration.find().sort({ createdAt: -1 });
        
        // Check file accessibility for each registration
        const registrationsWithFileStatus = registrations.map(reg => {
            let resumeAccessible = false;
            if (reg.resume.filename) {
                const filePath = path.join(__dirname, 'uploads', reg.resume.filename);
                resumeAccessible = fs.existsSync(filePath);
            }
            
            return {
                ...reg.toObject(),
                resumeAccessible: resumeAccessible
            };
        });

        res.json({
            success: true,
            count: registrations.length,
            data: registrationsWithFileStatus
        });

    } catch (error) {
        console.error('Get registrations error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// NEW: Download resume endpoint (with proper headers)
app.get('/api/resume/:filename', (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(__dirname, 'uploads', filename);

        // Check if file exists
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                error: 'Resume file not found'
            });
        }

        // Get file stats
        const stats = fs.statSync(filePath);
        
        // Set appropriate headers
        const ext = path.extname(filename).toLowerCase();
        let contentType = 'application/octet-stream';
        
        if (ext === '.pdf') {
            contentType = 'application/pdf';
        } else if (ext === '.doc') {
            contentType = 'application/msword';
        } else if (ext === '.docx') {
            contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        }

        res.setHeader('Content-Type', contentType);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

        // Stream the file
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

    } catch (error) {
        console.error('Resume download error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to download resume'
        });
    }
});

// Simple health check endpoint
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Registration API is running',
        endpoints: {
            register: 'POST /api/register',
            getRegistration: 'GET /api/registration/:id',
            getAllRegistrations: 'GET /api/registrations',
            downloadResume: 'GET /api/resume/:filename',
            viewResume: 'GET /uploads/:filename'
        }
    });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Error details:', error);

    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                error: 'File too large. Maximum size is 5MB'
            });
        }
    }

    // Always return JSON, never HTML
    res.status(500).json({
        success: false,
        error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`Uploaded files accessible at: http://localhost:${PORT}/uploads/`);
    console.log(`Resume download endpoint: http://localhost:${PORT}/api/resume/`);
});