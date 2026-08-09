import { Router } from 'express';
import { Project } from '../models/project.model.js';
import {
  About,
  Certification,
  Education,
  Experience,
  Resume,
  Skill,
  Social,
} from '../models/content.models.js';
import { resourceRouter, singletonRouter } from './resource.routes.js';
import authRoutes from './auth.routes.js';
import messageRoutes from './message.routes.js';
import uploadRoutes from './upload.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/messages', messageRoutes);
router.use('/uploads', uploadRoutes);

router.use('/projects', resourceRouter(Project, { bySlug: true }));
router.use('/skills', resourceRouter(Skill));
router.use('/experience', resourceRouter(Experience));
router.use('/education', resourceRouter(Education));
router.use('/certifications', resourceRouter(Certification));
router.use('/social', resourceRouter(Social));

router.use('/about', singletonRouter(About));
router.use(
  '/resume',
  singletonRouter(Resume, {
    // Swapping the file is what makes it a new version; editing the label is not.
    onUpdate(doc, body) {
      if (body.fileUrl && body.fileUrl !== doc.fileUrl) {
        body.version = (doc.version || 0) + 1;
      }
    },
  }),
);

export default router;
