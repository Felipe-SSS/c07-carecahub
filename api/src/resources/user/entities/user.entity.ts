import type { User } from '@db';
import { ApiProperty } from '@nestjs/swagger';

type PublicUser = Omit<User, 'password'>;

export class UserEntity implements PublicUser {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Ada Lovelace', maxLength: 45 })
  name: string;

  @ApiProperty({ example: 'ada@example.com', maxLength: 45 })
  email: string;

  @ApiProperty({ example: 'ada', maxLength: 15 })
  github: string;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  deletedAt: Date | null;

  constructor(user: PublicUser) {
    this.id = user.id;
    this.name = user.name;
    this.email = user.email;
    this.github = user.github;
    this.createdAt = user.createdAt;
    this.updatedAt = user.updatedAt;
    this.deletedAt = user.deletedAt;
  }
}
