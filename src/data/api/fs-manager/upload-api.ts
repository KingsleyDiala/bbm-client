import type { AxiosResponse } from 'axios';
import { ImageParams, TFile, imageData } from '../helper/fahrschule/upload';

type UpdateImageData = Partial<TFile>;

// Function to fetch all images
const getAll = async (
  params?: ImageParams
): Promise<AxiosResponse<TFile[]>> => {
  return await imageData.getAll(params);
};

// Function to fetch a single image by ID
const getOne = async (id: number): Promise<AxiosResponse<TFile>> => {
  return await imageData.getOne(id);
};

// Function to create a new image
const create = async (data: any): Promise<AxiosResponse<TFile>> => {
  return await imageData.create(data);
};

// Function to update an existing image
const update = async (
  id: number,
  data: UpdateImageData
): Promise<AxiosResponse<TFile>> => {
  return await imageData.update(id, data);
};

// Function to delete one or more images by IDs
const deleteByIds = async (
  ids: number[] | string[]
): Promise<AxiosResponse<void>> => {
  return await imageData.delete(ids);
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
