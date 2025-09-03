import { Router, Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { authMiddleware, requireRole } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/errors';
import { PrisonerService } from '../services/prisoner.service';
import { upload } from '../middleware/upload.middleware';

const router = Router();
const prisonerService = new PrisonerService();

/**
 * @swagger
 * /api/prisoners:
 *   get:
 *     summary: Get all prisoners
 *     tags: [Prisoners]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Items per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [ACTIVE, RELEASED, TRANSFERRED, DECEASED, ESCAPED]
 *       - in: query
 *         name: riskLevel
 *         schema:
 *           type: string
 *           enum: [CRITICAL, HIGH, MEDIUM, LOW, MINIMAL]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name or prisoner number
 *     responses:
 *       200:
 *         description: List of prisoners
 */
router.get('/',
  authMiddleware,
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('status').optional().isIn(['ACTIVE', 'RELEASED', 'TRANSFERRED', 'DECEASED', 'ESCAPED']),
    query('riskLevel').optional().isIn(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'MINIMAL'])
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, errors.array());
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const filters = {
      status: req.query.status as string,
      riskLevel: req.query.riskLevel as string,
      search: req.query.search as string
    };

    const result = await prisonerService.getAllPrisoners(page, limit, filters);
    
    res.json({
      success: true,
      data: result.prisoners,
      pagination: {
        page,
        limit,
        total: result.total,
        pages: Math.ceil(result.total / limit)
      }
    });
  })
);

/**
 * @swagger
 * /api/prisoners/{id}:
 *   get:
 *     summary: Get prisoner by ID
 *     tags: [Prisoners]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Prisoner details
 *       404:
 *         description: Prisoner not found
 */
router.get('/:id',
  authMiddleware,
  [
    param('id').isUUID()
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, errors.array());
    }

    const prisoner = await prisonerService.getPrisonerById(req.params.id);
    
    if (!prisoner) {
      throw new AppError('Prisoner not found', 404);
    }

    res.json({
      success: true,
      data: prisoner
    });
  })
);

/**
 * @swagger
 * /api/prisoners:
 *   post:
 *     summary: Add new prisoner
 *     tags: [Prisoners]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - dateOfBirth
 *               - gender
 *               - admissionDate
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *               gender:
 *                 type: string
 *                 enum: [MALE, FEMALE, OTHER]
 *               aadhaarNumber:
 *                 type: string
 *               admissionDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Prisoner created successfully
 */
router.post('/',
  authMiddleware,
  requireRole(['SUPER_ADMIN', 'ADMIN', 'WARDEN', 'OFFICER']),
  [
    body('firstName').notEmpty().trim(),
    body('lastName').notEmpty().trim(),
    body('dateOfBirth').isISO8601(),
    body('gender').isIn(['MALE', 'FEMALE', 'OTHER']),
    body('aadhaarNumber').optional().isLength({ min: 12, max: 12 }),
    body('admissionDate').isISO8601(),
    body('prisonId').optional().isUUID(),
    body('cellId').optional().isUUID(),
    body('crimeDescription').optional().trim(),
    body('sentenceDurationMonths').optional().isInt({ min: 0 }),
    body('riskLevel').optional().isIn(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'MINIMAL'])
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, errors.array());
    }

    const prisoner = await prisonerService.createPrisoner({
      ...req.body,
      createdBy: req.user!.userId
    });

    res.status(201).json({
      success: true,
      message: 'Prisoner added successfully',
      data: prisoner
    });
  })
);

/**
 * @swagger
 * /api/prisoners/{id}:
 *   put:
 *     summary: Update prisoner information
 *     tags: [Prisoners]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Prisoner updated successfully
 */
router.put('/:id',
  authMiddleware,
  requireRole(['SUPER_ADMIN', 'ADMIN', 'WARDEN', 'OFFICER']),
  [
    param('id').isUUID(),
    body('status').optional().isIn(['ACTIVE', 'RELEASED', 'TRANSFERRED', 'DECEASED', 'ESCAPED']),
    body('riskLevel').optional().isIn(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'MINIMAL']),
    body('cellId').optional().isUUID()
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, errors.array());
    }

    const prisoner = await prisonerService.updatePrisoner(req.params.id, {
      ...req.body,
      updatedBy: req.user!.userId
    });

    res.json({
      success: true,
      message: 'Prisoner updated successfully',
      data: prisoner
    });
  })
);

/**
 * @swagger
 * /api/prisoners/{id}:
 *   delete:
 *     summary: Delete prisoner record
 *     tags: [Prisoners]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Prisoner deleted successfully
 */
router.delete('/:id',
  authMiddleware,
  requireRole(['SUPER_ADMIN', 'ADMIN']),
  [
    param('id').isUUID()
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, errors.array());
    }

    await prisonerService.deletePrisoner(req.params.id, req.user!.userId);

    res.json({
      success: true,
      message: 'Prisoner record deleted successfully'
    });
  })
);

/**
 * @swagger
 * /api/prisoners/{id}/photo:
 *   post:
 *     summary: Upload prisoner photo
 *     tags: [Prisoners]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               photo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Photo uploaded successfully
 */
router.post('/:id/photo',
  authMiddleware,
  requireRole(['SUPER_ADMIN', 'ADMIN', 'WARDEN', 'OFFICER']),
  upload.single('photo'),
  [
    param('id').isUUID()
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, errors.array());
    }

    if (!req.file) {
      throw new AppError('Photo file is required', 400);
    }

    const photoUrl = await prisonerService.uploadPhoto(req.params.id, req.file);

    res.json({
      success: true,
      message: 'Photo uploaded successfully',
      data: { photoUrl }
    });
  })
);

/**
 * @swagger
 * /api/prisoners/{id}/biometrics:
 *   post:
 *     summary: Upload prisoner biometric data
 *     tags: [Prisoners]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fingerprintData:
 *                 type: string
 *               irisData:
 *                 type: string
 *     responses:
 *       200:
 *         description: Biometric data uploaded successfully
 */
router.post('/:id/biometrics',
  authMiddleware,
  requireRole(['SUPER_ADMIN', 'ADMIN', 'WARDEN', 'OFFICER']),
  [
    param('id').isUUID(),
    body('fingerprintData').optional().isBase64(),
    body('irisData').optional().isBase64()
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, errors.array());
    }

    await prisonerService.updateBiometrics(req.params.id, {
      fingerprintData: req.body.fingerprintData,
      irisData: req.body.irisData,
      updatedBy: req.user!.userId
    });

    res.json({
      success: true,
      message: 'Biometric data updated successfully'
    });
  })
);

/**
 * @swagger
 * /api/prisoners/{id}/medical:
 *   get:
 *     summary: Get prisoner medical history
 *     tags: [Prisoners]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Medical history retrieved
 */
router.get('/:id/medical',
  authMiddleware,
  requireRole(['SUPER_ADMIN', 'ADMIN', 'WARDEN', 'MEDICAL']),
  [
    param('id').isUUID()
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, errors.array());
    }

    const medicalHistory = await prisonerService.getMedicalHistory(req.params.id);

    res.json({
      success: true,
      data: medicalHistory
    });
  })
);

/**
 * @swagger
 * /api/prisoners/{id}/incidents:
 *   get:
 *     summary: Get prisoner incident history
 *     tags: [Prisoners]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Incident history retrieved
 */
router.get('/:id/incidents',
  authMiddleware,
  [
    param('id').isUUID()
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, errors.array());
    }

    const incidents = await prisonerService.getIncidentHistory(req.params.id);

    res.json({
      success: true,
      data: incidents
    });
  })
);

/**
 * @swagger
 * /api/prisoners/{id}/transfer:
 *   post:
 *     summary: Transfer prisoner to another facility
 *     tags: [Prisoners]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - toPrisonId
 *               - transferDate
 *               - reason
 *             properties:
 *               toPrisonId:
 *                 type: string
 *               transferDate:
 *                 type: string
 *                 format: date
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Transfer initiated successfully
 */
router.post('/:id/transfer',
  authMiddleware,
  requireRole(['SUPER_ADMIN', 'ADMIN', 'WARDEN']),
  [
    param('id').isUUID(),
    body('toPrisonId').isUUID(),
    body('transferDate').isISO8601(),
    body('reason').notEmpty().trim()
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, errors.array());
    }

    const transfer = await prisonerService.transferPrisoner(req.params.id, {
      ...req.body,
      initiatedBy: req.user!.userId
    });

    res.json({
      success: true,
      message: 'Transfer initiated successfully',
      data: transfer
    });
  })
);

export default router;
