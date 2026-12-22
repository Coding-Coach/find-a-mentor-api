import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from '../common/users.service';
import { DatabaseModule } from '../../database/database.module';
import { CommonModule } from '../common/common.module';
import { MentorsService } from '../common/mentors.service';
import { ListsModule } from '../lists/lists.module';
import { ListsService } from '../lists/lists.service';
import { EmailService } from '../email/email.service';
import { MentorshipsService } from '../mentorships/mentorships.service';
import { UserDeletionService } from '../common/user-deletion.service';

@Module({
  imports: [DatabaseModule, EmailService, CommonModule, ListsModule],
  controllers: [UsersController],
  providers: [
    MentorsService,
    UsersService,
    EmailService,
    ListsService,
    MentorshipsService,
    UserDeletionService,
  ],
})
export class UsersModule {}
