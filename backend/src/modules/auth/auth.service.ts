import bcrypt from 'bcryptjs';
import { prisma } from '../../config/db';
import { signToken } from '../../utils/jwt';
import { Role } from '@prisma/client';

export class AuthService {
  static async register(data: { name: string; email: string; passwordHash: string; role: Role }) {
    const existing = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existing) {
      const error: any = new Error('Email is already registered');
      error.status = 409;
      error.field = 'email';
      throw error;
    }

    const passwordHash = await bcrypt.hash(data.passwordHash, 10);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        role: data.role,
      },
    });

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }

  static async login(data: { email: string; passwordHash: string }) {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      const error: any = new Error('Invalid email or password');
      error.status = 401;
      error.field = 'email';
      throw error;
    }

    const isValid = await bcrypt.compare(data.passwordHash, user.passwordHash);
    if (!isValid) {
      const error: any = new Error('Invalid email or password');
      error.status = 401;
      error.field = 'password';
      throw error;
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }
}
