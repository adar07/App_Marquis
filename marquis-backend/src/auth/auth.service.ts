import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Utilisateur } from '../common/entities/utilisateur.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Utilisateur)
    private utilisateurRepository: Repository<Utilisateur>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.utilisateurRepository.findOne({
      where: { email, actif: true },
    });

    if (user && await this.comparePassword(password, user.motDePasseHash)) {
      const { motDePasseHash, ...result } = user;
      return result;
    }

    return null;
  }

  async login(user: any) {
    const payload = { 
      email: user.email, 
      sub: user.id,
      role: user.role,
    };
    
    return {
      access_token: this.jwtService.sign(payload, {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn: '1h',
      }),
      refresh_token: this.jwtService.sign(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET') || this.configService.get('JWT_SECRET'),
        expiresIn: '7d',
      }),
      user: {
        id: user.id,
        email: user.email,
        nom: user.nom,
        role: user.role,
      },
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET') || this.configService.get('JWT_SECRET'),
      });
      
      const newAccessToken = this.jwtService.sign({
        email: payload.email,
        sub: payload.sub,
        role: payload.role,
      }, {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn: '1h',
      });

      return { access_token: newAccessToken };
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  async register(userData: any) {
    const hashedPassword = await this.hashPassword(userData.motDePasse);
    
    const user = this.utilisateurRepository.create({
      ...userData,
      motDePasseHash: hashedPassword,
    });

    const savedUser = await this.utilisateurRepository.save(user);
    const { motDePasseHash, ...result } = savedUser;
    
    return result;
  }

  async getProfile(userId: string) {
    const user = await this.utilisateurRepository.findOne({
      where: { id: userId },
      select: ['id', 'nom', 'email', 'role', 'telephone', 'actif', 'createdAt'],
    });

    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }

    return user;
  }
}
