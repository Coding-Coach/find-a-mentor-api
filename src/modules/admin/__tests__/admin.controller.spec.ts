import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AdminController } from '../admin.controller';
import { UsersService } from '../../common/users.service';
import { EmailService } from '../../email/email.service';
import { MentorsService } from '../../common/mentors.service';
import { MentorshipsService } from '../../mentorships/mentorships.service';
import { UserDeletionService } from '../../common/user-deletion.service';
import { Role, User } from '../../common/interfaces/user.interface';

describe('modules/admin/AdminController', () => {
  let adminController: AdminController;
  let usersService: any;
  let userDeletionService: any;

  const request: any = {
    user: { auth0Id: '1234' },
    params: { email: 'user@mail.com' },
  };
  const user = { _id: 'abc', email: 'user@mail.com' } as User;
  const signInAs = (roles: Role[]) =>
    (usersService.findByAuth0Id = jest.fn(() => Promise.resolve({ roles })));

  beforeEach(async () => {
    usersService = {};
    userDeletionService = { delete: jest.fn(() => Promise.resolve(true)) };

    const module = await Test.createTestingModule({
      controllers: [AdminController],
      providers: [
        { provide: UsersService, useValue: usersService },
        { provide: EmailService, useValue: {} },
        { provide: MentorsService, useValue: {} },
        { provide: MentorshipsService, useValue: {} },
        { provide: UserDeletionService, useValue: userDeletionService },
      ],
    }).compile();

    adminController = module.get<AdminController>(AdminController);
  });

  describe('deleteUserByEmail', () => {
    it('should reject non admins without looking up the email', async () => {
      signInAs([Role.MEMBER]);
      usersService.findByEmail = jest.fn();

      await expect(adminController.deleteUserByEmail(request)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(usersService.findByEmail).not.toHaveBeenCalled();
      expect(userDeletionService.delete).not.toHaveBeenCalled();
    });

    it('should return 404 if no user has the email', async () => {
      signInAs([Role.ADMIN]);
      usersService.findByEmail = jest.fn(() => Promise.resolve(null));

      await expect(adminController.deleteUserByEmail(request)).rejects.toThrow(
        NotFoundException,
      );
      expect(userDeletionService.delete).not.toHaveBeenCalled();
    });

    it('should delete the user and notify them', async () => {
      signInAs([Role.ADMIN]);
      usersService.findByEmail = jest.fn(() => Promise.resolve(user));

      expect(await adminController.deleteUserByEmail(request)).toEqual({
        success: true,
      });
      expect(usersService.findByEmail).toHaveBeenCalledWith('user@mail.com');
      expect(userDeletionService.delete).toHaveBeenCalledWith(user, {
        notify: true,
      });
    });
  });
});
