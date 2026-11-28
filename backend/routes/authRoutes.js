import express from 'express';
import { register, login } from '../controllers/authController.js';
import { validateRegister, validateLogin, validate } from '../middlewares/validationMiddleware.js';

const router = express.Router();

router.post('/register', 
  validateRegister,
  validate,
  async (req, res, next) => {
    try {
      const result = await register(req.body.email, req.body.password);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  }
);

router.post('/login', 
  validateLogin,
  validate,
  async (req, res, next) => {
    try {
      const result = await login(req.body.email, req.body.password);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

export default router;