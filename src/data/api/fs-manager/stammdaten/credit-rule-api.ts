import {
  TCreditRule,
  TCreditRulePayload,
  TCreditRuleResponse,
  creditRulesData,
} from '@/data/api/helper/fahrschule/credit-rule';
import { AxiosResponse } from 'axios';

/**
 * Credit Rules API wrapper
 * Functions for fetching and mutating credit rule data from the server
 */

const getAll = (): Promise<
  AxiosResponse<TCreditRuleResponse<TCreditRule[]>>
> => {
  return creditRulesData.getAll();
};

const getOne = (
  id: string
): Promise<AxiosResponse<TCreditRuleResponse<TCreditRule>>> => {
  return creditRulesData.getOne(id);
};

const create = (
  data: TCreditRulePayload
): Promise<AxiosResponse<TCreditRuleResponse<TCreditRule>>> => {
  return creditRulesData.create(data);
};

const update = (
  id: string,
  data: Partial<TCreditRulePayload>
): Promise<AxiosResponse<TCreditRuleResponse<TCreditRule>>> => {
  return creditRulesData.update(id, data);
};

const deleteCreditRule = (
  id: string
): Promise<AxiosResponse<{ success: boolean; message: string }>> => {
  return creditRulesData.delete(id);
};

const deleteManyCreditRules = (
  ids: string[]
): Promise<AxiosResponse<{ success: boolean; message: string }>[]> => {
  return creditRulesData.deleteMany(ids);
};

const creditRuleApi = {
  getAll,
  getOne,
  create,
  update,
  deleteCreditRule,
  deleteManyCreditRules,
};

export default creditRuleApi;
