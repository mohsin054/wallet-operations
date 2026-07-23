import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Status } from '../../../common/enums/status.enum';

@Entity('users')
export class User extends BaseEntity {
  @Column({
    name: 'full_name',
    length: 150,
  })
  fullName!: string;

  @Column({
    unique: true,
    length: 150,
  })
  email!: string;

  @Column({
    unique: true,
    length: 20,
  })
  phone!: string;

  @Column({
    type: 'enum',
    enum: Status,
    default: Status.ACTIVE,
  })
  status!: Status;
}