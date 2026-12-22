import { Injectable } from '@nestjs/common';
import { EmailService } from '../email/email.service';
import { Template } from '../email/interfaces/email.interface';
import { Auth0Service } from './auth0.service';
import { User } from './interfaces/user.interface';
import { MentorsService } from './mentors.service';
import { UsersService } from './users.service';

export interface UserDeletionOptions {
  notify: boolean;
  reason?: string;
}

@Injectable()
export class UserDeletionService {
  constructor(
    private readonly usersService: UsersService,
    private readonly mentorsService: MentorsService,
    private readonly auth0Service: Auth0Service,
    private readonly emailService: EmailService,
  ) {}

  /**
   * Removes the user from our database and from auth0
   * @param user the user to remove
   * @param options whether to email the user, and why they were removed
   * @returns true if the user was removed
   */
  async delete(user: User, { notify, reason }: UserDeletionOptions) {
    const userId = String(user._id);

    // Remove all records from our database
    await this.mentorsService.removeAllApplicationsByUserId(userId);
    const res: any = await this.usersService.remove(userId);

    // Remove the user from auth0
    const auth0: any = await this.auth0Service.getAdminAccessToken();
    await this.auth0Service.deleteUser(auth0.access_token, user.auth0Id);

    // Send email to the deleted user
    if (res.ok && notify) {
      this.emailService.send({
        to: user.email,
        templateId: Template.USER_DELETED,
        dynamic_template_data: {
          reason,
        },
      });
    }

    return res.ok === 1;
  }
}
