import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { generateToken } from '../middleware/auth';
import { logger } from '../utils/logger';

interface User {
  id: string;
  email: string;
  password: string;
  role: string;
  createdAt: Date;
}

const users: Map<string, User> = new Map();

class AuthController {
  register = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { email, password, role = 'user' } = req.body;

      const existingUser = Array.from(users.values()).find(
        user => user.email === email
      );

      if (existingUser) {
        res.status(409).json({
          error: 'User already exists',
          message: 'An account with this email already exists',
        });
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const userId = uuidv4();
      const newUser: User = {
        id: userId,
        email,
        password: hashedPassword,
        role,
        createdAt: new Date(),
      };

      users.set(userId, newUser);

      const token = generateToken({
        id: userId,
        email,
        role,
      });

      logger.info('User registered', { userId, email });

      res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: userId,
          email,
          role,
        },
        token,
      });
    } catch (error) {
      next(error);
    }
  };

  login = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { email, password } = req.body;

      const user = Array.from(users.values()).find(
        user => user.email === email
      );

      if (!user) {
        res.status(401).json({
          error: 'Invalid credentials',
          message: 'Email or password is incorrect',
        });
        return;
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        res.status(401).json({
          error: 'Invalid credentials',
          message: 'Email or password is incorrect',
        });
        return;
      }

      const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      logger.info('User logged in', { userId: user.id, email });

      res.json({
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
        },
        token,
      });
    } catch (error) {
      next(error);
    }
  };

  refresh = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        res.status(400).json({
          error: 'Refresh token required',
          message: 'Please provide a refresh token',
        });
        return;
      }

      res.json({
        message: 'Token refresh not implemented in this demo',
        note: 'In production, implement proper refresh token logic',
      });
    } catch (error) {
      next(error);
    }
  };

  logout = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      res.json({
        message: 'Logout successful',
        note: 'In production, invalidate the token on server side',
      });
    } catch (error) {
      next(error);
    }
  };
}

export const authController = new AuthController();