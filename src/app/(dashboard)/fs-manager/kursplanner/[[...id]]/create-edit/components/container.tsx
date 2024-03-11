import React from 'react';
import ModalHeader from '@/components/modal/header';
import ModalFooter from '@/components/modal/footer';
import Body from './body';
import { Form } from '@/components/ui/form';
import { useState } from 'react';
import { addCourseSchema, addCourseInput } from '@/utils/validators/kursplanner-schema';
import { SubmitHandler } from 'react-hook-form';
import { CoursePlannerDefaultValues } from '../../form-default-values';

interface ContainerProps {
  course?: addCourseInput;
}

const Container: React.FC<ContainerProps> = ({ course }) => {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit: SubmitHandler<addCourseInput> = (data) => {
    setIsLoading(true);
    console.log(data);
  }

  return (
    <Form<addCourseInput>
      validationSchema={addCourseSchema}
      resetValues={reset}
      onSubmit={onSubmit}
      defaultValues={CoursePlannerDefaultValues(course)}
    >
      {({ register, control, formState: { errors } }) => (
        <>
          <ModalHeader heading={!course ? "Kurs anlegen" : 'Kurs bearbeiten'} />
          <Body register={register} control={control} errors={errors} />
          <ModalFooter isLoading={isLoading} />
        </>
      )}
    </Form>
  );
};

export default Container;