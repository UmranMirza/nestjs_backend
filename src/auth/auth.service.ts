import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SignupDto } from './dto/signup.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
) {}
  async signup(dto: SignupDto) {
    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: {
        email: dto.email,
      },
    });

    if (existingUser) {
      throw new BadRequestException('Email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        password: hashedPassword,
      },
    });

    // Don't return password
    return {
      message: 'User created successfully',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }

  async login(dto: LoginDto) {

    const user = await this.prisma.user.findUnique({
        where:{
            email:dto.email
        }
    });

    if(!user){
        throw new UnauthorizedException("Invalid Credentials");
    }

    const isMatch = await bcrypt.compare(
        dto.password,
        user.password,
    );

    if(!isMatch){
        throw new UnauthorizedException("Invalid Credentials");
    }

    const token = await this.jwtService.signAsync({

        sub:user.id,

        email:user.email

    });

    return{

        message:"Login successful",

        access_token:token

    };

}
}