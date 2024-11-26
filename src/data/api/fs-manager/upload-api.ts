import type { AxiosResponse } from 'axios';
import { TImage, imageData } from '../helper/fahrschule/upload';

type CreateImageData = Omit<
  TImage,
  'id' | 'created_at' | 'deleted_at' | 'archived_at'
>;
type UpdateImageData = Partial<TImage>;

// Centralized error handler for API calls
const handleError = (message: string, error: unknown): never => {
  console.error(`${message}:`, error);
  throw error;
};

// Function to fetch all images
const getAll = async (): Promise<AxiosResponse<TImage[]>> => {
  try {
    return await imageData.getAll();
  } catch (error) {
    return handleError('Error fetching all images', error);
  }
};

// Function to fetch a single image by ID
const getOne = async (id: number): Promise<AxiosResponse<TImage>> => {
  try {
    return await imageData.getOne(id);
  } catch (error) {
    return handleError(`Error fetching image with ID ${id}`, error);
  }
};

// Function to create a new image
const create = async (
  data: CreateImageData
): Promise<AxiosResponse<TImage>> => {
  try {
    return await imageData.create(data);
  } catch (error) {
    return handleError('Error creating image', error);
  }
};

// Function to update an existing image
const update = async (
  id: number,
  data: UpdateImageData
): Promise<AxiosResponse<TImage>> => {
  try {
    return await imageData.update(id, data);
  } catch (error) {
    return handleError(`Error updating image with ID ${id}`, error);
  }
};

// Function to delete one or more images by IDs
const deleteByIds = async (
  ids: number | number[]
): Promise<AxiosResponse<void>> => {
  try {
    return await imageData.delete(ids);
  } catch (error) {
    return handleError(`Error deleting image(s) with ID(s): ${ids}`, error);
  }
};

// Consolidated Image API object
const imageApi = {
  getAll,
  getOne,
  create,
  update,
  delete: deleteByIds,
};

export default imageApi;
