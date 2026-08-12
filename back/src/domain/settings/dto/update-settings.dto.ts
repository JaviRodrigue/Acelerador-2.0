import { IsEmail, IsNotEmpty } from 'class-validator';

export class UpdateSettingsDto {
  @IsEmail({}, { message: 'El email de contacto debe ser un email válido' })
  @IsNotEmpty({ message: 'El email de contacto es obligatorio' })
  contactEmail: string;
}
