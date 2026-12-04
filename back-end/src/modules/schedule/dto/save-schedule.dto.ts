import { ArrayMaxSize, IsArray } from 'class-validator';
import { SCHEDULE } from '../../../common/constants.js';

export class SaveScheduleDto {
  @IsArray({ message: 'Send the list of classes.' })
  @ArrayMaxSize(SCHEDULE.maxClasses, { message: `A schedule can have up to ${SCHEDULE.maxClasses} classes.` })
  classes: unknown[];
}
