import { Inject } from '@nestjs/common';
import { DB_CONNECTION_TOKEN } from '@/utils/constants';

export const InjectDB = () => Inject(DB_CONNECTION_TOKEN);
