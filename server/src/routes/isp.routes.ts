import { Router } from 'express';
import prisma from '../prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { z } from 'zod';

const router = Router();

const ispSettingsSchema = z.object({
  slug: z.string().min(3).toLowerCase(),
  businessName: z.string().min(2),
});

// Get settings for current user
router.get('/settings', requireAuth, async (req: AuthRequest, res) => {
  try {
    const settings = await prisma.ispSettings.findFirst({
      where: { user: { firebaseUid: req.user!.uid } }
    });
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update or create settings
router.put('/settings', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { slug, businessName } = ispSettingsSchema.parse(req.body);
    const { uid } = req.user!;

    const user = await prisma.user.findUnique({ where: { firebaseUid: uid } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const settings = await prisma.ispSettings.upsert({
      where: { userId: user.id },
      update: { slug, businessName },
      create: {
        userId: user.id,
        slug,
        businessName,
      }
    });

    res.json(settings);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    // Check for unique constraint on slug
    if ((error as any).code === 'P2002') {
      return res.status(400).json({ error: 'Slug already taken' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Public: Get ISP info by slug
router.get('/by-slug/:slug', async (req, res) => {
  try {
    const settings = await prisma.ispSettings.findUnique({
      where: { slug: req.params.slug },
      select: { businessName: true, slug: true }
    });
    if (!settings) return res.status(404).json({ error: 'ISP not found' });
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
