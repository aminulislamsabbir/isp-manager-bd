import { Router } from 'express';
import prisma from '../prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { z } from 'zod';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();

// Setup Multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images are allowed'));
    }
  }
});

// Ticket number generator logic
async function generateTicketNumber() {
  const date = new Date();
  const dateStr = `${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}`;
  
  // Find latest complaint for today to increment counter
  const latest = await prisma.complaint.findFirst({
    where: { ticketNumber: { startsWith: `TKT-${dateStr}-` } },
    orderBy: { createdAt: 'desc' }
  });

  let counter = 1;
  if (latest) {
    const lastNum = parseInt(latest.ticketNumber.split('-').pop() || '0');
    counter = lastNum + 1;
  }

  return `TKT-${dateStr}-${counter.toString().padStart(3, '0')}`;
}

// Public: Submit a complaint
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { ispSlug, customerName, phone, areaName, buildingName, category, description } = req.body;
    
    const isp = await prisma.ispSettings.findUnique({
      where: { slug: ispSlug },
      include: { user: true }
    });

    if (!isp) return res.status(404).json({ error: 'ISP not found' });

    const ticketNumber = await generateTicketNumber();
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const complaint = await prisma.complaint.create({
      data: {
        ispOwnerId: isp.userId,
        ispSettingsId: isp.id,
        ticketNumber,
        customerName,
        phone,
        areaName,
        buildingName,
        category,
        description,
        imageUrl,
      }
    });

    res.status(201).json(complaint);
  } catch (error) {
    console.error('Error submitting complaint:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Auth: List complaints for owner
router.get('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { status } = req.query;
    const complaints = await prisma.complaint.findMany({
      where: {
        owner: { firebaseUid: req.user!.uid },
        ...(status ? { status: status as string } : {})
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Auth: Get stats
router.get('/stats', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { uid } = req.user!;
    const counts = await prisma.complaint.groupBy({
      by: ['status'],
      where: { owner: { firebaseUid: uid } },
      _count: true
    });

    // Calculate start of today in Bangladesh timezone (UTC+6)
    const now = new Date();
    const bdOffset = 6 * 60 * 60 * 1000; // UTC+6 in ms
    const bdNow = new Date(now.getTime() + bdOffset);
    const startOfDayBD = new Date(Date.UTC(bdNow.getUTCFullYear(), bdNow.getUTCMonth(), bdNow.getUTCDate()) - bdOffset);

    const todayCount = await prisma.complaint.count({
      where: {
        owner: { firebaseUid: uid },
        createdAt: { gte: startOfDayBD }
      }
    });
    
    const stats = {
      total: counts.reduce((acc, curr) => acc + curr._count, 0),
      today: todayCount,
      new: counts.find(c => c.status === 'new')?._count || 0,
      in_progress: counts.find(c => c.status === 'in_progress')?._count || 0,
      resolved: counts.find(c => c.status === 'resolved')?._count || 0,
    };
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Auth: Update status
router.patch('/:id/status', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;
    
    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: { owner: true }
    });

    if (!complaint || complaint.owner.firebaseUid !== req.user!.uid) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    const updated = await prisma.complaint.update({
      where: { id },
      data: { status }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
