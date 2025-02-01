import { z } from 'zod';
import { messages } from '@/config/messages';

// form zod validation schema
export const addVehicleSchema = z.object({
  name: z
    .string()
    .min(1, { message: messages.nameIsRequired })
    .max(100, { message: messages.maxLength }),
  license_plate: z
    .string()
    .min(1, { message: messages.licensePlateIsRequired })
    .max(20, { message: messages.maxLength }),
  chassis_no: z.string().max(50, { message: messages.maxLength }),
  transmission: z
    .string()
    .min(1, { message: messages.transmissionIsRequired })
    .max(10, { message: messages.maxLength }),
  // Other fields from the Vehicle model
  driving_instructors: z.array(z.string()).optional(),
  classes: z.array(z.string()).min(0, { message: messages.classIsRequired }),
  status: z.string().min(1, { message: messages.statusIsRequired }),
});

// generate form types from zod validation schema
export type addVehicleInput = z.infer<typeof addVehicleSchema>;
