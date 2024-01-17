'use client';
import React, { useState, useRef } from 'react';
import {  useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useClickAway } from '@/hooks/use-click-away';
import StudentCreateBody from './body';
import StudentCreateFooter from './footer';
import StudentCreateHeader from './header';
import {
  studentFormSchema,
  CreateStudentInput,
} from '@/utils/validators/create-student.schema';
import { useForm, FormProvider, SubmitHandler } from 'react-hook-form';
import { defaultValues } from './form-utils';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Text } from '@/components/ui/text';
import cn from '@/utils/class-names';
import { conforms } from 'lodash';


// View Props
interface ViewProps {
  className?: string;
  student?: CreateStudentInput;
}

// Modal View Component
const View = ({ student, className }: ViewProps) => {
  const ref = useRef(null);
  const router = useRouter();

  useClickAway(ref, () => {
    // Go back to previous page
    router.push(routes.fsManager.fahrschueler.dashboard);
  });

  const [isLoading, setLoading] = useState(false);
  const methods = useForm<CreateStudentInput>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: defaultValues(student),
  });

  const onSubmit: SubmitHandler<CreateStudentInput> = (data) => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      console.log('student_data', data);
      toast.success(<Text as="b">Student successfully registered</Text>);
      methods.reset();
    }, 600);
  };

  return (
    <>
      <div ref={ref} className="">
        <FormProvider {...methods}>
          <form
            onSubmit={methods.handleSubmit(onSubmit)}
            className={cn(
              'h-[90vh] min-h-[800px] w-[100%] px-[2%] py-[10px] dark:bg-gray-100 [&_label.block>span]:font-medium',
              className
            )}
          >
            <StudentCreateHeader />
            <StudentCreateBody />
            <StudentCreateFooter isLoading={isLoading} />
          </form>
        </FormProvider>
      </div>
    </>
  );
};

export default View;