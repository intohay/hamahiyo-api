import { Router } from 'express';
import { authController } from '../controllers/authController';
import { validateLogin, validateRegister } from '../validators/authValidator';

const router = Router();

router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

export default router;