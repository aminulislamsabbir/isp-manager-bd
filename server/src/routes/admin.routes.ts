import { Router } from 'express';
import prisma from '../prisma';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// All routes here require admin access
router.use(requireAuth);
router.use(requireAdmin);

// Platform-wide stats
router.get('/stats', async (req: AuthRequest, res) => {
  try {
    const [totalUsers, totalIsps, totalComplaints, openComplaints] = await Promise.all([
      prisma.user.count(),
      prisma.ispSettings.count(),
      prisma.complaint.count(),
      prisma.complaint.count({ where: { status: { not: 'resolved' } } }),
    ]);

    res.json({
      totalUsers,
      totalIsps,
      totalComplaints,
      openComplaints,
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// List all ISPs with complaint counts
router.get('/isps', async (req: AuthRequest, res) => {
  try {
    const isps = await prisma.ispSettings.findMany({
      include: {
        user: { select: { fullName: true, phone: true } },
        _count: { select: { complaints: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(isps);
  } catch (error) {
    console.error('Admin ISPs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// List all complaints across ISPs
router.get('/complaints', async (req: AuthRequest, res) => {
  try {
    const { status, page = '1', limit = '20' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [complaints, total] = await Promise.all([
      prisma.complaint.findMany({
        where: status ? { status: status as string } : {},
        include: {
          owner: { select: { fullName: true, ispName: true } },
          ispSettings: { select: { businessName: true, slug: true } }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit as string),
      }),
      prisma.complaint.count({
        where: status ? { status: status as string } : {}
      })
    ]);

    res.json({ complaints, total, page: parseInt(page as string), limit: parseInt(limit as string) });
  } catch (error) {
    console.error('Admin complaints error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
